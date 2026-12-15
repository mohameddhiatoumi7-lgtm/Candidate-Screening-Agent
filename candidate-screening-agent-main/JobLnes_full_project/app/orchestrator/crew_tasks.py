from crewai import Task
from typing import List, Dict, Optional
from pymongo import MongoClient
from bson.objectid import ObjectId
import re
import numpy as np
import faiss
from app.core.config import GOOGLE_GENAI_API_KEY
from app.core.database import db
from app.agents.ranking_agent import RankingAgent

# Helper to convert MongoDB documents and other non-JSON-serializable types to JSON-serializable structures
def to_serializable(obj):
    """Recursively convert common non-serializable objects (ObjectId, numpy types, arrays) to Python primitives."""
    try:
        # Local imports to avoid adding top-level heavy deps when this module is imported in other contexts
        import numpy as _np
    except Exception:
        _np = None

    # ObjectId -> str
    if isinstance(obj, ObjectId):
        return str(obj)

    # numpy scalar -> python scalar
    if _np is not None and isinstance(obj, _np.generic):
        try:
            return obj.item()
        except Exception:
            return float(obj)

    # numpy arrays -> lists
    if _np is not None and isinstance(obj, _np.ndarray):
        return obj.tolist()

    # bytes -> decode
    if isinstance(obj, (bytes, bytearray)):
        try:
            return obj.decode()
        except Exception:
            return str(obj)

    # dict -> recurse
    if isinstance(obj, dict):
        return {k: to_serializable(v) for k, v in obj.items()}

    # list/tuple/set -> recurse
    if isinstance(obj, (list, tuple, set)):
        return [to_serializable(v) for v in obj]

    # basic types
    if isinstance(obj, (str, int, float, bool)) or obj is None:
        return obj

    # fallback: try to stringify
    try:
        return str(obj)
    except Exception:
        return repr(obj)

# Import des agents
from app.agents.cv_parser import CVParserAgent
from app.agents.job_parser import JobParserAgent
from app.agents.cv_embedding import CvEmbeddingAgent
from app.agents.job_embedding import JobEmbeddingAgent
from app.agents.cover_letter import CoverLetterAgent
from app.agents.career_path import CareerPathAgent
from app.agents.career_booster import CareerBoosterAgent
from app.agents.market_trends import MarketTrendsAgent
from app.agents.learning_path import LearningPathAgent
from app.agents.motivation import MotivationAgent


# ==========================================================
# =================== TASKS DE BASE ========================
# ==========================================================

class CVParserTask(Task):
    description: str = "Parse candidate CV text into structured JSON"
    expected_output: dict = {"type": "json"}

    def run(self, cv_text: str) -> dict:
        agent = CVParserAgent(GOOGLE_GENAI_API_KEY)
        return agent.parse_cv(cv_text)


class JobParserTask(Task):
    description: str = "Parse job description(s) into structured JSON"
    expected_output: dict = {"type": "json"}

    def run(self, job_text: str) -> dict:
        agent = JobParserAgent(GOOGLE_GENAI_API_KEY)
        return agent.parse_job(job_text)

    def run_from_list(self, jobs_list: List[Dict]) -> List[Dict]:
        agent = JobParserAgent(GOOGLE_GENAI_API_KEY)
        parsed_jobs = []
        for job in jobs_list:
            description = job.get("description", "")
            parsed_job = agent.parse_job(description)
            parsed_job["title"] = parsed_job.get("title") or job.get("title", "")
            parsed_job["company"] = parsed_job.get("company") or job.get("companyName", "")
            parsed_job["location"] = parsed_job.get("location") or job.get("location", "")
            parsed_job["domain"] = parsed_job.get("domain") or job.get("sector", "Unknown")
            parsed_job["employment_type"] = parsed_job.get("employment_type") or job.get("contractType", "")
            parsed_job["experience_required"] = parsed_job.get("experience_required") or job.get("experienceLevel", "")
            parsed_job["description"] = parsed_job.get("description") or description
            parsed_job["benefits"] = parsed_job.get("benefits") or job.get("benefits", [])
            parsed_jobs.append(parsed_job)
        return parsed_jobs


class CoverLetterTask(Task):
    description: str = "Generate a cover letter based on CV and job"
    expected_output: dict = {"type": "text"}

    def run(self, cv_json: dict, job_json: dict) -> str:
        agent = CoverLetterAgent(GOOGLE_GENAI_API_KEY)
        return agent.generate_letter(cv_json, job_json)


class CvEmbeddingTask(Task):
    description: str = "Process parsed CV JSON to create an embedding-ready corpus."
    expected_output: dict = {"type": "json"}

    def run(self, cv_data: dict) -> dict:
        agent = CvEmbeddingAgent()
        return agent.process_cv_json(cv_data)


class JobEmbeddingTask(Task):
    description: str = "Process parsed job JSON to create an embedding-ready corpus."
    expected_output: dict = {"type": "json"}

    def run(self, job_data: dict) -> dict:
        agent = JobEmbeddingAgent(model="gemini-2.5-pro")
        return agent.process_job_json(job_data)


class CareerPathTask(Task):
    description: str = "Generate personalized career path suggestions for a candidate"
    expected_output: dict = {"type": "json"}

    def run(self, cv_json: dict, difficulty: str = "moyen") -> dict:
        agent = CareerPathAgent(GOOGLE_GENAI_API_KEY)
        return agent.generate_career_path(cv_json, difficulty=difficulty)


class CareerBoosterTask:
    def __init__(self, api_key=None):
        if api_key is None:
            api_key = GOOGLE_GENAI_API_KEY
        self.cv_parser = CVParserAgent(api_key)
        self.market_trends = MarketTrendsAgent(api_key)
        self.career_booster = CareerBoosterAgent(api_key)
        self.learning_path = LearningPathAgent(api_key)
        self.motivation = MotivationAgent(api_key)

    def run(self, cv_json, aspirations):
        parsed_cv = cv_json
        market_info = self.market_trends.analyze(aspirations)
        gaps = self.career_booster.gap_analysis(parsed_cv, aspirations, market_info)
        learning = self.learning_path.recommend(gaps)
        motivation_msg = self.motivation.generate(parsed_cv, aspirations)
        plan = self.career_booster.generate_plan(parsed_cv, aspirations, market_info, gaps)
        return {
            "plan": plan,
            "learning": learning,
            "motivation": motivation_msg,
            "market_info": market_info,
            "gaps": gaps
        }


# ==========================================================
# =================== TASK VECTORIEL FAISS =================
# ==========================================================

class MatcherVectorTask:
    """
    Compare les embeddings des jobs et des CVs via FAISS
    Retourne les top correspondances selon le job_id ou cv_id
    """

    def __init__(self, top_n: int = 5):
        self.top_n = top_n
        self.client = MongoClient("mongodb://localhost:27017")
        self.db = self.client["joblens_db"]

        # Charger tous les CVs et jobs existants
        self.cv_ids, self.cv_vectors = self._load_embeddings("cv_embeddings_from_corpus", "cv_id")
        self.cv_index = self._build_faiss_index(self.cv_vectors)

        self.job_ids, self.job_vectors = self._load_embeddings("job_embeddings_from_corpus", "job_id")
        self.job_index = self._build_faiss_index(self.job_vectors)

    def _load_embeddings(self, collection_name: str, id_field: str):
        docs = list(self.db[collection_name].find({}))
        if not docs:
            return [], np.zeros((0, 384), dtype="float32")
        ids = [str(doc.get(id_field) or doc.get("job_offer_id") or doc.get("_id")) for doc in docs]
        vectors = [doc["embedding_vector"] for doc in docs if "embedding_vector" in doc]
        return ids, np.array(vectors, dtype="float32")

    def _build_faiss_index(self, vectors: np.ndarray):
        if vectors.size == 0:
            return faiss.IndexFlatIP(384)
        faiss.normalize_L2(vectors)
        dim = vectors.shape[1]
        index = faiss.IndexFlatIP(dim)
        index.add(vectors)
        return index

    def run(self, job_id: Optional[str] = None, cv_id: Optional[str] = None, candidate_name: Optional[str] = None) -> dict:
        if job_id:
            # Construire plusieurs formes possibles de l'id pour matcher
            or_clauses = [{"job_id": job_id}, {"job_offer_id": job_id}]
            # Si la valeur fournie est une hex ObjectId, ajouter la forme ObjectId(...) aussi
            try:
                obj = ObjectId(job_id)
            except Exception:
                obj = None
            if obj is not None:
                or_clauses.extend([{"_id": obj}, {"job_id": obj}, {"job_offer_id": obj}])

        elif cv_id or candidate_name:
            # Construire la requête pour trouver le CV
            query = {}
            if cv_id:
                # Chercher par cv_id
                or_clauses = [{"cv_id": cv_id}]
                try:
                    obj = ObjectId(cv_id)
                    or_clauses.extend([{"_id": obj}, {"cv_id": obj}])
                except Exception:
                    pass
                query = {"$or": or_clauses}
            elif candidate_name:
                # Chercher par nom du candidat
                try:
                    name_regex = re.compile(re.escape(candidate_name), re.IGNORECASE)
                except Exception:
                    name_regex = re.compile(candidate_name, re.IGNORECASE)
                
                # D'après les exemples, le nom est toujours dans personal_info.name
                query = {"personal_info.name": {"$regex": name_regex}}
            
            # Chercher d'abord dans cv_parsed
            cv_doc = self.db["cv_parsed"].find_one(query)
            
            # Si pas trouvé, chercher dans cv_embedding_db
            if not cv_doc and candidate_name:
                cv_doc = self.db["cv_embedding_db"].find_one(query)
            
            # Si trouvé, chercher le document d'embedding correspondant
            if cv_doc:
                cv_id = str(cv_doc["_id"])
                cv_embedding = self.db["cv_embeddings_from_corpus"].find_one({"cv_id": cv_id}) or \
                             self.db["cv_embeddings_from_corpus"].find_one({"cv_id": ObjectId(cv_id)})
                
                # Récupérer tous les jobs disponibles
                jobs = list(self.db["job_offers"].find({}))
                
                # Utiliser notre RankingAgent pour analyser et classer les jobs
                matches = self.ranking_agent.rank_jobs(cv_doc, jobs, self.top_n)
                
                return to_serializable({
                    "success": True,
                    "matches": matches,
                    "cv_id": cv_id,
                    "candidate_name": cv_doc.get("personal_info", {}).get("name", candidate_name)
                })
                
            return {
                "success": False,
                "error": f"CV not found or no embedding available for cv_id: {cv_id}" if cv_id else f"Candidate not found with name: {candidate_name}"
            }

            # Chercher le job dans les offres
            job_doc = self.db["job_offers"].find_one({"$or": or_clauses})
            if not job_doc:
                return {"error": f"Job {job_id} non trouvé"}

            # Récupérer tous les CVs disponibles
            candidates = list(self.db["cv_parsed"].find({}))
            
            # Utiliser notre RankingAgent pour analyser et classer les candidats
            matches = self.ranking_agent.rank_candidates(job_doc, candidates, self.top_n)
            
            return to_serializable({
                "success": True,
                "matches": matches,
                "job_id": job_id,
                "job_title": job_doc.get("title", "")
            })

        elif cv_id:
            or_clauses = [{"cv_id": cv_id}, {"parsed_cv_id": cv_id}]
            try:
                obj = ObjectId(cv_id)
            except Exception:
                obj = None
            if obj is not None:
                or_clauses.extend([{"_id": obj}, {"cv_id": obj}, {"parsed_cv_id": obj}])

            cv_doc = self.db["cv_embeddings_from_corpus"].find_one({"$or": or_clauses})
            if not cv_doc:
                return {"error": f"CV {cv_id} non trouvé"}

            cv_vector = np.array([cv_doc["embedding_vector"]], dtype="float32")
            faiss.normalize_L2(cv_vector)
            sims, idxs = self.job_index.search(cv_vector, self.top_n)

            top_jobs = [
                {"job_id": self.job_ids[idx], "score": float(score)}
                for idx, score in zip(idxs[0], sims[0])
                if idx < len(self.job_ids)
            ]
            return to_serializable({"cv_id": cv_id, "top_jobs": top_jobs})

        else:
            return {"error": "Veuillez fournir un job_id ou un cv_id"}


# ==========================================================
# =================== ASYNC WORKFLOWS ======================
# ==========================================================

async def job_offer_parse_and_embed_task(job_offer_data: dict):
    job_offers_collection = db["job_offers"]
    job_embeddings_collection = db["job_embeddings"]

    job_offer_insert_result = await job_offers_collection.insert_one(job_offer_data)
    job_offer_id = job_offer_insert_result.inserted_id

    embedding_agent = JobEmbeddingAgent()
    embedding_result = embedding_agent.process_job_json(job_offer_data)

    embedding_doc = {
        "job_offer_id": job_offer_id,
        "embedding_ready_corpus": embedding_result.get("embedding_ready_corpus"),
        "structured_extraction": embedding_result.get("structured_extraction"),
        "original_json": embedding_result.get("original_json"),
    }
    embedding_insert_result = await job_embeddings_collection.insert_one(embedding_doc)
    embedding_id = embedding_insert_result.inserted_id

    return {
        "job_offer_id": str(job_offer_id),
        "embedding_id": str(embedding_id),
        "embedding_result": embedding_result
    }


async def cv_parse_and_embed_task(cv_text: str):
    parser_agent = CVParserAgent(api_key=GOOGLE_GENAI_API_KEY)
    parsed_cv = parser_agent.parse_cv(cv_text)
    parsed_cv_id = await db["parsed_cvs"].insert_one(parsed_cv)

    embedding_agent = CvEmbeddingAgent(api_key=GOOGLE_GENAI_API_KEY)
    embedding_result = embedding_agent.process_cv_json(parsed_cv)
    embedding_id = await db["cv_embedding_db"].insert_one(embedding_result)

    return {
        "parsed_cv_id": str(parsed_cv_id.inserted_id),
        "embedding_id": str(embedding_id.inserted_id),
        "parsed_cv": parsed_cv,
        "embedding": embedding_result,
        "message": "CV traité et stocké avec succès."
    }
