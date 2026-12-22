import { Server } from "socket.io";
import { isAllowedOrigin } from "../config/cors.js";

let io;

export function initSocket(httpServer) {
    io = new Server(httpServer,{
        cors:{
            origin: (origin, callback) => {
                if (isAllowedOrigin(origin)) {
                    callback(null, true);
                } else {
                    callback(new Error(`Socket.IO CORS blocked for origin: ${origin}`));
                }
            },
            credentials:true
        }
    })

    console.log("socket.io server is running")

    io.on("connection",(socket)=>{
            console.log("a user is connected " + socket.id)
    })

    
}

export function getIO() {
    if (!io) {
        throw new Error("Socket.io not initialized")
    }
    return io
}