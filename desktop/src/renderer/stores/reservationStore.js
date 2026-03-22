import { api } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import { create } from "zustand";
function todayISO() {
    return new Date().toISOString().slice(0, 10);
}
export const useReservationStore = create((set, get) => ({
    reservations: [],
    selectedDate: todayISO(),
    loading: false,
    error: null,
    fetch: async (date) => {
        const d = date ?? get().selectedDate;
        set({ loading: true, error: null });
        try {
            const reservations = await api.reservations.list(d);
            set({ reservations, loading: false });
        }
        catch (err) {
            set({ error: err.message, loading: false });
        }
    },
    setSelectedDate: (date) => {
        set({ selectedDate: date });
        get().fetch(date);
    },
    init: () => {
        const socket = getSocket();
        const handleReservationUpdate = (data) => {
            const selectedDate = get().selectedDate;
            const resDate = data.reservation.datetime.slice(0, 10);
            if (resDate !== selectedDate)
                return;
            set((state) => ({
                reservations: state.reservations.some((r) => r.id === data.reservation.id)
                    ? state.reservations.map((r) => (r.id === data.reservation.id ? data.reservation : r))
                    : [...state.reservations, data.reservation],
            }));
        };
        socket.on("reservation:update", handleReservationUpdate);
        get().fetch();
        return () => {
            socket.off("reservation:update", handleReservationUpdate);
        };
    },
}));
