import { type Socket, io } from "socket.io-client";

const SOCKET_URL = "http://localhost:8000";

export const socket: Socket = io(SOCKET_URL, {
	path: "/ws",
	autoConnect: true,
	reconnection: true,
	reconnectionDelay: 1000,
	reconnectionAttempts: 10,
});

socket.on("connect", () => {
	socket.emit("join", { room: "staff" });
});
