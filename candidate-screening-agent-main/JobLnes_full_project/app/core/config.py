# app/core/config.py
from dotenv import load_dotenv
import os

# Charge les variables d'environnement à partir du fichier .env
load_dotenv()

# Clé API Google
GOOGLE_GENAI_API_KEY = os.getenv("GOOGLE_GENAI_API_KEY", "")

# Mode de développement
DEV_MODE = os.getenv("DEV_MODE", "false").lower() in ("1", "true", "yes")

# Configuration MongoDB
MONGO_URI = "mongodb://localhost:27017/"
MONGO_DB_NAME = "joblens_db"