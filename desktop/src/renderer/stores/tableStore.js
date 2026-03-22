import { api } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import { create } from "zustand";
export const useTableStore = create((set, get) => ({
    tables: [],
    selectedTableId: null,
    loading: false,
    error: null,
    fetch: async () => {
        set({ loading: true, error: null });
        try {
            const tables = await api.tables.list();
            set({ tables, loading: false });
        }
        catch (err) {
            set({ error: err.message, loading: false });
        }
    },
    selectTable: (id) => set({ selectedTableId: id }),
    updateTableLocal: (id, updates) => {
        set((state) => ({
            tables: state.tables.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }));
    },
    init: () => {
        const socket = getSocket();
        const handleTableStatus = (data) => {
            get().updateTableLocal(data.table_id, {
                status: data.status,
                updated_at: data.updated_at,
            });
        };
        socket.on("table:status", handleTableStatus);
        get().fetch();
        return () => {
            socket.off("table:status", handleTableStatus);
        };
    },
}));
