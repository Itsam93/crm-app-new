import { io } from "socket.io-client";

const SOCKET_URL =
  import.meta.env.VITE_API_URL || "https://crm-app-mkq9.vercel.app/";

export const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  autoConnect: true,
  withCredentials: true,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

socket.on("connect", () => {
  console.log("⚡ Connected to Socket.IO server:", socket.id);
});

socket.on("disconnect", (reason) => {
  console.log("⚡ Disconnected from server:", reason);
});

socket.on("connect_error", (err) => {
  console.error("❌ Socket connection error:", err.message);
});
