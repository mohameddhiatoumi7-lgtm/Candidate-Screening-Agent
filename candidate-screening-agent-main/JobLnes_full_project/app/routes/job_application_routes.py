from fastapi import APIRouter, HTTPException
from bson import ObjectId
from bson.errors import InvalidId
import datetime
from fpdf import FPDF

from app.schemas.job_application_schema import JobApplication
from app.core.database import db
from app.orchestrator.crew_tasks import CoverLetterTask

router = APIRouter()

# ✅ Création d'une vraie candidature (formulaire Apply)
@router.post("/job-applications", response_model=JobApplication)
async def create_job_application(job_application: JobApplication):
    """
    Store a job application with CV JSON, motivation text, and job details.
    """
    if not all([job_application.candidate_id, job_application.full_name, job_application.job_offer, job_application.cv_json]):
        raise HTTPException(status_code=400, detail="Missing required fields for job application.")

    job_application_dict = job_application.dict(by_alias=True)
    job_application_dict["created_at"] = datetime.datetime.utcnow()

    result = await db.job_applications.insert_one(job_application_dict)
    created = await db.job_applications.find_one({"_id": result.inserted_id})

    # Convertir l'ObjectId pour le JSON
    created["_id"] = str(created["_id"])
    return created


# ✅ Récupérer une candidature spécifique
@router.get("/job-applications/{application_id}", response_model=JobApplication)
async def get_job_application(application_id: str):
    """
    Retrieve a single job application by ID.
    """
    try:
        obj_id = ObjectId(application_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid application id format")

    application = await db.job_applications.find_one({"_id": obj_id})
    if not application:
        raise HTTPException(status_code=404, detail="Job application not found")

    return JobApplication(**application)
# ✅ Récupérer toutes les candidatures (pour affichage dans "Applied Jobs")
@router.get("/job-applications")
async def get_all_job_applications():
    """
    Retrieve all job applications.
    Useful for displaying applied jobs in the dashboard.
    """
    applications = await db.job_applications.find().to_list(length=200)
    for app in applications:
        app["_id"] = str(app["_id"])
        if app.get("job_offer") and isinstance(app["job_offer"].get("_id"), ObjectId):
            app["job_offer"]["_id"] = str(app["job_offer"]["_id"])
    return applications
