"""
AI Roadmap Generation Service.

  1. Turns a validated `RoadmapRequest` into a well-engineered prompt.
  2. Calls the Claude API (Anthropic Messages endpoint).
  3. Parses and validates the model's JSON response into `RoadmapResult`.

We force strict JSON-only output so the frontend can render each field
into its own card without brittle text parsing, and we give Claude an
explicit schema (field names + types) rather than just an example, to
reduce drift on edge cases like empty lists.
"""

import json
import logging
from typing import Any, Dict

from google import genai
from google.genai import types

from app.config.settings import get_settings
from app.models.schemas import RoadmapRequest, RoadmapResult

logger = logging.getLogger(__name__)


class AIGenerationError(Exception):
    """Raised when Claude fails to return a usable roadmap."""


_RESPONSE_SCHEMA_DESCRIPTION = """
Return ONLY a single JSON object (no markdown fences, no commentary) with
EXACTLY these keys:

{
  "best_career_options": [string, ...],            // 3-5 realistic options
  "recommended_career": string,                     // the single best fit
  "why_this_career_suits_you": string,              // 2-4 sentences, personalized
  "skills_to_learn": [string, ...],                 // ordered, most important first
  "learning_roadmap": [
    {
      "step_number": integer,
      "title": string,
      "description": string,
      "estimated_duration": string                  // e.g. "3 weeks"
    }
  ],
  "best_courses": [string, ...],
  "best_certifications": [string, ...],
  "portfolio_projects": [string, ...],
  "internship_suggestions": [string, ...],
  "resume_tips": [string, ...],
  "interview_preparation_tips": [string, ...],
  "estimated_timeline": string,                     // e.g. "8-10 months to job-ready"
  "salary_estimate": string,                         // range, in the user's local currency
  "companies_to_target": [string, ...],
  "final_motivational_advice": string,
  "what_to_do_today": [string, ...]                  // 3-5 concrete actions
}

Every list must contain concrete, specific items (no placeholders like "TBD").
Do not wrap the JSON in markdown code fences.
"""


def _build_system_prompt() -> str:
    return (
        "You are a senior career counselor and technical mentor who has advised "
        "thousands of students across multiple countries into tech and non-tech "
        "careers. You give specific, realistic, encouraging, and honest advice "
        "grounded in the person's actual background rather than generic filler. "
        "You always respond with valid JSON matching the exact schema you are given, "
        "and nothing else."
    )


def _build_user_prompt(data: RoadmapRequest) -> str:
    profile = f"""
Student profile:
- Name: {data.full_name}
- Age: {data.age}
- Country: {data.country}
- Education: {data.education}
- College: {data.college or "Not specified"}
- Current year/semester: {data.current_semester_or_year or "Not specified"}
- Skills already known: {", ".join(data.skills_known) or "None listed"}
- Programming languages known: {", ".join(data.programming_languages) or "None listed"}
- Interests: {", ".join(data.interests) or "Not specified"}
- Dream career: {data.dream_career}
- Preferred industry: {data.preferred_industry or "Open to suggestions"}
- Expected salary: {data.expected_salary or "Not specified"}
- Preferred work style: {data.preferred_work_style.value}
- English level: {data.english_level}
- Daily study time available: {data.daily_study_time_hours} hours
- Career goal: {data.career_goal}
"""
    return (
        f"{profile}\n\n"
        "Based on this profile, generate a complete, personalized career roadmap. "
        "Be specific to their country's job market and current skill level. "
        f"{_RESPONSE_SCHEMA_DESCRIPTION}"
    )


def _extract_json(raw_text: str) -> Dict[str, Any]:
    text = raw_text.strip()
    if text.startswith("```"):
        text = text.strip("`")
        if text.lower().startswith("json"):
            text = text[4:]
        text = text.strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError as exc:
        logger.error("Failed to parse Claude response as JSON: %s", exc)
        raise AIGenerationError(
            "The AI response was not valid JSON. Please try generating the roadmap again."
        ) from exc


def generate_roadmap(data: RoadmapRequest) -> RoadmapResult:
    """
    Call Claude to generate a personalized roadmap for the given user profile.

    Raises:
        AIGenerationError: on API failure, malformed JSON, or schema mismatch.
    """
    settings = get_settings()
    print("Gemini Key =", repr(settings.GEMINI_API_KEY))
    client = genai.Client(api_key=settings.GEMINI_API_KEY)

    try:
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=_build_user_prompt(data),
            config=types.GenerateContentConfig(
                system_instruction=_build_system_prompt(),
                response_mime_type="application/json",
                temperature=0.3,
            ),
        )
    except Exception as exc:
        logger.exception("Gemini API Error")
        raise AIGenerationError(
            "Could not generate roadmap using Gemini."
        ) from exc

    raw_text = response.text

    if not raw_text:
        raise AIGenerationError("The AI returned an empty response. Please try again.")

    parsed = _extract_json(raw_text)

    try:
        return RoadmapResult(**parsed)
    except Exception as exc:  # pydantic.ValidationError, KeyError, etc.
        logger.error("AI response did not match expected schema: %s", exc)
        raise AIGenerationError(
            "The AI response didn't match the expected format. Please try again."
        ) from exc
