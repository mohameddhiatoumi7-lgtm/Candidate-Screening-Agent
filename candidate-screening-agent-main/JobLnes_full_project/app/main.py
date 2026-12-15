# app/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

# Import des routes
from app.routes.workflow_routes import router as workflow_router
from app.routes.cv_routes import router as cv_router
from app.routes.job_routes import router as job_router
from app.routes.matcher_routes import router as matcher_router
from app.routes.cover_letter_routes import router as cover_letter_router
from app.routes.career_path_routes import router as career_path_router
from app.routes.job_embedding_routes import router as job_embedding_router
from app.routes.feedback_routes import router as feedback_router
from app.routes.user_routes import router as user_router
from app.routes.job_application_routes import router as job_application_router
from app.routes.recruiter_dashboard_routes import router as recruiter_dashboard_router
app = FastAPI(title="Recrutement Intelligent 🚀", version="1.0.0")

# --- Middleware CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Inclusion des routes ---
app.include_router(workflow_router, prefix="/workflow", tags=["Workflow"])
app.include_router(cv_router, prefix="/agents/cv")
app.include_router(job_embedding_router, prefix="/agents/job_embedding")
app.include_router(cover_letter_router, prefix="/agents/cover_letter")
app.include_router(career_path_router, prefix="/agents/career_path")
app.include_router(user_router, prefix="/users")
app.include_router(job_router)
app.include_router(job_application_router)
app.include_router(matcher_router, prefix="/agents/matcher")  # ✅ route matcher
app.include_router(recruiter_dashboard_router)

# --- Rendre les fichiers PDF accessibles via URL ---
exports_dir = os.path.join(os.getcwd(), "exports")
os.makedirs(exports_dir, exist_ok=True)
app.mount("/exports", StaticFiles(directory=exports_dir), name="exports")

# --- Route racine ---
@app.get("/")
async def root():
    return {"message": "Bienvenue sur l'API Recrutement Intelligent 💼"}

# --- Lancement serveur ---
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
