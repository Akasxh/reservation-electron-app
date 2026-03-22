# Restaurant App — Master Plan

## Vision
Single-restaurant Electron desktop app for table reservations, waitlist management, and dine-in + online ordering. Paired with a customer-facing web app and a shared FastAPI backend.

## Architecture

```
Electron App (React + Tailwind + Zustand) ──┐
                                             ├── FastAPI Backend (Python) ── SQLite
Customer Web App (Next.js)            ──────┘         │
                                                ┌─────┴─────┐
                                              Twilio    Razorpay
```

### Three Parallel Workstreams

| Stream | Branch | Owner | Scope |
|--------|--------|-------|-------|
| **WS-1: Backend API** | `feature/backend-api` | Worker 1 | FastAPI + SQLite + WebSocket + all API endpoints |
| **WS-2: Electron Desktop** | `feature/electron-desktop` | Worker 2 | Electron shell + React UI for floor map, reservations, orders |
| **WS-3: Customer Web App** | `feature/customer-web` | Worker 3 | Next.js public-facing menu, reservation booking, order placement |

### Integration Points (Orchestrator handles)
- Shared API contract (OpenAPI spec in `docs/api-spec.yaml`)
- Shared TypeScript types in `shared/types.ts` (consumed by WS-2 and WS-3)
- WebSocket event contract in `docs/ws-events.md`
- Database schema is source of truth from WS-1

## Tech Stack
- **Backend**: Python 3.12, FastAPI, SQLAlchemy 2.0, SQLite, python-socketio
- **Desktop**: Electron 33+, React 19, Tailwind 4, Zustand, react-konva (floor map)
- **Web**: Next.js 15, React 19, Tailwind 4
- **Shared**: TypeScript types, OpenAPI spec
- **Tools**: uv (Python), bun (JS/TS), ruff (Python lint), biome (JS/TS lint)

## Data Model

```sql
-- Core tables (WS-1 owns schema, WS-2/WS-3 consume via API)
tables:          id, name, capacity, zone, x_pos, y_pos, status, updated_at
reservations:    id, table_id, customer_name, phone, party_size, datetime, duration_min, status, notes, created_at
waitlist:        id, customer_name, phone, party_size, joined_at, estimated_wait_min, status, seated_at
menu_categories: id, name, sort_order, is_active
menu_items:      id, category_id, name, description, price, image_url, is_available, variants(JSON)
orders:          id, type(dine_in/takeaway/delivery), table_id?, customer_name, phone, address?, status, total, payment_status, payment_id, created_at, updated_at
order_items:     id, order_id, menu_item_id, variant_selected, qty, unit_price, subtotal
```

## Table Status State Machine
```
Available → Reserved → Seated → Occupied → Billing → Cleanup → Available
                ↓                                        ↑
           No-Show (auto after 15min) ───────────────────┘
```

## Order Status Flow
```
Placed → Accepted → Preparing → Ready → Picked Up / Delivered / Served
  ↓         ↓
Cancelled  Rejected
```

## Directory Structure
```
/
├── backend/              ← WS-1 owns entirely
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models/       ← SQLAlchemy models
│   │   ├── schemas/      ← Pydantic schemas
│   │   ├── routers/      ← API route handlers
│   │   ├── services/     ← Business logic
│   │   ├── ws/           ← WebSocket handlers
│   │   └── utils/
│   ├── tests/
│   ├── pyproject.toml
│   └── alembic/          ← DB migrations
├── desktop/              ← WS-2 owns entirely
│   ├── src/
│   │   ├── main/         ← Electron main process
│   │   ├── renderer/     ← React app
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── stores/
│   │   │   ├── hooks/
│   │   │   └── lib/
│   │   └── preload/
│   ├── package.json
│   └── electron-builder.yml
├── web/                  ← WS-3 owns entirely
│   ├── src/
│   │   ├── app/          ← Next.js app router
│   │   ├── components/
│   │   ├── lib/
│   │   └── hooks/
│   └── package.json
├── shared/               ← Orchestrator owns, all consume
│   └── types.ts
├── docs/                 ← Orchestrator owns
│   ├── api-spec.yaml
│   └── ws-events.md
└── .claude/coordination/ ← Orchestrator owns
```
