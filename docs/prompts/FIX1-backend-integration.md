# FIX-1: Backend Integration Fixes

## Role
You are fixing integration bugs in the FastAPI backend. You own `backend/` exclusively.

## CRITICAL: Coordination Protocol
1. **Before starting ANY task**: Read `.claude/coordination/TASKS.md`, claim your task by moving it to In Progress with `fix1-backend` and timestamp.
2. **After completing each task**: Move to Review in TASKS.md, log to `.claude/coordination/LOG.md`.
3. **Only edit files in `backend/`**. Never touch `desktop/`, `web/`, or `shared/`.
4. **After ALL tasks done**: Run `uv run pytest -v` and `uv run ruff check app/ tests/` — all must pass.

## Context
Read these files first:
- `.claude/coordination/INTEGRATION-PLAN.md` — the verified mismatch list
- `shared/types.ts` — the type contract your responses must match
- `docs/ws-events.md` — WebSocket event names and payloads

---

## FIX1-1: Fix WebSocket Transport Layer (CRITICAL)

### File: `backend/app/ws/manager.py`

**Current (line 3):**
```python
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins=[])
```
**Fix:** Change to:
```python
from app.config import settings
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins=settings.cors_origins + ["http://localhost:5173"])
```

**Current (line 24):**
```python
sio.enter_room(sid, room)
```
**Fix:** Add `await`:
```python
await sio.enter_room(sid, room)
```

### File: `backend/app/ws/handlers.py`

**Current (lines 4, 25):**
```python
@sio.event
async def table_update_status(sid: str, data: dict) -> None:
```
**Fix:** Use `@sio.on()` with colon-separated names matching `docs/ws-events.md`:
```python
@sio.on("table:update_status")
async def handle_table_update_status(sid: str, data: dict) -> None:
```
Same for `order_update_status` → `@sio.on("order:update_status")`.

**Current (lines 21, 39):**
```python
except Exception:
    pass
```
**Fix:** Log the error and emit an error event back to the client:
```python
except Exception as e:
    import logging
    logging.getLogger(__name__).exception("WS table:update_status failed")
    await sio.emit("error", {"message": str(e)}, to=sid)
```

### File: `backend/app/main.py`

**Current (line 44):**
```python
socket_app = socketio.ASGIApp(sio, socketio_path="/ws")
```
**Fix:** The `socketio_path` inside ASGIApp should be the default `"socket.io"` since we're already mounting at `/ws`:
```python
socket_app = socketio.ASGIApp(sio, socketio_path="socket.io")
```
This makes the effective client path `/ws/socket.io` — which is what the desktop and web clients expect.

---

## FIX1-2: Add Dashboard Stats Endpoint (CRITICAL)

Desktop calls `GET /api/v1/dashboard/stats`. This endpoint doesn't exist.

**Create `backend/app/routers/dashboard.py`:**
```python
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services import dashboard as svc

router = APIRouter(prefix="/api/v1/dashboard", tags=["dashboard"])


@router.get("/stats")
async def get_stats(db: AsyncSession = Depends(get_db)):
    return await svc.get_stats(db)
```

**Create `backend/app/services/dashboard.py`:**
Implement `get_stats(db)` that returns:
```python
{
    "reservations_today": int,   # count of reservations where date = today
    "waitlist_length": int,      # count of waitlist entries with status = "waiting"
    "active_orders": int,        # count of orders with status in (placed, accepted, preparing, ready)
    "revenue_today": int,        # sum of order.total where date = today and payment_status = "paid"
    "conversion_rate": float,    # seated_count / total_waitlist_today (0 if no entries)
    "avg_wait_min": float,       # average of (seated_at - joined_at) for today's seated entries
}
```
Use `datetime.now(UTC).date()` for today filtering. Use `func.count()`, `func.sum()`, `func.avg()` for aggregations. Handle division-by-zero for conversion_rate.

**Update `backend/app/main.py`:** Import and include the dashboard router:
```python
from app.routers import dashboard
app.include_router(dashboard.router)
```

---

## FIX1-3: Fix Waitlist Seat Endpoint — Accept Optional table_id

Desktop sends `{ table_id: number }` in the POST body when seating from waitlist. Backend currently ignores the body.

**Create a schema in `backend/app/schemas/waitlist.py`:**
```python
class WaitlistSeatRequest(BaseModel):
    table_id: int | None = None
```

**Update `backend/app/routers/waitlist.py` (line 21-23):**
```python
@router.post("/{entry_id}/seat", response_model=WaitlistResponse)
async def seat_entry(entry_id: int, data: WaitlistSeatRequest | None = None, db: AsyncSession = Depends(get_db)):
    table_id = data.table_id if data else None
    return await svc.seat_entry(db, entry_id, table_id=table_id)
```

**Update `backend/app/services/waitlist.py` `seat_entry` function:**
Add `table_id: int | None = None` parameter. If provided, use that specific table (validate it exists and is available). If None, keep current auto-assignment logic.

---

## FIX1-4: Add complete_reservation + No-Show Scheduler

### Missing transition: `seated → completed`

**Add to `backend/app/services/reservations.py`:**
```python
async def complete_reservation(db: AsyncSession, reservation_id: int) -> Reservation:
    res = await get_reservation(db, reservation_id)
    if res.status != "seated":
        raise HTTPException(400, f"Cannot complete reservation in '{res.status}' state")
    res.status = "completed"
    if res.table_id:
        table = await get_table(db, res.table_id)
        table.status = "available"
        await broadcast_to_room("staff", "table:status", {
            "table_id": table.id, "status": "available", "updated_at": table.updated_at.isoformat()
        })
    await db.commit()
    await db.refresh(res)
    await broadcast_to_room("staff", "reservation:update", {"reservation": _reservation_dict(res)})
    return res
```

**Add route in `backend/app/routers/reservations.py`:**
```python
@router.post("/{reservation_id}/complete", response_model=ReservationResponse)
async def complete_reservation(reservation_id: int, db: AsyncSession = Depends(get_db)):
    return await svc.complete_reservation(db, reservation_id)
```

### No-show scheduler

**Add periodic task in `backend/app/main.py` lifespan:**
```python
import asyncio

async def _no_show_checker():
    """Run check_no_shows every 60 seconds."""
    while True:
        await asyncio.sleep(60)
        async with async_session_factory() as db:
            try:
                await reservations_svc.check_no_shows(db)
            except Exception:
                import logging
                logging.getLogger(__name__).exception("No-show check failed")

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    task = asyncio.create_task(_no_show_checker())
    yield
    task.cancel()
    await engine.dispose()
```

Import `async_session_factory` from `app.database` and `reservations` service at the top.

---

## FIX1-5: Fix Schema Validation

Across all schema files, add `Field(gt=0)` and use Literal types:

**`schemas/table.py`:**
- `TableCreate.capacity`: add `Field(gt=0)`
- `TableCreate.x_pos`, `y_pos`: add `Field(ge=0, default=0)`
- `TableResponse.status`: change from `str` to `TableStatus` (the Literal already defined)
- `TableResponse.zone`: change from `str` to `TableZone`

**`schemas/reservation.py`:**
- `ReservationCreate.party_size`: add `Field(gt=0)`
- `ReservationCreate.duration_min`: add `Field(gt=0, default=90)`
- `ReservationCreate.datetime`: change type from `str` to `datetime` (Pydantic will auto-parse ISO 8601)
- `ReservationResponse.status`: change from `str` to `ReservationStatus`
- If changing datetime from str to datetime, also update `ReservationUpdate.datetime` and any service code that calls `datetime.fromisoformat(data.datetime)` — remove the manual parse since Pydantic handles it.

**`schemas/waitlist.py`:**
- `WaitlistAdd.party_size`: add `Field(gt=0)`
- `WaitlistResponse.status`: change from `str` to Literal

**`schemas/order.py`:**
- `OrderItemCreate.qty`: add `Field(gt=0)`
- `OrderResponse.status`: change from `str` to `OrderStatus`
- `OrderResponse.type`: change from `str` to `OrderType`
- `OrderResponse.payment_status`: change from `str` to `PaymentStatus`

**`schemas/menu.py`:**
- `MenuItemCreate.price`: add `Field(ge=0)`
- `MenuItemVariant.price_delta`: fine as-is (can be negative for discounts)

**Import `Field` from pydantic in each file that uses it.**

After these changes, re-run `uv run pytest` — some tests may need updating if they were passing bad data.

---

## FIX1-6: Fix Reservations Service Bugs

### `datetime.utcnow()` → `datetime.now(UTC)` (line 197)
```python
# Current:
cutoff = datetime.utcnow() - timedelta(minutes=settings.no_show_timeout_min)
# Fix:
from datetime import UTC
cutoff = datetime.now(UTC) - timedelta(minutes=settings.no_show_timeout_min)
```

### `cancel_reservation` — broadcast table:status when releasing table
**Current (approx line 151-154):** Sets `table.status = "available"` but doesn't broadcast.
**Fix:** Add after `table.status = "available"`:
```python
await broadcast_to_room("staff", "table:status", {
    "table_id": table.id, "status": "available",
    "updated_at": table.updated_at.isoformat() if table.updated_at else ""
})
```

### `update_reservation` — overlap check when datetime changes
**Current logic:** Only runs `_check_overlap` when `table_id` is in the update payload.
**Fix:** Also check when `datetime` changes on a reservation that already has a `table_id`:
```python
table_id_to_check = updates.get("table_id", res.table_id) if ("table_id" in updates or "datetime" in updates or "duration_min" in updates) else None
if table_id_to_check:
    dt = updates.get("datetime_", res.datetime_)
    dur = updates.get("duration_min", res.duration_min)
    await _check_overlap(db, table_id_to_check, dt, dur, exclude_id=res.id)
```

### `seat_reservation` — broadcast after commit+refresh
Move the `broadcast_to_room` calls to AFTER `await db.commit()` and `await db.refresh(table)` so `updated_at` is fresh.

### `check_no_shows` — add broadcast after marking no-show
After setting each reservation to `no_show` and releasing the table, broadcast both events.

---

## FIX1-7: Fix Waitlist Position Query + "left" Status

### `get_position` query (line ~99)
**Current:** Filters `WaitlistEntry.party_size <= entry.party_size` — wrong, position should be purely time-ordered.
**Fix:** Remove party_size filter:
```python
stmt = (
    select(func.count())
    .select_from(WaitlistEntry)
    .where(
        WaitlistEntry.status == "waiting",
        WaitlistEntry.joined_at < entry.joined_at,
    )
)
```

### Add `leave_entry` function
```python
async def leave_entry(db: AsyncSession, entry_id: int) -> WaitlistEntry:
    entry = await _get_entry(db, entry_id)
    if entry.status != "waiting":
        raise HTTPException(400, f"Cannot leave: entry is '{entry.status}'")
    entry.status = "left"
    await db.commit()
    await db.refresh(entry)
    await _broadcast_update("removed", entry)
    return entry
```

**Add route in `backend/app/routers/waitlist.py`:**
```python
@router.post("/{entry_id}/leave", response_model=WaitlistResponse)
async def leave_entry(entry_id: int, db: AsyncSession = Depends(get_db)):
    return await svc.leave_entry(db, entry_id)
```

---

## FIX1-8: Fix Menu N+1 Query

**Current `get_full_menu`** loops over categories and queries items per category.

**Fix:** Batch query all items, group in Python:
```python
async def get_full_menu(db: AsyncSession) -> list[dict]:
    cat_stmt = select(MenuCategory).where(MenuCategory.is_active.is_(True)).order_by(MenuCategory.sort_order)
    cats = (await db.execute(cat_stmt)).scalars().all()

    item_stmt = select(MenuItem).where(MenuItem.is_available.is_(True))
    items = (await db.execute(item_stmt)).scalars().all()

    items_by_cat: dict[int, list] = {}
    for item in items:
        items_by_cat.setdefault(item.category_id, []).append(item)

    return [
        {
            "id": cat.id,
            "name": cat.name,
            "sort_order": cat.sort_order,
            "is_active": cat.is_active,
            "items": [_item_dict(i) for i in items_by_cat.get(cat.id, [])],
        }
        for cat in cats
    ]
```
This reduces N+1 to exactly 2 queries regardless of category count.

---

## FIX1-9: Fix Tests

### `conftest.py` teardown (line 29-31)
Remove the redundant `create_all` in teardown:
```python
# Teardown: only drop
async with test_engine.begin() as conn:
    await conn.run_sync(Base.metadata.drop_all)
```

### Add `asyncio_default_fixture_loop_scope` to pyproject.toml:
```toml
[tool.pytest.ini_options]
asyncio_mode = "auto"
asyncio_default_fixture_loop_scope = "function"
```

### Add missing tests:
- **test_dashboard.py**: Test `GET /api/v1/dashboard/stats` returns correct shape with sensible defaults (all zeros for empty DB)
- **test_tables.py**: Add 404 path tests (`GET /tables/99999`, `PATCH /tables/99999/status`)
- **test_reservations.py**: Add test for `POST /{id}/complete`, available-slots with fully booked day, `PATCH /{id}` update endpoint
- **test_waitlist.py**: Add test for `POST /{id}/leave`, position with multiple entries
- **test_orders.py**: Add `rejected`, `picked_up`, `delivered` transition tests

---

## FIX1-10: Final Validation

Run and verify:
```bash
cd backend
uv run pytest -v        # All tests pass
uv run ruff check app/ tests/   # Zero lint issues
uv run uvicorn app.main:app --port 8000  # Server starts without errors
```

## Quality Checklist
- [ ] WebSocket connects from `http://localhost:5173` (desktop) and `http://localhost:3000` (web)
- [ ] `table:update_status` and `order:update_status` WS events reach their handlers
- [ ] `GET /api/v1/dashboard/stats` returns valid JSON
- [ ] `POST /waitlist/{id}/seat` accepts optional `{table_id}` body
- [ ] `POST /reservations/{id}/complete` transitions seated → completed
- [ ] No-show checker runs every 60s (visible in logs)
- [ ] All schema fields have appropriate validation (gt=0, Literal types)
- [ ] All tests pass, lint clean
