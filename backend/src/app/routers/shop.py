from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db

from app.schemas.shop import (
    ShopListingCreate,
    ShopListingRead,
    ShopListingUpdate,
    ListingResponse,
    SuccessResponse,
    CommissionRequestCreate,
    CommissionRequestResponse,
)

from app.services.shop import (
    get_shop_listings,
    get_shop_listing,
    create_shop_listing,
    update_shop_listing,
    delete_shop_listing,
    create_commission_request,
)

# Creates the router that will hold the shop endpoints.
router = APIRouter()

#Retreive product listings
@router.get("/api/shop", response_model=list[ShopListingRead])
def get_listings(
    title: str | None = None,
    material_type: str | None = None,
    company: str | None = None,
    category: str | None = None,
    db: Session = Depends(get_db),
):
    # Try to retrieve listings using the optional filters.
    try:
        return get_shop_listings(
            db=db,
            title=title,
            material_type=material_type,
            company=company,
            category=category,
        )
    # ValueError means the filters were invalid.
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid shop filters",
        )

#Retrieve a shop's listing details  
@router.get("/shop/{listing_id}", response_model=ShopListingRead)
def get_listing(
    listing_id: int,
    db: Session = Depends(get_db),
):
    # Try to find the listing using its ID.
    try:
        return get_shop_listing(db, listing_id)
    # LookupError means no listing with that ID exists.
    except LookupError:
        raise HTTPException(
            status_code=404,
            detail="Shop listing not found",
        )

#A vendor creates a new produt listing
@router.post("/shop", response_model=ListingResponse)
def create_listing(
    listing_in: ShopListingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Try to create the listing in the database.
    try:
        listing = create_shop_listing(
            db=db,
            listing_in=listing_in,
            current_user=current_user,
        )
        return {
            "success": True,
            "listing": listing,
        }
    # ValueError means the submitted listing data is invalid.
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid shop listing data",
        )

#A vendor updates an existing product listing
# Allows an authenticated vendor to update their own listing.
@router.put("/api/shop/{listing_id}", response_model=ListingResponse)
def update_listing(
    listing_id: int,
    listing_in: ShopListingUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Try to update the listing.
    try:
        listing = update_shop_listing(
            db=db,
            listing_id=listing_id,
            listing_in=listing_in,
            current_user=current_user,
        )

        # Return success and the updated listing.
        return {
            "success": True,
            "listing": listing,
        }

    # LookupError means the listing does not exist.
    except LookupError:
        raise HTTPException(
            status_code=404,
            detail="Shop listing not found",
        )

    # PermissionError means the current user does not own the listing.
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="You are not authorized to update this listing",
        )

    # ValueError means the update data is invalid.
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid shop listing data",
        )


# Allows an authenticated vendor to delete their own listing.
@router.delete("/shop/{listing_id}", response_model=SuccessResponse)
def delete_listing(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        delete_shop_listing(
            db=db,
            listing_id=listing_id,
            current_user=current_user,
        )
        return {
            "success": True,
        }
    # LookupError means the listing does not exist.
    except LookupError:
        raise HTTPException(
            status_code=404,
            detail="Shop listing not found",
        )
    # PermissionError means the current user does not own the listing.
    except PermissionError:
        raise HTTPException(
            status_code=401,
            detail="You are not authorized to delete this listing",
        )

#A customer can request a custom print
@router.post("/commission-requests", response_model=CommissionRequestResponse)
def create_request(
    request_in: CommissionRequestCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        commission_request = create_commission_request(
            db=db,
            request_in=request_in,
            current_user=current_user,
        )
        # Return success and the created commission request.
        return {
            "success": True,
            "commission_request": commission_request,
        }
    # ValueError means the request data is invalid.
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid commission request data",
        )