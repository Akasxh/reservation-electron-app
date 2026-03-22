# Restaurant App

## Project Overview
Single-restaurant management app: Electron desktop (staff) + Next.js web (customers) + FastAPI backend.

## Architecture
- `backend/` — FastAPI + SQLAlchemy + SQLite + python-socketio (Python 3.12, uv)
- `desktop/` — Electron + React 19 + Tailwind 4 + Zustand (bun)
- `web/` — Next.js 15 + React 19 + Tailwind 4 (bun)
- `shared/types.ts` — TypeScript type contract (source of truth for API shapes)
- `docs/` — API spec, WebSocket events contract, workstream prompts

## Multi-Session Coordination
This project uses multi-session collaboration. See `.claude/coordination/TASKS.md` for task board.

**Rules**:
1. Read TASKS.md before starting work — claim your task
2. Only edit files your workstream owns (backend/, desktop/, or web/)
3. Log all actions to `.claude/coordination/LOG.md`
4. Move completed tasks to Review in TASKS.md

## Conventions
- Python: ruff for lint, pytest for tests, async everywhere
- JS/TS: biome for lint, strict TypeScript, no `any`
- Money: integers (paise/cents), never floats
- Status fields: validated state machines, no arbitrary transitions
- API: REST at /api/v1, WebSocket at /ws (Socket.IO)
- All API responses must match shapes in shared/types.ts

## Running
```bash
# Backend
cd backend && uv run uvicorn app.main:app --reload --port 8000

# Desktop
cd desktop && bun run dev

# Web
cd web && bun run dev  # port 3000
```
