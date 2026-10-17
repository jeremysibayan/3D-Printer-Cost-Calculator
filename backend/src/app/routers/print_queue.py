from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db

from app.schemas.print_queue import (
    PrintQueueCreate,
    PrintQueueRead,
    PrintQueueUpdate,
    QueueItemResponse,
    SuccessResponse,
)

from app.services.print_queue import (
    get_print_queue,
    add_to_print_queue,
    update_print_queue,
    delete_print_queue,
)

# Creates the router that stores the print-queue endpoints.
router = APIRouter()

# Retrieves the logged-in user's queued print jobs.
@router.get("/print-queue", response_model=list[PrintQueueRead])
def get_queue(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return get_print_queue(
            db=db,
            current_user=current_user,
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )

#Add a build to the print queue
@router.post("/print-queue", response_model=QueueItemResponse)
def add_queue_item(
    queue_item_in: PrintQueueCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        queue_item = add_to_print_queue(
            db=db,
            queue_item_in=queue_item_in,
            current_user=current_user,
        )
        return {
            "success": True,
            "queue_item": queue_item,
        }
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
@router.put("/print-queue/{queue_item_id}", response_model=QueueItemResponse)
def update_queue_item(
    queue_item_id: int,
    queue_item_in: PrintQueueUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        queue_item = update_print_queue(
            db=db,
            queue_item_id=queue_item_id,
            queue_item_in=queue_item_in,
            current_user=current_user,
        )
        return {
            "success": True,
            "queue_item": queue_item,
        }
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
@router.delete("/print-queue/{queue_item_id}", response_model=SuccessResponse)
def remove_queue_item(
    queue_item_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        delete_print_queue(
            db=db,
            queue_item_id=queue_item_id,
            current_user=current_user,
        )
        return {
            "success": True,
        }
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