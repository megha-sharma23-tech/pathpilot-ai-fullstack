"""
SQLAlchemy ORM models.

Relationships:
  User 1---* Roadmap
  User 1---* Payment
  User 1---* UsageHistory
  Roadmap 1---0..1 Payment   (a paid roadmap references the payment that unlocked it)
"""

import json
import uuid
from datetime import datetime

from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid() -> str:
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=_uuid)
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=True)  # nullable to allow Google-only accounts
    google_id = Column(String(255), unique=True, nullable=True)
    is_active = Column(Boolean, default=True)
    attempts_used = Column(Integer, default=0, nullable=False)
    avatar_url = Column(String(500), nullable=True)  # relative URL to uploaded profile photo
    created_at = Column(DateTime, default=datetime.utcnow)

    roadmaps = relationship("Roadmap", back_populates="owner", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="owner", cascade="all, delete-orphan")
    usage_history = relationship("UsageHistory", back_populates="owner", cascade="all, delete-orphan")


class Roadmap(Base):
    __tablename__ = "roadmaps"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    dream_career = Column(String(150), nullable=False)
    recommended_career = Column(String(150), nullable=False)
    label = Column(String(150), nullable=True)  # optional custom display name set via "rename"
    request_json = Column(Text, nullable=False)   # the full RoadmapRequest, for audit/regeneration
    result_json = Column(Text, nullable=False)    # the full RoadmapResult, for the dashboard/PDF
    completed_steps_json = Column(Text, nullable=False, default="[]")  # indices of completed learning-roadmap steps
    was_paid = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="roadmaps")

    @property
    def completed_steps(self):
        try:
            return json.loads(self.completed_steps_json)
        except (TypeError, ValueError):
            return []

    @completed_steps.setter
    def completed_steps(self, value):
        self.completed_steps_json = json.dumps(value or [])


class Payment(Base):
    __tablename__ = "payments"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    razorpay_order_id = Column(String(100), nullable=False)
    razorpay_payment_id = Column(String(100), nullable=True)
    amount_paise = Column(Integer, nullable=False)
    currency = Column(String(10), default="INR")
    status = Column(String(30), default="created")  # created | paid | failed
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="payments")


class UsageHistory(Base):
    __tablename__ = "usage_history"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    action = Column(String(50), nullable=False)  # e.g. "roadmap_generated", "payment_completed"
    detail = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="usage_history")


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id = Column(String, primary_key=True, default=_uuid)
    name = Column(String(100), nullable=False)
    email = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
