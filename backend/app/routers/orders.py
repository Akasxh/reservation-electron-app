from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.order import OrderCreate, OrderResponse, OrderStatusUpdate
from app.services import orders as svc

router = APIRouter(prefix="/api/v1/orders", tags=["orders"])


@router.get("", response_model=list[OrderResponse])
async def list_orders(
    status: str | None = Query(None),
    type: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    return await svc.list_orders(db, status=status, order_type=type)


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(order_id: int, db: AsyncSession = Depends(get_db)):
    return await svc.get_order(db, order_id)


@router.post("", response_model=OrderResponse, status_code=201)
async def create_order(data: OrderCreate, db: AsyncSession = Depends(get_db)):
    return await svc.create_order(db, data)


@router.patch("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int, data: OrderStatusUpdate, db: AsyncSession = Depends(get_db)
):
    return await svc.update_order_status(db, order_id, data)


@router.post("/{order_id}/cancel", response_model=OrderResponse)
async def cancel_order(order_id: int, db: AsyncSession = Depends(get_db)):
    return await svc.cancel_order(db, order_id)
