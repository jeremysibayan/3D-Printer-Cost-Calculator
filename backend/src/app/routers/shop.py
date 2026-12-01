from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import (
    get_current_user,
    require_client,
    require_vendor,
)

from app.crud.commissionrequest import (
    create_commission_request,
    decide_commission_request,
    decline_commission_request,
    get_commission_request_for_user,
    get_commission_requests_for_user,
    submit_commission_quote,
)

from app.crud.post import (
    create_post,
    delete_post,
    get_post,
    get_posts,
    update_post,
)

from app.models.commissionrequest import CommissionRequest

from app.models.material import MaterialType

from app.schemas.commissionrequest import (
    CommissionDecision,
    CommissionQuote,
    CommissionRequestCreate,
    CommissionRequestRead,
)

from app.schemas.post import (
    PostCreate,
    PostRead,
    PostUpdate,
)


router = APIRouter()


# Retrieve all shop listings
@router.get(
    "/shop",
    response_model=list[PostRead],
)
def get_listings(
    title: str | None = None,
    material_type: str | None = None,
    category: str | None = None,
    db: Session = Depends(get_db),
):
    listings = get_posts(db)

    if title is not None:
        listings = [
            item
            for item in listings
            if title.lower() in item.title.lower()
        ]

    if material_type is not None:
        valid_material_types = {
            item.value for item in MaterialType
        }

        if material_type not in valid_material_types:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid material type. "
                    f"Choose from: {valid_material_types}"
                ),
            )

        listings = [
            item
            for item in listings
            if getattr(
                item.material_type,
                "value",
                item.material_type,
            ) == material_type
        ]

    if category is not None:
        listings = [
            item
            for item in listings
            if item.category == category
        ]

    return listings


# Retrieve one listing
@router.get(
    "/shop/{listing_id}",
    response_model=PostRead,
)
def get_listing(
    listing_id: int,
    db: Session = Depends(get_db),
):
    listing = get_post(
        db=db,
        post_id=listing_id,
    )

    if listing is None:
        raise HTTPException(
            status_code=404,
            detail="Shop listing not found",
        )

    return listing


# Vendor creates a listing
@router.post(
    "/shop",
    response_model=PostRead,
    status_code=201,
)
def create_listing(
    listing_in: PostCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
):
    try:
        return create_post(
            db,
            current_user.id,
            listing_in,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail="Invalid listing data",
        ) from error


# Vendor updates their own listing
@router.put(
    "/shop/{listing_id}",
    response_model=PostRead,
)
def update_listing(
    listing_id: int,
    listing_in: PostUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
):
    listing = get_post(
        db=db,
        post_id=listing_id,
    )

    if listing is None:
        raise HTTPException(
            status_code=404,
            detail="Shop listing not found",
        )

    if listing.vendor_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized",
        )

    return update_post(
        db,
        listing_id,
        listing_in,
    )

# Vendor deletes their own listing
@router.delete("/shop/{listing_id}")
def delete_listing(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
):
    listing = get_post(
        db=db,
        post_id=listing_id,
    )

    if listing is None:
        raise HTTPException(
            status_code=404,
            detail="Shop listing not found",
        )

    if listing.vendor_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="User does not own this listing",
        )

    db.query(CommissionRequest).filter(
        CommissionRequest.listing_id == listing_id
    ).delete(synchronize_session=False)

    delete_post(db, listing_id)

    return {
        "success": True,
    }


# Client submits a quote request for a vendor listing
@router.post(
    "/commission-requests",
    response_model=CommissionRequestRead,
    status_code=201,
)
def create_request(
    request_in: CommissionRequestCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_client),
):
    try:
        return create_commission_request(
            db=db,
            client_id=current_user.id,
            request_in=request_in,
        )

    except LookupError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error


# Get requests belonging to the logged-in user
@router.get(
    "/commission-requests",
    response_model=list[CommissionRequestRead],
)
def get_requests(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    role = getattr(
        current_user.role,
        "value",
        current_user.role,
    )

    return get_commission_requests_for_user(
        db=db,
        user_id=current_user.id,
        role=role,
    )


# Get one request belonging to the logged-in user
@router.get(
    "/commission-requests/{request_id}",
    response_model=CommissionRequestRead,
)
def get_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    request = get_commission_request_for_user(
        db=db,
        request_id=request_id,
        user_id=current_user.id,
    )

    if request is None:
        raise HTTPException(
            status_code=404,
            detail="Commission request not found",
        )

    return request


# Vendor submits a quote
@router.put(
    "/commission-requests/{request_id}/quote",
    response_model=CommissionRequestRead,
)
def submit_quote(
    request_id: int,
    quote_in: CommissionQuote,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
):
    try:
        return submit_commission_quote(
            db=db,
            request_id=request_id,
            vendor_id=current_user.id,
            quote_in=quote_in,
        )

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

@router.put(
    "/commission-requests/{request_id}/vendor-decline",
    response_model=CommissionRequestRead,
)
def decline_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
):
    try:
        return decline_commission_request(
            db=db,
            request_id=request_id,
            vendor_id=current_user.id,
        )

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
    "/commission-requests/{request_id}/vendor_decline",
    response_model=CommissionRequestRead,
)
def decline_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_vendor),
):
    try:
        return decline_commission_request(
            db=db,
            request_id=request_id,
            vendor_id=current_user.id,
        )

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

# Client accepts or rejects a quote
@router.put(
    "/commission-requests/{request_id}/decision",
    response_model=CommissionRequestRead,
)
def decide_request(
    request_id: int,
    decision_in: CommissionDecision,
    db: Session = Depends(get_db),
    current_user=Depends(require_client),
):
    try:
        return decide_commission_request(
            db=db,
            request_id=request_id,
            client_id=current_user.id,
            decision_in=decision_in,
        )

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