# from fastapi import APIRouter, UploadFile, File, HTTPException
# from fastapi.responses import StreamingResponse
# import json
# from io import BytesIO
# from fpdf import FPDF
# from app.orchestrator.crew_tasks import CoverLetterTask

# router = APIRouter(prefix="/cover_letter", tags=["Cover Letter"])

# cover_letter_task = CoverLetterTask()

# @router.post("/generate_pdf")
# async def generate_cover_letter_pdf(
#     cv_file: UploadFile = File(...),
#     job_file: UploadFile = File(...)
# ):
#     """
#     Génère une lettre de motivation professionnelle en PDF à partir de fichiers JSON pour le CV et le job.
#     """
#     if cv_file.content_type != "application/json" or job_file.content_type != "application/json":
#         raise HTTPException(status_code=400, detail="Both files must be JSON")

#     try:
#         cv_json = json.loads(await cv_file.read())
#         job_json = json.loads(await job_file.read())

#         cover_letter_text = cover_letter_task.run(cv_json, job_json)

#         # Créer le PDF
#         pdf = FPDF()
#         pdf.add_page()
#         pdf.set_auto_page_break(auto=True, margin=15)
#         pdf.set_font("Arial", size=12)
#         for line in cover_letter_text.split("\n"):
#             pdf.multi_cell(0, 8, line)
#             pdf.ln(1)

#         # Utiliser dest='S' pour récupérer le PDF en binaire
#         pdf_bytes = pdf.output(dest='S').encode('latin1')

#         # Mettre dans un buffer
#         pdf_buffer = BytesIO(pdf_bytes)

#         return StreamingResponse(
#             pdf_buffer,
#             media_type="application/pdf",
#             headers={"Content-Disposition": 'attachment; filename="cover_letter.pdf"'}
#         )

#     except json.JSONDecodeError:
#         raise HTTPException(status_code=400, detail="Invalid JSON in one of the files")
















from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import StreamingResponse
import json
from io import BytesIO, TextIOWrapper
from fpdf import FPDF
from app.orchestrator.crew_tasks import CoverLetterTask

router = APIRouter(prefix="/cover_letter", tags=["Cover Letter"])

cover_letter_task = CoverLetterTask()

@router.post("/generate_pdf")
async def generate_cover_letter_pdf(
    cv_file: UploadFile = File(...),
    job_file: UploadFile = File(...)
):
    """
    Génère une lettre de motivation professionnelle en PDF à partir de fichiers JSON pour le CV et le poste.
    """
    if cv_file.content_type != "application/json" or job_file.content_type != "application/json":
        raise HTTPException(status_code=400, detail="Both files must be JSON")

    try:
        # Lecture et parsing des fichiers avec encodage utf-8
        cv_bytes = await cv_file.read()
        job_bytes = await job_file.read()
        cv_json = json.loads(cv_bytes.decode("utf-8"))
        job_json = json.loads(job_bytes.decode("utf-8"))

        # Génération du texte via ton orchestrateur
        cover_letter_text = cover_letter_task.run(cv_json, job_json)

        # Création du PDF formaté
        pdf = FPDF()
        pdf.add_page()
        pdf.set_auto_page_break(auto=True, margin=15)
        pdf.set_font("Arial", size=12)

        # Gestion propre du texte (paragraphes)
        for paragraph in cover_letter_text.split("\n\n"):
            pdf.multi_cell(0, 8, paragraph.strip())
            pdf.ln(6)

        # Export du PDF
        pdf_bytes = pdf.output(dest="S").encode("latin1")
        pdf_buffer = BytesIO(pdf_bytes)

        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": 'attachment; filename="cover_letter.pdf"'
            },
        )

    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON in one of the files")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))