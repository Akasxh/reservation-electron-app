from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

OrderType = Literal["dine_in", "takeaway", "delivery"]
OrderStatus = Literal[
    "placed", "accepted", "preparing", "ready",
    "picked_up", "delivered", "served", "cancelled", "rejected",
]
PaymentStatus = Literal["pending", "paid", "failed", "refunded"]


class OrderItemCreate(BaseModel):
    menu_item_id: int
    variant_selected: str | None = None
    qty: int = Field(gt=0)


class OrderCreate(BaseModel):
    type: OrderType
    table_id: int | None = None
    customer_name: str
    phone: str
    address: str | None = None
    items: list[OrderItemCreate]


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_id: int
    menu_item_id: int
    variant_selected: str | None
    qty: int
    unit_price: int
    subtotal: int


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    type: OrderType
    table_id: int | None
    customer_name: str
    phone: str
    address: str | None
    status: OrderStatus
    total: int
    payment_status: PaymentStatus
    payment_id: str | None
    created_at: datetime
    updated_at: datetime
    items: list[OrderItemResponse]
