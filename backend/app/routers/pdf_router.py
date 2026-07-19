"""
PDF download endpoint — streams a generated PDF for a saved roadmap.
"""

import json

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models.db_models import User, Roadmap
from app.models.schemas import RoadmapRequest, RoadmapResult
from app.services.pdf_service import generate_roadmap_pdf

router = APIRouter(prefix="/roadmap", tags=["pdf"])


@router.get("/{roadmap_id}/pdf")
def download_roadmap_pdf(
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

    request = RoadmapRequest(**json.loads(roadmap.request_json))
    result = RoadmapResult(**json.loads(roadmap.result_json))

    pdf_bytes = generate_roadmap_pdf(request, result)
    filename = f"PathPilot_Roadmap_{request.full_name.replace(' ', '_')}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
