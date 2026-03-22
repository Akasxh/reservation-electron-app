import { type Socket, io } from "socket.io-client";

const SOCKET_URL = "http://localhost:8000";

let socket: Socket | null = null;

export function getSocket(): Socket {
	if (!socket) {
		socket = io(SOCKET_URL, {
			path: "/ws/socket.io",
			autoConnect: false,
			reconnection: true,
			reconnectionDelay: 1000,
			reconnectionAttempts: Number.POSITIVE_INFINITY,
		});
	}
	return socket;
}

export function connectSocket(): void {
	const s = getSocket();
	s.off("connect");
	s.on("connect", () => {
		s.emit("join", { room: "staff" });
	});
	if (!s.connected) {
		s.connect();
	}
}

export function disconnectSocket(): void {
	if (socket?.connected) {
		socket.disconnect();
	}
}
