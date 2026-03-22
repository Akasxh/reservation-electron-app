import type {
	AddToWaitlistRequest,
	CreateOrderRequest,
	CreateReservationRequest,
	CreateTableRequest,
	MenuCategory,
	MenuItem,
	Order,
	OrderStatus,
	Reservation,
	ReservationStatus,
	Table,
	TableStatus,
	UpdateTableLayoutRequest,
	WaitlistEntry,
} from "@shared/types";

const API_BASE = "http://localhost:8000/api/v1";

class ApiError extends Error {
	constructor(
		public status: number,
		message: string,
	) {
		super(message);
		this.name = "ApiError";
	}
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
	const res = await fetch(`${API_BASE}${path}`, {
		headers: { "Content-Type": "application/json", ...options?.headers },
		...options,
	});
	if (!res.ok) {
		const error = await res.json().catch(() => ({ detail: res.statusText }));
		throw new ApiError(res.status, error.detail || res.statusText);
	}
	return res.json() as Promise<T>;
}

export const api = {
	tables: {
		list: () => request<Table[]>("/tables"),
		create: (data: CreateTableRequest) =>
			request<Table>("/tables", { method: "POST", body: JSON.stringify(data) }),
		updateStatus: (id: number, status: TableStatus) =>
			request<Table>(`/tables/${id}/status`, {
				method: "PATCH",
				body: JSON.stringify({ status }),
			}),
		saveLayout: (data: UpdateTableLayoutRequest) =>
			request<void>("/tables/layout", { method: "PUT", body: JSON.stringify(data) }),
		delete: (id: number) => request<void>(`/tables/${id}`, { method: "DELETE" }),
	},
	reservations: {
		list: (date?: string) => request<Reservation[]>(`/reservations${date ? `?date=${date}` : ""}`),
		create: (data: CreateReservationRequest) =>
			request<Reservation>("/reservations", {
				method: "POST",
				body: JSON.stringify(data),
			}),
		updateStatus: (id: number, status: ReservationStatus) =>
			request<Reservation>(`/reservations/${id}/status`, {
				method: "PATCH",
				body: JSON.stringify({ status }),
			}),
		cancel: (id: number) =>
			request<Reservation>(`/reservations/${id}/status`, {
				method: "PATCH",
				body: JSON.stringify({ status: "cancelled" }),
			}),
	},
	waitlist: {
		list: () => request<WaitlistEntry[]>("/waitlist"),
		add: (data: AddToWaitlistRequest) =>
			request<WaitlistEntry>("/waitlist", {
				method: "POST",
				body: JSON.stringify(data),
			}),
		seat: (id: number, tableId: number) =>
			request<WaitlistEntry>(`/waitlist/${id}/seat`, {
				method: "POST",
				body: JSON.stringify({ table_id: tableId }),
			}),
		remove: (id: number) => request<void>(`/waitlist/${id}`, { method: "DELETE" }),
	},
	menu: {
		categories: () => request<MenuCategory[]>("/menu/categories"),
		createCategory: (data: { name: string; sort_order: number }) =>
			request<MenuCategory>("/menu/categories", {
				method: "POST",
				body: JSON.stringify(data),
			}),
		updateCategory: (id: number, data: Partial<MenuCategory>) =>
			request<MenuCategory>(`/menu/categories/${id}`, {
				method: "PATCH",
				body: JSON.stringify(data),
			}),
		deleteCategory: (id: number) => request<void>(`/menu/categories/${id}`, { method: "DELETE" }),
		items: (categoryId?: number) =>
			request<MenuItem[]>(`/menu/items${categoryId ? `?category_id=${categoryId}` : ""}`),
		createItem: (data: Omit<MenuItem, "id">) =>
			request<MenuItem>("/menu/items", {
				method: "POST",
				body: JSON.stringify(data),
			}),
		updateItem: (id: number, data: Partial<MenuItem>) =>
			request<MenuItem>(`/menu/items/${id}`, {
				method: "PATCH",
				body: JSON.stringify(data),
			}),
		deleteItem: (id: number) => request<void>(`/menu/items/${id}`, { method: "DELETE" }),
	},
	orders: {
		list: (status?: OrderStatus) => request<Order[]>(`/orders${status ? `?status=${status}` : ""}`),
		create: (data: CreateOrderRequest) =>
			request<Order>("/orders", { method: "POST", body: JSON.stringify(data) }),
		updateStatus: (id: number, status: OrderStatus) =>
			request<Order>(`/orders/${id}/status`, {
				method: "PATCH",
				body: JSON.stringify({ status }),
			}),
	},
	dashboard: {
		stats: () =>
			request<{
				reservations_today: number;
				waitlist_length: number;
				active_orders: number;
				revenue_today: number;
				conversion_rate: number;
				avg_wait_min: number;
			}>("/dashboard/stats"),
	},
};

export { ApiError };
