from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class MessageCreate(BaseModel):
    recipient_id: int
    message_text: str = Field(min_length=1, max_length=5000)
    listing_id: int | None = None
    commission_request_id: int | None = None


class MessageRead(BaseModel):
    id: int
    sender_id: int
    recipient_id: int
    listing_id: int | None = None
    commission_request_id: int | None = None
    message_text: str
    created_at: datetime
    read_at: datetime | None = None
    
    sender_username: str | None = None
    recipient_username: str | None = None
    sender_profile_image_url: str | None = None
    recipient_profile_image_url: str | None = None

    model_config = ConfigDict(from_attributes=True)