from sqlalchemy.orm import Session

from app.models.material import Material
from app.schemas.material import MaterialCreate, MaterialUpdate


def create_material(
    db: Session,
    vendor_id: int,
    material_in: MaterialCreate,
) -> Material:
    db_material = Material(
        vendor_id=vendor_id,
        **material_in.model_dump(),
    )

    db.add(db_material)
    db.commit()
    db.refresh(db_material)

    return db_material


def get_material(db: Session, material_id: int) -> Material | None:
    return db.get(Material, material_id)


def get_materials(db: Session) -> list[Material]:
    return db.query(Material).all()


def update_material(
    db: Session,
    material_id: int,
    material_in: MaterialUpdate,
) -> Material:
    db_material = db.get(Material, material_id)

    if db_material is None:
        raise LookupError("Material not found")

    update_data = material_in.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(db_material, field, value)

    db.commit()
    db.refresh(db_material)

    return db_material


def delete_material(db: Session, material_id: int) -> Material:
    db_material = db.get(Material, material_id)

    if db_material is None:
        raise LookupError("Material not found")

    db.delete(db_material)
    db.commit()

    return db_material