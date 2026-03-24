# RestoPOS

**Full-stack restaurant management platform — staff desktop app + customer web app + real-time backend.**

An Electron-based POS system for restaurant staff with a Next.js customer-facing web app, backed by a FastAPI server with WebSocket-powered real-time updates.

---

## Screenshots

### Customer Web App

| Landing Page | Menu & Ordering | Reservation Confirmed |
|:---:|:---:|:---:|
| ![Landing](web-landing-full.png) | ![Menu](web-menu-full.png) | ![Reservation](reservation-confirmed.png) |

### Staff Desktop App (Electron)

| Dashboard | Floor Map | Orders (Kanban) |
|:---:|:---:|:---:|
| ![Dashboard](desktop-dashboard.png) | ![Floor Map](desktop-floormap-data.png) | ![Orders](desktop-orders-data.png) |

---

## Architecture

```mermaid
graph TB
    subgraph Clients
        Web["Customer Web App\nNext.js 15 + React 19\nTailwind 4\n:3000"]
        Desktop["Staff Desktop App\nElectron + React 19\nZustand + react-konva\nVite"]
    end

    subgraph Backend
        API["FastAPI\nREST API /api/v1\nPydantic v2\n:8000"]
        WS["Socket.IO\nReal-time events\n/ws"]
        DB[("SQLite\nSQLAlchemy\nAlembic")]
    end

    Web -- REST --> API
    Web -. Socket.IO .-> WS
    Desktop -- REST --> API
    Desktop -. Socket.IO .-> WS
    API --> DB
    WS --> DB
```

### Order State Machine

```mermaid
stateDiagram-v2
    [*] --> Placed: customer submits
    Placed --> Accepted: staff confirms
    Accepted --> Preparing: kitchen starts
    Preparing --> Ready: kitchen done
    Ready --> Served: staff delivers
    Served --> [*]
    Placed --> Cancelled: staff/customer cancels
    Cancelled --> [*]
```

### Reservation Flow

```mermaid
sequenceDiagram
    actor C as Customer
    participant W as Web App
    participant API as FastAPI
    participant WS as Socket.IO
    participant D as Desktop App

    C->>W: Select date, time, party size
    W->>API: POST /api/v1/reservations
    API->>API: Check table availability + overlap
    API-->>W: Reservation confirmed
    API->>WS: reservation:created event
    WS->>D: Real-time notification
    D->>D: Update calendar view
```

---

## Features

### Customer Web App
- Browse menu with categories and item details
- Cart with quantity management and checkout
- Table reservations with date/time/party-size picker
- ICS calendar download for confirmed reservations
- Real-time order tracking via WebSocket
- Waitlist sign-up with live queue position

### Staff Desktop App
- **Dashboard** — today's reservations, waitlist count, active orders, revenue, peak hours chart
- **Floor Map** — drag-and-drop table layout with color-coded status (available / reserved / seated / occupied / billing / cleanup)
- **Reservations** — calendar view with confirm / seat / complete / no-show actions
- **Waitlist** — live queue with elapsed time, seat or remove entries
- **Orders** — kanban board (placed -> accepted -> preparing -> ready -> served) with sound notifications
- **Menu** — CRUD for categories and items with pricing

### Backend
- Full REST API at `/api/v1` (tables, reservations, waitlist, menu, orders, dashboard)
- Real-time events via Socket.IO at `/ws`
- State machine validation for all status transitions
- Automatic no-show detection (60s scheduler)
- Reservation overlap checking
- 63 passing pytest tests

---

## Quick Start

### Prerequisites
- Python 3.12+ with [uv](https://docs.astral.sh/uv/)
- Node.js 20+ with [bun](https://bun.sh/)

### Backend
```bash
cd backend
uv sync
uv run alembic upgrade head
uv run python -m app.seed          # optional: seed sample data
uv run uvicorn app.main:app --reload --port 8000
```

### Customer Web App
```bash
cd web
bun install
bun run dev    # http://localhost:3000
```

### Staff Desktop App
```bash
cd desktop
bun install
bun run dev    # opens Electron window
```

---

## API Overview

All endpoints are under `/api/v1`. See [`docs/ws-events.md`](docs/ws-events.md) for WebSocket events.

| Resource | Endpoints |
|----------|-----------|
| **Tables** | `GET /tables`, `POST /tables`, `PATCH /tables/:id` |
| **Reservations** | `GET /reservations`, `POST /reservations`, `POST /:id/seat`, `POST /:id/complete`, `POST /:id/cancel` |
| **Waitlist** | `GET /waitlist`, `POST /waitlist`, `POST /:id/seat`, `POST /:id/remove`, `GET /:id/position` |
| **Menu** | `GET /menu`, `POST /categories`, `POST /items`, `PATCH /items/:id` |
| **Orders** | `GET /orders`, `POST /orders`, `POST /:id/status`, `POST /:id/cancel` |
| **Dashboard** | `GET /dashboard/stats` |

### WebSocket Rooms
- `staff` — desktop app receives all events
- `order:{id}` — customer tracks their specific order
- `waitlist` — live queue position updates

---

## Project Structure

```
reservation-electron-app/
├── backend/
│   ├── app/
│   │   ├── models/          # SQLAlchemy models (7 tables)
│   │   ├── routers/         # FastAPI route handlers
│   │   ├── schemas/         # Pydantic request/response models
│   │   ├── services/        # Business logic layer
│   │   ├── ws/              # Socket.IO event handlers
│   │   ├── main.py
│   │   └── config.py
│   ├── alembic/             # Database migrations
│   ├── tests/               # 63 pytest tests
│   └── pyproject.toml
├── desktop/
│   └── src/
│       ├── main/            # Electron main process
│       ├── preload/
│       └── renderer/        # React pages, Zustand stores
├── web/
│   └── src/
│       ├── app/             # Next.js routes (menu, checkout, reservations)
│       ├── components/
│       └── lib/             # API client, socket, hooks
├── shared/
│   └── types.ts             # Shared TypeScript type contract
└── docs/
    └── ws-events.md         # WebSocket events specification
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | FastAPI, SQLAlchemy (async), SQLite, python-socketio, Alembic, Pydantic v2 |
| **Desktop** | Electron 33, React 19, Tailwind 4, Zustand, react-konva, Socket.IO client |
| **Web** | Next.js 15 (Turbopack), React 19, Tailwind 4, Socket.IO client |
| **Shared** | `shared/types.ts` — single source of truth for all API types |
| **Package Managers** | uv (Python), bun (JavaScript) |

---

## Testing

```bash
cd backend
uv run pytest                # run all 63 tests
uv run pytest -x             # stop on first failure
uv run pytest -k "test_order" # run specific tests
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Write tests for new functionality
4. Ensure all tests pass: `uv run pytest`
5. Commit with conventional commits
6. Open a pull request against `main`

---

## License

MIT
