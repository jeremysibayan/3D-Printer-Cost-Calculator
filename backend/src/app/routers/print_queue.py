from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from  app.core.database import get_db
from app.core.dependencies import get_current_user

from app.crud.printqueueitem import (
    create_print_queue_item,
    delete_print_queue_item,
    get_print_queue_item,
    get_print_queue_items,
    update_print_queue_item,
)

from app.schemas.printqueueitem import (
    PrintQueueItemCreate,
    PrintQueueItemRead,
    PrintQueueItemUpdate,
)

# Creates the router that stores the print-queue endpoints.
router = APIRouter()

# Retrieves the logged-in user's queued print jobs.
@router.get("/print-queue", response_model=list[PrintQueueItemRead])
def list_print_queue(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return get_print_queue_items(
            db=db,
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )

#Add a build to the print queue
@router.post("/print-queue", response_model=PrintQueueItemRead)
def add_queue_item(
    queue_item_in: PrintQueueItemCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return create_print_queue_item(db, current_user.id, queue_item_in)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid print-queue data",
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )

#Update a queued job's status
@router.put("/print-queue/{queue_item_id}", response_model=PrintQueueItemUpdate)
def update_queue_item(
    queue_item_id: int,
    queue_item_in: PrintQueueItemUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return update_print_queue_item(db, queue_item_id, queue_item_in)
    except LookupError:
        raise HTTPException(
            status_code=404,
            detail="Print-queue item not found",
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid print-queue data",
        )

#Remove or cancel a queued job
@router.delete("/print-queue/{queue_item_id}")
def remove_queue_item(
    queue_item_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if get_print_queue_item(db, queue_item_id) is None:
        raise HTTPException(status_code=404, detail="Print queue item not found")

    delete_print_queue_item(db, queue_item_id)
    return {"success": True}