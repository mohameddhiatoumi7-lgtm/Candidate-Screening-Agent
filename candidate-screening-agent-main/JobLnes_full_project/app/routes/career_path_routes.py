from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
import json
from app.orchestrator.crew_tasks import CareerPathTask

router = APIRouter(prefix="/career_path", tags=["Career Path Recommendation"])

career_task = CareerPathTask()

@router.post("/recommend")
async def generate_career_path(file: UploadFile = File(...), difficulty: str = "moyen"):
    """
    Génère des trajectoires de carrière personnalisées à partir d’un CV structuré.
    Reçoit le CV au format JSON via multipart/form-data.
    Le niveau de difficulté peut être 'facile', 'moyen', ou 'difficile'.
    """
    if file.content_type != "application/json":
        raise HTTPException(status_code=400, detail="Le fichier doit être un JSON")

    try:
        content = await file.read()
        cv_json = json.loads(content.decode("utf-8"))
        career_paths = career_task.run(cv_json, difficulty=difficulty)
        return JSONResponse(content=career_paths)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Le fichier JSON est invalide")


@router.post("/recommend")
async def recommend_career_path(cv_json: dict, difficulty: str = "moyen"):
    career_task = CareerPathTask()
    result = career_task.run(cv_json, difficulty=difficulty)
    return result