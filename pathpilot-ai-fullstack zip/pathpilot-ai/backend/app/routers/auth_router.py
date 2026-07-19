"""
Authentication endpoints.

Note on "logout": since auth is stateless JWT (no server-side session),
logout is handled client-side by discarding the stored token. The
/auth/logout endpoint exists mainly for a consistent API surface and as
a hook point if you later add a token blocklist.

Note on Google login: the endpoint stub is included and marked TODO —
wire it to `google-auth` token verification once you have your Google
OAuth client ID configured.
"""

import logging
import os
import uuid

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from PIL import Image

from app.auth.dependencies import get_current_user
from app.auth.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_password_reset_token,
    verify_password_reset_token,
)
from app.config.settings import get_settings
from app.database import get_db
from app.models.db_models import User, UsageHistory
from app.models.schemas import (
    RegisterRequest,
    LoginRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserPublic,
    UpdateProfileRequest,
    ChangePasswordRequest,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["auth"])

AVATAR_DIR = os.path.join("static", "avatars")
os.makedirs(AVATAR_DIR, exist_ok=True)
AVATAR_MAX_DIM = 300


def _to_public(user: User) -> UserPublic:
    settings = get_settings()
    return UserPublic(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        attempts_used=user.attempts_used,
        free_attempts_remaining=max(0, settings.FREE_ROADMAP_ATTEMPTS - user.attempts_used),
        avatar_url=user.avatar_url,
        created_at=user.created_at,
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists. Try logging in instead.",
        )

    user = User(
        full_name=payload.full_name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    db.add(UsageHistory(user_id=user.id, action="account_created"))
    db.commit()

    token = create_access_token(subject=user.id)
    return TokenResponse(access_token=token)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()

    invalid_credentials = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Incorrect email or password.",
    )

    if not user or not user.hashed_password:
        raise invalid_credentials
    if not verify_password(payload.password, user.hashed_password):
        raise invalid_credentials
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="This account has been deactivated.")

    token = create_access_token(subject=user.id)
    return TokenResponse(access_token=token)


@router.post("/logout")
def logout(current_user: User = Depends(get_current_user)):
    """Stateless logout — the frontend discards the token on its side."""
    return {"detail": "Logged out successfully."}


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    Always returns a generic success message, whether or not the email
    exists, to avoid leaking which emails are registered.
    """
    user = db.query(User).filter(User.email == payload.email).first()
    if user:
        reset_token = create_password_reset_token(user.id)
        # TODO: send this via email (SMTP/SendGrid/SES). For now we log it
        # so it's visible during development.
        logger.info("Password reset token for %s: %s", user.email, reset_token)

    return {"detail": "If an account with that email exists, a reset link has been sent."}


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    user_id = verify_password_reset_token(payload.token)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This reset link is invalid or has expired. Please request a new one.",
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    user.hashed_password = hash_password(payload.new_password)
    db.commit()

    return {"detail": "Password reset successfully. You can now log in."}


@router.get("/me", response_model=UserPublic)
def get_me(current_user: User = Depends(get_current_user)):
    return _to_public(current_user)


@router.patch("/me", response_model=UserPublic)
def update_profile(
    payload: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.full_name = payload.full_name
    db.commit()
    db.refresh(current_user)
    return _to_public(current_user)


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not current_user.hashed_password or not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect.")

    current_user.hashed_password = hash_password(payload.new_password)
    db.commit()
    return {"detail": "Password updated successfully."}


@router.post("/me/avatar", response_model=UserPublic)
def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Please upload an image file.")

    try:
        image = Image.open(file.file)
        image = image.convert("RGB")
        image.thumbnail((AVATAR_MAX_DIM, AVATAR_MAX_DIM))
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="That doesn't look like a valid image.") from exc

    filename = f"{current_user.id}_{uuid.uuid4().hex[:8]}.jpg"
    filepath = os.path.join(AVATAR_DIR, filename)
    image.save(filepath, "JPEG", quality=85)

    # Clean up the previous avatar file, if any, to avoid orphaned files piling up
    if current_user.avatar_url:
        old_path = current_user.avatar_url.lstrip("/")
        if os.path.exists(old_path):
            try:
                os.remove(old_path)
            except OSError:
                pass

    current_user.avatar_url = f"/{AVATAR_DIR}/{filename}".replace("\\", "/")
    db.commit()
    db.refresh(current_user)
    return _to_public(current_user)


@router.delete("/me/avatar", response_model=UserPublic)
def remove_avatar(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.avatar_url:
        old_path = current_user.avatar_url.lstrip("/")
        if os.path.exists(old_path):
            try:
                os.remove(old_path)
            except OSError:
                pass
    current_user.avatar_url = None
    db.commit()
    db.refresh(current_user)
    return _to_public(current_user)
