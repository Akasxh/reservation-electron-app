# Consolidated Review Report

**Date**: 2026-03-22 | **Reviewer**: Orchestrator (10 parallel agents)

## Build Status

| Component | Build | Tests | Lint |
|-----------|-------|-------|------|
| Backend (FastAPI) | Starts | 47/47 pass | ruff clean |
| Desktop (Electron) | TS clean, Vite builds | N/A | 15 biome warnings (a11y) |
| Web (Next.js) | TS clean, Next builds | N/A | biome clean |

---

## CRITICAL Issues (Must Fix) — 25 total

### C1. WebSocket Layer Is Non-Functional (7 issues)
- **Backend never emits any WS events** — `table:status`, `order:new`, `order:update`, `reservation:update`, `waitlist:update` are listened for by both frontends but never broadcast from any service. Real-time updates are completely broken.
- **Socket.IO CORS blocks all connections** — `ws/manager.py:3` has `cors_allowed_origins=[]` (empty list = reject all).
- **`sio.enter_room` not awaited** — `ws/manager.py:24` — client may never join room.
- **Socket.IO path double-mount** — `main.py:44` mounts at `/ws` with `socketio_path="/ws"` creating `/ws/ws`. Desktop uses `path: "/ws"` (wrong), web uses `path: "/ws/socket.io"`.
- **WS handler event names wrong** — `handlers.py` uses `@sio.event` (maps to `table_update_status`) but clients emit `table:update_status` (colon separator). Need `@sio.on("table:update_status")`.
- **Bare `except Exception: pass`** in WS handlers — `handlers.py:21,39` — all errors silently eaten, no feedback to client.
- **Web socket hardcodes `localhost:8000`** — bypasses Next.js proxy, breaks any non-localhost deployment.

### C2. REST API Contract Mismatches (6 issues)
- **Desktop `PATCH /reservations/{id}/status`** — endpoint doesn't exist. Backend has `POST /cancel` and `POST /seat`.
- **Desktop `DELETE /waitlist/{id}`** — backend only has `POST /waitlist/{id}/remove`. Will get 405.
- **Desktop `GET /dashboard/stats`** — endpoint not implemented in backend. Will 404.
- **Desktop `waitlist.seat` body `table_id` silently discarded** — backend handler ignores request body.
- **Web `GET /menu` response shape mismatch** — backend returns `FullMenuCategory[]`, web expects `{categories, items}`. Menu page will render empty.
- **Web `available-slots` response shape** — backend returns `{slots: [...]}`, web expects `string[]`. Reservation booking broken.

### C3. State Machine Gaps (4 issues)
- **`completed` reservation status never implemented** — no function, no route, no transition from `seated → completed`.
- **`waiting → left` waitlist transition missing** — only `cancelled` exists, no way to distinguish voluntary departure.
- **`check_no_shows` is dead code** — never scheduled, no background task in `main.py` lifespan.
- **`cancel_reservation` doesn't broadcast table:status WS event** — table resets silently.

### C4. Frontend Runtime Bugs (8 issues)
- **Desktop: Socket listeners accumulate on re-mount** — all 4 stores call `socket.on()` in `init()` with no cleanup. Duplicate handlers fire on HMR/StrictMode.
- **Desktop: No error handling on ANY form submit** — every async mutation has no try/catch. Failures are invisible.
- **Desktop: Optimistic table status update never rolls back** — `FloorMapPage.tsx:293-301`.
- **Desktop: Reservation WS handler ignores selected date** — cross-day reservations appear in wrong view.
- **Web: `useOrderTracking` polling + WS run simultaneously** — `wsConnected` captured in closure, never updates for interval callback.
- **Web: `MenuItemDetail` doesn't reset state when item changes** — variant/qty from previous item carries over.
- **Web: `handlePlaceOrder` passes `Number("Table 4")` = NaN → null** — dine-in orders silently lose table.
- **Web: `generateICS` anchor not appended to DOM** — fails silently in Safari/Firefox.

---

## HIGH Issues (Should Fix) — 12 total

### Backend
- **`datetime.utcnow()` is naive** — `reservations.py:197` — will crash if compared with aware datetimes. Use `datetime.now(UTC)`.
- **`seat_reservation` broadcasts stale `updated_at`** — fires before `db.commit()` and `db.refresh()`.
- **`get_position` query filter is wrong** — filters by `party_size <=` instead of purely time-ordered.
- **`update_reservation` skips overlap check when only datetime changes** — only checks when `table_id` in payload.
- **`cancel_order` duplicates transition logic** — separate code path from `VALID_ORDER_TRANSITIONS`, maintenance risk.
- **Route ordering** — `PUT /layout` registered after `/{table_id}` param routes.

### Desktop
- **`socket.ts` auto-connects before handlers registered** — `join` event may never fire.
- **No toast/notification system exists** — spec requires "API errors shown as toast notifications" but no component was built.
- **`WaitlistPage` elapsed time freezes** — `minutesSince()` computed once, never re-renders.
- **`OrderCard` same frozen timer issue**.

### Web
- **`useReservation` has fetch race condition** — rapid date/partySize changes can set stale slots.
- **API error messages show raw JSON** — `api.ts` surfaces `{"detail": "..."}` as-is to users.

---

## WARNING Issues — 30+ total (summarized)

### Backend
- No input validation on `party_size`, `capacity`, `qty`, `price` — zero/negatives accepted
- N+1 queries in `_auto_assign_table` (up to 1300 queries) and `get_full_menu`
- `ReservationCreate.datetime` typed as `str` not `datetime` — invalid dates give 500 not 422
- `cancel_reservation` permits `seated → cancelled` (not in plan) and doesn't reset table from `seated`
- Empty Alembic migration — `create_all` used in lifespan instead
- `conftest.py` teardown does `drop_all` + `create_all` (redundant create)
- `OrderResponse` uses bare `str` for status fields instead of Literal types

### Desktop
- No order:new sound notification (spec WS2-8)
- Dashboard has no charts (spec WS2-9)
- No category management UI (spec WS2-7)
- No waitlist mini floor map (spec WS2-6)
- No table delete in floor map edit mode
- Reservation actions only from `confirmed` state
- Array index used as React key in VariantEditor
- DevTools open unconditionally (no production guard)
- No CSP headers, no `sandbox: true` on Electron window

### Web
- Landing page is `"use client"` but has no interactivity (blocks SSG)
- Featured items hardcoded (spec says fetch from API)
- No viewport meta export (Next.js 15)
- Google Fonts loaded via raw `<link>` (no preconnect, no `next/font`)
- Modal lacks focus trapping and `role="dialog"`
- `clearCart()` called before navigation succeeds
- Order tracking shows `Item #5` instead of item names
- No `/track?phone=xxx` route for order lookup
- Duplicate `<label>` IDs from `Input.tsx`

---

## Missing Features vs Plan

| Feature | Status |
|---------|--------|
| WS real-time updates (all entities) | Not working (backend never emits) |
| No-show auto-release | Dead code (never scheduled) |
| Reservation → completed transition | Not implemented |
| Dashboard charts (peak hours, popular items, revenue) | Not implemented |
| Category management UI (add/edit/delete/reorder) | Not implemented |
| Waitlist mini floor map | Not implemented |
| Table delete in edit mode | Not implemented |
| Order sound notification | Not implemented |
| `/track?phone=xxx` order lookup | Not implemented |
| Waitlist `left` vs `cancelled` distinction | Not implemented |

---

## Fix Priority Order

### Phase 1: Integration Blockers (must fix before anything works end-to-end)
1. Backend: Add WS event broadcasts to ALL service mutations
2. Backend: Fix Socket.IO CORS, path, event handler names, await enter_room
3. Desktop: Fix REST endpoint paths (reservations, waitlist, dashboard)
4. Web: Fix menu response shape parsing
5. Web: Fix available-slots response shape parsing
6. Shared: Add `FullMenuCategory` and `WaitlistPositionResponse` to types.ts

### Phase 2: Critical Runtime Bugs
7. Desktop: Fix socket listener accumulation (add cleanup/guards)
8. Desktop: Add try/catch + toast system for all mutations
9. Web: Fix `useOrderTracking` closure bug (useRef for wsConnected)
10. Web: Fix `MenuItemDetail` stale state
11. Web: Fix table_id NaN in checkout
12. Backend: Fix `datetime.utcnow()` → `datetime.now(UTC)`
13. Backend: Fix `get_position` query (remove party_size filter)

### Phase 3: Missing Business Logic
14. Backend: Schedule `check_no_shows` as periodic task
15. Backend: Implement `complete_reservation()` transition
16. Backend: Implement `waiting → left` transition
17. Backend: Add input validation (Field(gt=0)) on all schemas
18. Backend: Fix `update_reservation` overlap check

### Phase 4: Missing Features
19. Desktop: Dashboard charts
20. Desktop: Category management
21. Desktop: Waitlist mini floor map
22. Desktop: Order sound notification
23. Web: Order tracking item names
24. Web: `/track?phone=xxx` route
