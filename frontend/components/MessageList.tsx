import { Message } from "@/app/chat/page";
import { User } from "@/context/AppContext";
import React, { useEffect, useMemo, useRef } from "react";
import MessageItem from "./MessageItem";
import { MoreHorizontal } from "lucide-react";

interface IMessageList {
    isTyping: boolean;
    activeChat: string | null;
    messages: Message[] | null;
    loggedInUser: User | null;
}

const TypingIndicator = () => {
    return (
        <div className="flex items-start space-x-1 mb-2">
            <div className="bg-gray-800 rounded-lg px-4 py-2.5 rounded-bl-sm">
                <div className="flex space-x-1">
                    <div
                        className="w-2 h-2 bg-gray-500 dark:bg-gray-300 rounded-full animate-pulse"
                        style={{ animationDelay: "0ms" }}></div>
                    <div
                        className="w-2 h-2 bg-gray-500 dark:bg-gray-300 rounded-full animate-pulse"
                        style={{ animationDelay: "150ms" }}></div>
                    <div
                        className="w-2 h-2 bg-gray-500 dark:bg-gray-300 rounded-full animate-pulse"
                        style={{ animationDelay: "300ms" }}></div>
                </div>
            </div>
        </div>
    );
};

const MessageList: React.FC<IMessageList> = ({
    isTyping,
    activeChat,
    messages,
    loggedInUser,
}) => {
    const bottomRef = useRef<HTMLDivElement>(null);
    const firstScrollRef = useRef<boolean>(true);

    const uniqueMessages = useMemo(() => {
        if (!messages) return [];
        const read = new Set();
        return messages.filter((msg) => {
            if (read.has(msg._id)) return false;
            read.add(msg._id);
            return true;
        });
    }, [messages]);

    // Reset scroll state when chat changes
    useEffect(() => {
        firstScrollRef.current = true;
        if (!bottomRef.current) return;
        bottomRef.current.scrollIntoView({ behavior: "auto" });
    }, [activeChat]);

    // Scroll when messages change
    useEffect(() => {
        if (!bottomRef.current) return;

        if (messages && firstScrollRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "auto" });
            firstScrollRef.current = false;
        } else {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isTyping]);

    // Check if we need to show a date separator between messages
    const shouldShowDateSeparator = (
        currentMsg: Message,
        prevMsg?: Message
    ) => {
        if (!prevMsg) return true;
        const currentDate = new Date(currentMsg.createdAt);
        const prevDate = new Date(prevMsg.createdAt);
        currentDate.setHours(0, 0, 0, 0);
        prevDate.setHours(0, 0, 0, 0);
        return currentDate.getTime() !== prevDate.getTime();
    };

    // Format date separator text
    const getDateSeparatorText = (messageDate: Date | string) => {
        const messageDate_obj =
            typeof messageDate === "string"
                ? new Date(messageDate)
                : messageDate;
        const today = new Date();
        const messageDateOnly = new Date(
            messageDate_obj.getFullYear(),
            messageDate_obj.getMonth(),
            messageDate_obj.getDate()
        );
        const todayOnly = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );
        const diffInDays = Math.floor(
            (todayOnly.getTime() - messageDateOnly.getTime()) /
                (1000 * 60 * 60 * 24)
        );
        if (diffInDays === 0) return "Today";
        if (diffInDays === 1) return "Yesterday";
        if (diffInDays < 7)
            return messageDate_obj.toLocaleDateString([], { weekday: "long" });
        const day = messageDate_obj.getDate();
        const suffix =
            day % 10 === 1 && day !== 11
                ? "st"
                : day % 10 === 2 && day !== 12
                ? "nd"
                : day % 10 === 3 && day !== 13
                ? "rd"
                : "th";
        return `${day}${suffix} ${messageDate_obj.toLocaleDateString([], {
            month: "short",
            year: "numeric",
        })}`;
    };

    return (
        <div className="flex-1 overflow-hidden">
            <div className="h-full overflow-y-auto px-4 py-4 space-y-1 custom-scroll">
                {uniqueMessages.map((msg, i) => {
                    const isOwnMessage = msg.sender === loggedInUser?._id;
                    const uniqueKey = `${msg._id}-${i}`;
                    const previousMessage =
                        i > 0 ? uniqueMessages[i - 1] : undefined;
                    const showDateSeparator = shouldShowDateSeparator(
                        msg,
                        previousMessage
                    );
                    return (
                        <div key={uniqueKey}>
                            {showDateSeparator && (
                                <div className="flex justify-center mb-2 mt-3">
                                    <div className="bg-gray-700 text-gray-300 px-3 py-1 rounded-lg text-xs font-medium">
                                        {getDateSeparatorText(msg.createdAt)}
                                    </div>
                                </div>
                            )}
                            <div
                                className={`flex flex-col gap-1 ${
                                    isOwnMessage ? "items-end" : "items-start"
                                }`}>
                                <MessageItem
                                    message={msg}
                                    type={msg.messageType}
                                    isOwnMessage={isOwnMessage}
                                />
                            </div>
                        </div>
                    );
                })}

                {/* Typing Indicator */}
                {isTyping && activeChat && <TypingIndicator />}

                <div ref={bottomRef} />
            </div>
        </div>
    );
};

export default MessageList;
