import asyncio
from sentence_transformers import SentenceTransformer
from pymongo import MongoClient

async def main():
    # Connexion à MongoDB
    client = MongoClient()
    db_instance = client["joblens_db"]
    source_collection = db_instance["job_embeddings"]
    embedding_collection = db_instance["job_embeddings_vectors"]  # Nouvelle collection pour les embeddings

    # Vider la collection job_embeddings_vectors avant de commencer
    embedding_collection.delete_many({})

    # Charger tous les documents à encoder
    docs = list(source_collection.find({}))
    print(f"Nombre de documents à encoder : {len(docs)}")

    # Initialiser le modèle d'embedding
    embedder = SentenceTransformer("all-MiniLM-L6-v2")
    job_offers_collection = db_instance["job_offers"]

    for doc in docs:
        doc_id = str(doc.get("_id", ""))
        job_text = doc.get("embedding_ready_corpus")
        job_offer_id = doc.get("job_offer_id")
        if not job_text:
            print(f"Document {doc_id} n'a pas de champ 'embedding_ready_corpus', ignoré.")
            continue
        if not job_offer_id:
            print(f"Document {doc_id} n'a pas de champ 'job_offer_id', ignoré.")
            continue
        # Recherche du job_offers correspondant par l'_id
        job_offer = job_offers_collection.find_one({"_id": job_offer_id})
        if not job_offer:
            print(f"Aucune offre trouvée pour l'_id : {job_offer_id}")
            continue
        vector = embedder.encode(job_text)
        embedding_doc = {
            "source_id": doc_id,
            "embedding": vector.tolist(),
            "raw_text": job_text,
            "job_mongo_id": str(job_offer["_id"])
        }
        embedding_collection.insert_one(embedding_doc)
        print(f"Embedding ajouté pour document {doc_id} (job_mongo_id={job_offer['_id']})")

    print("Encodage des embeddings terminé.")

if __name__ == "__main__":
    asyncio.run(main())