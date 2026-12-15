from pymongo import MongoClient
import re
from bson import ObjectId

# Connexion à MongoDB
client = MongoClient("mongodb://localhost:27017")
db = client["joblens_db"]

def test_name_search():
    # Nom à chercher
    name = "Toumi Mohamed Dhia"
    print(f"\nRecherche du nom: {name}")
    print("-" * 50)

    # Test différentes variantes de recherche
    queries = [
        # 1. Recherche exacte
        {"personal_info.name": name},
        
        # 2. Recherche insensible à la casse
        {"personal_info.name": re.compile(name, re.IGNORECASE)},
        
        # 3. Recherche avec échappement des caractères spéciaux
        {"personal_info.name": re.compile(re.escape(name), re.IGNORECASE)},
        
        # 4. Recherche partielle (contient)
        {"personal_info.name": {"$regex": f".*{re.escape(name)}.*", "$options": "i"}},
        
        # 5. Recherche par mots
        {"personal_info.name": {"$regex": "|".join(map(re.escape, name.split())), "$options": "i"}}
    ]

    # Tester chaque requête sur cv_parsed
    print("\nRecherche dans cv_parsed:")
    print("-" * 50)
    for i, query in enumerate(queries, 1):
        print(f"\nTest {i}:")
        print("Query:", query)
        results = list(db.cv_parsed.find(query))
        print(f"Found {len(results)} documents")
        for doc in results:
            print(f"-> {doc['personal_info'].get('name', 'No name')}")
            if '_id' in doc:
                print(f"   ID: {doc['_id']}")

    # Même chose pour cv_embedding_db
    print("\nRecherche dans cv_embedding_db:")
    print("-" * 50)
    for i, query in enumerate(queries, 1):
        print(f"\nTest {i}:")
        print("Query:", query)
        results = list(db.cv_embedding_db.find(query))
        print(f"Found {len(results)} documents")
        for doc in results:
            print(f"-> {doc['personal_info'].get('name', 'No name')}")
            if '_id' in doc:
                print(f"   ID: {doc['_id']}")

    # Afficher tous les noms existants dans cv_parsed
    print("\nTous les noms existants dans cv_parsed:")
    print("-" * 50)
    for doc in db.cv_parsed.find({}, {"personal_info.name": 1}):
        if "personal_info" in doc and "name" in doc["personal_info"]:
            print(f"- {doc['personal_info']['name']}")
            if '_id' in doc:
                print(f"  ID: {doc['_id']}")

    # Afficher tous les noms dans cv_embedding_db
    print("\nTous les noms existants dans cv_embedding_db:")
    print("-" * 50)
    for doc in db.cv_embedding_db.find({}, {"personal_info.name": 1}):
        if "personal_info" in doc and "name" in doc["personal_info"]:
            print(f"- {doc['personal_info']['name']}")
            if '_id' in doc:
                print(f"  ID: {doc['_id']}")

if __name__ == "__main__":
    test_name_search()