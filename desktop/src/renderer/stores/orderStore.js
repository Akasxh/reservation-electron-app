import { api } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import { create } from "zustand";
export const useOrderStore = create((set) => ({
    orders: [],
    loading: false,
    error: null,
    fetch: async () => {
        set({ loading: true, error: null });
        try {
            const orders = await api.orders.list();
            set({ orders, loading: false });
        }
        catch (err) {
            set({ error: err.message, loading: false });
        }
    },
    init: () => {
        const socket = getSocket();
        const handleNewOrder = (data) => {
            set((state) => ({ orders: [data.order, ...state.orders] }));
            try {
                const ctx = new AudioContext();
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.frequency.value = 880;
                gain.gain.value = 0.3;
                osc.start();
                osc.stop(ctx.currentTime + 0.2);
            }
            catch {
                // Audio not available
            }
        };
        const handleOrderUpdate = (data) => {
            set((state) => ({
                orders: state.orders.map((o) => o.id === data.order_id ? { ...o, status: data.status, updated_at: data.updated_at } : o),
            }));
        };
        socket.on("order:new", handleNewOrder);
        socket.on("order:update", handleOrderUpdate);
        return () => {
            socket.off("order:new", handleNewOrder);
            socket.off("order:update", handleOrderUpdate);
        };
    },
}));
