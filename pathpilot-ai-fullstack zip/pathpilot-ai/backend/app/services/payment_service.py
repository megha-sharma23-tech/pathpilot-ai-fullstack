"""
Razorpay Payment Service — handles the ₹10-per-roadmap paywall that kicks
in after a user's free attempts (default: 5) are used up.
"""

import hashlib
import hmac
import logging
from dataclasses import dataclass
from typing import Optional

import razorpay
from razorpay.errors import BadRequestError, ServerError

from app.config.settings import get_settings

logger = logging.getLogger(__name__)


class PaymentError(Exception):
    """Raised when order creation or payment verification fails."""


@dataclass
class RoadmapOrder:
    order_id: str
    amount_paise: int
    currency: str
    key_id: str  # public key, safe to send to frontend for Razorpay Checkout


def _get_client() -> razorpay.Client:
    settings = get_settings()
    return razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))


def user_has_free_attempt_remaining(attempts_used: int) -> bool:
    settings = get_settings()
    return attempts_used < settings.FREE_ROADMAP_ATTEMPTS


def create_roadmap_order(user_id: str, attempt_number: int) -> RoadmapOrder:
    settings = get_settings()
    client = _get_client()
    receipt = f"roadmap_{user_id}_{attempt_number}"

    try:
        order = client.order.create(
            {
                "amount": settings.PRICE_PER_ROADMAP_PAISE,
                "currency": settings.CURRENCY,
                "receipt": receipt,
                "notes": {
                    "user_id": user_id,
                    "attempt_number": str(attempt_number),
                    "purpose": "career_roadmap_generation",
                },
            }
        )
    except BadRequestError as exc:
        logger.error("Razorpay rejected order creation: %s", exc)
        raise PaymentError("Could not create payment order. Please check the amount/currency.") from exc
    except ServerError as exc:
        logger.error("Razorpay server error during order creation: %s", exc)
        raise PaymentError("Payment gateway is temporarily unavailable. Please try again shortly.") from exc

    return RoadmapOrder(
        order_id=order["id"],
        amount_paise=order["amount"],
        currency=order["currency"],
        key_id=settings.RAZORPAY_KEY_ID,
    )


def verify_payment_signature(
    razorpay_order_id: str,
    razorpay_payment_id: str,
    razorpay_signature: str,
) -> bool:
    """
    Verify the signature Razorpay Checkout returns after a successful payment.
    This MUST happen server-side — never trust a "paid" flag from the client.
    """
    settings = get_settings()
    payload = f"{razorpay_order_id}|{razorpay_payment_id}"

    expected_signature = hmac.new(
        key=settings.RAZORPAY_KEY_SECRET.encode(),
        msg=payload.encode(),
        digestmod=hashlib.sha256,
    ).hexdigest()

    is_valid = hmac.compare_digest(expected_signature, razorpay_signature)
    if not is_valid:
        logger.warning(
            "Razorpay signature mismatch for order_id=%s payment_id=%s",
            razorpay_order_id,
            razorpay_payment_id,
        )
    return is_valid


def verify_payment_via_api(razorpay_payment_id: str) -> Optional[str]:
    """Defense-in-depth: fetch the payment directly and confirm status == 'captured'."""
    client = _get_client()
    try:
        payment = client.payment.fetch(razorpay_payment_id)
        return payment.get("status")
    except (BadRequestError, ServerError) as exc:
        logger.error("Could not fetch payment %s from Razorpay: %s", razorpay_payment_id, exc)
        return None
