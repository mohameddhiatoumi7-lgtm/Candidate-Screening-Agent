from fastapi import APIRouter, UploadFile, File, Form
# from app.orchestrator.crew_tasks import CareerBoosterTask
import fitz  # PyMuPDF pour lire le PDF
import json

router = APIRouter()

@router.post("/career_booster/plan")
async def generate_career_booster_plan(
    cv_pdf: UploadFile = File(...),
    aspirations: str = Form(...)
):
    # Lire le PDF et extraire le texte
    pdf_bytes = await cv_pdf.read()
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    cv_text = ""
    for page in doc:
        cv_text += page.get_text()
    doc.close()

    # Aspirations sont maintenant du texte brut
    aspirations_text = aspirations

    # Utiliser le workflow existant (parsing du texte)
    booster_task = CareerBoosterTask()
    parsed_cv = booster_task.cv_parser.parse_cv(cv_text)
    result = booster_task.run(parsed_cv, aspirations_text)
    return result