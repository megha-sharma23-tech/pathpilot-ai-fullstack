"""
Pydantic schemas — request/response validation for every endpoint.
"""

from datetime import datetime
from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field, EmailStr, field_validator


# ============================================================
# Auth
# ============================================================

class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not any(c.isdigit() for c in v):
            raise ValueError("Password must contain at least one number.")
        if not any(c.isalpha() for c in v):
            raise ValueError("Password must contain at least one letter.")
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserPublic(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    attempts_used: int
    free_attempts_remaining: int
    avatar_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class UpdateProfileRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not any(c.isdigit() for c in v):
            raise ValueError("Password must contain at least one number.")
        if not any(c.isalpha() for c in v):
            raise ValueError("Password must contain at least one letter.")
        return v


# ============================================================
# Roadmap
# ============================================================

class WorkStyle(str, Enum):
    remote = "Remote"
    hybrid = "Hybrid"
    office = "Office"


class RoadmapRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    age: int = Field(..., ge=14, le=80)
    country: str = Field(..., min_length=2, max_length=60)
    education: str = Field(..., min_length=2, max_length=120)
    college: Optional[str] = Field(None, max_length=150)
    current_semester_or_year: Optional[str] = Field(None, max_length=40)
    skills_known: List[str] = Field(default_factory=list)
    programming_languages: List[str] = Field(default_factory=list)
    interests: List[str] = Field(default_factory=list)
    dream_career: str = Field(..., min_length=2, max_length=100)
    preferred_industry: Optional[str] = Field(None, max_length=100)
    expected_salary: Optional[str] = Field(None, max_length=60)
    preferred_work_style: WorkStyle
    english_level: str = Field(..., min_length=2, max_length=30)
    daily_study_time_hours: float = Field(..., ge=0, le=16)
    career_goal: str = Field(..., min_length=2, max_length=300)


class RoadmapStep(BaseModel):
    step_number: int
    title: str
    description: str
    estimated_duration: str


class RoadmapResult(BaseModel):
    best_career_options: List[str]
    recommended_career: str
    why_this_career_suits_you: str
    skills_to_learn: List[str]
    learning_roadmap: List[RoadmapStep]
    best_courses: List[str]
    best_certifications: List[str]
    portfolio_projects: List[str]
    internship_suggestions: List[str]
    resume_tips: List[str]
    interview_preparation_tips: List[str]
    estimated_timeline: str
    salary_estimate: str
    companies_to_target: List[str]
    final_motivational_advice: str
    what_to_do_today: List[str]


class RoadmapGenerateResponse(BaseModel):
    id: str
    result: RoadmapResult


class RoadmapHistoryItem(BaseModel):
    id: str
    dream_career: str
    recommended_career: str
    label: Optional[str] = None
    was_paid: bool
    completed_steps: List[int] = Field(default_factory=list)
    created_at: datetime

    class Config:
        from_attributes = True


class RoadmapDetail(BaseModel):
    id: str
    request: RoadmapRequest
    result: RoadmapResult
    label: Optional[str] = None
    was_paid: bool
    completed_steps: List[int] = Field(default_factory=list)
    created_at: datetime


class RoadmapUpdateRequest(BaseModel):
    label: Optional[str] = Field(None, max_length=150)
    completed_steps: Optional[List[int]] = None


class PaymentRequiredResponse(BaseModel):
    detail: str = "Free attempts used up. Complete payment to generate another roadmap."
    order_id: str
    amount_paise: int
    currency: str
    razorpay_key_id: str


class ConfirmPaymentRequest(BaseModel):
    roadmap_request: RoadmapRequest
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


# ============================================================
# Contact
# ============================================================

class ContactRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    message: str = Field(..., min_length=5, max_length=2000)
