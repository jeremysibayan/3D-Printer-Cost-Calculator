from fastapi import APIRouter

router = APIRouter(
    prefix = "/api/users", #every route in this file begins with this prefix
    tags=["users"] #groups these endpoints under the label users in the docs page
)

@router.post("")
async def create_user():   
    return {"message": "User Created"} 