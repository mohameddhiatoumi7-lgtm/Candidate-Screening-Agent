# app/routes/workflow_routes.py
from fastapi import APIRouter, UploadFile, File
from app.agents.cv_parser import CVParserAgent
from app.agents.cv_embedding import CvEmbeddingAgent
from app.core.database import db
from app.core.config import GOOGLE_GENAI_API_KEY
from pydantic import BaseModel
import json
# from app.orchestrator.crew_workflow import run_workflow
from pdfminer.high_level import extract_text

router = APIRouter()

@router.post("/upload_cv")
async def upload_cv(cv_file: UploadFile = File(...)):
    # Vérifier le type de fichier
    if cv_file.content_type != "application/pdf":
        return {"error": "Le CV doit être au format PDF."}
    
    # Extraire le texte du CV en mémoire
    cv_text = extract_text(cv_file.file)

    # --- Agent de parsing ---
    parser_agent = CVParserAgent(api_key=GOOGLE_GENAI_API_KEY)
    parsed_cv = parser_agent.parse_cv(cv_text)
    # Stocker le résultat du parsing dans MongoDB
    parsed_cv_id = await db["parsed_cvs"].insert_one(parsed_cv)

    # --- Agent d'embedding ---
    embedding_agent = CvEmbeddingAgent()
    embedding_result = embedding_agent.process_cv_json(parsed_cv)
    # Stocker l'embedding dans MongoDB
    embedding_id = await db["cv_embeddings"].insert_one(embedding_result)

    # Convert ObjectId to string for JSON serialization
    parsed_cv['_id'] = str(parsed_cv_id.inserted_id)

    return {
        "parsed_cv_id": str(parsed_cv_id.inserted_id),
        "embedding_id": str(embedding_id.inserted_id),
        "parsed_cv": parsed_cv,
        "embedding_ready_corpus": embedding_result.get('embedding_ready_corpus'),
        "message": "CV traité et stocké avec succès."
    }