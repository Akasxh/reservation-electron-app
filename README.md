# RestoPOS — Restaurant Management System

A full-stack restaurant management platform with a **staff desktop app** (Electron) and a **customer-facing web app** (Next.js), powered by a **FastAPI** backend with real-time WebSocket updates.

Built from scratch in ~1 hour using multi-agent AI collaboration (15 parallel Claude agents).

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
        Web["<b>Customer Web App</b><br/>Next.js 15 · React 19<br/>Tailwind 4<br/><i>:3000</i>"]
        Desktop["<b>Staff Desktop App</b><br/>Electron · React 19<br/>Zustand · react-konva<br/><i>Vite</i>"]
    end

    subgraph Backend
        API["<b>FastAPI</b><br/>REST API · /api/v1<br/>Pydantic v2<br/><i>:8000</i>"]
        WS["<b>Socket.IO</b><br/>Real-time events<br/>/ws"]
        DB[("SQLite<br/>SQLAlchemy<br/>Alembic")]
    end

    Web -- "REST" --> API
    Web -. "Socket.IO" .-> WS
    Desktop -- "REST" --> API
    Desktop -. "Socket.IO" .-> WS
    API --> DB
    WS --> DB

    style Web fill:#0f172a,stroke:#38bdf8,color:#e2e8f0
    style Desktop fill:#0f172a,stroke:#a78bfa,color:#e2e8f0
    style API fill:#1e293b,stroke:#34d399,color:#e2e8f0
    style WS fill:#1e293b,stroke:#fbbf24,color:#e2e8f0
    style DB fill:#1e293b,stroke:#fb923c,color:#e2e8f0
```

| Layer | Stack |
|-------|-------|
| **Backend** | FastAPI, SQLAlchemy (async), SQLite, python-socketio, Alembic, Pydantic v2 |
| **Desktop** | Electron 33, React 19, Tailwind 4, Zustand, react-konva, Socket.IO client |
| **Web** | Next.js 15 (Turbopack), React 19, Tailwind 4, Socket.IO client |
| **Shared** | `shared/types.ts` — single source of truth for all API types |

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
- **Floor Map** — drag-and-drop table layout with color-coded status (available/reserved/seated/occupied/billing/cleanup)
- **Reservations** — calendar view with confirm/seat/complete/no-show actions
- **Waitlist** — live queue with elapsed time, seat or remove entries
- **Orders** — kanban board (placed → accepted → preparing → ready → served) with sound notifications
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
bun run dev    # → http://localhost:3000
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
| **Menu** | `GET /menu` (categories + items), `POST /categories`, `POST /items`, `PATCH /items/:id` |
| **Orders** | `GET /orders`, `POST /orders`, `POST /:id/status`, `POST /:id/cancel`, `GET /:id` |
| **Dashboard** | `GET /dashboard/stats` |

### WebSocket Rooms
- `staff` — desktop app receives all events
- `order:{id}` — customer tracks their specific order
- `waitlist` — live queue position updates

---

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── models/        # SQLAlchemy models (7 tables)
│   │   ├── routers/       # FastAPI route handlers
│   │   ├── schemas/       # Pydantic request/response models
│   │   ├── ws/            # Socket.IO event handlers
│   │   └── main.py
│   ├── alembic/           # database migrations
│   └── tests/             # 63 pytest tests
├── desktop/
│   └── src/
│       ├── main/          # Electron main process
│       └── renderer/
│           ├── pages/     # 6 page components
│           ├── stores/    # Zustand stores (5)
│           └── lib/       # API client, socket, utils
├── web/
│   └── src/
│       ├── app/           # Next.js routes (menu, checkout, reservations, track)
│       ├── components/    # UI primitives + feature components
│       └── lib/           # API client, socket, hooks
└── shared/
    └── types.ts           # Shared TypeScript type contract
```

---

## Testing

```bash
cd backend
uv run pytest                # run all 63 tests
uv run pytest -x             # stop on first failure
uv run pytest -k "test_order" # run specific tests
```

---

## Tech Choices

| Decision | Rationale |
|----------|-----------|
| SQLite | Single-restaurant app, no need for Postgres. Zero-config, embedded. |
| Socket.IO | Reliable real-time with auto-reconnect, rooms, and fallback transport. |
| Zustand | Minimal boilerplate state management for React, perfect for desktop app stores. |
| react-konva | Canvas-based floor map with drag-and-drop, zoom, and custom rendering. |
| Tailwind 4 | Utility-first CSS with zero config in v4. |
| uv + bun | Fastest package managers for Python and JS respectively. |

---

## How It Was Built

This entire application was built in approximately one hour using **15 parallel Claude Code agents** coordinated by an orchestrator agent:

1. **Orchestrator** — designed shared types, API spec, WebSocket contract, created workstream prompts
2. **3 build agents** (backend, desktop, web) — implemented full applications in parallel
3. **10 review agents** — cross-referenced all three codebases for integration mismatches
4. **3 mapping agents** — pinpointed exact line numbers for all fixes
5. **3 fix agents** — resolved 31 integration issues across all codebases
6. **Final verification** — 15-agent sweep confirmed all builds pass and tests green

---

## License

MIT
