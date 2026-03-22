# WebSocket Events Contract

Backend runs a Socket.IO server on `/ws`. All events are JSON.

## Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `table:status` | `{ table_id: number, status: TableStatus, updated_at: string }` | Table status changed |
| `order:new` | `{ order: Order }` | New order placed (desktop listens) |
| `order:update` | `{ order_id: number, status: OrderStatus, updated_at: string }` | Order status changed |
| `waitlist:update` | `{ action: "added" \| "seated" \| "removed", entry: WaitlistEntry }` | Waitlist changed |
| `reservation:update` | `{ reservation: Reservation }` | Reservation created/modified/cancelled |

## Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `table:update_status` | `{ table_id: number, status: TableStatus }` | Staff changes table status from floor map |
| `order:update_status` | `{ order_id: number, status: OrderStatus }` | Staff updates order status |

## Rooms

- `staff` — desktop app joins this room (receives all events)
- `order:{order_id}` — customer web app joins to track their specific order
- `waitlist` — customer web app can join to see queue position

## Connection

```
// Desktop (staff)
socket.emit("join", { room: "staff" });

// Customer (order tracking)
socket.emit("join", { room: `order:${orderId}` });
```
