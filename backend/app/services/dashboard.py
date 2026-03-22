from datetime import UTC, datetime, timedelta

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.order import Order
from app.models.reservation import Reservation
from app.models.waitlist import WaitlistEntry


async def get_stats(db: AsyncSession) -> dict:
    today = datetime.now(UTC).date()
    today_start = datetime.combine(today, datetime.min.time(), tzinfo=UTC)
    tomorrow_start = today_start + timedelta(days=1)

    # Reservations today
    res_count = await db.execute(
        select(func.count())
        .select_from(Reservation)
        .where(
            Reservation.datetime_ >= today_start,
            Reservation.datetime_ < tomorrow_start,
        )
    )
    reservations_today = res_count.scalar() or 0

    # Active waitlist
    wl_count = await db.execute(
        select(func.count())
        .select_from(WaitlistEntry)
        .where(WaitlistEntry.status == "waiting")
    )
    waitlist_length = wl_count.scalar() or 0

    # Active orders
    active_statuses = ("placed", "accepted", "preparing", "ready")
    ao_count = await db.execute(
        select(func.count())
        .select_from(Order)
        .where(Order.status.in_(active_statuses))
    )
    active_orders = ao_count.scalar() or 0

    # Revenue today
    rev = await db.execute(
        select(func.coalesce(func.sum(Order.total), 0)).where(
            and_(
                Order.created_at >= today_start,
                Order.created_at < tomorrow_start,
                Order.payment_status == "paid",
            )
        )
    )
    revenue_today = rev.scalar() or 0

    # Waitlist conversion rate
    total_wl_today = await db.execute(
        select(func.count())
        .select_from(WaitlistEntry)
        .where(
            WaitlistEntry.joined_at >= today_start,
            WaitlistEntry.joined_at < tomorrow_start,
        )
    )
    total_wl = total_wl_today.scalar() or 0

    seated_wl_today = await db.execute(
        select(func.count())
        .select_from(WaitlistEntry)
        .where(
            WaitlistEntry.joined_at >= today_start,
            WaitlistEntry.joined_at < tomorrow_start,
            WaitlistEntry.status == "seated",
        )
    )
    seated_wl = seated_wl_today.scalar() or 0
    conversion_rate = (seated_wl / total_wl) if total_wl > 0 else 0.0

    # Average wait time for seated entries today
    seated_entries = await db.execute(
        select(WaitlistEntry).where(
            WaitlistEntry.joined_at >= today_start,
            WaitlistEntry.joined_at < tomorrow_start,
            WaitlistEntry.status == "seated",
            WaitlistEntry.seated_at.isnot(None),
        )
    )
    waits = []
    for entry in seated_entries.scalars().all():
        if entry.seated_at and entry.joined_at:
            delta = (entry.seated_at - entry.joined_at).total_seconds() / 60
            waits.append(delta)
    avg_wait_min = sum(waits) / len(waits) if waits else 0.0

    return {
        "reservations_today": reservations_today,
        "waitlist_length": waitlist_length,
        "active_orders": active_orders,
        "revenue_today": revenue_today,
        "conversion_rate": round(conversion_rate, 2),
        "avg_wait_min": round(avg_wait_min, 1),
    }
