from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

WaitlistStatus = Literal["waiting", "seated", "left", "cancelled"]


class WaitlistAdd(BaseModel):
    customer_name: str
    phone: str
    party_size: int = Field(gt=0)


class WaitlistSeatRequest(BaseModel):
    table_id: int | None = None


class WaitlistResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_name: str
    phone: str
    party_size: int
    joined_at: datetime
    estimated_wait_min: int | None
    status: WaitlistStatus
    seated_at: datetime | None


class WaitlistPositionResponse(BaseModel):
    position: int
    estimated_wait_min: int
