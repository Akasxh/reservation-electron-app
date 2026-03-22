import { type Socket, io } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(): Socket {
	if (!socket) {
		socket = io("http://localhost:8000", {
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
