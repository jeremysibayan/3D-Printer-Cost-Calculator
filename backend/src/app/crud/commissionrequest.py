from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.commissionrequest import (
    CommissionRequest,
    CommissionRequestStatus,
)
from app.models.post import Post
from app.schemas.commissionrequest import (
    CommissionDecision,
    CommissionQuote,
    CommissionRequestCreate,
)


def create_commission_request(
    db: Session,
    client_id: int,
    request_in: CommissionRequestCreate,
):
    listing = db.get(Post, request_in.listing_id)

    if listing is None:
        raise LookupError("Shop listing not found")

    request_data = request_in.model_dump(
        exclude={"listing_id"}
    )

    db_request = CommissionRequest(
        client_id=client_id,
        vendor_id=listing.vendor_id,
        listing_id=listing.id,
        **request_data,
    )

    db.add(db_request)
    db.commit()
    db.refresh(db_request)

    return db_request


def get_commission_requests_for_user(
    db: Session,
    user_id: int,
    role: str,
):

    hidden_for_everyone = (
        CommissionRequestStatus.VENDOR_DECLINED,
        CommissionRequestStatus.REJECTED,
    )

    query = db.query(CommissionRequest).filter(
        CommissionRequest.status.notin_(hidden_for_everyone)
    )
    
    if role == "vendor":
        query = query.filter(
            CommissionRequest.vendor_id == user_id,
            CommissionRequest.status != CommissionRequestStatus.VENDOR_DECLINED,
        )

    else:
        query = query.filter(
            CommissionRequest.client_id == user_id
        )

    return query.order_by(CommissionRequest.created_at.desc()).all()

def get_commission_request_for_user(
    db: Session,
    request_id: int,
    user_id: int,
):
    return (
        db.query(CommissionRequest)
        .filter(
            CommissionRequest.id == request_id,
            or_(
                CommissionRequest.client_id == user_id,
                CommissionRequest.vendor_id == user_id,
            ),
        )
        .first()
    )


def submit_commission_quote(
    db: Session,
    request_id: int,
    vendor_id: int,
    quote_in: CommissionQuote,
):
    request = (
        db.query(CommissionRequest)
        .filter(
            CommissionRequest.id == request_id,
            CommissionRequest.vendor_id == vendor_id,
        )
        .first()
    )

    if request is None:
        raise LookupError("Commission request not found")

    if request.status not in (
        CommissionRequestStatus.SUBMITTED,
        CommissionRequestStatus.NEGOTIATION_REQUESTED,
    ):
        raise ValueError("Only submitted or negotiation requested requests can be quoted")

    request.quoted_price = quote_in.quoted_price
    request.vendor_message = quote_in.vendor_message
    request.status = CommissionRequestStatus.QUOTED

    db.commit()
    db.refresh(request)

    return request

def decline_commission_request(
    db: Session,
    request_id: int,
    vendor_id: int,
):
    request = (
        db.query(CommissionRequest)
        .filter(
            CommissionRequest.id == request_id,
            CommissionRequest.vendor_id == vendor_id,
        )
        .first()
    )

    if request is None:
        raise LookupError("Commission request not found")

    if request.status != CommissionRequestStatus.SUBMITTED:
        raise ValueError(
            "Only new requests can be declined."
        )

    request.status = CommissionRequestStatus.VENDOR_DECLINED

    db.commit()
    db.refresh(request)

    return request


def decide_commission_request(
    db: Session,
    request_id: int,
    client_id: int,
    decision_in: CommissionDecision,
):
    request = (
        db.query(CommissionRequest)
        .filter(
            CommissionRequest.id == request_id,
            CommissionRequest.client_id == client_id,
        )
        .first()
    )

    if request is None:
        raise LookupError("Commission request not found")

    if request.status != CommissionRequestStatus.QUOTED:
        raise ValueError(
            "Only quoted requests can be accepted or rejected"
        )

    if decision_in.action == "accepted":
        if request.status != CommissionRequestStatus.QUOTED:
            raise ValueError("Only quoted requests can be accepted")
        request.status = CommissionRequestStatus.ACCEPTED

    elif decision_in.action == "negotiate":
        if request.status not in (CommissionRequestStatus.QUOTED, CommissionRequestStatus.VENDOR_DECLINED,):
            raise ValueError("This request can't be negotiated")
        request.status = CommissionRequestStatus.NEGOTIATION_REQUESTED
        request.client_message = decision_in.client_message

    elif decision_in.action == "rejected":
        if request.status != CommissionRequestStatus.QUOTED:
            raise ValueError("Only quoted requests can be rejected")
        request.status = CommissionRequestStatus.REJECTED

    else:
        raise ValueError("Invalid decision.")

    db.commit()
    db.refresh(request)

    return request