from pydantic import BaseModel, Field
from typing import Optional
from bson import ObjectId
from app.schemas.user_schema import PyObjectId

class JobOffer(BaseModel):
    """Defines the structure for a job offer, used for creation and retrieval."""
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    title: str
    company_name: Optional[str] = None
    location: str
    description: str
    experienceLevel: str
    workType: str
    salary: Optional[str] = None

    model_config = {
        "json_encoders": {ObjectId: str},
        "from_attributes": True,
        "populate_by_name": True,
    }