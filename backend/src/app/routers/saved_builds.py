from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import require_vendor
from app.core.database import get_db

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


router = APIRouter()


@router.get(
    "/saved-builds",
    response_model=list[SavedConfigurationRead],
)
def get_all_saved_builds(
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
):
    return get_saved_configurations(
        db,
        current_user.id,
    )


@router.post(
    "/saved-builds",
    response_model=SavedConfigurationRead,
    status_code=201,
)
def save_build(
    build_in: SavedConfigurationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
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


@router.post(
    "/saved-builds/{saved_build_id}/load",
    response_model=SavedConfigurationRead,
)
def load_saved_build_configuration(
    saved_build_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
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


@router.get(
    "/saved-builds/{saved_build_id}",
    response_model=SavedConfigurationRead,
)
def load_saved_build(
    saved_build_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
):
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


@router.put(
    "/saved-builds/{saved_build_id}",
    response_model=SavedConfigurationRead,
)
def update_saved_build_info(
    saved_build_id: int,
    build_in: SavedConfigurationUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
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
        )
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid saved build data",
        )


@router.delete("/saved-builds/{saved_build_id}")
def delete_saved_build_info(
    saved_build_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
):
    try:
        delete_saved_configuration(
            db,
            saved_build_id,
            current_user.id,
        )

        return {"success": True}

    except LookupError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        )