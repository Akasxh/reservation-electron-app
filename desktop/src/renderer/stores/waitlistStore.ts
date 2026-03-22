import { api } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import type { WaitlistEntry } from "@shared/types";
import { create } from "zustand";

interface WaitlistState {
	entries: WaitlistEntry[];
	loading: boolean;
	error: string | null;
	fetch: () => Promise<void>;
	init: () => () => void;
}

export const useWaitlistStore = create<WaitlistState>((set, get) => ({
	entries: [],
	loading: false,
	error: null,

	fetch: async () => {
		set({ loading: true, error: null });
		try {
			const entries = await api.waitlist.list();
			set({ entries, loading: false });
		} catch (err) {
			set({ error: (err as Error).message, loading: false });
		}
	},

	init: () => {
		const socket = getSocket();
		const handleWaitlistUpdate = (data: {
			action: "added" | "seated" | "removed";
			entry: WaitlistEntry;
		}) => {
			switch (data.action) {
				case "added":
					set((state) => ({ entries: [...state.entries, data.entry] }));
					break;
				case "seated":
				case "removed":
					set((state) => ({
						entries: state.entries.filter((e) => e.id !== data.entry.id),
					}));
					break;
			}
		};
		socket.on("waitlist:update", handleWaitlistUpdate);
		get().fetch();
		return () => {
			socket.off("waitlist:update", handleWaitlistUpdate);
		};
	},
}));
