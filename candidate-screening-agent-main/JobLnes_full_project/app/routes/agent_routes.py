# # app/routes/agent_routes.py
# from fastapi import APIRouter, UploadFile, File, Body, HTTPException
# from pydantic import BaseModel
# from typing import Any
# from app.orchestrator.crew_tasks import (
#     CVParserTask,
#     JobParserTask,
#     MatcherTask,
#     InterviewTask,
#     CoverLetterTask,
# )
# from pdfminer.high_level import extract_text
# import json

# router = APIRouter()

# cv_task = CVParserTask()
# job_task = JobParserTask()
# matcher_task = MatcherTask()
# interview_task = InterviewTask()
# cover_letter_task = CoverLetterTask()


# class CVInput(BaseModel):
#     cv_text: str


# class MatchInput(BaseModel):
#     cv_json: Any
#     job_json: Any


# @router.post("/cv_parser")
# async def parse_cv(cv_file: UploadFile = File(...)):
#     """
#     Parses a CV PDF file and returns structured JSON data.
#     """
#     if cv_file.content_type != "application/pdf":
#         raise HTTPException(status_code=400, detail="CV must be a PDF file.")
    
#     cv_bytes = await cv_file.read()
#     if not cv_bytes:
#         raise HTTPException(status_code=400, detail="Uploaded CV file is empty.")
    
#     with open("temp_cv.pdf", "wb") as f:
#         f.write(cv_bytes)
    
#     cv_text = extract_text("temp_cv.pdf")
#     cv_data = cv_task.run(cv_text)
#     return cv_data


# @router.post("/job_parser")
# async def parse_job(job_file: UploadFile = File(...)):
#     """
#     Parses a JSON file containing one or multiple job descriptions.
#     """
#     if job_file.content_type != "application/json":
#         raise HTTPException(status_code=400, detail="Job file must be a JSON file.")
    
#     job_bytes = await job_file.read()
#     if not job_bytes:
#         raise HTTPException(status_code=400, detail="Uploaded job file is empty.")
    
#     try:
#         jobs_list = json.loads(job_bytes.decode("utf-8"))
#     except json.JSONDecodeError as e:
#         raise HTTPException(status_code=400, detail=f"Invalid JSON format: {str(e)}")
    
#     # Ensure it's a list
#     if not isinstance(jobs_list, list):
#         jobs_list = [jobs_list]
    
#     parsed_jobs = job_task.run_from_list(jobs_list)
#     return parsed_jobs


# @router.post("/matcher")
# async def compute_match(data: MatchInput):
#     """
#     Computes the match between a CV and a job description.
#     """
#     match_result = matcher_task.run(data.cv_json, data.job_json)
#     return match_result


# @router.post("/interview")
# async def generate_interview_questions(data: MatchInput):
#     """
#     Generates interview questions based on a CV and a job description.
#     """
#     questions = interview_task.run(data.cv_json, data.job_json)
#     return questions


# @router.post("/cover_letter")
# async def generate_cover_letter(data: MatchInput):
#     """
#     Generates a cover letter based on a CV and a job description.
#     """
#     letter = cover_letter_task.run(data.cv_json, data.job_json)
#     return letter
