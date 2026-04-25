import { User } from "@/context/AppContext";
import { ArrowLeft, MoreVertical, UserCircle } from "lucide-react";
import React, { useEffect } from "react";

interface IMessageHeader {
    onlineUsers: string[];
    user: User | null;
    setShowConversations: (show: boolean) => void;
    onBack?: () => void; // Changed to a function that doesn't take parameters
}

const MessageHeader: React.FC<IMessageHeader> = ({
    onlineUsers,
    user,
    setShowConversations,
    onBack,
}) => {
    return (
        <div className="fixed pb-1 top-0 left-0 right-0 sm:relative sm:top-auto sm:left-auto sm:right-auto sm:w-full z-30 bg-gray-900/90 backdrop-blur-sm border-b border-gray-800">
            <div className="flex items-center justify-between p-4 sm:p-3 sm:h-auto">
                {/* Left Section - User Info (always visible) */}
                <div className="flex items-center gap-3">
                    {/* Back Button - Only visible on mobile */}
                    <button
                        onClick={onBack}
                        className="sm:hidden p-2 rounded-lg hover:bg-gray-800/50 transition-colors duration-200">
                        <ArrowLeft className="w-5 h-5 text-gray-300" />
                    </button>
                    {/* Profile Icon and User Name */}
                    <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-800 to-gray-700 flex items-center justify-center">
                            <UserCircle className="w-6 h-6 text-gray-300" />
                        </div>
                        {/* Online status indicator */}
                        {onlineUsers &&
                            user &&
                            onlineUsers.includes(user._id) && (
                                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-gray-900"></div>
                            )}
                    </div>
                    <div className="flex flex-col">
                        <span className="font-medium text-white">
                            {user?.name || "Unknown User"}
                        </span>
                        {/* Show typing indicator */}
                    </div>
                </div>
                {/* Right Section - Menu Button (always visible) */}
                <button className="p-2 rounded-lg hover:bg-gray-800/50 transition-colors duration-200">
                    <MoreVertical className="w-5 h-5 text-gray-300" />
                </button>
            </div>
        </div>
    );
};

export default MessageHeader;
