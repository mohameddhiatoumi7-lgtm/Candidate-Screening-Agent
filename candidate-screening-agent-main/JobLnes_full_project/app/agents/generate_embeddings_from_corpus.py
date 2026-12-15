from pymongo import MongoClient
from sentence_transformers import SentenceTransformer
from tqdm import tqdm

# ===========================
# ⚙️ CONFIGURATION
# ===========================
MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "joblens_db"

CV_CORPUS_COLLECTION = "cv_embedding_db"          # <- la collection où tu as le champ "embedding"
JOB_CORPUS_COLLECTION = "job_embeddings"        # <- la collection où tu as "embedding_ready_corpus"
CV_EMBED_COLLECTION = "cv_embeddings_from_corpus"
JOB_EMBED_COLLECTION = "job_embeddings_from_corpus"


# ===========================
# 🧩 FONCTIONS PRINCIPALES
# ===========================
def generate_cv_embeddings(model, db):
    """Génère et stocke les embeddings des CVs"""
    cv_corpus_col = db[CV_CORPUS_COLLECTION]
    cv_embed_col = db[CV_EMBED_COLLECTION]

    print("🔹 Génération des embeddings CVs à partir du corpus existant...")
    for doc in tqdm(cv_corpus_col.find()):
        text = doc.get("embedding", "")
        if not text.strip():
            continue

        vector = model.encode(text, normalize_embeddings=True).tolist()
        cv_embed_col.update_one(
            {"cv_id": doc["_id"]},
            {
                "$set": {
                    "cv_id": doc["_id"],
                    "file_name": doc.get("file_name", ""),
                    "personal_info": doc.get("personal_info", {}),
                    "embedding_vector": vector,
                }
            },
            upsert=True,
        )

    print("✅ Embeddings CVs générés et stockés.")


def generate_job_embeddings(model, db):
    """Génère et stocke les embeddings des offres d’emploi"""
    job_corpus_col = db[JOB_CORPUS_COLLECTION]
    job_embed_col = db[JOB_EMBED_COLLECTION]

    print("🔹 Génération des embeddings Jobs à partir du corpus existant...")
    for job in tqdm(job_corpus_col.find()):
        text = job.get("embedding_ready_corpus", "")
        if not text.strip():
            continue

        vector = model.encode(text, normalize_embeddings=True).tolist()
        job_embed_col.update_one(
            {"job_id": job["_id"]},
            {
                "$set": {
                    "job_id": job["_id"],
                    "job_offer_id": job.get("job_offer_id"),
                    "embedding_vector": vector,
                }
            },
            upsert=True,
        )

    print("✅ Embeddings Jobs générés et stockés avec succès.")


# ===========================
# 🚀 MAIN
# ===========================
def main():
    print("🚀 Initialisation du modèle et de la base MongoDB...")

    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    model = SentenceTransformer("all-MiniLM-L6-v2")

    print("✅ Connexion MongoDB établie.")
    print("✅ Modèle SentenceTransformer chargé.")

    generate_cv_embeddings(model, db)
    generate_job_embeddings(model, db)

    print("🎉 Toutes les embeddings (CVs + Jobs) ont été générées et sauvegardées avec succès.")


if __name__ == "__main__":
    main()
