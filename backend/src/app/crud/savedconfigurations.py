from sqlalchemy.orm import Session

from app.models.savedconfigurations import SavedConfiguration
from app.schemas.savedconfigurations import (
    SavedConfigurationCreate,
    SavedConfigurationUpdate,
)


def create_saved_configuration(
    db: Session,
    vendor_id: int,
    config_in: SavedConfigurationCreate,
) -> SavedConfiguration:
    db_config = SavedConfiguration(
        vendor_id=vendor_id,
        **config_in.model_dump(),
    )

    db.add(db_config)
    db.commit()
    db.refresh(db_config)

    return db_config


def get_saved_configuration(
    db: Session,
    config_id: int,
    vendor_id: int
) -> SavedConfiguration | None:
    return db.query(SavedConfiguration).filter(SavedConfiguration.id == config_id, SavedConfiguration.vendor_id == vendor_id).first()
    


def get_saved_configurations(
    db: Session,
    vendor_id: int,
) -> list[SavedConfiguration]:
      return db.query(SavedConfiguration).filter(SavedConfiguration.vendor_id == vendor_id).all()


def update_saved_configuration(
    db: Session,
    config_id: int,
    vendor_id: int,
    config_in: SavedConfigurationUpdate,
) -> SavedConfiguration:
    db_config = get_saved_configuration(db, config_id, vendor_id)

    if db_config is None:
        raise LookupError("Saved configuration not found")

    update_data = config_in.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(db_config, field, value)

    db.commit()
    db.refresh(db_config)

    return db_config


def delete_saved_configuration(
    db: Session,
    config_id: int,
    vendor_id: int,
) -> SavedConfiguration:
    db_config = get_saved_configuration(db, config_id, vendor_id)

    if db_config is None:
        raise LookupError("Saved configuration not found")

    db.delete(db_config)
    db.commit()

    return db_config