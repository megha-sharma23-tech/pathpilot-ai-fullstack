"""
PDF Generation Service.

Builds a professionally formatted PDF of a user's career roadmap using
reportlab's Platypus layer (flowable documents), so long lists wrap and
paginate correctly instead of overflowing a fixed canvas.
"""

import io

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    ListFlowable,
    ListItem,
)

from app.models.schemas import RoadmapRequest, RoadmapResult

# Brand colors matching the frontend design system
NAVY = colors.HexColor("#161A33")
GOLD = colors.HexColor("#E8A93B")
SLATE = colors.HexColor("#5B6178")
LIGHT_BG = colors.HexColor("#F4F3F8")


def _build_styles():
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name="RoadmapTitle", fontName="Helvetica-Bold", fontSize=22,
        textColor=NAVY, spaceAfter=4, alignment=TA_LEFT,
    ))
    styles.add(ParagraphStyle(
        name="RoadmapSubtitle", fontName="Helvetica", fontSize=11,
        textColor=SLATE, spaceAfter=18,
    ))
    styles.add(ParagraphStyle(
        name="SectionHeading", fontName="Helvetica-Bold", fontSize=14,
        textColor=NAVY, spaceBefore=16, spaceAfter=8,
    ))
    styles.add(ParagraphStyle(
        name="BodyTextCustom", fontName="Helvetica", fontSize=10.5,
        textColor=colors.HexColor("#22263F"), leading=15,
    ))
    styles.add(ParagraphStyle(
        name="ListItemCustom", fontName="Helvetica", fontSize=10.5,
        textColor=colors.HexColor("#22263F"), leading=14,
    ))
    return styles


def _bulleted(items, styles):
    return ListFlowable(
        [ListItem(Paragraph(item, styles["ListItemCustom"]), bulletColor=GOLD) for item in items],
        bulletType="bullet",
        start="circle",
        leftIndent=14,
    )


def generate_roadmap_pdf(request: RoadmapRequest, result: RoadmapResult) -> bytes:
    """
    Render a RoadmapRequest + RoadmapResult pair into a formatted PDF and
    return the raw bytes (so the FastAPI route can stream them directly
    without touching the filesystem).
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=A4,
        leftMargin=2 * cm, rightMargin=2 * cm, topMargin=2 * cm, bottomMargin=2 * cm,
        title=f"PathPilot AI Roadmap - {request.full_name}",
    )
    styles = _build_styles()
    story = []

    # --- Header ---
    story.append(Paragraph("PathPilot AI — Career Roadmap", styles["RoadmapTitle"]))
    story.append(Paragraph(
        f"Prepared for {request.full_name} &nbsp;|&nbsp; {request.country} &nbsp;|&nbsp; "
        f"Goal: {request.dream_career}",
        styles["RoadmapSubtitle"],
    ))

    # --- User info table ---
    info_rows = [
        ["Education", request.education],
        ["Preferred work style", request.preferred_work_style.value],
        ["English level", request.english_level],
        ["Daily study time", f"{request.daily_study_time_hours} hours/day"],
    ]
    info_table = Table(info_rows, colWidths=[5 * cm, 10.5 * cm])
    info_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), LIGHT_BG),
        ("TEXTCOLOR", (0, 0), (0, -1), NAVY),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#DCDCE6")),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 12))

    # --- Recommended career ---
    story.append(Paragraph("Recommended Career", styles["SectionHeading"]))
    story.append(Paragraph(f"<b>{result.recommended_career}</b>", styles["BodyTextCustom"]))
    story.append(Spacer(1, 4))
    story.append(Paragraph(result.why_this_career_suits_you, styles["BodyTextCustom"]))

    # --- Other career options ---
    story.append(Paragraph("Other Career Options Considered", styles["SectionHeading"]))
    story.append(_bulleted(result.best_career_options, styles))

    # --- Skills ---
    story.append(Paragraph("Skills to Learn", styles["SectionHeading"]))
    story.append(_bulleted(result.skills_to_learn, styles))

    # --- Learning roadmap ---
    story.append(Paragraph("Step-by-Step Learning Roadmap", styles["SectionHeading"]))
    for step in result.learning_roadmap:
        story.append(Paragraph(
            f"<b>Step {step.step_number}: {step.title}</b> &nbsp;"
            f"<font color='#5B6178'>({step.estimated_duration})</font>",
            styles["BodyTextCustom"],
        ))
        story.append(Paragraph(step.description, styles["BodyTextCustom"]))
        story.append(Spacer(1, 6))

    # --- Courses & certifications ---
    story.append(Paragraph("Recommended Courses", styles["SectionHeading"]))
    story.append(_bulleted(result.best_courses, styles))

    story.append(Paragraph("Recommended Certifications", styles["SectionHeading"]))
    story.append(_bulleted(result.best_certifications, styles))

    # --- Projects & internships ---
    story.append(Paragraph("Portfolio Projects to Build", styles["SectionHeading"]))
    story.append(_bulleted(result.portfolio_projects, styles))

    story.append(Paragraph("Internship Suggestions", styles["SectionHeading"]))
    story.append(_bulleted(result.internship_suggestions, styles))

    # --- Resume & interview ---
    story.append(Paragraph("Resume Tips", styles["SectionHeading"]))
    story.append(_bulleted(result.resume_tips, styles))

    story.append(Paragraph("Interview Preparation Tips", styles["SectionHeading"]))
    story.append(_bulleted(result.interview_preparation_tips, styles))

    # --- Timeline & salary ---
    story.append(Paragraph("Estimated Timeline", styles["SectionHeading"]))
    story.append(Paragraph(result.estimated_timeline, styles["BodyTextCustom"]))

    story.append(Paragraph("Salary Estimate", styles["SectionHeading"]))
    story.append(Paragraph(result.salary_estimate, styles["BodyTextCustom"]))

    # --- Companies ---
    story.append(Paragraph("Companies to Target", styles["SectionHeading"]))
    story.append(_bulleted(result.companies_to_target, styles))

    # --- What to do today ---
    story.append(Paragraph("What to Do Today", styles["SectionHeading"]))
    story.append(_bulleted(result.what_to_do_today, styles))

    # --- Final advice ---
    story.append(Paragraph("Final Advice", styles["SectionHeading"]))
    story.append(Paragraph(f"<i>{result.final_motivational_advice}</i>", styles["BodyTextCustom"]))

    doc.build(story)
    return buffer.getvalue()
