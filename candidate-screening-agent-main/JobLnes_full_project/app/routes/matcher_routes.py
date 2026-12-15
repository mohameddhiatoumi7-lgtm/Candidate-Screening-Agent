# app/routes/matcher_routes.py

from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from app.orchestrator.crew_tasks import MatcherVectorTask

router = APIRouter(tags=["Matcher"])

matcher_task = MatcherVectorTask(top_n=5)  # Top 5 résultats par défaut

class MatchInput(BaseModel):
    """Input for matcher endpoint. Accept either job_id/title or cv_id/name."""
    job_id: Optional[str] = None
    job_title: Optional[str] = None
    cv_id: Optional[str] = None
    name: Optional[str] = None  # Le nom est stocké comme personal_info.name dans la DB

@router.post("/match")
async def compute_match(data: MatchInput):
    """
    Endpoint pour récupérer:
    - Les Top N CVs pour un job (si job_id/job_title fourni)
    - Les Top N jobs pour un CV (si cv_id/candidate_name fourni)
    via embeddings FAISS
    """
    if not any([data.job_id, data.job_title, data.cv_id, data.name]):
        return {
            "success": False,
            "error": "At least one of job_id, job_title, cv_id or name must be provided"
        }
    
    # Pour la recherche de jobs, on utilise job_id ou job_title
    if data.job_id or data.job_title:
        result = matcher_task.run(job_id=data.job_id if data.job_id else data.job_title)
    # Pour la recherche par CV, on utilise cv_id ou name
    else:
        result = matcher_task.run(cv_id=data.cv_id, candidate_name=data.name)
    
    return result
