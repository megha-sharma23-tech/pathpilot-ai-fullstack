"""
Contact page endpoint — stores feedback/contact messages in the DB.
No auth required; this is a public form.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.db_models import ContactMessage
from app.models.schemas import ContactRequest

router = APIRouter(prefix="/contact", tags=["contact"])


@router.post("", status_code=status.HTTP_201_CREATED)
def submit_contact_message(payload: ContactRequest, db: Session = Depends(get_db)):
    message = ContactMessage(name=payload.name, email=payload.email, message=payload.message)
    db.add(message)
    db.commit()
    return {"detail": "Thanks for reaching out! We'll get back to you soon."}
