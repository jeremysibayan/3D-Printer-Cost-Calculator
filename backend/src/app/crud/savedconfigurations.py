from sqlalchemy.orm import Session

from app.models.savedconfigurations import SavedConfiguration
from app.schemas.savedconfigurations import (
    SavedConfigurationCreate,
    SavedConfigurationUpdate,
)

from datetime import datetime, timezone


# def create_saved_configuration(
#     db: Session,
#     vendor_id: int,
#     config_in: SavedConfigurationCreate,
# ) -> SavedConfiguration:
#     db_config = SavedConfiguration(
#         vendor_id=vendor_id,
#         **config_in.model_dump(),
#     )

#     db.add(db_config)
#     db.commit()
#     db.refresh(db_config)

#     return db_config

def create_saved_configuration(
    db: Session,
    vendor_id: int,
    config_in: SavedConfigurationCreate,
) -> SavedConfiguration:
    db_config = SavedConfiguration(
        vendor_id=vendor_id,
        config_name=config_in.config_name,
        configuration=config_in.configuration.model_dump(),
        build_cost=config_in.build_cost,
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


# def update_saved_configuration(
#     db: Session,
#     config_id: int,
#     vendor_id: int,
#     config_in: SavedConfigurationUpdate,
# ) -> SavedConfiguration:
#     db_config = get_saved_configuration(db, config_id, vendor_id)

#     if db_config is None:
#         raise LookupError("Saved configuration not found")

#     update_data = config_in.model_dump(exclude_unset=True)

#     for field, value in update_data.items():
#         setattr(db_config, field, value)

#     db.commit()
#     db.refresh(db_config)

#     return db_config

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

    if "configuration" in update_data:
        update_data["configuration"] = (
            config_in.configuration.model_dump()
        )

    for field, value in update_data.items():
        setattr(db_config, field, value)

    db.commit()
    db.refresh(db_config)

    return db_config

def load_saved_configuration(
        db: Session,
        config_id: int,
        vendor_id: int,
) -> SavedConfiguration:
    db_config = get_saved_configuration(db, config_id, vendor_id)

    if db_config is None:
        raise LookupError("Saved configuration not found")

    db_config.number_of_times_built += 1
    db_config.date_last_used = datetime.now(timezone.utc)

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