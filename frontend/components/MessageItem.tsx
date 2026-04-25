import { Message } from "@/app/chat/page";
import { User } from "@/context/AppContext";
import { Check, CheckCheck } from "lucide-react";
import React from "react";

interface IMessageItem {
    message: Message;
    type: string;
    isOwnMessage: boolean;
}

const MessageItem: React.FC<IMessageItem> = ({
    message,
    type,
    isOwnMessage,
}) => {
    // Format timestamp to readable time
    const formatTime = (date: Date | string) => {
        const messageDate = typeof date === "string" ? new Date(date) : date;
        return messageDate.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div
            className={`flex mb-4 ${
                isOwnMessage ? "justify-end" : "justify-start"
            }`}>
            <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                    isOwnMessage
                        ? "bg-emerald-800 text-white rounded-br-sm"
                        : "bg-gray-800 text-white rounded-bl-sm"
                }`}>
                {/* Message content */}
                <div className="mb-1">
                    {type === "text" ? (
                        <p className="break-words text-white">{message.text}</p>
                    ) : type === "image" ? (
                        <div className="mt-1">
                            <div className="max-w-[200px] max-h-[200px] overflow-hidden rounded-md">
                                <img
                                    src={message.image?.url}
                                    alt="Sent image"
                                    className="w-full h-full object-cover cursor-pointer hover:opacity-85 transition-opacity"
                                    onClick={() =>
                                        window.open(
                                            message.image?.url,
                                            "_blank"
                                        )
                                    }
                                />
                            </div>
                            {message.text && (
                                <p className="break-words text-white mt-2 text-sm">
                                    {message.text}
                                </p>
                            )}
                        </div>
                    ) : (
                        <p className="break-words text-white">{message.text}</p>
                    )}
                </div>
                {/* Timestamp and read receipt */}
                <div
                    className={`flex items-center justify-end text-xs mt-1 ${
                        isOwnMessage ? "text-emerald-100" : "text-gray-400"
                    }`}>
                    <span className="mr-2">
                        {formatTime(message.createdAt)}
                    </span>
                    {isOwnMessage && (
                        <span
                            className={`ml-1 ${
                                message.read
                                    ? "text-green-400"
                                    : "text-gray-300"
                            }`}>
                            {message.read ? (
                                <CheckCheck className="w-4 h-4" />
                            ) : (
                                <Check className="w-4 h-4" />
                            )}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MessageItem;
