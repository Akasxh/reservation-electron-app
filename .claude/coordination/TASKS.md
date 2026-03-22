# Task Board

## Backlog

### WS-1: Backend API (branch: feature/backend-api)
- [~] WS1-1 through WS1-9 (moved to In Progress)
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
- [x] WS3-1 through WS3-8: All tasks complete (moved to Review)

### Integration (Orchestrator)
- [ ] INT-1: Create shared TypeScript types matching backend schemas | files: shared/** | priority: high | depends: WS1-3
- [ ] INT-2: Write OpenAPI spec from backend routes | files: docs/api-spec.yaml | priority: high | depends: WS1-8
- [ ] INT-3: Write WebSocket event contract | files: docs/ws-events.md | priority: med | depends: WS1-9
- [ ] INT-4: Integration testing — desktop ↔ backend | priority: high | depends: WS1-10, WS2-8
- [ ] INT-5: Integration testing — web ↔ backend | priority: high | depends: WS1-10, WS3-7
- [ ] INT-6: Merge all branches, resolve conflicts, final E2E test | priority: high | depends: INT-4, INT-5

## In Progress
- [x] WS1-1: Project scaffold | ws1-backend | DONE
- [x] WS1-2: SQLAlchemy models + Alembic migration | ws1-backend | DONE
- [x] WS1-3: Pydantic schemas | ws1-backend | IN PROGRESS
- [x] WS1-4 through WS1-9: APIs + WebSocket | ws1-backend | IN PROGRESS
- [x] WS2-1: Electron + React + Tailwind scaffold | ws2-desktop | DONE
- [x] WS2-2: App shell — sidebar nav, page routing, theme setup | ws2-desktop | IN PROGRESS
## Review
- [x] WS3-1: Next.js scaffold | ws3-web | DONE
- [x] WS3-2: Layout + UI primitives | ws3-web | DONE
- [x] WS3-3: API client + hooks | ws3-web | DONE
- [x] WS3-4: Menu browsing page | ws3-web | DONE
- [x] WS3-5: Cart + checkout | ws3-web | DONE
- [x] WS3-6: Reservation booking | ws3-web | DONE
- [x] WS3-7: Order tracking | ws3-web | DONE
- [x] WS3-8: Landing page | ws3-web | DONE

## Done

## Blocked
