from sqlalchemy.orm import Session

from app.models.commissionrequest import CommissionRequest
from app.schemas.commissionrequest import (
    CommissionRequestCreate,
    CommissionRequestUpdate,
)


def create_commission_request(
    db: Session,
    client_id: int,
    vendor_id: int,
    request_in: CommissionRequestCreate,
) -> CommissionRequest:
    db_request = CommissionRequest(
        client_id=client_id,
        vendor_id=vendor_id,
        **request_in.model_dump(),
    )

    db.add(db_request)
    db.commit()
    db.refresh(db_request)

    return db_request


def get_commission_request(
    db: Session,
    request_id: int,
) -> CommissionRequest | None:
    return db.get(CommissionRequest, request_id)


def get_commission_requests(
    db: Session,
) -> list[CommissionRequest]:
    return db.query(CommissionRequest).all()


def update_commission_request(
    db: Session,
    request_id: int,
    request_in: CommissionRequestUpdate,
) -> CommissionRequest:
    db_request = db.get(CommissionRequest, request_id)

    if db_request is None:
        raise LookupError("Commission request not found")

    update_data = request_in.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(db_request, field, value)

    db.commit()
    db.refresh(db_request)

    return db_request


def delete_commission_request(
    db: Session,
    request_id: int,
) -> CommissionRequest:
    db_request = db.get(CommissionRequest, request_id)

    if db_request is None:
        raise LookupError("Commission request not found")

    db.delete(db_request)
    db.commit()

    return db_request