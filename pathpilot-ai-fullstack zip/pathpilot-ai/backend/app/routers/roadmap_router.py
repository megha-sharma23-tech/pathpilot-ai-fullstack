"""
Roadmap generation endpoints.

Flow:
  POST /roadmap/generate
    -> if user has free attempts left: generate immediately, save, return
    -> else: 402 Payment Required + a Razorpay order to complete

  POST /roadmap/generate/confirm-payment
    -> verify the Razorpay payment signature server-side
    -> if valid: generate the roadmap, log the payment, increment attempts_used

  GET /roadmap/history        -> list of the user's past roadmaps (for the dashboard)
  GET /roadmap/{roadmap_id}   -> full detail of one roadmap (for the result page / PDF)
"""

import json
import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models.db_models import User, Roadmap, Payment, UsageHistory
from app.models.schemas import (
    RoadmapRequest,
    RoadmapResult,
    RoadmapGenerateResponse,
    RoadmapHistoryItem,
    RoadmapDetail,
    RoadmapUpdateRequest,
    PaymentRequiredResponse,
    ConfirmPaymentRequest,
)
from app.services.ai_service import AIGenerationError, generate_roadmap
from app.services.payment_service import (
    PaymentError,
    create_roadmap_order,
    user_has_free_attempt_remaining,
    verify_payment_signature,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/roadmap", tags=["roadmap"])


def _save_roadmap(db: Session, user: User, request: RoadmapRequest, result: RoadmapResult, was_paid: bool) -> Roadmap:
    roadmap = Roadmap(
        user_id=user.id,
        dream_career=request.dream_career,
        recommended_career=result.recommended_career,
        request_json=request.model_dump_json(),
        result_json=result.model_dump_json(),
        was_paid=was_paid,
    )
    db.add(roadmap)
    user.attempts_used += 1
    db.add(UsageHistory(
        user_id=user.id,
        action="roadmap_generated",
        detail=f"paid={was_paid}",
    ))
    db.commit()
    db.refresh(roadmap)
    return roadmap


@router.post("/generate", response_model=RoadmapGenerateResponse)
def generate(
    payload: RoadmapRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not user_has_free_attempt_remaining(current_user.attempts_used):
        try:
            order = create_roadmap_order(
                user_id=current_user.id,
                attempt_number=current_user.attempts_used + 1,
            )
        except PaymentError as exc:
            raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc))

        db.add(Payment(
            user_id=current_user.id,
            razorpay_order_id=order.order_id,
            amount_paise=order.amount_paise,
            currency=order.currency,
            status="created",
        ))
        db.commit()

        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=PaymentRequiredResponse(
                order_id=order.order_id,
                amount_paise=order.amount_paise,
                currency=order.currency,
                razorpay_key_id=order.key_id,
            ).model_dump(),
        )

    try:
        result = generate_roadmap(payload)
    except AIGenerationError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc))

    roadmap = _save_roadmap(db, current_user, payload, result, was_paid=False)
    return RoadmapGenerateResponse(id=roadmap.id, result=result)


@router.post("/generate/confirm-payment", response_model=RoadmapGenerateResponse)
def confirm_payment_and_generate(
    payload: ConfirmPaymentRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    is_valid = verify_payment_signature(
        razorpay_order_id=payload.razorpay_order_id,
        razorpay_payment_id=payload.razorpay_payment_id,
        razorpay_signature=payload.razorpay_signature,
    )
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment verification failed. If you were charged, please contact support.",
        )

    payment = (
        db.query(Payment)
        .filter(Payment.razorpay_order_id == payload.razorpay_order_id, Payment.user_id == current_user.id)
        .first()
    )
    if payment:
        payment.razorpay_payment_id = payload.razorpay_payment_id
        payment.status = "paid"

    db.add(UsageHistory(user_id=current_user.id, action="payment_completed", detail=payload.razorpay_payment_id))
    db.commit()

    try:
        result = generate_roadmap(payload.roadmap_request)
    except AIGenerationError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc))

    roadmap = _save_roadmap(db, current_user, payload.roadmap_request, result, was_paid=True)
    return RoadmapGenerateResponse(id=roadmap.id, result=result)


@router.get("/history", response_model=list[RoadmapHistoryItem])
def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    roadmaps = (
        db.query(Roadmap)
        .filter(Roadmap.user_id == current_user.id)
        .order_by(Roadmap.created_at.desc())
        .all()
    )
    return roadmaps


@router.get("/{roadmap_id}", response_model=RoadmapDetail)
def get_roadmap(
    roadmap_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    roadmap = (
        db.query(Roadmap)
        .filter(Roadmap.id == roadmap_id, Roadmap.user_id == current_user.id)
        .first()
    )
    if not roadmap:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Roadmap not found.")

    return RoadmapDetail(
        id=roadmap.id,
        request=RoadmapRequest(**json.loads(roadmap.request_json)),
        result=RoadmapResult(**json.loads(roadmap.result_json)),
        label=roadmap.label,
        was_paid=roadmap.was_paid,
        completed_steps=roadmap.completed_steps,
        created_at=roadmap.created_at,
    )


@router.patch("/{roadmap_id}", response_model=RoadmapHistoryItem)
def update_roadmap(
    roadmap_id: str,
    payload: RoadmapUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Rename a roadmap and/or update its step-completion progress."""
    roadmap = (
        db.query(Roadmap)
        .filter(Roadmap.id == roadmap_id, Roadmap.user_id == current_user.id)
        .first()
    )
    if not roadmap:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Roadmap not found.")

    if payload.label is not None:
        roadmap.label = payload.label.strip() or None
    if payload.completed_steps is not None:
        roadmap.completed_steps = payload.completed_steps

    db.commit()
    db.refresh(roadmap)
    return roadmap


@router.delete("/{roadmap_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_roadmap(
    roadmap_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    roadmap = (
        db.query(Roadmap)
        .filter(Roadmap.id == roadmap_id, Roadmap.user_id == current_user.id)
        .first()
    )
    if not roadmap:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Roadmap not found.")

    db.delete(roadmap)
    db.commit()
    return None
