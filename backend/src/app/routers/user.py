from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db
from app.schemas.token import Token
from app.schemas.user import UserCreate, UserLogin, UserRead, UserUpdate
from app.services.user import (authenticate_user, create_user, delete_user, issue_access_token, update_user)

from typing import Annotated

router = APIRouter()

#Have an existing user log in
@router.post("/auth/login", response_model=Token)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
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

    # ValueError can represent invalid update data.
    except ValueError:
        # 400 means the request contains invalid information.
        raise HTTPException(
            status_code=400,
            detail="Input data is invalud",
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