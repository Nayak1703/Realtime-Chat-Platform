import React from "react";
import { Loader2 } from "lucide-react";

const Loading = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-black">
            <div className="mb-6">
                <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
            </div>
            {/* Minimal loading text without dots */}
            <p className="text-gray-400 text-sm font-light tracking-wider animate-pulse">
                Loading
            </p>
        </div>
    );
};

export default Loading;
