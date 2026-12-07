from fastapi import (
    APIRouter, 
    Depends,
    File,
    Header,  
    HTTPException,
    Request,
    UploadFile,
)

from pathlib import Path
from uuid import uuid4
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.database import get_db
from app.schemas.token import Token, RefreshTokenRequest
from app.schemas.user import UserCreate, LoginRequest, UserRead, UserUpdate
from app.services.user import (authenticate_user, create_user, delete_user, issue_access_token, update_user)
from app.core.auth import decode_refresh_token
from app.models.user import User

router = APIRouter()

UPLOAD_DIR = Path(__file__).resolve().parents[3] / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}

MAX_IMAGE_SIZE = 5 * 1024 * 1024

#Have an existing user log in
@router.post("/auth/login", response_model=Token)
def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    user = authenticate_user(db, login_data)
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid username/email or password",
        )
    return issue_access_token(user)

#Create a new user 
@router.post("/users", response_model=UserRead)
def register_user(user_in: UserCreate, db: Session = Depends(get_db)):
    try:
        return create_user(db, user_in)
    except ValueError:
        raise HTTPException(
            status_code=409,
            detail="User or email already exists",
        ) 

#Obtain current user information
@router.get("/users/me", response_model=UserRead)
def get_user_info(current_user =  Depends(get_current_user)):
    return current_user

#Update current user information
@router.put("/users/{user_id}", response_model=UserRead)
def update_user_info(
    user_id: int,
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    #Ensure users update their own account only
    if current_user.id != user_id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized",
        )
    try:
        return update_user(db, user_id, user_in)
    # LookupError means the requested user could not be found.
    except LookupError:
        # 404 means the requested resource does not exist.
        raise HTTPException(
            status_code=404,
            detail="User not found",
        ) 

#Delete current user 
@router.delete("/users/{user_id}")
def delete_user_profile(
    user_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Check that the authenticated user is deleting their own account.
    if current_user.id != user_id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized",
        )
    # Delete the user from the database.
    try:
        delete_user(db, user_id)
    # Raise an error if the user does not exist.
    except LookupError:
        raise HTTPException(
            status_code=404,
            detail="User does not exist",
        )
    return None

@router.post("/auth/refresh", response_model=Token)
def refresh_access_token(
    refresh_data: RefreshTokenRequest,
    db: Session = Depends(get_db),
):
    token_data = decode_refresh_token(
        refresh_data.refresh_token
    )

    if token_data is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired refresh token",
        )

    user_id = token_data.get("sub")

    try:
        user = db.get(User, int(user_id))
    except (TypeError, ValueError):
        user = None

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found",
        )

    return issue_access_token(user)

@router.put(
    "/users/me/profile-picture",
    response_model=UserRead,
)
async def upload_profile_picture(
    request: Request,
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    extension = ALLOWED_IMAGE_TYPES.get(image.content_type)

    if extension is None:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, and WEBP images are allowed.",
        )

    image_data = await image.read(MAX_IMAGE_SIZE + 1)

    if len(image_data) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Profile picture must be 5 MB or smaller.",
        )

    filename = f"{uuid4().hex}{extension}"
    image_path = UPLOAD_DIR / filename
    image_path.write_bytes(image_data)

    current_user.profile_image_url = (
        str(request.base_url) + f"uploads/{filename}"
    )

    db.commit()
    db.refresh(current_user)

    return current_user