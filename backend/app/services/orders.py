from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.menu import MenuItem
from app.models.order import Order, OrderItem
from app.models.table import RestaurantTable
from app.schemas.order import OrderCreate, OrderStatusUpdate
from app.ws.manager import broadcast_to_room

VALID_ORDER_TRANSITIONS: dict[str, list[str]] = {
    "placed": ["accepted", "rejected", "cancelled"],
    "accepted": ["preparing", "cancelled"],
    "preparing": ["ready"],
    "ready": ["picked_up", "delivered", "served"],
}


async def list_orders(
    db: AsyncSession,
    status: str | None = None,
    order_type: str | None = None,
) -> list[Order]:
    stmt = select(Order).options(selectinload(Order.items)).order_by(Order.created_at.desc())
    if status:
        stmt = stmt.where(Order.status == status)
    if order_type:
        stmt = stmt.where(Order.type == order_type)
    result = await db.execute(stmt)
    return list(result.unique().scalars().all())


async def get_order(db: AsyncSession, order_id: int) -> Order:
    stmt = select(Order).options(selectinload(Order.items)).where(Order.id == order_id)
    result = await db.execute(stmt)
    order = result.unique().scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


async def create_order(db: AsyncSession, data: OrderCreate) -> Order:
    if data.type == "dine_in" and data.table_id:
        table = await db.get(RestaurantTable, data.table_id)
        if not table:
            raise HTTPException(status_code=404, detail="Table not found")

    order_items: list[OrderItem] = []
    total = 0

    for item_data in data.items:
        menu_item = await db.get(MenuItem, item_data.menu_item_id)
        if not menu_item:
            raise HTTPException(
                status_code=400, detail=f"Menu item {item_data.menu_item_id} not found"
            )
        if not menu_item.is_available:
            raise HTTPException(
                status_code=400, detail=f"Menu item '{menu_item.name}' is not available"
            )

        unit_price = menu_item.price
        if item_data.variant_selected and menu_item.variants:
            for v in menu_item.variants:
                if v.get("name") == item_data.variant_selected:
                    unit_price += v.get("price_delta", 0)
                    break

        subtotal = unit_price * item_data.qty
        total += subtotal

        order_items.append(
            OrderItem(
                menu_item_id=item_data.menu_item_id,
                variant_selected=item_data.variant_selected,
                qty=item_data.qty,
                unit_price=unit_price,
                subtotal=subtotal,
            )
        )

    order = Order(
        type=data.type,
        table_id=data.table_id,
        customer_name=data.customer_name,
        phone=data.phone,
        address=data.address,
        total=total,
        items=order_items,
    )
    db.add(order)
    await db.commit()

    # Reload with eager loading to avoid lazy load issues
    order = await get_order(db, order.id)

    await broadcast_to_room("staff", "order:new", {"order": _order_dict(order)})
    return order


async def update_order_status(
    db: AsyncSession, order_id: int, data: OrderStatusUpdate
) -> Order:
    order = await get_order(db, order_id)
    allowed = VALID_ORDER_TRANSITIONS.get(order.status, [])
    if data.status not in allowed:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot transition from '{order.status}' to '{data.status}'",
        )
    order.status = data.status
    await db.commit()

    order = await get_order(db, order_id)
    event_data = {
        "order_id": order.id,
        "status": order.status,
        "updated_at": order.updated_at.isoformat() if order.updated_at else "",
    }
    await broadcast_to_room("staff", "order:update", event_data)
    await broadcast_to_room(f"order:{order.id}", "order:update", event_data)
    return order


async def cancel_order(db: AsyncSession, order_id: int) -> Order:
    order = await get_order(db, order_id)
    if order.status not in ("placed", "accepted"):
        raise HTTPException(
            status_code=400, detail=f"Cannot cancel order with status '{order.status}'"
        )
    order.status = "cancelled"
    await db.commit()

    order = await get_order(db, order_id)
    event_data = {
        "order_id": order.id,
        "status": "cancelled",
        "updated_at": order.updated_at.isoformat() if order.updated_at else "",
    }
    await broadcast_to_room("staff", "order:update", event_data)
    await broadcast_to_room(f"order:{order.id}", "order:update", event_data)
    return order


def _order_dict(order: Order) -> dict:
    return {
        "id": order.id,
        "type": order.type,
        "table_id": order.table_id,
        "customer_name": order.customer_name,
        "phone": order.phone,
        "address": order.address,
        "status": order.status,
        "total": order.total,
        "payment_status": order.payment_status,
        "payment_id": order.payment_id,
        "created_at": order.created_at.isoformat() if order.created_at else "",
        "updated_at": order.updated_at.isoformat() if order.updated_at else "",
        "items": [
            {
                "id": item.id,
                "order_id": item.order_id,
                "menu_item_id": item.menu_item_id,
                "variant_selected": item.variant_selected,
                "qty": item.qty,
                "unit_price": item.unit_price,
                "subtotal": item.subtotal,
            }
            for item in order.items
        ],
    }
