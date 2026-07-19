"""
Centralized application settings. Loaded from environment variables so
nothing sensitive is hard-coded. Copy `.env.example` to `.env` and fill in
real values before running.
"""

import os
from functools import lru_cache
from dotenv import load_dotenv

load_dotenv()
class Settings:
    # --- App ---
    APP_NAME: str = "PathPilot AI"
    ENV: str = os.getenv("ENV", "development")
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:5173")

    # --- Database ---
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./pathpilot.db")

    # --- JWT Auth ---
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "")
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", "10080"))  # 7 days

   # --- Google Gemini ---
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    # --- Razorpay ---
    RAZORPAY_KEY_ID: str = os.getenv("RAZORPAY_KEY_ID", "")
    RAZORPAY_KEY_SECRET: str = os.getenv("RAZORPAY_KEY_SECRET", "")

    # --- Business rules ---
    FREE_ROADMAP_ATTEMPTS: int = int(os.getenv("FREE_ROADMAP_ATTEMPTS", "5"))
    PRICE_PER_ROADMAP_PAISE: int = int(os.getenv("PRICE_PER_ROADMAP_PAISE", "1000"))  # ₹10.00
    CURRENCY: str = os.getenv("CURRENCY", "INR")

    # --- Rate limiting ---
    RATE_LIMIT_PER_MINUTE: int = int(os.getenv("RATE_LIMIT_PER_MINUTE", "20"))

    def validate(self) -> None:
        """Fail loudly at startup if required secrets are missing (skipped in dev)."""
        if self.ENV == "development":
            return
        missing = []
        for key in ("JWT_SECRET_KEY", "GEMINI_API_KEY", "RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"):
              if not getattr(self, key):
                missing.append(key)
        if missing:
            raise RuntimeError(
                f"Missing required environment variables: {', '.join(missing)}. "
                "Check your .env file against .env.example."
            )


@lru_cache
def get_settings() -> Settings:
    return Settings()
