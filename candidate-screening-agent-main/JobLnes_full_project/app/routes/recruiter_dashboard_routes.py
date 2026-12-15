# app/routes/recruiter_dashboard_routes.py

from fastapi import APIRouter
from app.core.database import db

router = APIRouter()

@router.get("/recruiter/dashboard-stats")
async def get_recruiter_dashboard_stats():
    """
    Retourne les statistiques globales du dashboard recruteur :
    - nombre de jobs actifs
    - nombre total de candidatures
    """
    active_jobs_count = await db.job_offers.count_documents({})
    applications_count = await db.job_applications.count_documents({})
    
    # (Optionnel) si tu veux enrichir plus tard :
    qualified_candidates = await db.job_applications.count_documents({"cv_json": {"$exists": True}})
    avg_time_to_hire = 14  # Valeur statique pour le moment
    
    return {
        "active_jobs": active_jobs_count,
        "applications": applications_count,
        "qualified_candidates": qualified_candidates,
        "avg_time_to_hire": avg_time_to_hire,
    }
