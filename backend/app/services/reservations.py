from datetime import UTC, datetime, timedelta

from fastapi import HTTPException
from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.reservation import Reservation
from app.models.table import RestaurantTable
from app.schemas.reservation import ReservationCreate, ReservationUpdate
from app.ws.manager import broadcast_to_room


def _overlaps(res: Reservation, start: datetime, end: datetime) -> bool:
    res_end = res.datetime_ + timedelta(minutes=res.duration_min)
    return res.datetime_ < end and res_end > start


async def _get_active_reservations_for_table(
    db: AsyncSession, table_id: int, exclude_id: int | None = None
) -> list[Reservation]:
    stmt = select(Reservation).where(
        and_(
            Reservation.table_id == table_id,
            Reservation.status.in_(["confirmed", "seated"]),
        )
    )
    if exclude_id:
        stmt = stmt.where(Reservation.id != exclude_id)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def _check_overlap(
    db: AsyncSession,
    table_id: int,
    start: datetime,
    duration_min: int,
    exclude_id: int | None = None,
) -> None:
    end = start + timedelta(minutes=duration_min)
    reservations = await _get_active_reservations_for_table(db, table_id, exclude_id)
    for res in reservations:
        if _overlaps(res, start, end):
            raise HTTPException(status_code=409, detail="Time slot conflict on this table")


async def _auto_assign_table(
    db: AsyncSession, party_size: int, start: datetime, duration_min: int
) -> int | None:
    end = start + timedelta(minutes=duration_min)
    stmt = (
        select(RestaurantTable)
        .where(
            RestaurantTable.capacity >= party_size,
            RestaurantTable.status == "available",
        )
        .order_by(RestaurantTable.capacity)
    )
    result = await db.execute(stmt)
    for table in result.scalars().all():
        reservations = await _get_active_reservations_for_table(db, table.id)
        has_overlap = any(_overlaps(r, start, end) for r in reservations)
        if not has_overlap:
            return table.id
    return None


async def list_reservations(
    db: AsyncSession, date: str | None = None, status: str | None = None
) -> list[Reservation]:
    stmt = select(Reservation).order_by(Reservation.datetime_)
    if date:
        day = datetime.fromisoformat(date).date()
        stmt = stmt.where(
            and_(
                Reservation.datetime_ >= datetime.combine(day, datetime.min.time()),
                Reservation.datetime_
                < datetime.combine(day + timedelta(days=1), datetime.min.time()),
            )
        )
    if status:
        stmt = stmt.where(Reservation.status == status)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_reservation(db: AsyncSession, reservation_id: int) -> Reservation:
    res = await db.get(Reservation, reservation_id)
    if not res:
        raise HTTPException(status_code=404, detail="Reservation not found")
    return res


async def create_reservation(db: AsyncSession, data: ReservationCreate) -> Reservation:
    dt = data.datetime
    table_id = data.table_id

    if table_id:
        table = await db.get(RestaurantTable, table_id)
        if not table:
            raise HTTPException(status_code=404, detail="Table not found")
        await _check_overlap(db, table_id, dt, data.duration_min)
    else:
        table_id = await _auto_assign_table(db, data.party_size, dt, data.duration_min)

    reservation = Reservation(
        table_id=table_id,
        customer_name=data.customer_name,
        phone=data.phone,
        party_size=data.party_size,
        datetime_=dt,
        duration_min=data.duration_min,
        notes=data.notes,
    )
    db.add(reservation)
    await db.commit()
    await db.refresh(reservation)
    await broadcast_to_room("staff", "reservation:update", _reservation_dict(reservation))
    return reservation


async def update_reservation(
    db: AsyncSession, reservation_id: int, data: ReservationUpdate
) -> Reservation:
    res = await get_reservation(db, reservation_id)
    updates = data.model_dump(exclude_unset=True)

    if "datetime" in updates:
        updates["datetime_"] = updates.pop("datetime")

    # Check overlap when table_id, datetime, or duration changes
    needs_overlap_check = "table_id" in updates or "datetime_" in updates or "duration_min" in updates
    table_id_to_check = updates.get("table_id", res.table_id)
    if needs_overlap_check and table_id_to_check:
        dt = updates.get("datetime_", res.datetime_)
        dur = updates.get("duration_min", res.duration_min)
        await _check_overlap(db, table_id_to_check, dt, dur, exclude_id=res.id)

    for key, val in updates.items():
        setattr(res, key, val)
    await db.commit()
    await db.refresh(res)
    await broadcast_to_room("staff", "reservation:update", _reservation_dict(res))
    return res


async def cancel_reservation(db: AsyncSession, reservation_id: int) -> Reservation:
    res = await get_reservation(db, reservation_id)
    if res.status in ("completed", "no_show", "cancelled"):
        raise HTTPException(
            status_code=400, detail=f"Cannot cancel reservation with status '{res.status}'"
        )
    res.status = "cancelled"
    if res.table_id:
        table = await db.get(RestaurantTable, res.table_id)
        if table and table.status == "reserved":
            table.status = "available"
            await db.flush()
            await db.refresh(table)
            await broadcast_to_room(
                "staff",
                "table:status",
                {
                    "table_id": table.id,
                    "status": "available",
                    "updated_at": table.updated_at.isoformat() if table.updated_at else "",
                },
            )
    await db.commit()
    await db.refresh(res)
    await broadcast_to_room("staff", "reservation:update", _reservation_dict(res))
    return res


async def seat_reservation(db: AsyncSession, reservation_id: int) -> Reservation:
    res = await get_reservation(db, reservation_id)
    if res.status != "confirmed":
        raise HTTPException(status_code=400, detail="Can only seat confirmed reservations")
    res.status = "seated"
    table = None
    if res.table_id:
        table = await db.get(RestaurantTable, res.table_id)
        if table:
            table.status = "seated"
    await db.commit()
    await db.refresh(res)
    if table:
        await db.refresh(table)
        await broadcast_to_room(
            "staff",
            "table:status",
            {
                "table_id": table.id,
                "status": "seated",
                "updated_at": table.updated_at.isoformat() if table.updated_at else "",
            },
        )
    await broadcast_to_room("staff", "reservation:update", _reservation_dict(res))
    return res


async def complete_reservation(db: AsyncSession, reservation_id: int) -> Reservation:
    res = await get_reservation(db, reservation_id)
    if res.status != "seated":
        raise HTTPException(
            status_code=400, detail=f"Cannot complete reservation in '{res.status}' state"
        )
    res.status = "completed"
    table = None
    if res.table_id:
        table = await db.get(RestaurantTable, res.table_id)
        if table:
            table.status = "available"
    await db.commit()
    await db.refresh(res)
    if table:
        await db.refresh(table)
        await broadcast_to_room(
            "staff",
            "table:status",
            {
                "table_id": table.id,
                "status": "available",
                "updated_at": table.updated_at.isoformat() if table.updated_at else "",
            },
        )
    await broadcast_to_room("staff", "reservation:update", _reservation_dict(res))
    return res


async def get_available_slots(db: AsyncSession, date: str, party_size: int) -> list[str]:
    day = datetime.fromisoformat(date).date()
    duration = settings.default_reservation_duration_min
    slots = []
    for hour in range(10, 23):
        for minute in (0, 30):
            start = datetime.combine(day, datetime.min.time().replace(hour=hour, minute=minute))
            table_id = await _auto_assign_table(db, party_size, start, duration)
            if table_id is not None:
                slots.append(start.isoformat())
    return slots


async def check_no_shows(db: AsyncSession) -> None:
    cutoff = datetime.now(UTC) - timedelta(minutes=settings.no_show_timeout_min)
    stmt = select(Reservation).where(
        and_(
            Reservation.status == "confirmed",
            Reservation.datetime_ < cutoff,
        )
    )
    result = await db.execute(stmt)
    for res in result.scalars().all():
        res.status = "no_show"
        if res.table_id:
            table = await db.get(RestaurantTable, res.table_id)
            if table and table.status == "reserved":
                table.status = "available"
    await db.commit()


def _reservation_dict(res: Reservation) -> dict:
    return {
        "reservation": {
            "id": res.id,
            "table_id": res.table_id,
            "customer_name": res.customer_name,
            "phone": res.phone,
            "party_size": res.party_size,
            "datetime": res.datetime_.isoformat(),
            "duration_min": res.duration_min,
            "status": res.status,
            "notes": res.notes,
            "created_at": res.created_at.isoformat() if res.created_at else "",
        }
    }
