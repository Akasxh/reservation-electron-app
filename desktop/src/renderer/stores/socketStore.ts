import { getSocket } from "@/lib/socket";
import { create } from "zustand";

interface SocketState {
	connected: boolean;
	init: () => () => void;
}

export const useSocketStore = create<SocketState>((set) => ({
	connected: false,
	init: () => {
		const socket = getSocket();
		const onConnect = () => set({ connected: true });
		const onDisconnect = () => set({ connected: false });
		socket.on("connect", onConnect);
		socket.on("disconnect", onDisconnect);
		set({ connected: socket.connected });
		return () => {
			socket.off("connect", onConnect);
			socket.off("disconnect", onDisconnect);
		};
	},
}));
