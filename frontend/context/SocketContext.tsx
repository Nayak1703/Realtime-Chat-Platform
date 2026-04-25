"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { chat_service, useAppData } from "./AppContext";

interface SocketContextType {
    socket: Socket | null;
    onlineUsers: string[];
}

const socketContext = createContext<SocketContextType>({
    socket: null,
    onlineUsers: [],
});

interface ProviderProps {
    children: React.ReactNode;
}

export const SocketProvider: React.FC<ProviderProps> = ({ children }) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const { user } = useAppData();
    const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

    useEffect(() => {
        if (!user?._id) return;
        const newSocket = io(chat_service, {
            query: { userId: user._id },
        });
        setSocket(newSocket);

        newSocket.on("online-users", (users: string[]) => {
            setOnlineUsers(users);
        });

        return () => {
            newSocket.disconnect();
        };
    }, [user?._id]);

    return (
        <socketContext.Provider value={{ socket, onlineUsers }}>
            {children}
        </socketContext.Provider>
    );
};

export const SocketData = () => {
    const context = useContext(socketContext);
    if (context === undefined) {
        throw new Error("useSocket must be used within a SocketProvider");
    }
    return context;
};
