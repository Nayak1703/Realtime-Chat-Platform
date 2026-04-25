import { Server, Socket } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
    },
});

const userSocketMap: Record<string, string> = {};

export const getReceiverSocketId = (receiverId: string): string | undefined => {
    return userSocketMap[receiverId];
};

io.on("connection", (socket: Socket) => {
    console.log("User Connected: " + socket.id);
    const userId = socket.handshake.query.userId as string | undefined;
    if (userId && userId !== "undefined") {
        userSocketMap[userId] = socket.id;
        console.log(`User ID ${userId} mapped to Socket ID ${socket.id}`);
    }

    io.emit("online-users", Object.keys(userSocketMap));

    if (userId) {
        socket.join(userId);
    }

    socket.on("start-typing", (data) => {
        console.log(`${data.userId} is typing in chat ${data.chatId}`);
        socket.to(data.chatId).emit("user-start-typing", {
            chatId: data.chatId,
            userId: data.userId,
        });
    });

    socket.on("end-typing", (data) => {
        console.log(`${data.userId} stopped typing in chat ${data.chatId}`);
        socket.to(data.chatId).emit("user-end-typing", {
            chatId: data.chatId,
            userId: data.userId,
        });
    });

    socket.on("join-chat", (chatId) => {
        console.log(`User ${userId} joined chat ${chatId}`);
        socket.join(chatId);
    });

    socket.on("leave-chat", (chatId) => {
        console.log(`User ${userId} left chat ${chatId}`);
        socket.leave(chatId);
    });

    socket.on("disconnect", () => {
        console.log("User Disconnected: " + socket.id);
        if (userId) delete userSocketMap[userId];
        io.emit("online-users", Object.keys(userSocketMap));
    });

    socket.on("connect_error", (err) => {
        console.log(`Socket connection error: ${err.message}`);
    });
});
export { app, server, io };
