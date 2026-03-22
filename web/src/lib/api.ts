import type {
	CreateOrderRequest,
	CreateReservationRequest,
	MenuCategory,
	MenuItem,
	Order,
	Reservation,
} from "../../shared-types";

const API_BASE = "/api/v1";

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
		headers: {
			"Content-Type": "application/json",
			...options?.headers,
		},
		...options,
	});

	if (!res.ok) {
		const body = await res.text().catch(() => "Unknown error");
		throw new ApiError(res.status, body);
	}

	return res.json() as Promise<T>;
}

export const api = {
	menu: {
		getFull: () =>
			request<{ categories: MenuCategory[]; items: MenuItem[] }>("/menu"),
	},
	reservations: {
		getAvailableSlots: (date: string, partySize: number) =>
			request<string[]>(
				`/reservations/available-slots?date=${date}&party_size=${partySize}`,
			),
		create: (data: CreateReservationRequest) =>
			request<Reservation>("/reservations", {
				method: "POST",
				body: JSON.stringify(data),
			}),
	},
	orders: {
		create: (data: CreateOrderRequest) =>
			request<Order>("/orders", {
				method: "POST",
				body: JSON.stringify(data),
			}),
		get: (id: number) => request<Order>(`/orders/${id}`),
	},
};

export { ApiError };
