from sqlalchemy.orm import Session

from app.models.job import Job
from app.schemas.job import JobCreate, JobUpdate


def create_job(
    db: Session,
    vendor_id: int,
    job_in: JobCreate,
) -> Job:
    db_job = Job(
        vendor_id=vendor_id,
        **job_in.model_dump(),
    )

    db.add(db_job)
    db.commit()
    db.refresh(db_job)

    return db_job


def get_job(db: Session, job_id: int) -> Job | None:
    return db.get(Job, job_id)


def get_jobs(db: Session) -> list[Job]:
    return db.query(Job).all()


def update_job(
    db: Session,
    job_id: int,
    job_in: JobUpdate,
) -> Job:
    db_job = db.get(Job, job_id)

    if db_job is None:
        raise LookupError("Job not found")

    update_data = job_in.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(db_job, field, value)

    db.commit()
    db.refresh(db_job)

    return db_job


def delete_job(db: Session, job_id: int) -> Job:
    db_job = db.get(Job, job_id)

    if db_job is None:
        raise LookupError("Job not found")

    db.delete(db_job)
    db.commit()

    return db_job