from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from app.core.config import MONGO_URI, MONGO_DB_NAME

# Crée la connexion globale Mongo
client = AsyncIOMotorClient(MONGO_URI)
db = client[MONGO_DB_NAME]

# Helper pour convertir ObjectId → str
def obj_id_to_str(data):
    if isinstance(data, list):
        return [obj_id_to_str(item) for item in data]
    if isinstance(data, dict):
        return {k: obj_id_to_str(v) for k, v in data.items()}
    if isinstance(data, ObjectId):
        return str(data)
    return data

async def add_feedback(feedback_data: dict) -> dict:
    """
    Inserts feedback data into the 'feedback' collection.
    """
    feedback_collection = db["feedback"]
    result = await feedback_collection.insert_one(feedback_data)
    return {"id": str(result.inserted_id)}

