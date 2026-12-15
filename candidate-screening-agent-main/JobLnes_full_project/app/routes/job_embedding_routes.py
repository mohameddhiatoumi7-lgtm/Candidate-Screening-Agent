# app/routes/job_embedding_routes.py

from fastapi import APIRouter, HTTPException, Body
from app.orchestrator.crew_tasks import JobEmbeddingTask, job_offer_parse_and_embed_task
from app.schemas.job_schema import JobOffer # Import the new model

router = APIRouter(prefix="/job", tags=["Job Processing"])

job_embedding_task = JobEmbeddingTask()

@router.post("/embed")
async def process_job(job_offer: JobOffer):
    """
    Processes a job offer's data (especially the description) to extract key info 
    and create an embedding-ready corpus, storing both the offer and embedding in MongoDB.
    """
    if not job_input:
        raise HTTPException(status_code=400, detail="Request body cannot be empty.")
    try:
        job_data_dict = job_input.dict()
        # Appel du workflow complet (stockage + embedding)
        result = await job_offer_parse_and_embed_task(job_data_dict)
        return result
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred: {e}")