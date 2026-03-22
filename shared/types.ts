// Shared types — consumed by desktop/ and web/ apps
// Source of truth: backend SQLAlchemy models. Keep in sync.

// ─── Enums ───

export type TableStatus =
  | "available"
  | "reserved"
  | "seated"
  | "occupied"
  | "billing"
  | "cleanup";

export type TableZone = "indoor" | "outdoor" | "patio" | "private" | "bar";

export type ReservationStatus =
  | "confirmed"
  | "seated"
  | "completed"
  | "no_show"
  | "cancelled";

export type WaitlistStatus = "waiting" | "seated" | "left" | "cancelled";

export type OrderType = "dine_in" | "takeaway" | "delivery";

export type OrderStatus =
  | "placed"
  | "accepted"
  | "preparing"
  | "ready"
  | "picked_up"
  | "delivered"
  | "served"
  | "cancelled"
  | "rejected";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

// ─── Core Entities ───

export interface Table {
  id: number;
  name: string;
  capacity: number;
  zone: TableZone;
  x_pos: number;
  y_pos: number;
  status: TableStatus;
  updated_at: string; // ISO 8601
}

export interface Reservation {
  id: number;
  table_id: number | null;
  customer_name: string;
  phone: string;
  party_size: number;
  datetime: string; // ISO 8601
  duration_min: number;
  status: ReservationStatus;
  notes: string | null;
  created_at: string;
}

export interface WaitlistEntry {
  id: number;
  customer_name: string;
  phone: string;
  party_size: number;
  joined_at: string;
  estimated_wait_min: number | null;
  status: WaitlistStatus;
  seated_at: string | null;
}

export interface WaitlistPositionResponse {
  position: number;
  estimated_wait_min: number;
}

export interface MenuCategory {
  id: number;
  name: string;
  sort_order: number;
  is_active: boolean;
}

export interface FullMenuCategory {
  id: number;
  name: string;
  sort_order: number;
  is_active: boolean;
  items: MenuItem[];
}

export interface MenuItemVariant {
  name: string; // e.g. "Large", "Extra Spicy"
  price_delta: number; // added to base price
}

export interface MenuItem {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  price: number; // base price in smallest currency unit (paise/cents)
  image_url: string | null;
  is_available: boolean;
  variants: MenuItemVariant[];
}

export interface Order {
  id: number;
  type: OrderType;
  table_id: number | null;
  customer_name: string;
  phone: string;
  address: string | null;
  status: OrderStatus;
  total: number; // smallest currency unit
  payment_status: PaymentStatus;
  payment_id: string | null;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  variant_selected: string | null;
  qty: number;
  unit_price: number;
  subtotal: number;
}

// ─── API Request/Response Shapes ───

export interface CreateTableRequest {
  name: string;
  capacity: number;
  zone: TableZone;
  x_pos?: number;  // default 0 on backend
  y_pos?: number;  // default 0 on backend
}

export interface UpdateTableLayoutRequest {
  tables: Array<{ id: number; x_pos: number; y_pos: number }>;
}

export interface CreateReservationRequest {
  table_id?: number;
  customer_name: string;
  phone: string;
  party_size: number;
  datetime: string;
  duration_min?: number; // default 90
  notes?: string;
}

export interface AddToWaitlistRequest {
  customer_name: string;
  phone: string;
  party_size: number;
}

export interface CreateOrderRequest {
  type: OrderType;
  table_id?: number;
  customer_name: string;
  phone: string;
  address?: string;
  items: Array<{
    menu_item_id: number;
    variant_selected?: string;
    qty: number;
  }>;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

// ─── WebSocket Events ───

export interface WSEvent<T = unknown> {
  event: string;
  data: T;
}

export interface TableStatusEvent {
  table_id: number;
  status: TableStatus;
  updated_at: string;
}

export interface OrderUpdateEvent {
  order_id: number;
  status: OrderStatus;
  updated_at: string;
}

export interface WaitlistUpdateEvent {
  action: "added" | "seated" | "removed";
  entry: WaitlistEntry;
}

export interface NewOrderEvent {
  order: Order;
}
