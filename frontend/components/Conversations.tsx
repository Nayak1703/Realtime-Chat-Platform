"use client";
import { Chat, User } from "@/context/AppContext";
import {
    CornerDownRight,
    CornerUpLeft,
    LogOut,
    MessageCircle,
    MessageCirclePlus,
    MoreVertical,
    RefreshCw,
    Search,
    UserCircle,
    X,
} from "lucide-react";
import Link from "next/link";
import React, { use, useEffect } from "react";
import toast from "react-hot-toast";
interface IConversations {
    typingChats: string[];
    onlineUsers: string[] | null;
    showConversations: boolean;
    setShowConversations: (show: boolean) => void;
    showAllUsers: boolean;
    setShowAllUsers: (show: boolean | ((prev: boolean) => boolean)) => void;
    users: User[] | null;
    loggedInUser: User | null;
    chats: any | null;
    activeChat: string | null;
    setactiveChat: (userId: string | null) => void;
    onLogout: () => void;
    createChat: (user: User) => void;
    isMobile?: boolean;
}
const Conversations: React.FC<IConversations> = ({
    typingChats,
    onlineUsers,
    showConversations,
    setShowConversations,
    showAllUsers,
    setShowAllUsers,
    users,
    loggedInUser,
    chats,
    activeChat,
    setactiveChat,
    onLogout,
    createChat,
    isMobile = false,
}) => {
    const [searchQuery, setSearchQuery] = React.useState<string>("");
    const [showHeaderMenu, setShowHeaderMenu] = React.useState<boolean>(false);
    const [showFloatingMenu, setShowFloatingMenu] =
        React.useState<boolean>(false);
    // Format timestamp for messages like WhatsApp
    const formatTime = (dateString?: string) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        const now = new Date();
        const today = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
        );
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        if (date >= today) {
            return date.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
            });
        }
        if (date >= yesterday) {
            return "Yesterday";
        }
        const oneWeekAgo = new Date(today);
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        if (date >= oneWeekAgo) {
            return date.toLocaleDateString([], { weekday: "short" });
        }
        return date.toLocaleDateString([], { month: "short", day: "numeric" });
    };
    // Filter users based on search query
    const filteredUsers = React.useMemo(() => {
        if (!users) return [];
        return users.filter((u) =>
            u.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [users, searchQuery]);
    // Filter chats based on search query
    const filteredChats = React.useMemo(() => {
        if (!chats) return [];
        return chats.filter((chat: any) =>
            chat.user.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [chats, searchQuery]);
    // Handle conversation click
    const handleConversationClick = (chatId: string) => {
        setactiveChat(chatId);
        if (isMobile) {
            setShowConversations(false);
        }
    };
    // Handle user click (for creating a new chat)
    const handleUserClick = async (user: User) => {
        await createChat(user);
        if (isMobile) {
            setShowConversations(false);
        }
    };
    // Handle new chat button click
    const handleNewChatClick = () => {
        setShowAllUsers(true);
        setShowHeaderMenu(false);
        setShowFloatingMenu(false);
    };
    // Handle refresh users
    const handleRefreshUsers = () => {
        setShowHeaderMenu(false);
        setShowFloatingMenu(false);
        // Add your refresh logic here
        console.log("Refreshing users...");
    };
    // Handle profile click
    const handleProfileClick = () => {
        setShowHeaderMenu(false);
        toast.error("Profile page is under construction!");
    };
    // Handle logout click
    const handleLogoutClick = () => {
        setShowHeaderMenu(false);
        onLogout();
    };
    const TypingIndicator: React.FC = () => {
        return (
            <div className="flex items-center space-x-1">
                <div
                    className="w-1 h-1 bg-gray-500 dark:bg-gray-300 rounded-full animate-pulse"
                    style={{ animationDelay: "0ms" }}></div>
                <div
                    className="w-1 h-1 bg-gray-500 dark:bg-gray-300 rounded-full animate-pulse"
                    style={{ animationDelay: "150ms" }}></div>
                <div
                    className="w-1 h-1 bg-gray-500 dark:bg-gray-300 rounded-full animate-pulse"
                    style={{ animationDelay: "300ms" }}></div>
            </div>
        );
    };
    return (
        <aside
            className={`fixed z-50 sm:z-20 sm:static top-0 left-0 h-screen ${
                isMobile ? "w-screen" : "w-80"
            } bg-gradient-to-b from-gray-950 to-black border-r border-gray-800 backdrop-blur-sm transform ${
                showConversations ? "translate-x-0" : "-translate-x-full"
            } sm:translate-x-0 transition-all duration-300 ease-out flex flex-col shadow-2xl`}>
            {/* Header */}
            <div className="p-4 border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm relative z-30">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg shadow-lg">
                            <MessageCircle className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-lg font-bold text-white tracking-tight">
                            {showAllUsers ? "New Chat" : "Messages"}
                        </h2>
                    </div>
                    {/* Header More Button */}
                    <div className="relative z-50">
                        <button
                            onClick={() => setShowHeaderMenu(!showHeaderMenu)}
                            className="p-2 rounded-lg transition-all duration-200 shadow-md text-gray-300">
                            <MoreVertical className="w-5 h-5" />
                        </button>
                        {/* Header Menu Dropdown */}
                        {showHeaderMenu && (
                            <>
                                <div
                                    className="fixed inset-0 z-40"
                                    onClick={() => setShowHeaderMenu(false)}
                                />
                                <div className="absolute top-full right-0 mt-2 w-48 bg-gray-800/95 backdrop-blur-sm border border-gray-700 rounded-lg shadow-xl z-50 overflow-hidden">
                                    {showAllUsers ? (
                                        // New Chat mode - Only show Refresh Users
                                        <button
                                            onClick={handleRefreshUsers}
                                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-700/50 transition-colors duration-200 text-gray-300 hover:text-white">
                                            <RefreshCw className="w-4 h-4" />
                                            <span className="text-sm font-medium">
                                                Refresh Users
                                            </span>
                                        </button>
                                    ) : (
                                        // Messages mode - Show Profile and Logout
                                        <>
                                            <button
                                                onClick={handleProfileClick}
                                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-700/50 transition-colors duration-200 text-gray-300 hover:text-white">
                                                <UserCircle className="w-4 h-4" />
                                                <span className="text-sm font-medium">
                                                    Profile
                                                </span>
                                            </button>
                                            <button
                                                onClick={handleLogoutClick}
                                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-600/20 transition-colors duration-200 text-red-400 hover:text-red-300">
                                                <LogOut className="w-4 h-4" />
                                                <span className="text-sm font-medium">
                                                    Logout
                                                </span>
                                            </button>
                                        </>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
            {/* Search Bar */}
            <div className="p-4 border-b border-gray-800 relative z-10">
                <div className="relative">
                    <Search className="w-4 h-4 text-gray-500 absolute top-1/2 left-3 -translate-y-1/2 z-20" />
                    <input
                        type="text"
                        placeholder={
                            showAllUsers
                                ? "Search Users..."
                                : "Search Conversations..."
                        }
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all backdrop-blur-sm"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>
            {/* Content */}
            <div className="flex-1 overflow-hidden relative">
                {showAllUsers ? (
                    // New Chat View
                    <div className="h-full overflow-y-auto scrollbar-thin scrollbar-track-gray-900 scrollbar-thumb-gray-700 hover:scrollbar-thumb-gray-600 pb-20">
                        <div className="p-2 space-y-1">
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map((u) => (
                                    <button
                                        key={u._id}
                                        className="w-full text-left p-3 rounded-lg transition-all duration-200 group border-b border-gray-800/50 last:border-b-0 hover:bg-gray-800/30 active:bg-gray-700/70 active:scale-[0.98]"
                                        onClick={() => handleUserClick(u)}>
                                        <div className="flex items-center gap-3">
                                            <div className="relative">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-800 to-gray-700 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                                                    <UserCircle className="w-6 h-6 text-gray-300" />
                                                </div>
                                                {onlineUsers &&
                                                    onlineUsers.includes(
                                                        u._id
                                                    ) && (
                                                        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-gray-900"></div>
                                                    )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <span className="font-medium text-white truncate block group-hover:text-emerald-300 transition-colors duration-200">
                                                    {u.name}
                                                </span>
                                                <div className="text-xs text-gray-500 mt-0.5 group-hover:text-gray-400 transition-colors duration-200">
                                                    Click to start chatting
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <div className="p-4 text-center text-gray-500">
                                    No users found
                                </div>
                            )}
                        </div>
                    </div>
                ) : filteredChats.length > 0 ? (
                    // Conversations List
                    <div className="h-full overflow-y-auto scrollbar-thin scrollbar-track-gray-900 scrollbar-thumb-gray-700 hover:scrollbar-thumb-gray-600 pb-20">
                        <div className="p-2 space-y-1">
                            {filteredChats.map((chat: any) => {
                                const lastMessage = chat.chat.latestMessage;
                                const isActive = activeChat === chat.chat._id;
                                const isSentByMe =
                                    lastMessage?.sender === loggedInUser?._id;
                                const unreadCount = chat.chat.unreadCount || 0;
                                const isThisChatTyping = typingChats.includes(
                                    chat.chat._id
                                );
                                return (
                                    <button
                                        key={chat.chat._id}
                                        onClick={() =>
                                            handleConversationClick(
                                                chat.chat._id
                                            )
                                        }
                                        className={`w-full text-left p-3 rounded-lg transition-all duration-200 group border-b border-gray-800/50 last:border-b-0 hover:bg-gray-800/30 active:bg-gray-700/70 active:scale-[0.98] ${
                                            isActive
                                                ? "bg-gradient-to-r from-emerald-500/30 to-teal-500/30 border-emerald-500/30 shadow-lg shadow-emerald-500/10"
                                                : ""
                                        }`}>
                                        <div className="flex items-start gap-3">
                                            <div className="relative flex-shrink-0">
                                                <div
                                                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${
                                                        isActive
                                                            ? "bg-gradient-to-br from-emerald-600 to-teal-600 shadow-lg ring-2 ring-emerald-500/30"
                                                            : "bg-gradient-to-br from-gray-800 to-gray-700"
                                                    }`}>
                                                    <UserCircle
                                                        className={`w-6 h-6 ${
                                                            isActive
                                                                ? "text-white"
                                                                : "text-gray-300"
                                                        }`}
                                                    />
                                                </div>
                                                {onlineUsers &&
                                                    onlineUsers.includes(
                                                        chat.user._id
                                                    ) && (
                                                        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-gray-900"></div>
                                                    )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span
                                                        className={`font-semibold truncate transition-colors duration-200 ${
                                                            isActive
                                                                ? "text-white"
                                                                : "text-gray-200 group-hover:text-emerald-300"
                                                        }`}>
                                                        {chat.user.name}
                                                    </span>
                                                    <span
                                                        className={`text-xs transition-colors duration-200 ${
                                                            isActive
                                                                ? "text-emerald-300"
                                                                : "text-gray-500 group-hover:text-gray-400"
                                                        }`}>
                                                        {formatTime(
                                                            chat.chat.updatedAt
                                                        )}
                                                    </span>
                                                </div>
                                                {lastMessage ||
                                                isThisChatTyping ? (
                                                    <div className="flex items-center gap-1.5">
                                                        {!isThisChatTyping &&
                                                            lastMessage &&
                                                            (isSentByMe ? (
                                                                <CornerUpLeft
                                                                    size={12}
                                                                    className={`flex-shrink-0 transition-colors duration-200 ${
                                                                        isActive
                                                                            ? "text-emerald-300"
                                                                            : "text-emerald-400 group-hover:text-emerald-300"
                                                                    }`}
                                                                />
                                                            ) : (
                                                                <CornerDownRight
                                                                    size={12}
                                                                    className={`flex-shrink-0 transition-colors duration-200 ${
                                                                        isActive
                                                                            ? "text-gray-300"
                                                                            : "text-gray-500 group-hover:text-gray-400"
                                                                    }`}
                                                                />
                                                            ))}
                                                        {isThisChatTyping ? (
                                                            <div className="flex items-center p-2">
                                                                <TypingIndicator />
                                                            </div>
                                                        ) : (
                                                            lastMessage && (
                                                                <span
                                                                    className={`text-sm truncate flex-1 transition-colors duration-200 ${
                                                                        isActive
                                                                            ? "text-gray-200"
                                                                            : "text-gray-500 group-hover:text-gray-400"
                                                                    }`}>
                                                                    {
                                                                        lastMessage.text
                                                                    }
                                                                </span>
                                                            )
                                                        )}
                                                        {unreadCount > 0 &&
                                                            !isActive && (
                                                                <div className="text-xs rounded-full font-bold min-w-[18px] h-5 flex items-center justify-center bg-emerald-500 text-white">
                                                                    {unreadCount >
                                                                    99
                                                                        ? "99+"
                                                                        : unreadCount}
                                                                </div>
                                                            )}
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    // Empty State
                    <div className="flex flex-col items-center justify-center text-center h-full p-4 pb-20">
                        <div className="mb-4 p-3 bg-gradient-to-br from-gray-800 to-gray-700 rounded-full">
                            <MessageCircle className="w-8 h-8 text-emerald-400" />
                        </div>
                        <p className="text-white font-medium mb-1">
                            {searchQuery
                                ? "No conversations found"
                                : "No conversations yet"}
                        </p>
                        <p className="text-sm text-gray-500">
                            {searchQuery
                                ? "Try a different search term"
                                : "Start a new chat to begin messaging"}
                        </p>
                    </div>
                )}
                {/* Floating Action Buttons */}
                {!showAllUsers ? (
                    // Floating New Chat Button - Show when in Messages mode
                    <button
                        onClick={handleNewChatClick}
                        className="fixed bottom-6 right-6 w-12 h-12 bg-gradient-to-r from-emerald-500/80 to-teal-500/80 hover:from-emerald-600/90 hover:to-teal-600/90 active:from-emerald-700 active:to-teal-700 rounded-full shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all duration-200 z-60 flex items-center justify-center group">
                        <MessageCirclePlus className="w-5 h-5 text-white group-hover:rotate-12 transition-transform duration-200" />
                    </button>
                ) : (
                    // Back to Messages Button - Show when in New Chat mode
                    <button
                        onClick={() => setShowAllUsers(false)}
                        className="fixed bottom-6 right-6 w-12 h-12 bg-red-500 hover:bg-red-600 active:bg-red-700 rounded-full shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all duration-200 z-60 flex items-center justify-center group">
                        <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform duration-200" />
                    </button>
                )}
            </div>
        </aside>
    );
};
export default Conversations;
