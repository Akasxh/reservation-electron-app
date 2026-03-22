import { api } from "@/lib/api";
import { socket } from "@/lib/socket";
import type { Reservation } from "@shared/types";
import { create } from "zustand";

interface ReservationState {
	reservations: Reservation[];
	selectedDate: string;
	loading: boolean;
	error: string | null;
	fetch: (date?: string) => Promise<void>;
	setSelectedDate: (date: string) => void;
	init: () => void;
}

function todayISO(): string {
	return new Date().toISOString().slice(0, 10);
}

export const useReservationStore = create<ReservationState>((set, get) => ({
	reservations: [],
	selectedDate: todayISO(),
	loading: false,
	error: null,

	fetch: async (date?: string) => {
		const d = date ?? get().selectedDate;
		set({ loading: true, error: null });
		try {
			const reservations = await api.reservations.list(d);
			set({ reservations, loading: false });
		} catch (err) {
			set({ error: (err as Error).message, loading: false });
		}
	},

	setSelectedDate: (date) => {
		set({ selectedDate: date });
		get().fetch(date);
	},

	init: () => {
		socket.on("reservation:update", (data: { reservation: Reservation }) => {
			set((state) => {
				const idx = state.reservations.findIndex((r) => r.id === data.reservation.id);
				if (idx >= 0) {
					const updated = [...state.reservations];
					updated[idx] = data.reservation;
					return { reservations: updated };
				}
				return { reservations: [...state.reservations, data.reservation] };
			});
		});
	},
}));
