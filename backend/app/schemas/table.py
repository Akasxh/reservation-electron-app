from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

TableZone = Literal["indoor", "outdoor", "patio", "private", "bar"]
TableStatus = Literal["available", "reserved", "seated", "occupied", "billing", "cleanup"]


class TableCreate(BaseModel):
    name: str
    capacity: int = Field(gt=0)
    zone: TableZone
    x_pos: int = Field(ge=0, default=0)
    y_pos: int = Field(ge=0, default=0)


class TableUpdate(BaseModel):
    name: str | None = None
    capacity: int | None = Field(None, gt=0)
    zone: TableZone | None = None


class TableStatusUpdate(BaseModel):
    status: TableStatus


class TableLayoutItem(BaseModel):
    id: int
    x_pos: int
    y_pos: int


class TableLayoutUpdate(BaseModel):
    tables: list[TableLayoutItem]


class TableResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    capacity: int
    zone: TableZone
    x_pos: int
    y_pos: int
    status: TableStatus
    updated_at: datetime
