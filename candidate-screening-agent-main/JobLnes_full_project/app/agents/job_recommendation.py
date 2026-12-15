import os
from app.agents.matcher import MatcherAgent
from pymongo import MongoClient
import numpy as np

class JobRecommendationAgent:
    def __init__(self):
        api_key = os.getenv("GOOGLE_GENAI_API_KEY")
        self.matcher = MatcherAgent(api_key)
        self.client = MongoClient("mongodb://localhost:27017/")
        self.db = self.client["joblens_db"]

    async def recommend_jobs(self, cv_id, top_n=3):
        # Récupérer l'embedding du CV
        cv_doc = self.db["cv_embeddings_vectors"].find_one({"source_id": cv_id})
        if not cv_doc:
            return []
        cv_emb = np.array(cv_doc["vector"])
        # Récupérer tous les jobs et leurs embeddings
        jobs = list(self.db["job_embeddings_vectors"].find({}))
        scored_jobs = []
        for job_doc in jobs:
            job_emb = np.array(job_doc["vector"])
            score = float(np.dot(cv_emb, job_emb) / (np.linalg.norm(cv_emb) * np.linalg.norm(job_emb)))
            scored_jobs.append({
                "job_id": job_doc["source_id"],
                "score": score
            })
        scored_jobs.sort(key=lambda x: x["score"], reverse=True)
        return scored_jobs[:top_n]