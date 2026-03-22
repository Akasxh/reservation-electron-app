import { type Socket, io } from "socket.io-client";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:8000";

let socket: Socket | null = null;

export function getSocket(): Socket {
	if (!socket) {
		socket = io(WS_URL, {
			path: "/ws/socket.io",
			transports: ["websocket", "polling"],
			autoConnect: false,
		});
	}
	return socket;
}

export function joinOrderRoom(orderId: number): Socket {
	const s = getSocket();
	if (!s.connected) {
		s.connect();
	}
	s.emit("join", { room: `order:${orderId}` });
	return s;
}

export function leaveOrderRoom(orderId: number): void {
	if (socket?.connected) {
		socket.emit("leave", { room: `order:${orderId}` });
	}
}
