from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from pdfminer.high_level import extract_text
from app.orchestrator.crew_tasks import CVParserTask, CvEmbeddingTask
from typing import Dict, Any

router = APIRouter(tags=["CV Processing"])

# Dependency for CV parsing logic
def get_cv_parser_task():
    return CVParserTask()

# Dependency for CV embedding logic
def get_cv_embedding_task():
    return CvEmbeddingTask()

async def parse_cv_file(cv_file: UploadFile, cv_parser: CVParserTask) -> Dict[str, Any]:
    """Helper function to parse a CV file and return structured data."""
    if cv_file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="CV must be a PDF file.")
    
    try:
        cv_text = extract_text(cv_file.file)
        if not cv_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from the PDF.")

        parsed_cv_data = cv_parser.run(cv_text)
        if not parsed_cv_data or isinstance(parsed_cv_data, str):
            # Log the raw output for debugging
            print(f"Failed to parse CV text. Raw output: {parsed_cv_data}")
            raise HTTPException(status_code=500, detail="Failed to parse CV into a structured format.")
        
        return parsed_cv_data
    except Exception as e:
        # Log the error for debugging
        print(f"An unexpected error occurred during CV parsing: {e}")
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred: {e}")

@router.post("/parse", response_model=Dict[str, Any])
async def parse_cv(
    cv_file: UploadFile = File(...),
    cv_parser: CVParserTask = Depends(get_cv_parser_task)
):
    """
    Parses a PDF CV and returns the structured JSON data.
    This endpoint is for populating a user's profile form.
    """
    return await parse_cv_file(cv_file, cv_parser)

@router.post("/parse-and-embed")
async def parse_and_embed_cv(
    cv_file: UploadFile = File(...),
    cv_parser: CVParserTask = Depends(get_cv_parser_task),
    cv_embedding_task: CvEmbeddingTask = Depends(get_cv_embedding_task)
):
    """
    Parses a PDF CV, processes it for NLP, and returns data ready for embedding.
    """
    parsed_cv_data = await parse_cv_file(cv_file, cv_parser)
    
    try:
        embedding_ready_data = cv_embedding_task.run(parsed_cv_data)
        if "error" in embedding_ready_data:
            raise HTTPException(status_code=500, detail=f"Failed during the embedding preparation step: {embedding_ready_data.get('message')}")
        
        return embedding_ready_data
    except Exception as e:
        print(f"An unexpected error occurred during embedding preparation: {e}")
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred: {e}")