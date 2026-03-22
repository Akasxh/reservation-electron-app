# Integration Fix Plan

## Problem Summary

All 3 workstreams build and pass their own checks independently, but fail at integration boundaries:
1. **WebSocket transport broken** — CORS blocks connections, path is wrong, event handler names don't match
2. **REST endpoint mismatches** — Desktop calls 4 endpoints that don't exist on the backend
3. **Response shape mismatches** — Web expects different JSON shapes than backend returns
4. **Frontend robustness** — No error handling, socket listener leaks, stale state

## Three Integration Sessions

| Session | Branch | Scope | Files Owned |
|---------|--------|-------|-------------|
| **FIX-1: Backend** | `fix/backend-integration` | WS layer, missing endpoints, schema validation, no-show scheduler, tests | `backend/**` |
| **FIX-2: Desktop** | `fix/desktop-integration` | API path corrections, socket config, store cleanup, error handling, missing features | `desktop/**` |
| **FIX-3: Web** | `fix/web-integration` | API type corrections, socket config, hook bugs, component fixes | `web/**`, `shared/types.ts` |

## Verified Endpoint Mismatches

### Desktop → Backend (4 broken calls)

| Desktop calls | Backend has | Fix location |
|--------------|-------------|--------------|
| `PATCH /reservations/{id}/status` | `POST /{id}/cancel` + `POST /{id}/seat` | Desktop: split into two methods |
| `DELETE /waitlist/{id}` | `POST /{id}/remove` | Desktop: change to POST |
| `POST /waitlist/{id}/seat` with body `{table_id}` | `POST /{id}/seat` (no body) | Backend: add optional `table_id` param |
| `GET /dashboard/stats` | Nothing | Backend: add dashboard router |

### Web → Backend (2 broken shapes)

| Web expects | Backend returns | Fix location |
|-------------|----------------|--------------|
| `GET /menu` → `{categories: [], items: []}` | `GET /menu` → `FullMenuCategory[]` (categories with nested items) | Web: adapt to FullMenuCategory[] |
| `GET /reservations/available-slots` → `string[]` | Same endpoint → `{slots: [...]}` | Web: unwrap `.slots` |

### WebSocket (3 transport issues)

| Issue | Current | Fix |
|-------|---------|-----|
| CORS | `cors_allowed_origins=[]` (blocks all) | Backend: use `settings.cors_origins + ["*"]` |
| Path | `main.py` mounts at `/ws` with `socketio_path="/ws"` → effective `/ws/socket.io` | Desktop: change path to `/ws/socket.io"` |
| Handler names | `@sio.event` → `table_update_status` | Backend: use `@sio.on("table:update_status")` |
| `enter_room` not awaited | `sio.enter_room(sid, room)` | Backend: add `await` |
| Bare except | `except Exception: pass` | Backend: log + emit error event |

## Dependency Order

```
FIX-1 (Backend) ──────────────────→ All 3 can start in parallel.
FIX-2 (Desktop) ──────────────────→ No cross-dependencies between
FIX-3 (Web + shared/types.ts) ───→ FIX-2 and FIX-3.

After all 3 complete:
  Orchestrator merges branches, runs integration test
```

FIX-3 owns `shared/types.ts` changes. FIX-2 reads but doesn't edit shared types.
