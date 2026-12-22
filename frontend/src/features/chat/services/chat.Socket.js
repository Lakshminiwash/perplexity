import { io } from "socket.io-client";
import { API_BASE_URL } from "../../../config/api";

let socket;

export const initializeSocketConnection = () => {
    if (!socket) {
        socket = io(API_BASE_URL, {
            withCredentials: true,
            transports: ["websocket", "polling"],
            reconnection: true,
        });
    }

    socket.on("connect", () => {
        console.log("connected to Socket.IO server", socket.id);
    });

    socket.on("connect_error", (error) => {
        console.error("Socket.IO connection failed:", error.message);
    });

    if (!socket.connected) {
        socket.connect();
    }

    return socket;
};

export const disconnectSocketConnection = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};
