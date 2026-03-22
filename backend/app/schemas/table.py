from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict

TableZone = Literal["indoor", "outdoor", "patio", "private", "bar"]
TableStatus = Literal["available", "reserved", "seated", "occupied", "billing", "cleanup"]


class TableCreate(BaseModel):
    name: str
    capacity: int
    zone: TableZone
    x_pos: int = 0
    y_pos: int = 0


class TableUpdate(BaseModel):
    name: str | None = None
    capacity: int | None = None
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
    zone: str
    x_pos: int
    y_pos: int
    status: str
    updated_at: datetime
