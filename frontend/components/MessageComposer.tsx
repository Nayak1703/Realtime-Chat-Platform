import React, { useState, useRef } from "react";
import {
    Send,
    Paperclip,
    Smile,
    Mic,
    X,
    Image,
    Camera,
    Headphones,
    FileIcon,
    Loader2,
} from "lucide-react";
import { chat_service } from "@/context/AppContext";
import axios from "axios";
import Cookies from "js-cookie";
import { Message } from "@/app/chat/page";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import toast from "react-hot-toast";

interface IMessageComposer {
    startTyping?: () => void;
    stopTyping?: () => void;
    activeChat: string | null;
    onSendMessage: (message: Message) => void;
    isMobile?: boolean;
    onFileSelect?: (fileType: string) => void;
    onEmojiClick?: () => void;
    onVoiceRecord?: (isRecording: boolean) => void;
    placeholder?: string;
}

const MessageComposer: React.FC<IMessageComposer> = ({
    startTyping,
    stopTyping,
    activeChat,
    isMobile = false,
    onSendMessage,
    onFileSelect,
    onEmojiClick,
    onVoiceRecord,
    placeholder = "Type a message...",
}) => {
    const [message, setMessage] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [showFilePicker, setShowFilePicker] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isCaptionMode, setIsCaptionMode] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSend = async () => {
        if (!activeChat || isSending) return;

        setIsSending(true);

        if (!message.trim() && !selectedImage) {
            setIsSending(false);
            return;
        }
        stopTyping?.();

        try {
            const headers: Record<string, string> = {
                Authorization: `Bearer ${Cookies.get("token")}`,
            };

            if (selectedImage) {
                // Prepare form data for image with optional caption
                const formData = new FormData();
                formData.append("chatId", activeChat);
                formData.append("image", selectedImage);
                if (message.trim()) {
                    formData.append("text", message);
                }

                // Send the message - Axios will automatically set Content-Type for FormData
                const { data } = await axios.post(
                    `${chat_service}/api/v1/message/send`,
                    formData,
                    { headers }
                );

                onSendMessage?.((data as any).data);
            } else {
                // Prepare data for text message
                const requestData = {
                    chatId: activeChat,
                    text: message,
                };

                // Send the message
                const { data } = await axios.post(
                    `${chat_service}/api/v1/message/send`,
                    requestData,
                    { headers }
                );

                onSendMessage?.((data as any).data);
            }

            // Reset states
            setMessage("");
            setSelectedImage(null);
            setImagePreview(null);
            setIsCaptionMode(false);

            if (textareaRef.current) {
                textareaRef.current.style.height = "auto";
            }
        } catch (error: any) {
            toast.error(
                "Error sending message: " +
                    (error.response?.data?.message || error.message)
            );
        } finally {
            setIsSending(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey && !isSending) {
            e.preventDefault();
            handleSend();
            setShowEmojiPicker(false);
            setShowFilePicker(false);
        }
    };

    const handleTextareaChange = (
        e: React.ChangeEvent<HTMLTextAreaElement>
    ) => {
        setMessage(e.target.value);
        startTyping?.();
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    };

    const handleFileUpload = () => {
        setShowFilePicker(!showFilePicker);
        if (showEmojiPicker) {
            setShowEmojiPicker(false);
        }
    };

    const handleEmojiClick = () => {
        setShowEmojiPicker(!showEmojiPicker);
        if (showFilePicker) {
            setShowFilePicker(false);
        }
        onEmojiClick?.();
    };

    const handleEmojiSelect = (emoji: any) => {
        const emojiChar = emoji.native || emoji.emoji;
        setMessage((prevMessage) => prevMessage + emojiChar);
        if (textareaRef.current) {
            textareaRef.current.focus();
        }
    };

    const handleVoiceRecord = () => {
        toast.error("This feature is not implemented yet.");
        const newRecordingState = !isRecording;
        setIsRecording(newRecordingState);
        onVoiceRecord?.(newRecordingState);
    };

    const handleFileOption = (option: string) => {
        if (option === "Images") {
            // Trigger file input click
            if (fileInputRef.current) {
                fileInputRef.current.click();
            }
        } else {
            toast.error("This feature is not implemented yet.");
            onFileSelect?.(option);
        }
        setShowFilePicker(false);
    };

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            const file = files[0];
            const allowedTypes = ["jpg", "png", "jpeg", "webp", "gif", "svg"];
            const fileExtension = file.name.split(".").pop()?.toLowerCase();
            if (fileExtension && allowedTypes.includes(fileExtension)) {
                setSelectedImage(file);
                setIsCaptionMode(true);
                // Create preview
                const reader = new FileReader();
                reader.onload = (event) => {
                    setImagePreview(event.target?.result as string);
                };
                reader.readAsDataURL(file);
                // Close file picker
                setShowFilePicker(false);
            } else {
                toast.error(
                    "Please select a valid image file (jpg, png, jpeg, webp, gif, svg)"
                );
            }
        }
    };

    const handleCancelImage = () => {
        setSelectedImage(null);
        setImagePreview(null);
        setIsCaptionMode(false);
        setMessage("");
    };

    const fileOptions = [
        {
            id: "images",
            label: "Images",
            icon: Image,
            action: () => handleFileOption("Images"),
        },
        {
            id: "camera",
            label: "Camera",
            icon: Camera,
            action: () => handleFileOption("Camera"),
        },
        {
            id: "audio",
            label: "Audio",
            icon: Headphones,
            action: () => handleFileOption("Audio"),
        },
        {
            id: "files",
            label: "Files",
            icon: FileIcon,
            action: () => handleFileOption("Files"),
        },
    ];

    return (
        <div
            className={`relative bg-gray-900 border-t border-gray-700 p-4 ${
                (showFilePicker || showEmojiPicker) && isMobile ? "z-50" : ""
            }`}>
            {/* Hidden file input for images */}
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleImageSelect}
            />

            {/* Image Preview */}
            {isCaptionMode && imagePreview && (
                <div className="mb-4 bg-gray-800 rounded-lg p-3 border border-gray-700">
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0">
                            <img
                                src={imagePreview}
                                alt="Preview"
                                className="w-16 h-16 object-cover rounded-md"
                            />
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between items-start mb-1">
                                <h4 className="text-white text-sm font-medium">
                                    {selectedImage?.name}
                                </h4>
                                <button
                                    onClick={handleCancelImage}
                                    className="text-gray-400 hover:text-white transition-colors duration-200 p-1 hover:bg-gray-700 rounded">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-gray-400 text-xs">
                                {(selectedImage?.size
                                    ? selectedImage.size / 1024
                                    : 0
                                ).toFixed(1)}{" "}
                                KB
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* File Picker Dialog */}
            {showFilePicker && (
                <div
                    className={`
                    z-50 bg-gray-800 border border-gray-700 rounded-lg shadow-lg
                    ${
                        isMobile
                            ? "fixed bottom-20 left-4 right-4"
                            : "absolute bottom-full mb-2 right-12 w-56"
                    }
                `}>
                    <div className="flex items-center justify-between p-3 border-b border-gray-700">
                        <h3 className="text-white font-medium text-sm">
                            Attach File
                        </h3>
                        <button
                            onClick={() => setShowFilePicker(false)}
                            className="text-gray-400 hover:text-white transition-colors duration-200 p-1 hover:bg-gray-700 rounded">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    <div
                        className={`
                        ${
                            isMobile
                                ? "grid grid-cols-2 gap-2 p-4"
                                : "flex flex-col p-2"
                        }
                    `}>
                        {fileOptions.map((option) => {
                            const IconComponent = option.icon;
                            return (
                                <button
                                    key={option.id}
                                    onClick={option.action}
                                    className={`
                                        flex items-center gap-3 p-3 text-gray-300 hover:text-white 
                                        hover:bg-gray-700 transition-colors duration-200 rounded-lg
                                        ${
                                            isMobile
                                                ? "flex-col text-center text-sm"
                                                : "flex-row text-left w-full"
                                        }
                                    `}>
                                    <IconComponent
                                        className={`
                                        ${isMobile ? "w-6 h-6 mb-1" : "w-5 h-5"}
                                    `}
                                    />
                                    <span
                                        className={
                                            isMobile ? "text-xs" : "text-sm"
                                        }>
                                        {option.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Emoji Picker Dialog - No header wrapper */}
            {showEmojiPicker && (
                <div
                    className={`
  z-50 rounded-lg overflow-hidden backdrop-blur-md shadow-lg transition-all duration-300 ease-in-out
  ${
      isMobile
          ? "fixed bottom-20 left-1/2 -translate-x-1/2 w-[100%] max-h-80"
          : "absolute bottom-full mb-2 left-4 w-fit max-h-96"
  }
`}>
                    <Picker
                        data={data}
                        onEmojiSelect={handleEmojiSelect}
                        theme="dark"
                        set="native"
                        maxFrequentRows={2}
                        perLine={isMobile ? 8 : 10}
                        searchPosition="sticky"
                        previewPosition="none"
                        skinTonePosition="search"
                        categories={[
                            "frequent",
                            "people",
                            "nature",
                            "foods",
                            "activity",
                            "places",
                            "objects",
                            "symbols",
                            "flags",
                        ]}
                        categoryIcons={{
                            frequent: {
                                svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L13.09 8.26L22 9L13.09 9.74L12 16L10.91 9.74L2 9L10.91 8.26L12 2Z"/></svg>',
                            },
                        }}
                        emojiButtonColors={[]}
                        emojiButtonRadius="100%"
                        emojiButtonSize={isMobile ? 40 : 36}
                        emojiSize={isMobile ? 28 : 24}
                        icons="solid"
                        locale="en"
                        autoFocus={true}
                    />
                </div>
            )}

            <div className="flex gap-3 max-w-full justify-center items-center">
                <div className="flex-1 bg-gray-800 rounded-2xl border border-gray-700 flex items-end">
                    {!isCaptionMode && (
                        <button
                            onClick={handleEmojiClick}
                            className={`
                                flex-shrink-0 p-3 transition-colors duration-200
                                ${
                                    showEmojiPicker
                                        ? "text-white rounded-lg"
                                        : "text-gray-400 hover:text-white rounded-lg"
                                }
                            `}>
                            <Smile className="w-5 h-5" />
                        </button>
                    )}
                    <textarea
                        ref={textareaRef}
                        value={message}
                        onChange={handleTextareaChange}
                        onKeyDown={handleKeyPress}
                        placeholder={
                            isCaptionMode ? "Add a caption..." : placeholder
                        }
                        className="flex-1 bg-transparent mx-2 text-white placeholder-gray-400 border-none outline-none resize-none py-3 pr-3 max-h-32 min-h-[20px] leading-5"
                        rows={1}
                        disabled={isSending}
                    />
                    {!isCaptionMode && (
                        <button
                            onClick={handleFileUpload}
                            className={`
                                flex-shrink-0 p-3 transition-colors duration-200
                                ${
                                    showFilePicker
                                        ? "text-white rounded-lg"
                                        : "text-gray-400 hover:text-white rounded-lg"
                                }
                            `}
                            disabled={isSending}>
                            <Paperclip className="w-5 h-5" />
                        </button>
                    )}
                </div>

                {isSending ? (
                    <button className="flex-shrink-0 w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center text-white mb-1">
                        <Loader2 className="w-5 h-5 animate-spin" />
                    </button>
                ) : message.trim() || selectedImage ? (
                    <button
                        onClick={handleSend}
                        className="flex-shrink-0 w-10 h-10 bg-emerald-600 hover:bg-emerald-700 rounded-full flex items-center justify-center text-white transition-colors duration-200 mb-1">
                        <Send className="w-5 h-5" />
                    </button>
                ) : (
                    <button
                        onClick={handleVoiceRecord}
                        className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white transition-colors duration-200 mb-1 ${
                            isRecording
                                ? "bg-red-600 hover:bg-red-700 animate-pulse"
                                : "bg-emerald-600 hover:bg-emerald-700"
                        }`}
                        disabled={isSending}>
                        <Mic className="w-5 h-5" />
                    </button>
                )}
            </div>
        </div>
    );
};

export default MessageComposer;
