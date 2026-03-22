import logging

from app.ws.manager import sio

logger = logging.getLogger(__name__)


@sio.on("table:update_status")
async def handle_table_update_status(sid: str, data: dict) -> None:
    from app.database import async_session_factory
    from app.schemas.table import TableStatusUpdate
    from app.services.tables import update_status

    table_id = data.get("table_id")
    status = data.get("status")
    if not table_id or not status:
        return

    async with async_session_factory() as db:
        try:
            await update_status(db, table_id, TableStatusUpdate(status=status))
        except Exception as e:
            logger.exception("WS table:update_status failed")
            await sio.emit("error", {"message": str(e)}, to=sid)


@sio.on("order:update_status")
async def handle_order_update_status(sid: str, data: dict) -> None:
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
        except Exception as e:
            logger.exception("WS order:update_status failed")
            await sio.emit("error", {"message": str(e)}, to=sid)
