from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, get_db
from app.crud.commissionrequest import create_commission_request
from app.models.material import MaterialType
from app.crud.post import (
    create_post,
    delete_post,
    get_post,
    get_posts,
    update_post,
)

from app.schemas.commissionrequest import (
    CommissionRequestCreate,
    CommissionRequestRead,
)

from app.schemas.post import PostCreate, PostRead, PostUpdate

# Creates the router that will hold the shop endpoints.
router = APIRouter()

#Retreive product listings
@router.get("/shop", response_model=list[PostRead])
def get_listings(
    title: str | None = None,
    material_type: str | None = None,
    category: str | None = None,
    db: Session = Depends(get_db),
):
    listings = get_posts(db)

    if title is not None:
        listings = [item for item in listings if title.lower() in item.title.lower()]
    if material_type is not None:
        valid_material_types = {item.value for item in MaterialType}

        if material_type not in valid_material_types:
            raise HTTPException(status_code=400, detail=f"Invalid material type. Choose from: {valid_material_types}",)

        listings = [
            item for item in listings
            if getattr(item.material_type, "value", item.material_type) == material_type
        ]
    if category is not None:
        listings = [item for item in listings if item.category == category]

    return listings

#Retrieve a shop's listing details  
@router.get("/shop/{listing_id}", response_model=PostRead)
def get_listing(
    listing_id: int,
    db: Session = Depends(get_db),
):
    # Try to find the listing using its ID.
    listing = get_post(
        db=db, post_id=listing_id,
        )

    if listing is None:
        raise HTTPException(status_code=404, detail="Shop listing not found")

    return listing

#A vendor creates a new produt listing
@router.post("/shop", response_model=PostRead, status_code=201)
def create_listing(
    listing_in: PostCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Try to create the listing in the database.
    try:
        return create_post(db, current_user.id, listing_in)

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid listing data",
        )

#A vendor updates an existing product listing
# Allows an authenticated vendor to update their own listing.
@router.put("/shop/{listing_id}", response_model=PostRead)
def update_listing(
    listing_id: int,
    listing_in: PostUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Try to update the listing.
    listing = get_post(
        db=db, post_id=listing_id,
    )

    if listing is None:
        raise HTTPException(status_code=404, detail="Shop listing not found")
    if listing.vendor_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    return update_post(db, listing_id, listing_in)


# Allows an authenticated vendor to delete their own listing.
@router.delete("/shop/{listing_id}")
def delete_listing(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    listing = get_post(
        db=db, post_id=listing_id,
    )

    if listing is None:
        raise HTTPException(status_code=404, detail="Shop listing not found")

    if listing.vendor_id != current_user.id:
        raise HTTPException(status_code=403, detail="User does not own this listing")

    delete_post(db, listing_id)
    
    return {
        "success": True,
    }

#A customer can request a custom print
@router.post("/commission-requests", response_model=CommissionRequestRead, status_code=201)
def create_request(
    request_in: CommissionRequestCreate,
    vendor_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return create_commission_request(
        db,
        client_id=current_user.id,
        vendor_id=vendor_id,
        request_in=request_in,
        )

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid commission request data",
        )