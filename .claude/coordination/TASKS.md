# Task Board

## Backlog

### Integration (Orchestrator)
- [ ] INT-1: Create shared TypeScript types matching backend schemas | files: shared/** | priority: high | depends: WS1-3
- [ ] INT-2: Write OpenAPI spec from backend routes | files: docs/api-spec.yaml | priority: high | depends: WS1-8
- [ ] INT-3: Write WebSocket event contract | files: docs/ws-events.md | priority: med | depends: WS1-9
- [ ] INT-4: Integration testing — desktop <-> backend | priority: high | depends: WS1-10, WS2-8
- [ ] INT-5: Integration testing — web <-> backend | priority: high | depends: WS1-10, WS3-7
- [ ] INT-6: Merge all branches, resolve conflicts, final E2E test | priority: high | depends: INT-4, INT-5

## In Progress

## Review
- [x] WS1-1 through WS1-10: Full backend API | ws1-backend | All 47 tests pass, lint clean, server starts
- [x] WS2-1 through WS2-9: Full Electron desktop app | ws2-desktop | TS strict, Vite build, biome clean
- [x] WS3-1 through WS3-8: Full customer web app | ws3-web | Build passes, lint clean

## Done

## Blocked
