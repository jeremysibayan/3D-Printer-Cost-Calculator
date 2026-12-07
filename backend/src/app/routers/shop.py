from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.core.auth import decode_access_token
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
from app.models.user import User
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
from app.services.distance import haversine_miles
from app.models.message import Message


router = APIRouter()


def get_optional_current_user(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
) -> Optional[User]:
    if not authorization or not authorization.startswith("Bearer "):
        return None

    token = authorization.removeprefix("Bearer ").strip()
    if not token:
        return None

    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub") or payload.get("user_id")
        if user_id is None:
            return None
        return db.get(User, int(user_id))
    except Exception:
        return None


def serialize_listing(post, current_user: Optional[User] = None) -> dict:
    viewer_addr = getattr(current_user, "address", None) if current_user else None
    viewer_lat = getattr(viewer_addr, "latitude", None)
    viewer_lon = getattr(viewer_addr, "longitude", None)

    vendor = getattr(post, "vendor", None)
    vendor_addr = getattr(vendor, "address", None) if vendor else None

    vendor_city = getattr(vendor_addr, "city", None)
    vendor_lat = getattr(vendor_addr, "latitude", None)
    vendor_lon = getattr(vendor_addr, "longitude", None)

    distance_miles = haversine_miles(
        viewer_lat,
        viewer_lon,
        vendor_lat,
        vendor_lon,
    )

    data = PostRead.model_validate(post).model_dump()
    data["vendor_city"] = vendor_city
    data["distance_miles"] = distance_miles
    return data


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
    current_user: Optional[User] = Depends(get_optional_current_user),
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

    return [serialize_listing(item, current_user) for item in listings]


# Retrieve one listing
@router.get(
    "/shop/{listing_id}",
    response_model=PostRead,
)
def get_listing(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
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

    return serialize_listing(listing, current_user)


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

    # Find related commission request IDs first
    request_ids = [
        request_id
        for (request_id,) in db.query(CommissionRequest.id)
        .filter(CommissionRequest.listing_id == listing_id)
        .all()
    ]

    # Delete messages linked directly to the listing
    db.query(Message).filter(
        Message.listing_id == listing_id
    ).delete(synchronize_session=False)

    # Delete messages linked to commission requests
    if request_ids:
        db.query(Message).filter(
            Message.commission_request_id.in_(request_ids)
        ).delete(synchronize_session=False)

    # Delete the commission requests
    db.query(CommissionRequest).filter(
        CommissionRequest.listing_id == listing_id
    ).delete(synchronize_session=False)

    # Delete the listing itself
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