from datetime import UTC, datetime

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.table import RestaurantTable
from app.models.waitlist import WaitlistEntry
from app.schemas.waitlist import WaitlistAdd
from app.ws.manager import broadcast_to_room

DEFAULT_WAIT_PER_POSITION = 20


async def list_active(db: AsyncSession) -> list[WaitlistEntry]:
    stmt = (
        select(WaitlistEntry)
        .where(WaitlistEntry.status == "waiting")
        .order_by(WaitlistEntry.joined_at)
    )
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def add_to_waitlist(db: AsyncSession, data: WaitlistAdd) -> WaitlistEntry:
    entry = WaitlistEntry(**data.model_dump())
    db.add(entry)
    await db.commit()
    await db.refresh(entry)
    await _broadcast_update("added", entry)
    return entry


async def get_entry(db: AsyncSession, entry_id: int) -> WaitlistEntry:
    entry = await db.get(WaitlistEntry, entry_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Waitlist entry not found")
    return entry


async def seat_entry(
    db: AsyncSession, entry_id: int, *, table_id: int | None = None
) -> WaitlistEntry:
    entry = await get_entry(db, entry_id)
    if entry.status != "waiting":
        raise HTTPException(status_code=400, detail="Entry is not in waiting status")

    if table_id:
        # Use specific table
        table = await db.get(RestaurantTable, table_id)
        if not table:
            raise HTTPException(status_code=404, detail="Table not found")
        if table.status != "available":
            raise HTTPException(status_code=409, detail="Table is not available")
    else:
        # Auto-assign smallest fitting table
        stmt = (
            select(RestaurantTable)
            .where(
                RestaurantTable.capacity >= entry.party_size,
                RestaurantTable.status == "available",
            )
            .order_by(RestaurantTable.capacity)
            .limit(1)
        )
        result = await db.execute(stmt)
        table = result.scalars().first()
        if not table:
            raise HTTPException(status_code=409, detail="No available table fits this party")

    table.status = "seated"
    entry.status = "seated"
    entry.seated_at = datetime.now(UTC)

    await db.commit()
    await db.refresh(entry)
    await db.refresh(table)

    await broadcast_to_room(
        "staff",
        "table:status",
        {"table_id": table.id, "status": "seated", "updated_at": table.updated_at.isoformat()},
    )
    await _broadcast_update("seated", entry)
    return entry


async def remove_entry(db: AsyncSession, entry_id: int) -> WaitlistEntry:
    entry = await get_entry(db, entry_id)
    if entry.status != "waiting":
        raise HTTPException(status_code=400, detail="Entry is not in waiting status")
    entry.status = "cancelled"
    await db.commit()
    await db.refresh(entry)
    await _broadcast_update("removed", entry)
    return entry


async def leave_entry(db: AsyncSession, entry_id: int) -> WaitlistEntry:
    entry = await get_entry(db, entry_id)
    if entry.status != "waiting":
        raise HTTPException(status_code=400, detail="Entry is not in waiting status")
    entry.status = "left"
    await db.commit()
    await db.refresh(entry)
    await _broadcast_update("removed", entry)
    return entry


async def get_position(db: AsyncSession, entry_id: int) -> dict:
    entry = await get_entry(db, entry_id)
    if entry.status != "waiting":
        raise HTTPException(status_code=400, detail="Entry is not in waiting status")

    stmt = (
        select(func.count())
        .select_from(WaitlistEntry)
        .where(
            WaitlistEntry.status == "waiting",
            WaitlistEntry.id != entry.id,
            (WaitlistEntry.joined_at < entry.joined_at)
            | (
                (WaitlistEntry.joined_at == entry.joined_at)
                & (WaitlistEntry.id < entry.id)
            ),
        )
    )
    result = await db.execute(stmt)
    position = (result.scalar() or 0) + 1

    estimated_wait = position * DEFAULT_WAIT_PER_POSITION
    return {"position": position, "estimated_wait_min": estimated_wait}


async def _broadcast_update(action: str, entry: WaitlistEntry) -> None:
    await broadcast_to_room(
        "staff",
        "waitlist:update",
        {
            "action": action,
            "entry": {
                "id": entry.id,
                "customer_name": entry.customer_name,
                "phone": entry.phone,
                "party_size": entry.party_size,
                "joined_at": entry.joined_at.isoformat() if entry.joined_at else "",
                "estimated_wait_min": entry.estimated_wait_min,
                "status": entry.status,
                "seated_at": entry.seated_at.isoformat() if entry.seated_at else None,
            },
        },
    )
