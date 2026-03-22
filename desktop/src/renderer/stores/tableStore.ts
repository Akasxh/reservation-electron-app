import { api } from "@/lib/api";
import { socket } from "@/lib/socket";
import type { Table, TableStatus } from "@shared/types";
import { create } from "zustand";

interface TableState {
	tables: Table[];
	selectedTableId: number | null;
	loading: boolean;
	error: string | null;
	fetch: () => Promise<void>;
	selectTable: (id: number | null) => void;
	updateTableLocal: (id: number, updates: Partial<Table>) => void;
	init: () => void;
}

export const useTableStore = create<TableState>((set, get) => ({
	tables: [],
	selectedTableId: null,
	loading: false,
	error: null,

	fetch: async () => {
		set({ loading: true, error: null });
		try {
			const tables = await api.tables.list();
			set({ tables, loading: false });
		} catch (err) {
			set({ error: (err as Error).message, loading: false });
		}
	},

	selectTable: (id) => set({ selectedTableId: id }),

	updateTableLocal: (id, updates) => {
		set({
			tables: get().tables.map((t) => (t.id === id ? { ...t, ...updates } : t)),
		});
	},

	init: () => {
		socket.on(
			"table:status",
			(data: { table_id: number; status: TableStatus; updated_at: string }) => {
				get().updateTableLocal(data.table_id, {
					status: data.status,
					updated_at: data.updated_at,
				});
			},
		);
	},
}));
