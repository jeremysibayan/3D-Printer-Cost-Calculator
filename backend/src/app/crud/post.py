from sqlalchemy.orm import Session

from app.models.post import Post
from app.schemas.post import PostCreate, PostUpdate


def create_post(
    db: Session,
    vendor_id: int,
    post_in: PostCreate,
) -> Post:
    post_data = post_in.model_dump()

    if post_data.get("image_url") is not None:
        post_data["image_url"] = str(post_data["image_url"])

    db_post = Post(
        vendor_id=vendor_id,
        **post_data,
    )

    db.add(db_post)
    db.commit()
    db.refresh(db_post)

    return db_post


def get_post(db: Session, post_id: int) -> Post | None:
    return db.get(Post, post_id)


def get_posts(db: Session) -> list[Post]:
    return db.query(Post).all()


def update_post(
    db: Session,
    post_id: int,
    post_in: PostUpdate,
) -> Post:
    db_post = db.get(Post, post_id)

    if db_post is None:
        raise LookupError("Post not found")

    update_data = post_in.model_dump(exclude_unset=True)

    if update_data.get("image_url") is not None:
        update_data["image_url"] = str(update_data["image_url"])

    for field, value in update_data.items():
        setattr(db_post, field, value)

    db.commit()
    db.refresh(db_post)

    return db_post


def delete_post(db: Session, post_id: int) -> Post:
    db_post = db.get(Post, post_id)

    if db_post is None:
        raise LookupError("Post not found")

    db.delete(db_post)
    db.commit()

    return db_post