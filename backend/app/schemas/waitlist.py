from datetime import datetime

from pydantic import BaseModel, ConfigDict


class WaitlistAdd(BaseModel):
    customer_name: str
    phone: str
    party_size: int


class WaitlistResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_name: str
    phone: str
    party_size: int
    joined_at: datetime
    estimated_wait_min: int | None
    status: str
    seated_at: datetime | None


class WaitlistPositionResponse(BaseModel):
    position: int
    estimated_wait_min: int
