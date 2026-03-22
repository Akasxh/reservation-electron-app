# Workstream 3: Customer Web App

## Role
You are a worker session building the **Next.js customer-facing web app** for online ordering and reservation booking. You own everything under `web/`.

## CRITICAL: Coordination Protocol
1. **Before starting ANY task**: Read `.claude/coordination/TASKS.md` and claim your next task by moving it from Backlog to In Progress with your role (`ws3-web`) and timestamp.
2. **After completing each task**: Move it to Review in TASKS.md, log to `.claude/coordination/LOG.md`.
3. **Never edit files outside `web/`** — other sessions own `backend/`, `desktop/`, `shared/`, `docs/`.
4. **Read-only access**: You may READ `shared/types.ts` and `docs/ws-events.md` for the API contract. Import types from `../../shared/types.ts` via a path alias.
5. **If blocked**: Add to Blocked section in TASKS.md with reason, log it, move to next unblocked task.

## Context
- Read `.claude/coordination/PLAN.md` for the full architecture
- Read `shared/types.ts` — all API responses follow these shapes
- Read `docs/ws-events.md` — WebSocket event names and payloads
- The backend runs at `http://localhost:8000` with API prefix `/api/v1` and Socket.IO at `/ws`

## Tech Stack
- Next.js 15 with App Router
- React 19 + TypeScript (strict mode)
- Tailwind CSS 4
- bun for package management
- biome for linting
- No heavy UI library — custom components with Tailwind

## Design Direction
This is a **customer-facing** app. It must feel premium, mobile-first, and fast.

- **Mobile-first**: Design for phone screens, enhance for desktop
- **Typography**: Clean, generous spacing, restaurant-premium feel
- **Colors**: Warm palette — dark charcoal (#1a1a2e) for headers, warm red (#e94560) for CTAs, cream (#fef5e7) for backgrounds
- **Images**: Menu items should have image placeholders (use gradient cards if no image)
- **Animations**: Subtle — page transitions, cart slide-in, status progress bar
- **No login required**: Phone number + OTP only for order tracking (fake OTP for now — just accept any 4 digits)

## Task Sequence

### WS3-1: Project Scaffold
```
web/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx              ← Landing page
│   │   ├── menu/
│   │   │   └── page.tsx          ← Menu browsing
│   │   ├── reservations/
│   │   │   └── page.tsx          ← Reservation booking
│   │   ├── checkout/
│   │   │   └── page.tsx          ← Cart + checkout
│   │   └── track/
│   │       └── [orderId]/
│   │           └── page.tsx      ← Order tracking
│   ├── components/
│   │   ├── layout/
│   │   ├── menu/
│   │   ├── cart/
│   │   ├── reservations/
│   │   ├── tracking/
│   │   ├── landing/
│   │   └── ui/                   ← Shared primitives (Button, Input, Modal, etc.)
│   ├── lib/
│   │   ├── api.ts                ← HTTP client
│   │   ├── socket.ts             ← Socket.IO client (for order tracking)
│   │   └── cart.ts               ← Cart state (localStorage-backed)
│   └── hooks/
│       ├── useMenu.ts
│       ├── useReservation.ts
│       ├── useCart.ts
│       └── useOrderTracking.ts
├── public/
│   └── images/                   ← Static assets
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
└── biome.json
```

**package.json** key deps:
```json
{
  "dependencies": {
    "next": "^15",
    "react": "^19",
    "react-dom": "^19",
    "socket.io-client": "^4.8",
    "lucide-react": "^0.460"
  },
  "devDependencies": {
    "typescript": "^5.7",
    "tailwindcss": "^4",
    "@biomejs/biome": "^1.9",
    "@types/react": "^19",
    "@types/react-dom": "^19"
  }
}
```

**next.config.ts**: Add rewrites to proxy API calls to backend:
```typescript
const config = {
  async rewrites() {
    return [
      { source: "/api/:path*", destination: "http://localhost:8000/api/:path*" },
    ];
  },
};
```

Verify: `bun run dev` starts at localhost:3000.

### WS3-2: Layout + UI Primitives
**`app/layout.tsx`**:
- `<html>` with Inter/Poppins font from Google Fonts
- Metadata: restaurant name, description
- Responsive container

**`components/layout/Header.tsx`**:
- Restaurant name/logo (left)
- Nav links: Menu, Reserve, Track Order (center on desktop, hamburger on mobile)
- Cart icon with item count badge (right)

**`components/layout/Footer.tsx`**:
- Address, phone, hours
- Social links (placeholder)

**`components/layout/MobileNav.tsx`**:
- Slide-in drawer for mobile navigation

**UI Primitives** (`components/ui/`):
- `Button.tsx` — variants: primary (red), secondary (outline), ghost
- `Input.tsx` — styled input with label + error state
- `Modal.tsx` — overlay modal with close button, keyboard trap
- `Badge.tsx` — small colored pill
- `Spinner.tsx` — loading spinner
- `Toast.tsx` — notification toast (success, error)

### WS3-3: API Client + Hooks
**`lib/api.ts`**:
```typescript
const API_BASE = "/api/v1"; // proxied via next.config rewrites

export const api = {
  menu: {
    getFull: () => request<{ categories: MenuCategory[]; items: MenuItem[] }>("/menu"),
  },
  reservations: {
    getAvailableSlots: (date: string, partySize: number) =>
      request<string[]>(`/reservations/available-slots?date=${date}&party_size=${partySize}`),
    create: (data: CreateReservationRequest) =>
      request<Reservation>("/reservations", { method: "POST", body: JSON.stringify(data) }),
  },
  orders: {
    create: (data: CreateOrderRequest) =>
      request<Order>("/orders", { method: "POST", body: JSON.stringify(data) }),
    get: (id: number) => request<Order>(`/orders/${id}`),
  },
};
```

**`lib/cart.ts`** — cart state backed by localStorage:
```typescript
interface CartItem {
  menu_item_id: number;
  name: string;
  variant_selected: string | null;
  qty: number;
  unit_price: number;
}

// Functions: addItem, removeItem, updateQty, clearCart, getCart, getTotal
// Persist to localStorage, emit custom event for cross-component sync
```

**Hooks**:
- `useMenu()` — fetches full menu, returns { categories, items, isLoading }
- `useCart()` — wraps cart.ts with React state, subscribes to storage events
- `useReservation()` — manages reservation form state + available slots fetching
- `useOrderTracking(orderId)` — polls or connects WebSocket for order status

### WS3-4: Menu Browsing Page
**`app/menu/page.tsx`** — the main customer experience.

Components:
- `MenuPage.tsx` — page wrapper
- `CategoryNav.tsx` — horizontal scrollable category pills, sticky at top
- `MenuGrid.tsx` — responsive grid of item cards
- `MenuItemCard.tsx` — image (or gradient placeholder), name, description (truncated), price, "Add" button
- `MenuItemDetail.tsx` — modal/sheet on card click: full description, variant selector, quantity picker, "Add to Cart" button
- `CartSummaryBar.tsx` — fixed bottom bar showing cart total + "View Cart" button (visible when cart has items)

Features:
1. **Category filtering**: Click category pill → smooth scroll to section or filter grid
2. **Search**: Search bar at top, filters items client-side
3. **Variant selection**: If item has variants, show radio/pill selector with price deltas
4. **Add to cart**: Tap "Add" for quick add (default variant, qty 1), or open detail for customization
5. **Cart bar**: Fixed at bottom, slides up when items added, shows total
6. **Responsive**: 1 column on mobile, 2 on tablet, 3-4 on desktop
7. **Price display**: Format from paise to ₹ (e.g., 15000 → ₹150.00)

### WS3-5: Cart + Checkout
**`app/checkout/page.tsx`**

Components:
- `CheckoutPage.tsx` — full checkout flow
- `CartItemList.tsx` — editable list: item name, variant, qty +/-, price, remove button
- `OrderTypeSelector.tsx` — three cards: Dine-in, Takeaway, Delivery
- `CustomerInfoForm.tsx` — name, phone (required), address (if delivery), table number (if dine-in)
- `OrderSummary.tsx` — itemized bill with subtotals, taxes (GST 5%), grand total
- `PaymentSection.tsx` — for MVP: "Pay at Counter" button (skip Razorpay for now, just place order)

Flow:
1. Cart review → can modify quantities, remove items
2. Select order type
3. Fill customer info (conditional fields based on type)
4. Review order summary
5. Place order → POST /orders → redirect to tracking page

Dine-in flow: Customer enters table number they're sitting at.
Delivery flow: Customer enters address.
Takeaway flow: Just name + phone.

**Empty cart**: Show "Your cart is empty" with link back to menu.

### WS3-6: Reservation Booking
**`app/reservations/page.tsx`**

Components:
- `ReservationPage.tsx` — step-by-step booking flow
- `DatePicker.tsx` — calendar widget for selecting date (today + next 14 days)
- `PartySizePicker.tsx` — pill buttons for 1-8+ people
- `TimeSlotGrid.tsx` — available time slots from API, shown as tappable pills
- `ReservationForm.tsx` — name, phone, notes
- `ConfirmationCard.tsx` — booking confirmed summary

Flow:
1. Select party size (default: 2)
2. Select date (default: today)
3. Fetch + show available time slots → customer picks one
4. Fill name + phone + optional notes
5. Confirm → POST /reservations → show confirmation with details
6. Show "Add to calendar" link (generate .ics file)

Handle:
- No available slots → "No tables available for this date/size. Try another date."
- Past dates disabled
- Today: only show future time slots

### WS3-7: Order Tracking
**`app/track/[orderId]/page.tsx`**

Components:
- `TrackingPage.tsx` — order status display
- `StatusProgressBar.tsx` — horizontal progress bar: Placed → Accepted → Preparing → Ready → Complete
- `OrderDetails.tsx` — items list, total, order type, timestamp
- `StatusUpdateCard.tsx` — current status with friendly message

Features:
1. **Progress bar**: Visual step indicator, current step highlighted
2. **Status messages**:
   - Placed: "Your order has been received!"
   - Accepted: "The kitchen is getting ready..."
   - Preparing: "Your food is being prepared 👨‍🍳"
   - Ready: "Your order is ready for pickup!"
   - Delivered/Served: "Enjoy your meal!"
   - Rejected/Cancelled: "Sorry, your order was cancelled. Please contact us."
3. **Real-time updates**: Connect WebSocket to `order:{orderId}` room, update on `order:update` events
4. **Fallback polling**: If WebSocket fails, poll GET /orders/{id} every 10 seconds
5. **Entry point**: After placing order, redirect here. Also accessible via /track?phone=xxx (list recent orders by phone)

### WS3-8: Landing Page
**`app/page.tsx`** — the restaurant homepage.

Sections:
1. **Hero**: Full-width image/gradient background with restaurant name, tagline, two CTA buttons: "View Menu" + "Reserve a Table"
2. **Quick Info**: Three cards — Opening Hours, Location (embed Google Map or just address), Contact
3. **Featured Items**: 3-4 popular menu items in a horizontal scroll (fetch from menu API if available, else hardcode placeholders)
4. **Reservation CTA**: "Book your table" section with inline party size + date picker that links to full reservation page
5. **Footer**: Already built in WS3-2

Keep it clean and fast. No heavy images — use CSS gradients and shapes for visual interest.

## Quality Checklist
- [ ] App runs: `bun run dev` at localhost:3000
- [ ] All pages render and navigate correctly
- [ ] Mobile responsive: test at 375px, 768px, 1024px widths
- [ ] Cart persists across page navigation (localStorage)
- [ ] API errors shown as user-friendly toasts (not raw error messages)
- [ ] No hydration mismatches (SSR/CSR consistency)
- [ ] TypeScript strict mode, no `any` types
- [ ] Lint passes: `bun run biome check src/`
- [ ] All prices formatted correctly (paise → ₹)
- [ ] No hardcoded menu data — everything from API (with loading states)
