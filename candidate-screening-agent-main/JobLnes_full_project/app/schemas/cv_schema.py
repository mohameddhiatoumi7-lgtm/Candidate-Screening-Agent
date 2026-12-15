from pydantic import BaseModel, Field
from typing import List, Dict, Optional
from bson import ObjectId
from app.schemas.user_schema import PyObjectId

class CVSchema(BaseModel):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId
    personal_info: Dict[str, str] = {}
    summary: str = ""
    education: List[Dict[str, str]] = []
    experience: List[Dict[str, str]] = []
    skills: List[str] = []
    certifications: List[Dict[str, str]] = []
    languages: List[str] = []
    projects: List[Dict[str, str]] = []

    class Config:
        json_encoders = {ObjectId: str}
        orm_mode = True
