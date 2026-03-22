import datetime as dt
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

ReservationStatus = Literal["confirmed", "seated", "completed", "no_show", "cancelled"]


class ReservationCreate(BaseModel):
    table_id: int | None = None
    customer_name: str
    phone: str
    party_size: int = Field(gt=0)
    datetime: dt.datetime
    duration_min: int = Field(gt=0, default=90)
    notes: str | None = None


class ReservationUpdate(BaseModel):
    table_id: int | None = None
    customer_name: str | None = None
    phone: str | None = None
    party_size: int | None = Field(None, gt=0)
    datetime: dt.datetime | None = None
    duration_min: int | None = Field(None, gt=0)
    notes: str | None = None


class ReservationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: int
    table_id: int | None
    customer_name: str
    phone: str
    party_size: int
    datetime: dt.datetime = Field(validation_alias="datetime_")
    duration_min: int
    status: ReservationStatus
    notes: str | None
    created_at: dt.datetime
