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
            vendor_id=current_user.id,
        )
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required",
        )

#Add a build to the print queue
@router.post("/print-queue", response_model=PrintQueueItemRead, status_code=201)
def add_queue_item(
    queue_item_in: PrintQueueItemCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        queue_item = create_print_queue_item(db=db, vendor_id=current_user.id, queue_in=queue_item_in)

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
@router.put("/print-queue/{queue_item_id}", response_model=PrintQueueItemRead)
def update_queue_item(
    queue_item_id: int,
    queue_item_in: PrintQueueItemUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        queue_item = update_print_queue_item(db=db, queue_item_id=queue_item_id, vendor_id=current_user.id, queue_in=queue_item_in)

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
@router.delete("/print-queue/{queue_item_id}")
def remove_queue_item(
    queue_item_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        delete_print_queue_item(db=db, queue_item_id=queue_item_id, vendor_id=current_user.id)
        return {"success": True}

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