"use client";
import Conversations from "@/components/Conversations";
import Loading from "@/components/Loading";
import { chat_service, useAppData, User } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import axios from "axios";
import MessageHeader from "@/components/MessageHeader";
import {
    MessageCircle,
    MessageCircleMore,
    MessageCirclePlus,
    Users,
    Users2,
} from "lucide-react";
import MessageList from "@/components/MessageList";
import MessageComposer from "@/components/MessageComposer";
import { SocketData } from "@/context/SocketContext";
import { send } from "process";

export interface Message {
    _id: string;
    chatId: string;
    sender: string;
    text?: string;
    image?: {
        url: string;
        publicId: string;
    };
    messageType: "text" | "image";
    read: boolean;
    readAt?: string;
    createdAt: string;
    updatedAt: string;
}

const ChatApp = () => {
    const {
        loading,
        isAuth,
        logoutUser,
        user: loggedInUser,
        users,
        chats,
        setChats,
        setUsers,
        fetchChats,
    } = useAppData();
    const [activeChat, setactiveChat] = useState<string | null>(null);
    const [message, setMessage] = useState<Message | null>(null);
    const [showConversations, setShowConversations] = useState<boolean>(true);
    const [messages, setMessages] = useState<Message[] | null>(null);
    const [user, setUser] = React.useState<User | null>(null);
    const [showAllUsers, setShowAllUsers] = useState<boolean>(false);
    const [isMobileView, setIsMobileView] = useState<boolean>(false);
    const [isTyping, setIsTyping] = useState<boolean>(false);
    const [typingChats, setTypingChats] = useState<string[]>([]);
    const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(
        null
    );
    const router = useRouter();

    const { onlineUsers, socket } = SocketData();

    const handleStopTyping = () => {
        if (typingTimeout) {
            clearTimeout(typingTimeout);
            setTypingTimeout(null);
        }
        if (socket) {
            socket.emit("end-typing", {
                chatId: activeChat,
                userId: loggedInUser?._id,
            });
        }

        if (!activeChat || !socket) return;
    };

    const handleStartTyping = () => {
        if (!activeChat || !socket) return;

        socket?.emit("start-typing", {
            chatId: activeChat,
            userId: loggedInUser?._id,
        });

        if (typingTimeout) {
            clearTimeout(typingTimeout);
        }

        const timeout = setTimeout(() => {
            socket?.emit("end-typing", {
                chatId: activeChat,
                userId: loggedInUser?._id,
            });
        }, 1000);

        setTypingTimeout(timeout);
    };

    useEffect(() => {
        if (socket) {
            socket.on("new-message", (newMessage: Message) => {
                if (newMessage.chatId === activeChat) {
                    setMessages((prev) => {
                        const currentMessages = prev || [];
                        const messagesExist = currentMessages.some(
                            (msg) => msg._id === newMessage._id
                        );
                        if (messagesExist) return currentMessages;
                        return [...currentMessages, newMessage];
                    });
                    updateChatOrder(newMessage.chatId, newMessage, false);
                } else {
                    updateChatOrder(newMessage.chatId, newMessage);
                }
            });

            socket.on("message-read", (data) => {
                if (activeChat === data.chatId) {
                    setMessages((prev) => {
                        if (!prev) return null;
                        return prev.map((msg) => {
                            if (
                                msg.sender === loggedInUser?._id &&
                                data.messageIds &&
                                data.messageIds.includes(msg._id)
                            ) {
                                return {
                                    ...msg,
                                    read: true,
                                    readAt: new Date().toISOString(),
                                };
                            } else if (
                                msg.sender === loggedInUser?._id &&
                                data.messageIds
                            ) {
                                return {
                                    ...msg,
                                    read: true,
                                    readAt: new Date().toISOString(),
                                };
                            }
                            return msg;
                        });
                    });
                }
            });

            socket.on("user-start-typing", (data) => {
                setTypingChats((prev) => [...prev, data.chatId]);
                if (
                    data.chatId === activeChat &&
                    data.userId !== loggedInUser?._id
                ) {
                    setIsTyping(true);
                }
            });
            socket.on("user-end-typing", (data) => {
                setTypingChats((prev) =>
                    prev.filter((chatId) => chatId !== data.chatId)
                );
                if (
                    data.chatId === activeChat &&
                    data.userId !== loggedInUser?._id
                ) {
                    setIsTyping(false);
                }
            });
            return () => {
                socket.off("user-start-typing");
                socket.off("user-end-typing");
                socket.off("new-message");
                socket.off("message-read");
            };
        }
    }, [socket, activeChat, setChats, loggedInUser?._id]);

    useEffect(() => {
        console.log("Online users:", onlineUsers);
    }, [onlineUsers]);

    // Track screen size changes
    useEffect(() => {
        const checkScreenSize = () => {
            setIsMobileView(window.innerWidth < 640);
        };
        // Initial check
        checkScreenSize();
        // Add event listener
        window.addEventListener("resize", checkScreenSize);
        // Clean up
        return () => window.removeEventListener("resize", checkScreenSize);
    }, []);

    // Adjust view when screen size changes
    useEffect(() => {
        if (isMobileView && activeChat) {
            // When switching to mobile view and there's an active user, show the chat
            setShowConversations(false);
        } else if (!isMobileView) {
            // When switching to desktop view, always show conversations
            setShowConversations(true);
        }
    }, [isMobileView, activeChat]);

    useEffect(() => {
        if (!loading && !isAuth) {
            router.push("/login");
        }
    }, [loading, isAuth, router]);

    const handleLogout = () => {
        logoutUser();
        router.push("/login");
    };

    useEffect(() => {
        if (activeChat) {
            fetchChat(activeChat);
            setIsTyping(false);
            resetUnreadCount(activeChat);
            socket?.emit("join-chat", activeChat);

            return () => {
                socket?.emit("leave-chat", activeChat);
                setMessages(null);
            };
        }
    }, [activeChat, socket]);

    useEffect(() => {
        return () => {
            if (typingTimeout) {
                clearTimeout(typingTimeout);
            }
        };
    }, [typingTimeout]);

    const onSendMessage = (newMessage: Message) => {
        if (!messages) return;
        setMessages([...messages, newMessage]);
        fetchChats();
    };

    const fetchChat = async (chatId: string) => {
        const token = Cookies.get("token");
        if (!token) {
            toast.error("You must be logged in to view a chat");
            return;
        }
        try {
            const { data } = await axios.get(
                `${chat_service}/api/v1/message/${activeChat}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            const reversedMessages = (data as any).messages.reverse();
            setMessages(reversedMessages);
            setUser((data as any).user);
            fetchChats();
        } catch (error: any) {
            toast.error(error.message);
        }
    };

    const updateChatOrder = (
        chatId: string,
        newMessage: Message,
        updatedUnreadCount: boolean = true
    ) => {
        setChats((prev) => {
            if (!prev) return null;

            const updatedChats = [...prev];
            const chatIndex = updatedChats.findIndex(
                (chat) => chat.chat._id === chatId
            );
            if (chatIndex !== -1) {
                const [newChat] = updatedChats.splice(chatIndex, 1);

                const updatedChat = {
                    ...newChat,
                    chat: {
                        ...newChat.chat,
                        latestMessage: {
                            text: newMessage.text,
                            sender: newMessage.sender,
                        },
                        updatedAt: new Date().toISOString(),
                        unreadCount:
                            updatedUnreadCount &&
                            newMessage.sender !== loggedInUser?._id
                                ? (newChat.chat.unreadCount || 0) + 1
                                : newChat.chat.unreadCount || 0,
                    },
                };
                updatedChats.unshift(updatedChat);
            }
            return updatedChats;
        });
    };

    const resetUnreadCount = (chatId: string) => {
        setChats((prev) => {
            if (!prev) return null;
            return prev.map((chat) =>
                chat.chat._id === chatId
                    ? {
                          ...chat,
                          chat: { ...chat.chat, unreadCount: 0 },
                      }
                    : chat
            );
        });
    };

    const createChat = async (user: User) => {
        const token = Cookies.get("token");
        if (!token) {
            toast.error("You must be logged in to create a chat");
            return;
        }
        try {
            // Create chat
            const { data } = await axios.post(
                `${chat_service}/api/v1/chat/new`,
                {
                    userId: loggedInUser?._id,
                    otherUserId: user._id,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            setactiveChat((data as any).chatId);
            setShowAllUsers(false);
            await fetchChats();
        } catch (error: any) {
            toast.error(
                error.response.data?.message ||
                    error.message ||
                    "An error occurred"
            );
        }
    };

    if (loading) {
        return <Loading />;
    }

    return (
        <div className="flex min-h-screen bg-black text-white">
            {/* Mobile view - conditionally render Conversations or Chat area */}
            <div className="sm:hidden w-full">
                {showConversations ? (
                    <Conversations
                        typingChats={typingChats}
                        onlineUsers={onlineUsers}
                        showConversations={showConversations}
                        setShowConversations={setShowConversations}
                        showAllUsers={showAllUsers}
                        setShowAllUsers={setShowAllUsers}
                        users={users}
                        loggedInUser={loggedInUser}
                        chats={chats}
                        activeChat={activeChat}
                        setactiveChat={setactiveChat}
                        onLogout={handleLogout}
                        createChat={createChat}
                        isMobile={true}
                    />
                ) : (
                    // Main chat container for mobile
                    <div className="flex flex-col h-screen w-full">
                        <MessageHeader
                            onlineUsers={onlineUsers}
                            user={user}
                            setShowConversations={setShowConversations}
                            onBack={() => {
                                setactiveChat(null);
                                setShowConversations(true);
                            }}
                        />
                        <div className="flex-1 overflow-y-auto pt-16 w-full">
                            <MessageList
                                isTyping={isTyping}
                                activeChat={activeChat}
                                loggedInUser={loggedInUser}
                                messages={messages}
                            />
                        </div>
                        <div className="backdrop-blur-sm">
                            <MessageComposer
                                stopTyping={handleStopTyping}
                                startTyping={handleStartTyping}
                                isMobile={isMobileView}
                                activeChat={activeChat}
                                onSendMessage={onSendMessage}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Desktop view - always show both Conversations and Chat area */}
            <div className="hidden sm:flex min-h-screen w-full">
                <Conversations
                    typingChats={typingChats}
                    onlineUsers={onlineUsers}
                    showConversations={showConversations}
                    setShowConversations={setShowConversations}
                    showAllUsers={showAllUsers}
                    setShowAllUsers={setShowAllUsers}
                    users={users}
                    loggedInUser={loggedInUser}
                    chats={chats}
                    activeChat={activeChat}
                    setactiveChat={setactiveChat}
                    onLogout={handleLogout}
                    createChat={createChat}
                    isMobile={false}
                />

                {/* Main chat area - structured as requested */}
                <div className="flex-1 flex flex-col">
                    {activeChat ? (
                        // Main div containing MessageHeader, MessageList, and MessageComposer
                        <div className="flex flex-col h-screen max-h-screen min-h-0">
                            <div className="flex-shrink-0">
                                <MessageHeader
                                    onlineUsers={onlineUsers}
                                    user={user}
                                    setShowConversations={setShowConversations}
                                />
                            </div>
                            <div className="flex-1 overflow-y-auto min-h-0">
                                <MessageList
                                    isTyping={isTyping}
                                    activeChat={activeChat}
                                    loggedInUser={loggedInUser}
                                    messages={messages}
                                />
                            </div>
                            <div className="flex-shrink-0 backdrop-blur-sm">
                                <MessageComposer
                                    startTyping={handleStartTyping}
                                    stopTyping={handleStopTyping}
                                    activeChat={activeChat}
                                    onSendMessage={onSendMessage}
                                />
                            </div>
                        </div>
                    ) : (
                        // Empty state when no chat is selected
                        <div className="flex-1 flex flex-col items-center justify-center">
                            <div className="mb-6 relative">
                                {/* Animated background circle */}
                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 rounded-full blur-md animate-pulse"></div>
                                {/* Icon container */}
                                <div className="relative p-4 bg-gradient-to-br from-gray-800 to-gray-700 rounded-full shadow-lg">
                                    <MessageCircleMore className="w-10 h-10 text-emerald-400" />
                                </div>
                            </div>
                            <div className="text-center">
                                <h3 className="text-xl font-semibold text-white mb-2">
                                    No conversation selected
                                </h3>
                                <p className="text-gray-400 mb-4">
                                    Choose a conversation from the list to start
                                    chatting
                                </p>
                                <div className="flex items-center justify-center gap-4 text-gray-500 text-sm">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1.5 bg-gray-800/50 rounded">
                                            <MessageCirclePlus className="w-4 h-4 text-emerald-400" />
                                        </div>
                                        <span>New Chat</span>
                                    </div>
                                    <div className="text-gray-600">|</div>
                                    <div className="flex items-center gap-2">
                                        <div className="p-1.5 bg-gray-800/50 rounded">
                                            <MessageCircle className="w-4 h-4 text-emerald-400" />
                                        </div>
                                        <span>Start chatting</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChatApp;
