import { socket } from "@/lib/socket";
import { create } from "zustand";

interface SocketState {
	connected: boolean;
	init: () => void;
}

export const useSocketStore = create<SocketState>((set) => ({
	connected: socket.connected,
	init: () => {
		socket.on("connect", () => set({ connected: true }));
		socket.on("disconnect", () => set({ connected: false }));
	},
}));
