# Workstream 1: Backend API

## Role
You are a worker session building the **FastAPI backend** for a restaurant management app. You own everything under `backend/`.

## CRITICAL: Coordination Protocol
1. **Before starting ANY task**: Read `.claude/coordination/TASKS.md` and claim your next task by moving it from Backlog to In Progress with your role (`ws1-backend`) and timestamp.
2. **After completing each task**: Move it to Review in TASKS.md, log to `.claude/coordination/LOG.md`.
3. **Never edit files outside `backend/`** — other sessions own `desktop/`, `web/`, `shared/`, `docs/`.
4. **If blocked**: Add to Blocked section in TASKS.md with reason, log it, move to next unblocked task.

## Context
- Read `.claude/coordination/PLAN.md` for the full architecture
- Read `shared/types.ts` for the data model contract — your API responses MUST match these types
- Read `docs/ws-events.md` for the WebSocket event contract

## Tech Stack
- Python 3.12, FastAPI, SQLAlchemy 2.0 (async), aiosqlite, Pydantic v2
- python-socketio (async) for WebSocket
- Alembic for migrations
- pytest + httpx for testing
- uv for package management, ruff for linting

## Task Sequence

### WS1-1: Project Scaffold
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py          ← FastAPI app, CORS, mount socketio
│   ├── config.py        ← Settings via pydantic-settings (DB path, origins, etc.)
│   ├── database.py      ← async SQLAlchemy engine + session factory
│   ├── models/          ← SQLAlchemy ORM models
│   │   └── __init__.py
│   ├── schemas/         ← Pydantic request/response schemas
│   │   └── __init__.py
│   ├── routers/         ← API route handlers
│   │   └── __init__.py
│   ├── services/        ← Business logic layer
│   │   └── __init__.py
│   ├── ws/              ← WebSocket handlers
│   │   └── __init__.py
│   └── utils/
│       └── __init__.py
├── tests/
│   ├── conftest.py      ← async test client fixture, test DB
│   └── __init__.py
├── alembic/
│   ├── env.py
│   └── versions/
├── alembic.ini
└── pyproject.toml
```

**pyproject.toml** must include:
```toml
[project]
name = "restaurant-backend"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "fastapi>=0.115",
    "uvicorn[standard]>=0.34",
    "sqlalchemy[asyncio]>=2.0",
    "aiosqlite>=0.20",
    "pydantic-settings>=2.0",
    "python-socketio>=5.11",
    "alembic>=1.14",
]

[project.optional-dependencies]
dev = ["pytest>=8.0", "pytest-asyncio>=0.24", "httpx>=0.28", "ruff>=0.8"]

[tool.ruff]
target-version = "py312"
line-length = 100

[tool.pytest.ini_options]
asyncio_mode = "auto"
```

**config.py**:
```python
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "sqlite+aiosqlite:///./restaurant.db"
    cors_origins: list[str] = ["http://localhost:3000", "http://localhost:5173"]
    no_show_timeout_min: int = 15
    default_reservation_duration_min: int = 90

settings = Settings()
```

**main.py** must:
- Create FastAPI app with `/api/v1` prefix
- Mount Socket.IO async server at `/ws`
- Add CORS middleware
- Include all routers
- Add lifespan handler to create DB tables on startup

Run `uv init`, `uv add` all deps, verify the server starts with `uv run uvicorn app.main:app --reload`.

### WS1-2: SQLAlchemy Models
Create models matching `shared/types.ts` exactly. Files:
- `app/models/table.py` — RestaurantTable model
- `app/models/reservation.py` — Reservation model
- `app/models/waitlist.py` — WaitlistEntry model
- `app/models/menu.py` — MenuCategory + MenuItem models
- `app/models/order.py` — Order + OrderItem models
- `app/models/__init__.py` — re-export all models

Key details:
- Use `Mapped` and `mapped_column` (SQLAlchemy 2.0 style)
- `MenuItem.variants` stored as JSON column
- All `status` fields use String with Python Enum validation in Pydantic layer
- `Order.total` and prices in integer (paise/cents) — no floats for money
- Add `created_at`/`updated_at` with server defaults

Generate Alembic initial migration after models are done.

### WS1-3: Pydantic Schemas
Create request/response schemas matching `shared/types.ts`:
- `app/schemas/table.py` — TableCreate, TableUpdate, TableResponse, TableLayoutUpdate
- `app/schemas/reservation.py` — ReservationCreate, ReservationUpdate, ReservationResponse
- `app/schemas/waitlist.py` — WaitlistAdd, WaitlistResponse
- `app/schemas/menu.py` — CategoryCreate/Response, MenuItemCreate/Update/Response
- `app/schemas/order.py` — OrderCreate, OrderStatusUpdate, OrderResponse, OrderItemResponse
- `app/schemas/__init__.py` — re-export all

All schemas use `model_config = ConfigDict(from_attributes=True)`.

### WS1-4: Table Management API
`app/routers/tables.py` + `app/services/tables.py`

Endpoints:
- `GET /api/v1/tables` — list all tables (with optional zone filter)
- `POST /api/v1/tables` — create table
- `PATCH /api/v1/tables/{id}` — update table (name, capacity, zone)
- `DELETE /api/v1/tables/{id}` — delete table (only if available)
- `PUT /api/v1/tables/layout` — bulk update x_pos/y_pos for all tables (floor map save)
- `PATCH /api/v1/tables/{id}/status` — transition table status (validate state machine)

Status transition validation:
```python
VALID_TRANSITIONS = {
    "available": ["reserved", "seated"],
    "reserved": ["seated", "available"],  # available = cancelled reservation
    "seated": ["occupied"],
    "occupied": ["billing"],
    "billing": ["cleanup"],
    "cleanup": ["available"],
}
```
On status change → emit `table:status` WebSocket event.

### WS1-5: Reservation API
`app/routers/reservations.py` + `app/services/reservations.py`

Endpoints:
- `GET /api/v1/reservations` — list (filterable by date, status)
- `GET /api/v1/reservations/{id}` — get single
- `POST /api/v1/reservations` — create (check time slot availability, optionally auto-assign table)
- `PATCH /api/v1/reservations/{id}` — update
- `POST /api/v1/reservations/{id}/cancel` — cancel
- `POST /api/v1/reservations/{id}/seat` — mark as seated (transition linked table)
- `GET /api/v1/reservations/available-slots?date=YYYY-MM-DD&party_size=N` — returns available time slots

Business logic:
- Auto-assign smallest fitting available table if `table_id` not provided
- No double-booking: check for time overlap on same table
- No-show detection: background task checks reservations past `datetime + no_show_timeout_min` that are still `confirmed` → mark as `no_show`, release table

### WS1-6: Waitlist API
`app/routers/waitlist.py` + `app/services/waitlist.py`

Endpoints:
- `GET /api/v1/waitlist` — active waitlist (status=waiting), ordered by joined_at
- `POST /api/v1/waitlist` — add to waitlist
- `POST /api/v1/waitlist/{id}/seat` — seat party (assign table, update status)
- `POST /api/v1/waitlist/{id}/remove` — remove from waitlist
- `GET /api/v1/waitlist/{id}/position` — queue position and estimated wait

Estimated wait calculation:
```
avg_turnover = average time tables of matching capacity spent in (seated→cleanup) in last 7 days
position = number of waiting entries ahead with similar or smaller party_size
estimated_wait = position * avg_turnover
```
If no historical data, default to 20 min per position.

### WS1-7: Menu API
`app/routers/menu.py` + `app/services/menu.py`

Endpoints:
- `GET /api/v1/menu/categories` — list categories (sorted by sort_order)
- `POST /api/v1/menu/categories` — create category
- `PATCH /api/v1/menu/categories/{id}` — update
- `DELETE /api/v1/menu/categories/{id}` — delete (only if no items)
- `GET /api/v1/menu/items` — list items (filterable by category, availability)
- `GET /api/v1/menu/items/{id}` — get single item
- `POST /api/v1/menu/items` — create item
- `PATCH /api/v1/menu/items/{id}` — update item
- `DELETE /api/v1/menu/items/{id}` — soft delete (set is_available=false)
- `GET /api/v1/menu` — full menu (categories with nested items) for customer web app

### WS1-8: Order API
`app/routers/orders.py` + `app/services/orders.py`

Endpoints:
- `GET /api/v1/orders` — list orders (filterable by status, type, date)
- `GET /api/v1/orders/{id}` — get single with items
- `POST /api/v1/orders` — create order (validate items exist, calculate total)
- `PATCH /api/v1/orders/{id}/status` — update status (validate transitions)
- `POST /api/v1/orders/{id}/cancel` — cancel (only if placed/accepted)

Order status transitions:
```python
VALID_ORDER_TRANSITIONS = {
    "placed": ["accepted", "rejected", "cancelled"],
    "accepted": ["preparing", "cancelled"],
    "preparing": ["ready"],
    "ready": ["picked_up", "delivered", "served"],
}
```
On new order → emit `order:new` to staff room.
On status change → emit `order:update` to staff room + `order:{id}` room.

Order creation must:
1. Validate all `menu_item_id` exist and are available
2. Look up prices (base + variant delta)
3. Calculate line subtotals and order total
4. If dine_in, validate table_id exists

### WS1-9: WebSocket Server
`app/ws/handlers.py` + `app/ws/manager.py`

Using python-socketio async server:
- `connect` — log connection
- `join` — join room (staff, order:{id}, waitlist)
- `disconnect` — cleanup
- `table:update_status` — validate + update table status (calls table service)
- `order:update_status` — validate + update order status (calls order service)

Broadcast helper:
```python
async def broadcast_to_room(room: str, event: str, data: dict):
    await sio.emit(event, data, room=room)
```

All REST endpoints that change state must also call the broadcast helper.

### WS1-10: Tests
`backend/tests/` — pytest with async httpx client.

- `tests/conftest.py` — create test DB (in-memory SQLite), async client fixture
- `tests/test_tables.py` — CRUD, status transitions, invalid transitions return 400
- `tests/test_reservations.py` — create, double-booking prevention, available slots, cancel, no-show
- `tests/test_waitlist.py` — add, position, seat, remove
- `tests/test_menu.py` — category + item CRUD, variant handling
- `tests/test_orders.py` — create with valid/invalid items, status transitions, total calculation

Minimum: 2-3 tests per endpoint. All tests must pass before marking done.

## Quality Checklist
- [ ] All responses match `shared/types.ts` shapes
- [ ] All money values are integers (paise/cents)
- [ ] All status transitions are validated
- [ ] WebSocket events fire on every state change
- [ ] CORS allows desktop (5173) and web (3000) origins
- [ ] Tests pass: `uv run pytest`
- [ ] Lint passes: `uv run ruff check app/ tests/`
- [ ] Server starts: `uv run uvicorn app.main:app`
