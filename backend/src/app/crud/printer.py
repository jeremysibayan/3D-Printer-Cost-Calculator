from sqlalchemy.orm import Session

from app.models.printer import Printer
from app.schemas.printer import PrinterCreate, PrinterUpdate


def create_printer(
    db: Session,
    vendor_id: int,
    printer_in: PrinterCreate,
) -> Printer:
    db_printer = Printer(
        vendor_id=vendor_id,
        **printer_in.model_dump(),
    )

    db.add(db_printer)
    db.commit()
    db.refresh(db_printer)

    return db_printer


def get_printer(db: Session, printer_id: int) -> Printer | None:
    return db.get(Printer, printer_id)


def get_printers(db: Session) -> list[Printer]:
    return db.query(Printer).all()


def update_printer(
    db: Session,
    printer_id: int,
    printer_in: PrinterUpdate,
) -> Printer:
    db_printer = db.get(Printer, printer_id)

    if db_printer is None:
        raise LookupError("Printer not found")

    update_data = printer_in.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(db_printer, field, value)

    db.commit()
    db.refresh(db_printer)

    return db_printer


def delete_printer(db: Session, printer_id: int) -> Printer:
    db_printer = db.get(Printer, printer_id)

    if db_printer is None:
        raise LookupError("Printer not found")

    db.delete(db_printer)
    db.commit()

    return db_printer