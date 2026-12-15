
from fastapi import APIRouter, HTTPException
from app.schemas.feedback_schema import Feedback
from app.core.database import add_feedback

router = APIRouter()

@router.post("/feedback", status_code=201)
async def submit_feedback(feedback: Feedback):
    """
    Receives feedback from a user and stores it.
    """
    try:
        result = await add_feedback(feedback.dict())
        return {"message": "Feedback submitted successfully", "feedback_id": result['id']}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

