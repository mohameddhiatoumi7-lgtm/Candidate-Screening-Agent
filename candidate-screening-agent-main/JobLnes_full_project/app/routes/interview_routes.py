# from fastapi import APIRouter
# from pydantic import BaseModel
# from typing import Any
# from app.orchestrator.crew_tasks import InterviewTask

# router = APIRouter(prefix="/interview", tags=["Interview"])

# interview_task = InterviewTask()

# class MatchInput(BaseModel):
#     cv_json: Any
#     job_json: Any

# @router.post("/generate")
# async def generate_interview_questions(data: MatchInput):
#     """
#     Génère des questions d’entretien basées sur un CV et une offre d’emploi.
#     """
#     return interview_task.run(data.cv_json, data.job_json)
