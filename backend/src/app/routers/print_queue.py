from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session

from  app.core.database import get_db
from app.core.dependencies import (
    get_current_user,
    require_vendor,
)

from app.crud.printqueueitem import (
    add_commission_request_to_queue,
    add_paid_commission_request_to_queue,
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

from app.services.email import send_email

# Creates the router that stores the print-queue endpoints.
router = APIRouter()

# Retrieves the logged-in user's queued print jobs.
@router.get("/print-queue", response_model=list[PrintQueueItemRead])
def list_print_queue(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        role = getattr(
            current_user.role,
            "value",
            current_user.role,
        )

        return get_print_queue_items(
            db=db,
            user_id=current_user.id,
            role=role,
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
    current_user=Depends(require_vendor),
):
    try:
        queue_item = create_print_queue_item(db=db, vendor_id=current_user.id, queue_in=queue_item_in)

        return queue_item
    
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

@router.post(
    "/print-queue/from-request/{request_id}",
    response_model=PrintQueueItemRead,
    status_code=201,
)
def add_request_to_queue(
    request_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
):
    try:
        queue_item = add_commission_request_to_queue(
            db=db,
            request_id=request_id,
            vendor_id=current_user.id,
        )

        request = queue_item.commission_request

        background_tasks.add_task(
            send_email,
            request.client.email,
            "Your Print Has Entered the Queue - PrintCost",
            (
                f"Your commission request for '{request.item_name}' "
                f"has been added to the vendor's print queue.\n\n"
                f"Quoted amount: ${request.quoted_price}\n"
                f"You can view its progress from the Print Queue page."
            ),
        )

        return queue_item

    except LookupError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error

@router.post(
    "/print-queue/from-request/{request_id}/payment",
    response_model=PrintQueueItemRead,
    status_code=201,
)
def complete_payment_and_add_to_queue(
    request_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        queue_item = add_paid_commission_request_to_queue(
            db=db,
            request_id=request_id,
            client_id=current_user.id,
        )

        request = queue_item.commission_request

        background_tasks.add_task(
            send_email,
            request.client.email,
            "Payment Receipt - PrintCost",
            (
                f"Your payment for '{request.item_name}' was completed "
                f"successfully.\n\n"
                f"Quoted amount: ${request.quoted_price}\n"
                f"Status: Your request has been added to the print queue."
            ),
        )

        background_tasks.add_task(
            send_email,
            request.vendor.email,
            "Payment Received - PrintCost",
            (
                f"The client has completed payment for "
                f"'{request.item_name}'.\n\n"
                f"Quoted amount: ${request.quoted_price}\n"
                f"You can now manage the request from your print queue."
            ),
        )

        return queue_item

    except LookupError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error

#Update a queued job's status
@router.put("/print-queue/{queue_item_id}", response_model=PrintQueueItemRead)
def update_queue_item(
    queue_item_id: int,
    queue_item_in: PrintQueueItemUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
):
    try:
        queue_item = update_print_queue_item(db=db, queue_item_id=queue_item_id, vendor_id=current_user.id, queue_in=queue_item_in)

        return queue_item
    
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
    current_user=Depends(require_vendor),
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
