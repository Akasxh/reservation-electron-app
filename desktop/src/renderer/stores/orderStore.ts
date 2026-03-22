import { api } from "@/lib/api";
import { socket } from "@/lib/socket";
import type { Order, OrderStatus } from "@shared/types";
import { create } from "zustand";

interface OrderState {
	orders: Order[];
	loading: boolean;
	error: string | null;
	fetch: () => Promise<void>;
	init: () => void;
}

export const useOrderStore = create<OrderState>((set) => ({
	orders: [],
	loading: false,
	error: null,

	fetch: async () => {
		set({ loading: true, error: null });
		try {
			const orders = await api.orders.list();
			set({ orders, loading: false });
		} catch (err) {
			set({ error: (err as Error).message, loading: false });
		}
	},

	init: () => {
		socket.on("order:new", (data: { order: Order }) => {
			set((state) => ({ orders: [data.order, ...state.orders] }));
		});

		socket.on(
			"order:update",
			(data: { order_id: number; status: OrderStatus; updated_at: string }) => {
				set((state) => ({
					orders: state.orders.map((o) =>
						o.id === data.order_id ? { ...o, status: data.status, updated_at: data.updated_at } : o,
					),
				}));
			},
		);
	},
}));
