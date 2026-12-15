from pymongo import MongoClient
import numpy as np
import faiss
from typing import Optional
from bson.objectid import ObjectId

# Configuration
MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "joblens_db"
CV_EMBED_COLLECTION = "cv_embeddings_from_corpus"
JOB_EMBED_COLLECTION = "job_embeddings_from_corpus"
TOP_N_DEFAULT = 5


class MatcherVectorTask:
    """
    Classe pour matcher CVs et Jobs via embeddings FAISS.
    """

    def __init__(self, top_n: int = TOP_N_DEFAULT):
        self.top_n = top_n

        # Connexion Mongo
        self.client = MongoClient(MONGO_URI)
        self.db = self.client[DB_NAME]

        # Charger embeddings
        self.cv_ids, self.cv_vectors = self._load_embeddings(CV_EMBED_COLLECTION, "cv_id")
        self.cv_index = self._build_faiss_index(self.cv_vectors)

        self.job_ids, self.job_vectors = self._load_embeddings(JOB_EMBED_COLLECTION, "job_id")
        self.job_index = self._build_faiss_index(self.job_vectors)

    def _load_embeddings(self, collection_name: str, id_field: str):
        collection = self.db[collection_name]
        docs = list(collection.find({}))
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

    def run(self, job_offer_id: Optional[str] = None, cv_id: Optional[str] = None):
        """
        Si job_offer_id fourni -> retourne Top N CVs pour ce job
        Si cv_id fourni -> retourne Top N jobs pour ce CV
        """
        if job_offer_id:
            or_clauses = [{"job_id": job_offer_id}, {"job_offer_id": job_offer_id}]
            try:
                obj = ObjectId(job_offer_id)
            except Exception:
                obj = None
            if obj is not None:
                or_clauses.extend([{"_id": obj}, {"job_id": obj}, {"job_offer_id": obj}])

            job_doc = self.db[JOB_EMBED_COLLECTION].find_one({"$or": or_clauses})
            if not job_doc:
                return {"error": f"Job {job_offer_id} non trouvé"}

            job_vector = np.array([job_doc["embedding_vector"]], dtype="float32")
            faiss.normalize_L2(job_vector)
            sims, idxs = self.cv_index.search(job_vector, self.top_n)

            top_candidates = [
                {"cv_id": self.cv_ids[idx], "score": float(score)}
                for idx, score in zip(idxs[0], sims[0])
            ]
            return {"job_id": job_offer_id, "top_candidates": top_candidates}

        elif cv_id:
            or_clauses = [{"cv_id": cv_id}, {"parsed_cv_id": cv_id}]
            try:
                obj = ObjectId(cv_id)
            except Exception:
                obj = None
            if obj is not None:
                or_clauses.extend([{"_id": obj}, {"cv_id": obj}, {"parsed_cv_id": obj}])

            cv_doc = self.db[CV_EMBED_COLLECTION].find_one({"$or": or_clauses})
            if not cv_doc:
                return {"error": f"CV {cv_id} non trouvé"}

            cv_vector = np.array([cv_doc["embedding_vector"]], dtype="float32")
            faiss.normalize_L2(cv_vector)
            sims, idxs = self.job_index.search(cv_vector, self.top_n)

            top_jobs = [
                {"job_id": self.job_ids[idx], "score": float(score)}
                for idx, score in zip(idxs[0], sims[0])
            ]
            return {"cv_id": cv_id, "top_jobs": top_jobs}

        else:
            return {"error": "Vous devez fournir job_offer_id ou cv_id"}
