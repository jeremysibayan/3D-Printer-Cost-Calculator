from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from  app.core.database import get_db

from app.crud.savedconfigurations import (
    create_saved_configuration,
    delete_saved_configuration,
    get_saved_configuration,
    get_saved_configurations,
    load_saved_configuration,
    update_saved_configuration,
)

from app.schemas.savedconfigurations import (
    SavedConfigurationCreate,
    SavedConfigurationRead,
    SavedConfigurationUpdate,
)


# Creates the router that stores the saved-build endpoints.
router = APIRouter()


# Retrieve the user's saved builds
@router.get(
    "/saved-builds",
    response_model=list[SavedConfigurationRead],
)
def get_all_saved_builds(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return get_saved_configurations(db, current_user.id)
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )


# Save a new build
@router.post(
    "/saved-builds",
    response_model=SavedConfigurationRead,
    status_code=201,
)
def save_build(
    build_in: SavedConfigurationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return create_saved_configuration(
            db,
            current_user.id,
            build_in,
        )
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

# Load a saved build & record usage
@router.post(
        "/saved-builds/{saved_build_id}/load",
        response_model=SavedConfigurationRead,
)
def load_saved_build_configuration(
    saved_build_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return load_saved_configuration(
            db,
            saved_build_id,
            current_user.id,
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


# Fetch and return a saved build
@router.get(
    "/saved-builds/{saved_build_id}",
    response_model=SavedConfigurationRead,
)
def load_saved_build(
    saved_build_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        saved_build = get_saved_configuration(
            db,
            saved_build_id,
            current_user.id,
        )

        if saved_build is None:
            raise HTTPException(
                status_code=404,
                detail="Saved build not found",
            )

        return saved_build

    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )


# Update a saved build
@router.put(
    "/saved-builds/{saved_build_id}",
    response_model=SavedConfigurationRead,
)
def update_saved_build_info(
    saved_build_id: int,
    build_in: SavedConfigurationUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return update_saved_configuration(
            db,
            saved_build_id,
            current_user.id,
            build_in,
        )

    except LookupError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error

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


# Delete a saved build
@router.delete("/saved-builds/{saved_build_id}")
def delete_saved_build_info(
    saved_build_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        delete_saved_configuration(
            db,
            saved_build_id,
            current_user.id
        )

        return {
            "success": True,
        }

    except LookupError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error

    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )