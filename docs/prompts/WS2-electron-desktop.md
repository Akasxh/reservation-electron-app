# Workstream 2: Electron Desktop App

## Role
You are a worker session building the **Electron + React desktop app** for restaurant staff. You own everything under `desktop/`.

## CRITICAL: Coordination Protocol
1. **Before starting ANY task**: Read `.claude/coordination/TASKS.md` and claim your next task by moving it from Backlog to In Progress with your role (`ws2-desktop`) and timestamp.
2. **After completing each task**: Move it to Review in TASKS.md, log to `.claude/coordination/LOG.md`.
3. **Never edit files outside `desktop/`** — other sessions own `backend/`, `web/`, `shared/`, `docs/`.
4. **Read-only access**: You may READ `shared/types.ts` and `docs/ws-events.md` to understand the API contract. Import types from `../../shared/types.ts` via a path alias.
5. **If blocked**: Add to Blocked section in TASKS.md with reason, log it, move to next unblocked task.

## Context
- Read `.claude/coordination/PLAN.md` for the full architecture
- Read `shared/types.ts` — all API responses follow these shapes
- Read `docs/ws-events.md` — WebSocket event names and payloads
- The backend runs at `http://localhost:8000` with API prefix `/api/v1` and Socket.IO at `/ws`

## Tech Stack
- Electron 33+ with electron-builder
- React 19 + TypeScript (strict mode)
- Tailwind CSS 4
- Zustand for state management
- react-konva for floor map canvas
- socket.io-client for real-time updates
- bun for package management
- biome for linting

## Task Sequence

### WS2-1: Project Scaffold
```
desktop/
├── src/
│   ├── main/
│   │   └── index.ts          ← Electron main process
│   ├── preload/
│   │   └── index.ts          ← Preload script (contextBridge if needed)
│   └── renderer/
│       ├── index.html
│       ├── main.tsx           ← React entry
│       ├── App.tsx            ← Root with router
│       ├── components/
│       ├── pages/
│       ├── stores/
│       ├── hooks/
│       ├── lib/
│       │   ├── api.ts         ← HTTP client
│       │   └── socket.ts      ← Socket.IO client
│       └── styles/
│           └── globals.css    ← Tailwind imports
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── electron-builder.yml
├── vite.config.ts             ← Use vite for renderer bundling
└── biome.json
```

**package.json** key deps:
```json
{
  "dependencies": {
    "react": "^19",
    "react-dom": "^19",
    "react-router-dom": "^7",
    "zustand": "^5",
    "react-konva": "^19",
    "konva": "^9",
    "socket.io-client": "^4.8",
    "lucide-react": "^0.460",
    "@tanstack/react-query": "^5"
  },
  "devDependencies": {
    "electron": "^33",
    "electron-builder": "^25",
    "vite": "^6",
    "@vitejs/plugin-react": "^4",
    "typescript": "^5.7",
    "tailwindcss": "^4",
    "@biomejs/biome": "^1.9",
    "vite-plugin-electron": "^0.28"
  }
}
```

Use `vite-plugin-electron` to bundle both main and renderer. Verify the app opens with `bun run dev`.

### WS2-2: App Shell
**Sidebar navigation** (left side, collapsible):
- Dashboard (icon: LayoutDashboard)
- Floor Map (icon: Map)
- Reservations (icon: CalendarDays)
- Waitlist (icon: Users)
- Orders (icon: ShoppingBag)
- Menu (icon: UtensilsCrossed)

Use `react-router-dom` with these routes:
- `/` → Dashboard
- `/floor-map` → Floor Map
- `/reservations` → Reservations
- `/waitlist` → Waitlist
- `/orders` → Orders
- `/menu` → Menu Management

**Layout**: Sidebar (w-64, dark bg) + main content area. Header bar showing restaurant name + connection status indicator (green dot = WebSocket connected).

Color scheme: Dark sidebar (#1a1a2e), white content area, accent color (#e94560 — warm red for restaurant vibe).

### WS2-3: API Client + Stores
**`lib/api.ts`** — HTTP client wrapping fetch:
```typescript
const API_BASE = "http://localhost:8000/api/v1";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || res.statusText);
  }
  return res.json();
}

export const api = {
  tables: {
    list: () => request<Table[]>("/tables"),
    create: (data: CreateTableRequest) => request<Table>("/tables", { method: "POST", body: JSON.stringify(data) }),
    updateStatus: (id: number, status: TableStatus) => request<Table>(`/tables/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    saveLayout: (tables: UpdateTableLayoutRequest) => request<void>("/tables/layout", { method: "PUT", body: JSON.stringify(tables) }),
    // ... etc
  },
  reservations: { /* ... */ },
  waitlist: { /* ... */ },
  menu: { /* ... */ },
  orders: { /* ... */ },
};
```

**`lib/socket.ts`** — Socket.IO client:
```typescript
import { io } from "socket.io-client";
const socket = io("http://localhost:8000", { path: "/ws" });
socket.on("connect", () => socket.emit("join", { room: "staff" }));
export { socket };
```

**Zustand stores** (one per domain):
- `stores/tableStore.ts` — tables array, selected table, floor map layout
- `stores/reservationStore.ts` — reservations array, selected date, filters
- `stores/waitlistStore.ts` — waitlist entries
- `stores/orderStore.ts` — orders array, filters by status/type
- `stores/menuStore.ts` — categories + items

Each store:
1. Has fetch action that calls the API
2. Subscribes to relevant WebSocket events in an `init()` method
3. Updates local state on WS events (optimistic for status changes)

### WS2-4: Floor Map Editor
**The hero feature.** Full-screen canvas using react-konva.

Components:
- `FloorMapPage.tsx` — page wrapper with toolbar
- `FloorMapCanvas.tsx` — Konva Stage + Layer with table shapes
- `TableShape.tsx` — individual table (circle for round, rect for square) with label + capacity
- `TableConfigPanel.tsx` — right sidebar when table selected (edit name, capacity, zone)
- `AddTableDialog.tsx` — modal to create new table

Features:
1. **View mode** (default): Tables colored by status:
   - Available: green (#22c55e)
   - Reserved: amber (#f59e0b)
   - Seated/Occupied: blue (#3b82f6)
   - Billing: purple (#a855f7)
   - Cleanup: gray (#6b7280)
2. **Edit mode** (toggle button): Tables become draggable, can add/delete tables
3. **Click table in view mode**: Show popover with:
   - Current status + action buttons for valid transitions
   - If reserved: show reservation details
   - If occupied: show current order summary
4. **Save layout**: Bulk save all table positions via PUT /tables/layout
5. **Real-time**: WebSocket `table:status` events update table colors live

Table shapes:
- Round tables (capacity ≤ 4): Circle, radius proportional to capacity
- Rectangular tables (capacity > 4): Rounded rect
- Show table name centered, capacity as small badge

### WS2-5: Reservation Calendar
Components:
- `ReservationsPage.tsx` — page with date picker + view toggle
- `ReservationCalendar.tsx` — time-slot grid (rows = tables, cols = 30-min slots from open to close)
- `ReservationCard.tsx` — colored block on the grid showing name + party size
- `CreateReservationDialog.tsx` — form: customer name, phone, party size, date, time, table (auto or manual), notes
- `ReservationDetailPanel.tsx` — side panel showing full reservation details + actions (seat, cancel, no-show)

Features:
1. **Day view**: Grid with tables on Y-axis, time slots on X-axis (30-min intervals)
2. **Click empty slot**: Open create dialog pre-filled with that table + time
3. **Click reservation block**: Open detail panel
4. **Actions**: Seat (transitions table to seated), Cancel, Mark No-Show
5. **Color code**: Confirmed=blue, Seated=green, No-show=red, Cancelled=gray
6. **Date navigation**: Today highlighted, prev/next day arrows, date picker

### WS2-6: Waitlist Panel
Components:
- `WaitlistPage.tsx` — split view: queue on left, floor map mini on right
- `WaitlistQueue.tsx` — ordered list of waiting parties
- `WaitlistEntry.tsx` — card showing name, party size, wait time, joined time
- `AddToWaitlistDialog.tsx` — form: name, phone, party size
- `SeatFromWaitlistDialog.tsx` — shows available tables that fit the party size

Features:
1. **Live queue**: Ordered by `joined_at`, shows position number
2. **Estimated wait**: Displayed on each card, auto-updates
3. **Add walk-in**: Button opens dialog
4. **Seat party**: Select from available tables → calls seat API → updates table status
5. **Remove**: Mark as "left" with confirmation
6. **Mini floor map**: Small version of floor map showing only available tables, click to seat

### WS2-7: Menu Management
Components:
- `MenuPage.tsx` — category tabs + item grid
- `CategoryManager.tsx` — add/edit/reorder/delete categories
- `MenuItemCard.tsx` — item card with image, name, price, availability toggle
- `MenuItemEditor.tsx` — full form: name, description, price, category, image URL, variants, availability
- `VariantEditor.tsx` — inline list editor for adding/removing variants with price deltas

Features:
1. **Category tabs**: Horizontal scrollable tab bar, drag to reorder
2. **Item grid**: Cards showing item info, toggle availability inline
3. **CRUD**: Create/edit via side panel or modal, delete with confirmation
4. **Variants**: Add multiple variants per item (e.g. "Small -20", "Large +30")
5. **Search/filter**: Search by name, filter by availability

### WS2-8: Order Queue Dashboard
Components:
- `OrdersPage.tsx` — kanban-style board
- `OrderColumn.tsx` — column for each status (Placed, Accepted, Preparing, Ready)
- `OrderCard.tsx` — card with order type badge, items summary, total, timestamp
- `OrderDetailPanel.tsx` — full order details with items list, customer info, action buttons

Features:
1. **Kanban board**: 4 columns (Placed → Accepted → Preparing → Ready)
2. **Cards**: Show order type icon, item count, total, time since placed
3. **Actions on card**: Accept/Reject (placed), Mark Preparing (accepted), Mark Ready (preparing)
4. **Click card**: Open detail panel with full item list
5. **Real-time**: New orders appear in "Placed" column via WebSocket
6. **Sound notification**: Play a ding sound on `order:new` event
7. **Filter tabs**: All / Dine-in / Takeaway / Delivery
8. **Badge in sidebar**: Show count of unhandled (placed) orders

### WS2-9: Dashboard
Components:
- `DashboardPage.tsx` — stat cards + charts grid
- `StatCard.tsx` — big number + label + trend indicator
- `PeakHoursChart.tsx` — heatmap or bar chart of reservations by hour
- `PopularItemsChart.tsx` — horizontal bar chart of top 10 items
- `RevenueChart.tsx` — line chart of daily revenue (last 7 days)

Stats to show:
- Today's reservations (confirmed + seated)
- Current waitlist length
- Active orders
- Today's revenue
- Waitlist conversion rate (seated / total today)
- Average wait time today

Use lightweight charting — can use recharts or just styled divs for MVP.

## Quality Checklist
- [ ] App builds and runs: `bun run dev` opens Electron window
- [ ] All pages render and navigate correctly
- [ ] Floor map: can add, move, save tables
- [ ] WebSocket connection established on app start
- [ ] API errors shown as toast notifications (not silent failures)
- [ ] Responsive within the Electron window (min 1024x768)
- [ ] TypeScript strict mode, no `any` types
- [ ] Lint passes: `bun run biome check src/`
