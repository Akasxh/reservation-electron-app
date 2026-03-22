# FIX-2: Desktop Integration Fixes

## Role
You are fixing integration bugs in the Electron desktop app. You own `desktop/` exclusively.

## CRITICAL: Coordination Protocol
1. **Before starting ANY task**: Read `.claude/coordination/TASKS.md`, claim your task by moving it to In Progress with `fix2-desktop` and timestamp.
2. **After completing each task**: Move to Review in TASKS.md, log to `.claude/coordination/LOG.md`.
3. **Only edit files in `desktop/`**. Never touch `backend/`, `web/`, or `shared/`.
4. **Read-only**: You may READ `shared/types.ts`, `docs/ws-events.md`, `.claude/coordination/INTEGRATION-PLAN.md`.
5. **After ALL tasks done**: Run `bunx tsc --noEmit` and `bunx biome check src/` — must pass.

## Context
Read these files first:
- `.claude/coordination/INTEGRATION-PLAN.md` — verified mismatches
- `shared/types.ts` — type definitions
- `docs/ws-events.md` — WebSocket event contract

Backend API facts (for fixing endpoint paths):
- `POST /api/v1/reservations/{id}/cancel` — cancels reservation (no body)
- `POST /api/v1/reservations/{id}/seat` — seats reservation (no body)
- `POST /api/v1/reservations/{id}/complete` — completes reservation (no body) [being added by FIX-1]
- `PATCH /api/v1/reservations/{id}` — general update (body: ReservationUpdate)
- `POST /api/v1/waitlist/{id}/remove` — removes from waitlist (no body)
- `POST /api/v1/waitlist/{id}/seat` — seats from waitlist (optional body: `{table_id?: number}`)
- `POST /api/v1/waitlist/{id}/leave` — voluntary leave [being added by FIX-1]
- `GET /api/v1/dashboard/stats` — returns stats object [being added by FIX-1]
- `PATCH /api/v1/orders/{id}/status` — update order status (body: `{status}`)
- `POST /api/v1/orders/{id}/cancel` — cancel order (no body)
- Socket.IO path: `/ws/socket.io` (client connects to `http://localhost:8000` with `path: "/ws/socket.io"`)

---

## FIX2-1: Fix Socket Configuration (CRITICAL)

**File: `desktop/src/renderer/lib/socket.ts`**

Current problems:
1. `path: "/ws"` is wrong — should be `"/ws/socket.io"`
2. `autoConnect: true` means socket connects before `join` handler is registered — race condition
3. No disconnect/reconnect handling

**Replace entire file with:**
```typescript
import { type Socket, io } from "socket.io-client";

const SOCKET_URL = "http://localhost:8000";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      path: "/ws/socket.io",
      autoConnect: false,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
    });
  }
  return socket;
}

export function connectSocket(): void {
  const s = getSocket();
  // Register join BEFORE connecting so it fires on first connect AND reconnects
  s.off("connect"); // remove previous listener if any
  s.on("connect", () => {
    s.emit("join", { room: "staff" });
  });
  if (!s.connected) {
    s.connect();
  }
}

export function disconnectSocket(): void {
  if (socket?.connected) {
    socket.disconnect();
  }
}
```

Update any imports of `socket` from this file throughout the codebase to use `getSocket()`.

---

## FIX2-2: Fix API Endpoint Paths (CRITICAL)

**File: `desktop/src/renderer/lib/api.ts`**

### Reservations — replace `updateStatus` and `cancel` (lines 63-72)

**Current:** Both call `PATCH /reservations/{id}/status` — this endpoint doesn't exist.

**Replace with:**
```typescript
reservations: {
    list: (date?: string) => request<Reservation[]>(`/reservations${date ? `?date=${date}` : ""}`),
    create: (data: CreateReservationRequest) =>
        request<Reservation>("/reservations", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Reservation>) =>
        request<Reservation>(`/reservations/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    cancel: (id: number) =>
        request<Reservation>(`/reservations/${id}/cancel`, { method: "POST" }),
    seat: (id: number) =>
        request<Reservation>(`/reservations/${id}/seat`, { method: "POST" }),
    complete: (id: number) =>
        request<Reservation>(`/reservations/${id}/complete`, { method: "POST" }),
    availableSlots: (date: string, partySize: number) =>
        request<{ slots: string[] }>(`/reservations/available-slots?date=${date}&party_size=${partySize}`),
},
```

### Waitlist — fix `remove` (line 86) and `seat` (lines 81-85)

**Current:**
- `remove`: `DELETE /waitlist/{id}` — wrong method, wrong path
- `seat`: sends `{table_id}` in body

**Replace with:**
```typescript
waitlist: {
    list: () => request<WaitlistEntry[]>("/waitlist"),
    add: (data: AddToWaitlistRequest) =>
        request<WaitlistEntry>("/waitlist", { method: "POST", body: JSON.stringify(data) }),
    seat: (id: number, tableId?: number) =>
        request<WaitlistEntry>(`/waitlist/${id}/seat`, {
            method: "POST",
            body: tableId ? JSON.stringify({ table_id: tableId }) : undefined,
        }),
    remove: (id: number) =>
        request<WaitlistEntry>(`/waitlist/${id}/remove`, { method: "POST" }),
    leave: (id: number) =>
        request<WaitlistEntry>(`/waitlist/${id}/leave`, { method: "POST" }),
    position: (id: number) =>
        request<{ position: number; estimated_wait_min: number }>(`/waitlist/${id}/position`),
},
```

### Orders — add `cancel` and `get` methods
```typescript
orders: {
    list: (status?: OrderStatus) => request<Order[]>(`/orders${status ? `?status=${status}` : ""}`),
    get: (id: number) => request<Order>(`/orders/${id}`),
    create: (data: CreateOrderRequest) =>
        request<Order>("/orders", { method: "POST", body: JSON.stringify(data) }),
    updateStatus: (id: number, status: OrderStatus) =>
        request<Order>(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    cancel: (id: number) =>
        request<Order>(`/orders/${id}/cancel`, { method: "POST" }),
},
```

---

## FIX2-3: Fix Store Socket Listener Cleanup (CRITICAL)

Every store's `init()` must return a cleanup function and guard against double-registration.

**Pattern for each store** (apply to tableStore, orderStore, reservationStore, waitlistStore):

```typescript
// Example: tableStore.ts
import { getSocket } from "../lib/socket";

interface TableStore {
  // ... existing state
  init: () => () => void;  // returns cleanup function
}

export const useTableStore = create<TableStore>((set, get) => ({
  // ... existing state and actions

  init: () => {
    const socket = getSocket();

    const handleTableStatus = (data: { table_id: number; status: string; updated_at: string }) => {
      set((state) => ({
        tables: state.tables.map((t) =>
          t.id === data.table_id ? { ...t, status: data.status as TableStatus, updated_at: data.updated_at } : t
        ),
      }));
    };

    socket.on("table:status", handleTableStatus);
    get().fetch(); // initial data load

    // Return cleanup
    return () => {
      socket.off("table:status", handleTableStatus);
    };
  },
}));
```

Apply this pattern to ALL stores. Each `init()` returns a cleanup function that calls `socket.off()` for every event it registered.

**For `reservationStore`** — add date filtering in the WS handler:
```typescript
const handleReservationUpdate = (data: { reservation: Reservation }) => {
  const selectedDate = get().selectedDate;
  const resDate = data.reservation.datetime.slice(0, 10); // "YYYY-MM-DD"
  if (resDate !== selectedDate) return; // ignore reservations for other dates

  set((state) => ({
    reservations: state.reservations.some((r) => r.id === data.reservation.id)
      ? state.reservations.map((r) => r.id === data.reservation.id ? data.reservation : r)
      : [...state.reservations, data.reservation],
  }));
};
```

**For `orderStore`** — keep both `order:new` and `order:update` handlers, both with cleanup.

**For `socketStore`** — track connection state:
```typescript
init: () => {
  const socket = getSocket();
  const onConnect = () => set({ connected: true });
  const onDisconnect = () => set({ connected: false });
  socket.on("connect", onConnect);
  socket.on("disconnect", onDisconnect);
  set({ connected: socket.connected });
  return () => {
    socket.off("connect", onConnect);
    socket.off("disconnect", onDisconnect);
  };
},
```

---

## FIX2-4: Fix App.tsx StoreInitializer Cleanup (CRITICAL)

**File: `desktop/src/renderer/App.tsx`**

Update `StoreInitializer` to call cleanup on unmount:

```typescript
function StoreInitializer() {
  const initSocket = useSocketStore((s) => s.init);
  const initTables = useTableStore((s) => s.init);
  const initReservations = useReservationStore((s) => s.init);
  const initWaitlist = useWaitlistStore((s) => s.init);
  const initOrders = useOrderStore((s) => s.init);

  useEffect(() => {
    connectSocket(); // from socket.ts — connects AFTER handlers registered by stores

    const cleanups = [
      initSocket(),
      initTables(),
      initReservations(),
      initWaitlist(),
      initOrders(),
    ];

    return () => {
      for (const cleanup of cleanups) cleanup();
      disconnectSocket();
    };
  }, []); // empty deps — one-shot init

  return null;
}
```

Import `connectSocket` and `disconnectSocket` from `../lib/socket`.

---

## FIX2-5: Add Toast System + Error Handling (HIGH)

### Create `desktop/src/renderer/components/Toast.tsx`

A simple toast notification component:
```typescript
import { create } from "zustand";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface ToastStore {
  toasts: Toast[];
  addToast: (message: string, type: Toast["type"]) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (message, type) => {
    const id = crypto.randomUUID();
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4000);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`rounded-lg px-4 py-3 text-sm text-white shadow-lg ${
            t.type === "error" ? "bg-red-600" : t.type === "success" ? "bg-green-600" : "bg-blue-600"
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
```

Add `<ToastContainer />` to App.tsx inside the Layout.

### Add try/catch to ALL pages

**Pattern** — wrap every async handler:
```typescript
import { useToastStore } from "../components/Toast";

// In component:
const addToast = useToastStore((s) => s.addToast);

const handleSomething = async () => {
  try {
    await api.some.action();
    addToast("Success", "success");
  } catch (err) {
    addToast(err instanceof Error ? err.message : "Something went wrong", "error");
  }
};
```

Apply to EVERY async function in:
- `FloorMapPage.tsx` — handleAddTable, handleStatusChange, handleSaveLayout, handleDeleteTable
- `ReservationsPage.tsx` — handleSubmit (create), handleAction (seat/cancel/complete)
- `WaitlistPage.tsx` — handleSubmit (add), handleSeat, handleRemove
- `OrdersPage.tsx` — handleAction (status changes)
- `MenuPage.tsx` — handleSubmit (create/update), handleDelete, handleToggle
- `DashboardPage.tsx` — stats fetch

---

## FIX2-6: Fix FloorMapPage Optimistic Rollback (HIGH)

**File: `desktop/src/renderer/pages/FloorMapPage.tsx`** (lines 293-301)

```typescript
const handleStatusChange = async (status: TableStatus) => {
  if (!selectedTableId) return;
  const table = tables.find((t) => t.id === selectedTableId);
  if (!table) return;

  const previousStatus = table.status;
  updateTableLocal(selectedTableId, { status }); // optimistic

  try {
    await api.tables.updateStatus(selectedTableId, status);
    addToast(`Table ${table.name} → ${status}`, "success");
  } catch (err) {
    updateTableLocal(selectedTableId, { status: previousStatus }); // rollback
    addToast(err instanceof Error ? err.message : "Status update failed", "error");
  }
  setShowPopover(false);
};
```

---

## FIX2-7: Fix ReservationsPage (MEDIUM)

**Update `handleAction` to use the correct API methods:**
```typescript
const handleAction = async (action: "seat" | "cancel" | "complete", reservation: Reservation) => {
  try {
    if (action === "seat") await api.reservations.seat(reservation.id);
    else if (action === "cancel") await api.reservations.cancel(reservation.id);
    else if (action === "complete") await api.reservations.complete(reservation.id);
    await fetchReservations(selectedDate);
    addToast(`Reservation ${action}ed`, "success");
  } catch (err) {
    addToast(err instanceof Error ? err.message : `Failed to ${action}`, "error");
  }
};
```

**Show actions for all relevant statuses** — not just `confirmed`:
- `confirmed` → Seat, Cancel
- `seated` → Complete
- (no actions for completed, no_show, cancelled)

---

## FIX2-8: Fix Elapsed Time + Sound Notification (MEDIUM)

### Elapsed time refresh (WaitlistPage + OrdersPage)

Add a `useElapsedTime` hook or a shared timer:
```typescript
// In component:
const [tick, setTick] = useState(0);
useEffect(() => {
  const interval = setInterval(() => setTick((t) => t + 1), 60_000);
  return () => clearInterval(interval);
}, []);
```
Use `tick` as a key in the dependency of time calculations so they re-compute every minute.

### Sound notification (OrdersPage)

In `orderStore.init()`, play a sound on `order:new`:
```typescript
const handleNewOrder = (data: { order: Order }) => {
  set((state) => ({ orders: [data.order, ...state.orders] }));
  // Play notification sound
  try {
    const audio = new Audio("data:audio/wav;base64,UklGRl9vT19..."); // short beep
    // Or use a local audio file
    audio.play().catch(() => {}); // ignore if blocked by browser policy
  } catch {}
};
```

Better approach: Create a small `notification.mp3` or use the Web Audio API for a synthesized ding.

---

## FIX2-9: Fix DashboardPage (MEDIUM)

**Add periodic refresh:**
```typescript
useEffect(() => {
  const fetchStats = async () => {
    try {
      const data = await api.dashboard.stats();
      setStats(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stats");
    } finally {
      setLoading(false);
    }
  };

  fetchStats();
  const interval = setInterval(fetchStats, 30_000); // refresh every 30s
  return () => clearInterval(interval);
}, []);
```

**Handle endpoint not yet available gracefully** — if the backend hasn't deployed FIX1-2 yet, show a message instead of crashing.

---

## FIX2-10: Final Validation

```bash
cd desktop
bunx tsc --noEmit         # Zero TS errors
bunx biome check src/     # Minimal warnings
bun run build             # Vite + Electron build succeeds
```

## Quality Checklist
- [ ] Socket connects to `/ws/socket.io` path
- [ ] Socket joins "staff" room on connect AND reconnect
- [ ] All store listeners are cleaned up on unmount (no accumulation)
- [ ] Every async handler has try/catch with toast feedback
- [ ] `api.reservations.cancel()` uses `POST /{id}/cancel`
- [ ] `api.reservations.seat()` uses `POST /{id}/seat`
- [ ] `api.waitlist.remove()` uses `POST /{id}/remove`
- [ ] Optimistic updates roll back on error
- [ ] Elapsed time updates every minute on waitlist/orders
- [ ] TS compiles, Vite builds
