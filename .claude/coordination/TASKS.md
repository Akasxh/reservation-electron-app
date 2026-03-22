# Task Board

## Backlog

### WS-1: Backend API (branch: feature/backend-api)
- [ ] WS1-1: Project scaffold — uv init, FastAPI app, SQLite config, pyproject.toml | files: backend/** | priority: high | depends: none
- [ ] WS1-2: SQLAlchemy models + Alembic migrations for all 7 tables | files: backend/app/models/**, backend/alembic/** | priority: high | depends: WS1-1
- [ ] WS1-3: Pydantic schemas (request/response) for all entities | files: backend/app/schemas/** | priority: high | depends: WS1-2
- [ ] WS1-4: Table management API — CRUD + status transitions + floor layout save/load | files: backend/app/routers/tables.py, backend/app/services/tables.py | priority: high | depends: WS1-3
- [ ] WS1-5: Reservation API — create/update/cancel + time slot availability + no-show auto-release | files: backend/app/routers/reservations.py, backend/app/services/reservations.py | priority: high | depends: WS1-3
- [ ] WS1-6: Waitlist API — add/remove/seat + estimated wait calculation | files: backend/app/routers/waitlist.py, backend/app/services/waitlist.py | priority: high | depends: WS1-3
- [ ] WS1-7: Menu API — category + item CRUD with variant support | files: backend/app/routers/menu.py, backend/app/services/menu.py | priority: med | depends: WS1-3
- [ ] WS1-8: Order API — create/update/status transitions + order items | files: backend/app/routers/orders.py, backend/app/services/orders.py | priority: med | depends: WS1-7
- [ ] WS1-9: WebSocket server — real-time table status, order queue, waitlist updates | files: backend/app/ws/** | priority: med | depends: WS1-4
- [ ] WS1-10: Tests — pytest suite for all endpoints and services | files: backend/tests/** | priority: med | depends: WS1-8

### WS-2: Electron Desktop App (branch: feature/electron-desktop)
- [ ] WS2-1: Electron + React + Tailwind scaffold with bun, electron-builder config | files: desktop/** | priority: high | depends: none
- [ ] WS2-2: App shell — sidebar nav, page routing, theme setup | files: desktop/src/renderer/** | priority: high | depends: WS2-1
- [ ] WS2-3: API client + WebSocket client + Zustand stores (tables, reservations, orders, menu) | files: desktop/src/renderer/lib/**, desktop/src/renderer/stores/** | priority: high | depends: WS2-2
- [ ] WS2-4: Floor map editor — drag-drop tables using react-konva, save layout | files: desktop/src/renderer/components/floor-map/**, desktop/src/renderer/pages/FloorMapPage.tsx | priority: high | depends: WS2-3
- [ ] WS2-5: Reservation calendar — time-slot grid, create/edit/cancel reservation, table assignment | files: desktop/src/renderer/components/reservations/**, desktop/src/renderer/pages/ReservationsPage.tsx | priority: high | depends: WS2-3
- [ ] WS2-6: Waitlist panel — live queue, add walk-in, seat from waitlist, estimated wait display | files: desktop/src/renderer/components/waitlist/**, desktop/src/renderer/pages/WaitlistPage.tsx | priority: high | depends: WS2-3
- [ ] WS2-7: Menu management — category + item CRUD forms, image upload, variant editor | files: desktop/src/renderer/components/menu/**, desktop/src/renderer/pages/MenuPage.tsx | priority: med | depends: WS2-3
- [ ] WS2-8: Order queue dashboard — incoming orders, accept/reject, status controls, linked to table | files: desktop/src/renderer/components/orders/**, desktop/src/renderer/pages/OrdersPage.tsx | priority: med | depends: WS2-3
- [ ] WS2-9: Dashboard — daily stats, peak hours chart, popular items, waitlist conversion | files: desktop/src/renderer/components/dashboard/**, desktop/src/renderer/pages/DashboardPage.tsx | priority: low | depends: WS2-8

### WS-3: Customer Web App (branch: feature/customer-web)
- [ ] WS3-1: Next.js scaffold with bun, Tailwind, app router | files: web/** | priority: high | depends: none
- [ ] WS3-2: Layout — header, responsive nav, footer, restaurant branding | files: web/src/app/layout.tsx, web/src/components/layout/** | priority: high | depends: WS3-1
- [ ] WS3-3: API client + hooks for menu, reservations, orders | files: web/src/lib/**, web/src/hooks/** | priority: high | depends: WS3-2
- [ ] WS3-4: Menu browsing page — categories, item cards, variant selection, add to cart | files: web/src/app/menu/**, web/src/components/menu/** | priority: high | depends: WS3-3
- [ ] WS3-5: Cart + checkout — order summary, delivery/takeaway/dine-in selection, Razorpay integration | files: web/src/app/checkout/**, web/src/components/cart/** | priority: high | depends: WS3-4
- [ ] WS3-6: Reservation booking — date/time picker, party size, available slots from API | files: web/src/app/reservations/**, web/src/components/reservations/** | priority: high | depends: WS3-3
- [ ] WS3-7: Order tracking — status page with real-time updates via polling/SSE | files: web/src/app/track/**, web/src/components/tracking/** | priority: med | depends: WS3-5
- [ ] WS3-8: Landing page — hero, hours, location map, quick links to menu/reserve | files: web/src/app/page.tsx, web/src/components/landing/** | priority: med | depends: WS3-2

### Integration (Orchestrator)
- [ ] INT-1: Create shared TypeScript types matching backend schemas | files: shared/** | priority: high | depends: WS1-3
- [ ] INT-2: Write OpenAPI spec from backend routes | files: docs/api-spec.yaml | priority: high | depends: WS1-8
- [ ] INT-3: Write WebSocket event contract | files: docs/ws-events.md | priority: med | depends: WS1-9
- [ ] INT-4: Integration testing — desktop ↔ backend | priority: high | depends: WS1-10, WS2-8
- [ ] INT-5: Integration testing — web ↔ backend | priority: high | depends: WS1-10, WS3-7
- [ ] INT-6: Merge all branches, resolve conflicts, final E2E test | priority: high | depends: INT-4, INT-5

## In Progress

## Review

## Done

## Blocked
