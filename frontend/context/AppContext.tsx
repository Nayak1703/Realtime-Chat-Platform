"use client";

import App from "next/app";
import React, { createContext, useContext, useEffect, useState } from "react";
import Cookies from "js-cookie";
import axios, { get } from "axios";
import toast, { Toaster } from "react-hot-toast";

export const user_service = "http://localhost:3000";
export const chat_service = "http://localhost:3002";

export interface User {
    _id: string;
    name: string;
    email: string;
}

export interface Chat {
    _id: string;
    users: string[];
    latestMessage: {
        text?: string;
        sender: string;
    };
    createdAt: string;
    updatedAt: string;
    unreadCount?: number;
}

export interface Chats {
    user: User;
    chat: Chat;
}

interface AppContextType {
    user: User | null;
    loading: boolean;
    isAuth: boolean;
    setUser: React.Dispatch<React.SetStateAction<User | null>>;
    setIsAuth: React.Dispatch<React.SetStateAction<boolean>>;
    logoutUser: () => void;
    fetchUsers: () => Promise<void>;
    fetchChats: () => Promise<void>;
    chats: Chats[] | null;
    setChats: React.Dispatch<React.SetStateAction<Chats[] | null>>;
    users: User[] | null;
    setUsers: React.Dispatch<React.SetStateAction<User[] | null>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
    children: React.ReactNode;
}
export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isAuth, setIsAuth] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);

    async function fetchUser() {
        const token = Cookies.get("token");

        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const { data } = await axios.get(`${user_service}/api/v1/me`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setUser((data as any).user);
            setIsAuth(true);
            setLoading(false);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    const logoutUser = () => {
        Cookies.remove("token");
        setUser(null);
        setIsAuth(false);
        toast.success("User Logged out successfully");
    };

    const [chats, setChats] = useState<Chats[] | null>(null);

    const fetchChats = async () => {
        try {
            const token = Cookies.get("token");
            const { data } = await axios.get(
                `${chat_service}/api/v1/chat/all`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            setChats((data as any).chats);
        } catch (error) {
            console.log(error);
        }
    };

    const [users, setUsers] = useState<User[] | null>(null);

    const fetchUsers = async () => {
        const token = Cookies.get("token");
        try {
            const { data } = await axios.post(
                `${user_service}/api/v1/users/all`,
                { user: user },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            setUsers((data as any).users);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchUser();
        fetchChats();
        fetchUsers();
    }, []);

    return (
        <AppContext.Provider
            value={{
                user,
                loading,
                isAuth,
                setUser,
                setIsAuth,
                logoutUser,
                fetchUsers,
                fetchChats,
                chats,
                users,
                setChats,
                setUsers,
            }}>
            {children}
            <Toaster />
        </AppContext.Provider>
    );
};

export const useAppData = (): AppContextType => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error("useAppData must be used within an AppProvider");
    }
    return context;
};
