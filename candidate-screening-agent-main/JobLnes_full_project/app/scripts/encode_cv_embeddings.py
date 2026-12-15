import asyncio
from sentence_transformers import SentenceTransformer
from pymongo import MongoClient

async def main():
    # Connexion à MongoDB
    client = MongoClient()
    db_instance = client["joblens_db"]
    source_collection = db_instance["cv_embedding_db"]
    embedding_collection = db_instance["cv_embeddings_vectors"]  # Nouvelle collection pour les embeddings CV

    # Charger tous les documents à encoder
    docs = list(source_collection.find({}))
    print(f"Nombre de CV à encoder : {len(docs)}")

    # Initialiser le modèle d'embedding
    embedder = SentenceTransformer("all-MiniLM-L6-v2")

    for doc in docs:
        doc_id = str(doc.get("_id", ""))
        embedding_text = doc.get('embedding')
        if not isinstance(embedding_text, str):
            print(f"Document {doc_id} a un champ 'embedding' non valide ({embedding_text}), ignoré.")
            continue
        if not embedding_text:
            print(f"Document {doc_id} n'a pas de champ 'embedding', ignoré.")
            continue
        vector = embedder.encode(embedding_text)
        embedding_doc = {
            "source_id": doc_id,
            "embedding": vector.tolist(),
            "raw_text": embedding_text
        }
        embedding_collection.insert_one(embedding_doc)
        print(f"Embedding ajouté pour CV {doc_id}")

    print("Encodage des embeddings CV terminé.")

if __name__ == "__main__":
    asyncio.run(main())