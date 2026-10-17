from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from crud import create_user
from schemas import UserCreate
from database import get_db

router = APIRouter()

#Have an existing user log in

#Create a new user 
@router.post("/users", response_model=User)
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    return create_user(db=db, user=user)

#Obtain current user information
@router.get("/users/me", response_model=User)
def get_user_info(current_user: User = Depends(get_current_user)):
    return current_user

#Update current user information
@router.put("/users/{id}", response_mode=User)
def update_user_info():
    return 

#Delete current user 
@router.delete("/users/{id}", response_mode=User)
def delete_user_():
    return 