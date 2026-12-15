from fastapi import APIRouter, UploadFile, File, HTTPException, Body
from pydantic import Field
import json, os
from datetime import datetime
from bson import ObjectId
from typing import List, Optional
from fpdf import FPDF

from app.orchestrator.crew_tasks import JobParserTask, CoverLetterTask
from app.core.database import db, obj_id_to_str
from app.schemas.job_schema import JobOffer
from app.schemas.user_schema import PyObjectId

router = APIRouter(prefix="/jobs", tags=["Jobs"])
job_task = JobParserTask()

# ✅ Créer une nouvelle offre d’emploi
@router.post("/", response_model=JobOffer)
async def create_job_offer(job: JobOffer = Body(...)):
    """
    Create a new job offer and save it to the database.
    """
    job_dict = job.dict()
    job_dict["created_at"] = datetime.utcnow()
    result = await db.job_offers.insert_one(job_dict)
    created_job = await db.job_offers.find_one({"_id": result.inserted_id})
    return obj_id_to_str(created_job)

# ✅ Récupérer toutes les offres d’emploi
@router.get("/", response_model=List[JobOffer])
async def get_all_jobs():
    """
    Get all job offers from the database (latest first).
    """
    jobs_cursor = db.job_offers.find().sort("created_at", -1).limit(200)
    jobs = await jobs_cursor.to_list(length=200)
    return obj_id_to_str(jobs)

# ✅ Récupérer une offre spécifique
@router.get("/{job_id}", response_model=JobOffer)
async def get_job_by_id(job_id: str):
    """
    Get a single job offer by its ID.
    """
    job = await db.job_offers.find_one({"_id": ObjectId(job_id)})
    if not job:
        raise HTTPException(status_code=404, detail="Job offer not found")
    return obj_id_to_str(job)

# ✅ Génération de lettre de motivation depuis une offre (sans postuler)
@router.post("/{job_id}/generate-cover-letter")
async def generate_cover_letter_from_job(job_id: str, body: dict):
    """
    Generate a cover letter using a job offer + cv_json
    (no need to create a job application yet).
    """
    job = await db.job_offers.find_one({"_id": ObjectId(job_id)})
    if not job:
        raise HTTPException(status_code=404, detail="Job offer not found")

    cv_json = body.get("cv_json")
    if not cv_json:
        raise HTTPException(status_code=400, detail="Missing CV JSON data")

    # 🧩 Convertir tout en format JSON-safe (datetime, ObjectId, etc.)
    def make_json_safe(obj):
        if isinstance(obj, ObjectId):
            return str(obj)
        elif isinstance(obj, datetime):
            return obj.isoformat()
        elif isinstance(obj, dict):
            return {k: make_json_safe(v) for k, v in obj.items()}
        elif isinstance(obj, list):
            return [make_json_safe(v) for v in obj]
        return obj

    job = make_json_safe(job)
    cv_json = make_json_safe(cv_json)

    # Génération via ton agent CoverLetterTask
    cover_letter_task = CoverLetterTask()
    cover_letter = cover_letter_task.run(cv_json, job)

    # Sauvegarde en PDF
    os.makedirs("./exports", exist_ok=True)
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Arial", size=12)
    # ✅ Conversion texte pour éviter les erreurs Unicode
    safe_text = cover_letter.encode("latin-1", "replace").decode("latin-1")
    pdf.multi_cell(0, 10, safe_text)
    pdf_file = f"generated_cover_letter_{job_id}.pdf"
    pdf.output(f"./exports/{pdf_file}")

    return {
        "cover_letter": cover_letter,
        "pdf_path": f"/exports/{pdf_file}",
        "message": "Cover letter generated successfully from job offer."
    }


# ✅ Parser un fichier JSON contenant plusieurs jobs
@router.post("/parse")
async def parse_job(job_file: UploadFile = File(...)):
    """
    Parse a JSON file containing one or more job descriptions.
    """
    if job_file.content_type != "application/json":
        raise HTTPException(status_code=400, detail="Job file must be a JSON file.")
    
    job_bytes = await job_file.read()
    if not job_bytes:
        raise HTTPException(status_code=400, detail="Uploaded job file is empty.")
    
    try:
        jobs_list = json.loads(job_bytes.decode("utf-8"))
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=400, detail=f"Invalid JSON format: {str(e)}")
    
    if not isinstance(jobs_list, list):
        jobs_list = [jobs_list]
    
    parsed_jobs = job_task.run_from_list(jobs_list)
    return parsed_jobs
