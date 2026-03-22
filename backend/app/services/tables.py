from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.table import RestaurantTable
from app.schemas.table import TableCreate, TableLayoutUpdate, TableStatusUpdate, TableUpdate
from app.ws.manager import broadcast_to_room

VALID_TRANSITIONS: dict[str, list[str]] = {
    "available": ["reserved", "seated"],
    "reserved": ["seated", "available"],
    "seated": ["occupied"],
    "occupied": ["billing"],
    "billing": ["cleanup"],
    "cleanup": ["available"],
}


async def list_tables(db: AsyncSession, zone: str | None = None) -> list[RestaurantTable]:
    stmt = select(RestaurantTable)
    if zone:
        stmt = stmt.where(RestaurantTable.zone == zone)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def create_table(db: AsyncSession, data: TableCreate) -> RestaurantTable:
    table = RestaurantTable(**data.model_dump())
    db.add(table)
    await db.commit()
    await db.refresh(table)
    return table


async def get_table(db: AsyncSession, table_id: int) -> RestaurantTable:
    table = await db.get(RestaurantTable, table_id)
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
    return table


async def update_table(db: AsyncSession, table_id: int, data: TableUpdate) -> RestaurantTable:
    table = await get_table(db, table_id)
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(table, key, val)
    await db.commit()
    await db.refresh(table)
    return table


async def delete_table(db: AsyncSession, table_id: int) -> None:
    table = await get_table(db, table_id)
    if table.status != "available":
        raise HTTPException(status_code=400, detail="Can only delete available tables")
    await db.delete(table)
    await db.commit()


async def update_layout(db: AsyncSession, data: TableLayoutUpdate) -> list[RestaurantTable]:
    tables = []
    for item in data.tables:
        table = await get_table(db, item.id)
        table.x_pos = item.x_pos
        table.y_pos = item.y_pos
        tables.append(table)
    await db.commit()
    for t in tables:
        await db.refresh(t)
    return tables


async def update_status(
    db: AsyncSession, table_id: int, data: TableStatusUpdate
) -> RestaurantTable:
    table = await get_table(db, table_id)
    allowed = VALID_TRANSITIONS.get(table.status, [])
    if data.status not in allowed:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot transition from '{table.status}' to '{data.status}'",
        )
    table.status = data.status
    await db.commit()
    await db.refresh(table)
    await broadcast_to_room(
        "staff",
        "table:status",
        {"table_id": table.id, "status": table.status, "updated_at": table.updated_at.isoformat()},
    )
    return table
