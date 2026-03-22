from app.ws.manager import sio


@sio.event
async def table_update_status(sid: str, data: dict) -> None:
    # Handled via REST API primarily; WS handler is for direct staff floor-map clicks
    # Import here to avoid circular imports
    from app.database import async_session_factory
    from app.schemas.table import TableStatusUpdate
    from app.services.tables import get_table, update_status

    table_id = data.get("table_id")
    status = data.get("status")
    if not table_id or not status:
        return

    async with async_session_factory() as db:
        try:
            await get_table(db, table_id)
            await update_status(db, table_id, TableStatusUpdate(status=status))
        except Exception:
            pass


@sio.event
async def order_update_status(sid: str, data: dict) -> None:
    from app.database import async_session_factory
    from app.schemas.order import OrderStatusUpdate
    from app.services.orders import update_order_status

    order_id = data.get("order_id")
    status = data.get("status")
    if not order_id or not status:
        return

    async with async_session_factory() as db:
        try:
            await update_order_status(db, order_id, OrderStatusUpdate(status=status))
        except Exception:
            pass
