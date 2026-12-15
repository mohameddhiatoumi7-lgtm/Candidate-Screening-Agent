# diagnostics/find_job_title.py
from pymongo import MongoClient
from bson import ObjectId
import re
import pprint

TITLE = "Recruiter (contract)"  # remplacez si besoin

client = MongoClient("mongodb://localhost:27017")
db = client["joblens_db"]

collections_to_check = [
    "job_offers",
    "job_parsed",
    "job_embeddings",
    "job_embeddings_from_corpus",
    "job_embeddings_vectors",
]

def print_doc_summary(coll_name, doc):
    pp = pprint.PrettyPrinter(indent=2)
    print(f"\n--- Collection: {coll_name} ---")
    print(" _id:", doc.get("_id"), type(doc.get("_id")))
    # common fields
    for f in ["job_id", "job_offer_id", "title", "embedding_ready_corpus"]:
        if f in doc:
            print(f" {f}: ", doc.get(f))
    # nested checks
    orig = doc.get("original_json")
    if isinstance(orig, dict):
        print(" original_json.title:", orig.get("title"))
    se = doc.get("structured_extraction")
    if isinstance(se, dict):
        print(" structured_extraction.title:", se.get("title"))
    # If there's embedding_vector, print its length
    if "embedding_vector" in doc:
        v = doc.get("embedding_vector")
        try:
            print(" embedding_vector length:", len(v))
        except Exception:
            print(" embedding_vector (type):", type(v))
    pp.pprint(doc)

# build a regex (case-insensitive, exact or partial)
regex = re.compile(re.escape(TITLE), re.IGNORECASE)

found_any = False
for coll_name in collections_to_check:
    coll = db[coll_name]
    # Try queries on several fields
    queries = [
        {"title": {"$regex": regex}},
        {"original_json.title": {"$regex": regex}},
        {"structured_extraction.title": {"$regex": regex}},
        {"embedding_ready_corpus": {"$regex": regex}},
        {"description": {"$regex": regex}},
    ]
    for q in queries:
        try:
            doc = coll.find_one(q)
        except Exception as e:
            # If the query fails (field path not indexable), skip
            doc = None
        if doc:
            found_any = True
            print_doc_summary(coll_name, doc)

if not found_any:
    print("Aucun document trouvé avec ce titre dans les collections listées.")
    print("Vous pouvez aussi essayer d'augmenter la liste de collections ou vérifier l'orthographe exacte.")