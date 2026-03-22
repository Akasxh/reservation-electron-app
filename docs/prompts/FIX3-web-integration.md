# FIX-3: Web + Shared Types Integration Fixes

## Role
You are fixing integration bugs in the Next.js customer web app AND updating the shared type contract. You own `web/` and `shared/types.ts`.

## CRITICAL: Coordination Protocol
1. **Before starting ANY task**: Read `.claude/coordination/TASKS.md`, claim your task by moving it to In Progress with `fix3-web` and timestamp.
2. **After completing each task**: Move to Review in TASKS.md, log to `.claude/coordination/LOG.md`.
3. **Only edit files in `web/` and `shared/types.ts`**. Never touch `backend/` or `desktop/`.
4. **After ALL tasks done**: Run `bunx tsc --noEmit` and `bun run build` — must pass.

## Context
Read these files first:
- `.claude/coordination/INTEGRATION-PLAN.md` — verified mismatches
- `shared/types.ts` — current types (you will update this)
- `docs/ws-events.md` — WebSocket event contract

Backend API facts (for fixing response parsing):
- `GET /api/v1/menu` returns `FullMenuCategory[]` — each category has `items: MenuItem[]` nested inside:
  ```json
  [{"id": 1, "name": "Starters", "sort_order": 0, "is_active": true, "items": [{"id": 1, "name": "Samosa", ...}]}]
  ```
- `GET /api/v1/reservations/available-slots?date=...&party_size=...` returns `{"slots": ["10:00", "10:30", ...]}`
- Socket.IO server is at `http://localhost:8000` with path `/ws/socket.io`
- Error responses are JSON: `{"detail": "message"}`

---

## FIX3-1: Update shared/types.ts (CRITICAL)

**File: `shared/types.ts`**

Add these missing types:

```typescript
// After MenuItemVariant interface, add:
export interface FullMenuCategory {
  id: number;
  name: string;
  sort_order: number;
  is_active: boolean;
  items: MenuItem[];
}

// After WaitlistEntry interface, add:
export interface WaitlistPositionResponse {
  position: number;
  estimated_wait_min: number;
}
```

**Fix `CreateTableRequest`** — make x_pos/y_pos optional to match backend defaults:
```typescript
export interface CreateTableRequest {
  name: string;
  capacity: number;
  zone: TableZone;
  x_pos?: number;  // default 0 on backend
  y_pos?: number;  // default 0 on backend
}
```

**Also update `web/shared-types.ts`** to re-export the new types:
```typescript
export type {
  // ... existing exports
  FullMenuCategory,
  WaitlistPositionResponse,
} from "../shared/types";
```

---

## FIX3-2: Fix api.ts Response Types (CRITICAL)

**File: `web/src/lib/api.ts`**

### Fix menu.getFull return type (line 41-42)

**Current:**
```typescript
getFull: () =>
    request<{ categories: MenuCategory[]; items: MenuItem[] }>("/menu"),
```
**Fix:**
```typescript
getFull: () =>
    request<FullMenuCategory[]>("/menu"),
```
Import `FullMenuCategory` from the shared types.

### Fix available-slots return type (lines 45-48)

**Current:**
```typescript
getAvailableSlots: (date: string, partySize: number) =>
    request<string[]>(`/reservations/available-slots?date=${date}&party_size=${partySize}`),
```
**Fix:**
```typescript
getAvailableSlots: (date: string, partySize: number) =>
    request<{ slots: string[] }>(`/reservations/available-slots?date=${date}&party_size=${partySize}`)
        .then((res) => res.slots),
```
The `.then(res => res.slots)` unwraps so all callers still receive `string[]`.

### Fix error message parsing (line 33)

**Current:**
```typescript
throw new ApiError(res.status, body);
```
**Fix:**
```typescript
let message = body;
try {
  const json = JSON.parse(body);
  message = json.detail ?? json.message ?? body;
} catch {
  // body is not JSON, use as-is
}
throw new ApiError(res.status, message);
```

---

## FIX3-3: Fix useMenu Hook (CRITICAL)

**File: `web/src/hooks/useMenu.ts`**

**Current (lines 25-27):**
```typescript
const data = await api.menu.getFull();
setCategories(data.categories.filter((c) => c.is_active));
setItems(data.items.filter((i) => i.is_available));
```

**Fix:** The API now returns `FullMenuCategory[]`. Extract categories and flatten items:
```typescript
const fullMenu = await api.menu.getFull();
// Extract flat category list (already filtered by is_active on backend)
setCategories(fullMenu.map(({ items, ...cat }) => cat));
// Flatten all items from all categories (already filtered by is_available on backend)
setItems(fullMenu.flatMap((cat) => cat.items));
```

Update the type imports to include `FullMenuCategory` from shared types.

---

## FIX3-4: Fix useReservation Hook (HIGH)

**File: `web/src/hooks/useReservation.ts`**

### Available-slots already unwrapped by api.ts fix
After FIX3-2, `api.reservations.getAvailableSlots` returns `string[]` directly. The hook code `setAvailableSlots(slots)` should work as-is. Verify no type errors.

### Add AbortController for race condition (lines 24-38)

**Replace `fetchSlots` with:**
```typescript
const abortRef = useRef<AbortController | null>(null);

const fetchSlots = useCallback(async (date: string, partySize: number) => {
  // Cancel any in-flight request
  abortRef.current?.abort();
  abortRef.current = new AbortController();

  setIsLoadingSlots(true);
  try {
    const slots = await api.reservations.getAvailableSlots(date, partySize);
    setAvailableSlots(slots);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return; // expected
    setAvailableSlots([]);
  } finally {
    setIsLoadingSlots(false);
  }
}, []);
```

Note: For AbortController to work, `api.ts`'s `request()` function needs to accept a `signal`. Update the `request` function signature:
```typescript
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options, // signal passes through via options
  });
  // ... rest unchanged
}
```

Then in useReservation, pass `{ signal: abortRef.current.signal }` as an option to the API call. This requires updating `getAvailableSlots` to accept an optional signal — or accept that the simple approach of just using a sequence counter is simpler:

**Simpler alternative — sequence counter:**
```typescript
const seqRef = useRef(0);

const fetchSlots = useCallback(async (date: string, partySize: number) => {
  const seq = ++seqRef.current;
  setIsLoadingSlots(true);
  try {
    const slots = await api.reservations.getAvailableSlots(date, partySize);
    if (seq === seqRef.current) { // only apply if this is still the latest request
      setAvailableSlots(slots);
    }
  } catch {
    if (seq === seqRef.current) setAvailableSlots([]);
  } finally {
    if (seq === seqRef.current) setIsLoadingSlots(false);
  }
}, []);
```

Use whichever approach is cleaner in context.

---

## FIX3-5: Fix Socket Configuration (HIGH)

**File: `web/src/lib/socket.ts`**

**Current (line 7):**
```typescript
socket = io("http://localhost:8000", {
    path: "/ws/socket.io",
```

**Fix — use env var:**
```typescript
const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:8000";

// Inside getSocket():
socket = io(WS_URL, {
    path: "/ws/socket.io",
    transports: ["websocket", "polling"],
    autoConnect: false,
});
```

Also add a `leave` handler cleanup — add a backend-aligned `leave` event:
```typescript
export function leaveOrderRoom(orderId: number): void {
  if (socket?.connected) {
    socket.emit("leave", { room: `order:${orderId}` });
  }
}
```

---

## FIX3-6: Fix useOrderTracking Hook (HIGH)

**File: `web/src/hooks/useOrderTracking.ts`**

The `wsConnected` variable is captured in a closure and never updates for the interval callback.

**Fix:** Use `useRef` for the connected flag:

```typescript
export function useOrderTracking(orderId: number) {
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const wsConnectedRef = useRef(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchOrder = async () => {
      try {
        const data = await api.orders.get(orderId);
        if (mounted) {
          setOrder(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to load order");
          setIsLoading(false);
        }
      }
    };

    // Initial fetch
    fetchOrder();

    // Try WebSocket
    try {
      const socket = joinOrderRoom(orderId);

      socket.on("connect", () => {
        wsConnectedRef.current = true;
      });

      socket.on("disconnect", () => {
        wsConnectedRef.current = false;
      });

      socket.on("order:update", (data: { order_id: number; status: string; updated_at: string }) => {
        if (data.order_id === orderId && mounted) {
          setOrder((prev) => prev ? { ...prev, status: data.status as OrderStatus, updated_at: data.updated_at } : prev);
        }
      });
    } catch {
      // WebSocket unavailable
    }

    // Polling fallback — only polls when WS is not connected
    pollRef.current = setInterval(() => {
      if (!wsConnectedRef.current && mounted) {
        fetchOrder();
      }
    }, 10_000);

    return () => {
      mounted = false;
      if (pollRef.current) clearInterval(pollRef.current);
      leaveOrderRoom(orderId);
    };
  }, [orderId]);

  return { order, isLoading, error };
}
```

---

## FIX3-7: Fix useCart — Stable Function References (MEDIUM)

**File: `web/src/hooks/useCart.ts`**

Wrap all returned functions in `useCallback`:

```typescript
const addItem = useCallback((item: CartItem) => {
  cartActions.addItem(item);
  syncCart();
}, [syncCart]);

const removeItem = useCallback((menuItemId: number, variant: string | null) => {
  cartActions.removeItem(menuItemId, variant);
  syncCart();
}, [syncCart]);

const updateQty = useCallback((menuItemId: number, variant: string | null, qty: number) => {
  cartActions.updateQty(menuItemId, variant, qty);
  syncCart();
}, [syncCart]);

const clearCart = useCallback(() => {
  cartActions.clearCart();
  syncCart();
}, [syncCart]);

return { items, total, addItem, removeItem, updateQty, clearCart };
```

---

## FIX3-8: Fix Checkout Page (HIGH)

**File: `web/src/app/checkout/page.tsx`**

### Fix table_id NaN (line 92)

**Current:**
```typescript
table_id: orderType === "dine_in" ? Number(tableNumber) : undefined,
```

**Fix:**
```typescript
table_id: orderType === "dine_in" ? parseInt(tableNumber, 10) || undefined : undefined,
```

Also add validation in the form:
```typescript
if (orderType === "dine_in" && (!tableNumber || isNaN(parseInt(tableNumber, 10)))) {
  errs.tableNumber = "Enter a valid table number";
}
```

### Fix clearCart timing (line 99-101)

**Current:**
```typescript
clearCart();
showToast("Order placed successfully!", "success");
router.push(`/track/${order.id}`);
```

**Fix:** Clear cart after successful navigation, or at least after order ID is confirmed:
```typescript
const order = await api.orders.create(orderData);
showToast("Order placed successfully!", "success");
// Store order ID before clearing cart so user can always reach tracking page
const trackingUrl = `/track/${order.id}`;
clearCart();
router.push(trackingUrl);
```

This is acceptable because by this point the order IS created on the backend. The cart clearing is just a UX concern.

---

## FIX3-9: Fix Component Bugs (HIGH)

### MenuItemDetail — reset state on item change

**File: `web/src/components/menu/MenuItemDetail.tsx`**

Add a `useEffect` to reset state when the item changes:
```typescript
useEffect(() => {
  setSelectedVariant(null);
  setQty(1);
}, [item?.id]);
```

### Reservations — fix generateICS

**File: `web/src/app/reservations/page.tsx`** (lines 112-116)

**Fix:**
```typescript
const a = document.createElement("a");
a.href = url;
a.download = "reservation.ics";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
```

### Modal — add accessibility

**File: `web/src/components/ui/Modal.tsx`**

Add `role="dialog"` and `aria-modal="true"` to the inner panel div:
```tsx
<div
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
  className="relative w-full max-w-lg ..."
>
```

And add `id="modal-title"` to the title element.

---

## FIX3-10: Fix Layout, Landing Page, Order Tracking (MEDIUM)

### Layout — use next/font

**File: `web/src/app/layout.tsx`**

Replace raw `<link>` Google Fonts with `next/font`:
```typescript
import { Inter, Poppins } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({ weight: ["600", "700", "800"], subsets: ["latin"], variable: "--font-poppins" });

// In the html tag:
<html lang="en" className={`${inter.variable} ${poppins.variable}`}>
```

Remove the raw `<link>` tags.

**Add viewport export:**
```typescript
import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};
```

### Landing page — remove "use client" if possible

**File: `web/src/app/page.tsx`**

Check if the landing page uses any client-only hooks. If it only has static content + `<Link>` components, remove `"use client"` to enable static generation.

If it does need client interactivity (event handlers), keep `"use client"` but consider extracting the static hero/info sections into a Server Component.

### Order tracking — show item names

**File: `web/src/app/track/[orderId]/page.tsx`**

**Current:** Shows `Item #{menu_item_id}`.

The simplest fix: fetch the menu and build a lookup map:
```typescript
const [itemNames, setItemNames] = useState<Record<number, string>>({});

useEffect(() => {
  api.menu.getFull().then((cats) => {
    const names: Record<number, string> = {};
    for (const cat of cats) {
      for (const item of cat.items) {
        names[item.id] = item.name;
      }
    }
    setItemNames(names);
  }).catch(() => {}); // non-critical
}, []);
```

Then render:
```tsx
<span className="text-charcoal/80">
  {itemNames[item.menu_item_id] ?? `Item #${item.menu_item_id}`}
</span>
```

---

## FIX3-11: Final Validation

```bash
cd web
bunx tsc --noEmit       # Zero TS errors
bun run build           # Next.js build succeeds
bunx biome check ./src  # Zero lint errors
```

## Quality Checklist
- [ ] Menu page renders categories and items correctly from `FullMenuCategory[]`
- [ ] Reservation booking shows time slots (unwrapped from `{slots: [...]}`)
- [ ] Cart persists across navigation, functions don't cause unnecessary re-renders
- [ ] Order tracking shows real item names, not "Item #5"
- [ ] Checkout validates table number for dine-in orders
- [ ] WebSocket URL is configurable via `NEXT_PUBLIC_WS_URL`
- [ ] Polling stops when WebSocket is connected
- [ ] Modal has `role="dialog"` and `aria-modal="true"`
- [ ] Layout uses `next/font` (no raw Google Fonts link)
- [ ] TS compiles, Next.js builds, biome clean
