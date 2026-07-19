"""
Security primitives: password hashing (bcrypt via passlib) and JWT
access tokens. Kept separate from the auth router so it can be unit
tested and reused (e.g. by a future mobile API) without pulling in
FastAPI request/response objects.
"""

from datetime import datetime, timedelta, timezone
from typing import Optional

from jose import jwt, JWTError
from passlib.context import CryptContext

from app.config.settings import get_settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(plain_password: str) -> str:
    return pwd_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(subject: str, expires_minutes: Optional[int] = None) -> str:
    """
    Create a signed JWT whose `sub` claim is the user's id.
    """
    settings = get_settings()
    expire_minutes = expires_minutes or settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES
    expire = datetime.now(timezone.utc) + timedelta(minutes=expire_minutes)

    payload = {"sub": subject, "exp": expire, "iat": datetime.now(timezone.utc)}
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> Optional[str]:
    """
    Decode a JWT and return the user id (`sub` claim), or None if the
    token is invalid/expired.
    """
    settings = get_settings()
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        return payload.get("sub")
    except JWTError:
        return None


def create_password_reset_token(user_id: str) -> str:
    """Short-lived token (30 min) used for the forgot-password flow."""
    return create_access_token(subject=f"reset:{user_id}", expires_minutes=30)


def verify_password_reset_token(token: str) -> Optional[str]:
    """Returns the user id if the reset token is valid, else None."""
    subject = decode_access_token(token)
    if subject and subject.startswith("reset:"):
        return subject.split("reset:", 1)[1]
    return None
