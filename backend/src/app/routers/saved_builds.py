from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db

from app.schemas.saved_builds import (
    SavedBuildCreate,
    SavedBuildRead,
    SavedBuildUpdate,
    SavedBuildResponse,
    SuccessResponse,
)

from app.services.saved_builds import (
    get_saved_builds,
    create_saved_build,
    get_saved_build,
    update_saved_build,
    delete_saved_build,
)

# Creates the router that stores the saved-build endpoints.
router = APIRouter()

#Retrieve the user's saved builds
@router.get("/saved-builds", response_model=list[SavedBuildRead])
def get_all_saved_builds(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return get_saved_builds(
            db=db,
            current_user=current_user,
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )

#Save a new build
@router.post("/saved-builds", response_model=SavedBuildResponse)
def save_build(
    build_in: SavedBuildCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        saved_build = create_saved_build(
            db=db,
            build_in=build_in,
            current_user=current_user,
        )
        return {
            "success": True,
            "saved_build": saved_build,
        }
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid saved build data",
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )

#Load a saved build
@router.get("/saved-builds/{saved_build_id}", response_model=SavedBuildRead)
def load_saved_build(
    saved_build_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return get_saved_build(
            db=db,
            saved_build_id=saved_build_id,
            current_user=current_user,
        )
    except LookupError:
        raise HTTPException(
            status_code=404,
            detail="Saved build not found",
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )
    
#Update a saved build
@router.put("/saved-builds/{saved_build_id}", response_model=SavedBuildResponse)
def update_saved_build_info(
    saved_build_id: int,
    build_in: SavedBuildUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        saved_build = update_saved_build(
            db=db,
            saved_build_id=saved_build_id,
            build_in=build_in,
            current_user=current_user,
        )
        return {
            "success": True,
            "saved_build": saved_build,
        }
    except LookupError:
        raise HTTPException(
            status_code=404,
            detail="Saved build not found",
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid saved build data",
        )


#Delete a saved build
@router.delete("/saved-builds/{saved_build_id}", response_model=SuccessResponse)
def delete_saved_build_info(
    saved_build_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Try to delete the saved build.
    try:
        delete_saved_build(
            db=db,
            saved_build_id=saved_build_id,
            current_user=current_user,
        )
        return {
            "success": True,
        }
    except LookupError:
        raise HTTPException(
            status_code=404,
            detail="Saved build not found",
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )
