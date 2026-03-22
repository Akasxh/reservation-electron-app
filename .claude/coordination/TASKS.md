# Task Board — Integration Fixes

## Backlog

### FIX-1: Backend Integration (branch: fix/backend-integration)
- [ ] FIX1-1: Fix WebSocket transport layer — CORS, path, enter_room await, handler event names, error handling | files: backend/app/ws/manager.py, backend/app/ws/handlers.py, backend/app/main.py | priority: critical | depends: none
- [ ] FIX1-2: Add dashboard stats endpoint | files: backend/app/routers/dashboard.py, backend/app/services/dashboard.py, backend/app/main.py | priority: critical | depends: none
- [ ] FIX1-3: Fix waitlist seat endpoint to accept optional table_id | files: backend/app/routers/waitlist.py, backend/app/services/waitlist.py, backend/app/schemas/waitlist.py | priority: high | depends: none
- [ ] FIX1-4: Add complete_reservation transition + no-show scheduler | files: backend/app/services/reservations.py, backend/app/routers/reservations.py, backend/app/main.py | priority: high | depends: none
- [ ] FIX1-5: Fix schema validation — Field(gt=0), Literal status types, datetime typing | files: backend/app/schemas/*.py | priority: medium | depends: none
- [ ] FIX1-6: Fix reservations service bugs — datetime.utcnow, cancel broadcast, overlap check on datetime change | files: backend/app/services/reservations.py | priority: high | depends: none
- [ ] FIX1-7: Fix waitlist get_position query + add "left" status support | files: backend/app/services/waitlist.py, backend/app/routers/waitlist.py | priority: medium | depends: none
- [ ] FIX1-8: Fix menu N+1 query in get_full_menu | files: backend/app/services/menu.py | priority: medium | depends: none
- [ ] FIX1-9: Fix conftest.py teardown + add missing tests (404 paths, untested transitions, update endpoint) | files: backend/tests/** | priority: medium | depends: FIX1-1 through FIX1-8
- [ ] FIX1-10: Verify all tests pass, lint clean, server starts | files: none (validation only) | priority: high | depends: FIX1-9

### FIX-2: Desktop Integration (branch: fix/desktop-integration)
- [ ] FIX2-1: Fix socket.ts — path to "/ws/socket.io", autoConnect false, explicit connect after handler registration | files: desktop/src/renderer/lib/socket.ts | priority: critical | depends: none
- [ ] FIX2-2: Fix api.ts endpoint paths — split reservation updateStatus/cancel into seat+cancel, fix waitlist remove to POST, remove table_id from waitlist.seat body | files: desktop/src/renderer/lib/api.ts | priority: critical | depends: none
- [ ] FIX2-3: Fix all store init() — add listener cleanup, return unsubscribe functions, guard against double-init | files: desktop/src/renderer/stores/tableStore.ts, orderStore.ts, reservationStore.ts, waitlistStore.ts, socketStore.ts | priority: critical | depends: none
- [ ] FIX2-4: Fix App.tsx StoreInitializer — call cleanup on unmount | files: desktop/src/renderer/App.tsx | priority: critical | depends: FIX2-3
- [ ] FIX2-5: Add error handling + toast system — try/catch on ALL async mutations across all pages | files: desktop/src/renderer/pages/*.tsx, desktop/src/renderer/components/Toast.tsx | priority: high | depends: none
- [ ] FIX2-6: Fix FloorMapPage — optimistic update rollback on error | files: desktop/src/renderer/pages/FloorMapPage.tsx | priority: high | depends: FIX2-5
- [ ] FIX2-7: Fix ReservationsPage — date filter on WS events, reservation detail actions for all statuses | files: desktop/src/renderer/pages/ReservationsPage.tsx, desktop/src/renderer/stores/reservationStore.ts | priority: medium | depends: none
- [ ] FIX2-8: Fix WaitlistPage + OrdersPage — elapsed time refresh (setInterval), sound notification for new orders | files: desktop/src/renderer/pages/WaitlistPage.tsx, desktop/src/renderer/pages/OrdersPage.tsx | priority: medium | depends: none
- [ ] FIX2-9: Fix DashboardPage — periodic refresh, handle missing /dashboard/stats gracefully until backend is ready | files: desktop/src/renderer/pages/DashboardPage.tsx | priority: medium | depends: none
- [ ] FIX2-10: Verify TS compiles, Vite builds, biome lint passes | files: none (validation only) | priority: high | depends: FIX2-1 through FIX2-9

### FIX-3: Web + Shared Types Integration (branch: fix/web-integration)
- [ ] FIX3-1: Update shared/types.ts — add FullMenuCategory, WaitlistPositionResponse, make CreateTableRequest x_pos/y_pos optional | files: shared/types.ts | priority: critical | depends: none
- [ ] FIX3-2: Fix api.ts — menu.getFull return type to FullMenuCategory[], available-slots to unwrap {slots:[]}, parse error body as JSON | files: web/src/lib/api.ts | priority: critical | depends: FIX3-1
- [ ] FIX3-3: Fix useMenu hook — consume FullMenuCategory[] (extract categories + flatten items) | files: web/src/hooks/useMenu.ts | priority: critical | depends: FIX3-2
- [ ] FIX3-4: Fix useReservation hook — unwrap {slots:[]}, add AbortController for race condition | files: web/src/hooks/useReservation.ts | priority: high | depends: FIX3-2
- [ ] FIX3-5: Fix socket.ts — env var for URL, fix path | files: web/src/lib/socket.ts | priority: high | depends: none
- [ ] FIX3-6: Fix useOrderTracking — wsConnected useRef, proper cleanup, connect_error fallback | files: web/src/hooks/useOrderTracking.ts | priority: high | depends: FIX3-5
- [ ] FIX3-7: Fix useCart — wrap returned functions in useCallback | files: web/src/hooks/useCart.ts | priority: medium | depends: none
- [ ] FIX3-8: Fix checkout page — table_id parseInt validation, move clearCart after navigation | files: web/src/app/checkout/page.tsx | priority: high | depends: none
- [ ] FIX3-9: Fix MenuItemDetail — reset state on item change, fix reservations generateICS, fix Modal a11y | files: web/src/components/menu/MenuItemDetail.tsx, web/src/app/reservations/page.tsx, web/src/components/ui/Modal.tsx | priority: high | depends: none
- [ ] FIX3-10: Fix layout/landing — next/font, viewport meta, remove "use client" from landing, order tracking item names | files: web/src/app/layout.tsx, web/src/app/page.tsx, web/src/app/track/[orderId]/page.tsx | priority: medium | depends: none
- [ ] FIX3-11: Verify TS compiles, Next.js builds, biome lint passes | files: none (validation only) | priority: high | depends: FIX3-1 through FIX3-10

### Integration (Orchestrator)
- [ ] INT-1: Merge all fix branches to main | priority: high | depends: FIX1-10, FIX2-10, FIX3-11
- [ ] INT-2: Start backend + desktop + web, verify end-to-end flow | priority: high | depends: INT-1

## In Progress

## Review

## Done

## Blocked
