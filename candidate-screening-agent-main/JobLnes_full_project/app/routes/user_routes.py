from fastapi import APIRouter, HTTPException, status, Body
from typing import Annotated, Optional, Dict, Any
from bson import ObjectId
from bson.errors import InvalidId

from app.core.database import db
from app.schemas.user_schema import UserDB, UserCreate

from passlib.context import CryptContext

router = APIRouter(tags=["Users"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# --- Password Utilities ---
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)


# =============================
#       SIGNUP
# =============================
@router.post("/signup", response_model=UserDB)
async def signup(user_create: UserCreate, cv_json: Optional[Dict[str, Any]] = None):
    print("Signup request received for:", user_create.email)

    if await db.users.find_one({"email": user_create.email}):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    if user_create.role == "candidate" and not cv_json:
        raise HTTPException(status_code=400, detail="A CV is required for the candidate role.")

    user_data = {
        "full_name": user_create.full_name,
        "email": user_create.email,
        "hashed_password": get_password_hash(user_create.password),
        "role": user_create.role,
        "is_active": True,
        "cv_json": cv_json or {}
    }

    result = await db.users.insert_one(user_data)
    created_user = await db.users.find_one({"_id": result.inserted_id})
    created_user["_id"] = str(created_user["_id"])
    print("User created:", created_user)
    return created_user


# =============================
#        LOGIN
# =============================
@router.post("/login", response_model=UserDB)
async def login(form_data: Annotated[dict, Body(...)]):
    email = form_data.get('email')
    password = form_data.get('password')
    print("Login attempt for:", email)

    user = await db.users.find_one({"email": email})
    if not user or not verify_password(password, user.get("hashed_password", "")):
        print("Login failed for:", email)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    
    user["_id"] = str(user["_id"])
    print("Login successful for:", email)
    return UserDB(**user)


# =============================
#     UPDATE USER PROFILE
# =============================
@router.put("/{user_id}", response_model=UserDB)
async def update_user_profile(user_id: str, update_data: Dict[str, Any] = Body(...)):
    """
    Update user profile by user_id.
    Supports full update of cv_json including personal_info, summary, experience, education, skills, certifications, languages, projects.
    """
    print("===============================================")
    print(f"PUT request received for user_id: '{user_id}'")
    print("Update data received:", update_data)

    # Supprimer champs non modifiables
    update_data.pop("_id", None)
    update_data.pop("hashed_password", None)

    user = None
    # Essayer de chercher par ObjectId
    try:
        oid = ObjectId(user_id)
        print(f"Trying lookup with ObjectId: {oid}")
        user = await db.users.find_one({"_id": oid})
        print(f"Result of ObjectId lookup: {user}")
    except InvalidId:
        print("user_id non convertible en ObjectId")

    # Si pas trouvé, essayer comme string
    if not user:
        print("Trying lookup with string _id")
        user = await db.users.find_one({"_id": user_id})
        print(f"Result of string _id lookup: {user}")

    if not user:
        print("Utilisateur non trouvé dans la DB !")
        raise HTTPException(status_code=404, detail="User not found")

    # Mise à jour de cv_json complet
    current_cv = user.get("cv_json", {})
    updated_cv = current_cv.copy()

    # Mettre à jour seulement les champs fournis
    for key in update_data:
        if key == "cv_json" and isinstance(update_data["cv_json"], dict):
            updated_cv.update(update_data["cv_json"])
        else:
            updated_cv[key] = update_data[key]

    await db.users.update_one({"_id": user["_id"]}, {"$set": {"cv_json": updated_cv}})

    updated_user = await db.users.find_one({"_id": user["_id"]})
    updated_user["_id"] = str(updated_user["_id"])
    print(f"Utilisateur mis à jour : {updated_user}")
    print("===============================================")
    return UserDB(**updated_user)
