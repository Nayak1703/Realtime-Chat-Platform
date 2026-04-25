import tryCatch from "../config/TryCatch.js";
import type { AuthRequest } from "../middleware/isAuth.js";
import { Chat } from "../models/Chat.js";
import type { Response } from "express";
import { Message } from "../models/Messages.js";
import axios from "axios";
import dotenv from "dotenv";
import { getReceiverSocketId, io } from "../config/socket.js";

dotenv.config();

export const createNewChat = tryCatch(
    async (req: AuthRequest, res: Response) => {
        const userId = req.user?._id;
        const { otherUserId } = req.body;

        if (!otherUserId) {
            res.status(400).json({ message: "Other User ID is required" });
            return;
        }

        const existingChat = await Chat.findOne({
            users: { $all: [userId, otherUserId], $size: 2 },
        });

        if (existingChat) {
            res.status(409).json({
                message: "Chat already exists",
                chatId: existingChat._id,
            });
            return;
        }

        const newChat = await Chat.create({
            users: [userId, otherUserId],
        });

        res.set("Cache-Control", "no-store");
        res.status(201).json({
            message: "New chat created successfully",
            chatId: newChat._id,
        });
    }
);

export const getAllChats = tryCatch(async (req: AuthRequest, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
        res.status(400).json({ message: "User ID is required" });
        return;
    }

    const chats = await Chat.find({
        users: userId,
    }).sort({ updatedAt: -1 });

    const chatWithUserData = await Promise.all(
        chats.map(async (chat) => {
            const otherUserId = chat.users.find((id) => id !== userId);
            const unreadCount = await Message.countDocuments({
                chatId: chat._id,
                sender: { $ne: userId },
                read: false,
            });

            try {
                const { data } = await axios.get(
                    `${process.env.USER_SERVICE_URL}/users/${otherUserId}`
                );

                return {
                    user: data.user,
                    chat: {
                        ...chat.toObject(),
                        latestMessage: chat.latestMessage || null,
                        unreadCount,
                    },
                };
            } catch (error) {
                console.log(error);
                return {
                    user: {
                        _id: otherUserId,
                        name: "Unknown User",
                        email: "Unknown",
                    },
                };
            }
        })
    );

    res.set("Cache-Control", "no-store");
    res.json({ chats: chatWithUserData });
});

export const sendMessage = tryCatch(async (req: AuthRequest, res: Response) => {
    const senderId = req.user?._id;
    const { chatId, text } = req.body;
    const imageFile = req.file;

    if (!senderId) {
        res.status(400).json({ message: "Sender ID is required" });
        return;
    }

    if (!chatId) {
        res.status(400).json({ message: "Chat ID is required" });
        return;
    }

    if (!text && !imageFile) {
        res.status(400).json({ message: "Either Text or Image is required" });
        return;
    }

    const chat = await Chat.findById(chatId);

    if (!chat) {
        res.status(404).json({ message: "Chat not found" });
        return;
    }

    const isUserInChat = chat.users.some(
        (userId) => userId.toString() === senderId.toString()
    );

    if (!isUserInChat) {
        res.status(403).json({ message: "You are not part of this chat" });
        return;
    }

    const otherUserId = chat.users.find(
        (userId) => userId.toString() !== senderId.toString()
    );

    if (!otherUserId) {
        res.status(404).json({ message: "Other user not found" });
        return;
    }

    // Socket.IO Logic to check if the other user is in the chat room
    const receiverSocketId = getReceiverSocketId(otherUserId);
    let isReceiverInChat = false;
    if (receiverSocketId) {
        const receiverSocket = io.sockets.sockets.get(receiverSocketId);
        // You can now use receiverSocket to emit events if needed
        if (receiverSocket && receiverSocket.rooms.has(chatId)) {
            isReceiverInChat = true;
        }
    }

    let messageData: any = {
        chatId: chatId,
        sender: senderId,
        read: isReceiverInChat, // Mark as read if receiver is in the chat room
        readAt: isReceiverInChat ? new Date() : undefined,
    };


    if (imageFile) {
        messageData.image = {
            url: imageFile.path,
            publicId: imageFile.filename,
        };
        messageData.messageType = "image";
        messageData.text = text || "";
    } else {
        messageData.text = text;
        messageData.messageType = "text";
    }

    const message = new Message(messageData);

    const savedMessage = await message.save();
    const latestMessage = imageFile ? "📷 Image" : text;
    await Chat.findByIdAndUpdate(
        chatId,
        {
            latestMessage: {
                text: latestMessage,
                sender: senderId,
            },
            updatedAt: new Date(),
        },
        { new: true }
    );

    // Emit the message to the other user via Socket.IO
    io.to(chatId).emit("new-message", savedMessage);

    // Additionally, emit to the receiver if they are not in the chat room
    if (receiverSocketId) {
        io.to(receiverSocketId).emit("new-message", savedMessage);
    }

    // Emit to sender to confirm message sent
    const senderSocketId = getReceiverSocketId(senderId.toString());
    if (senderSocketId) {
        io.to(senderSocketId).emit("new-message", savedMessage);
    }

    // Mark message as read if receiver is in chat room
    if (isReceiverInChat && senderSocketId) {
        io.to(senderSocketId).emit("message-read", {
            chatId: chatId,
            readBy: otherUserId,
            messageIds: [savedMessage._id],
        });
    }

    res.set("Cache-Control", "no-store");
    res.status(201).json({
        message: "Message sent successfully",
        data: savedMessage,
    });
});

export const getMessagesByChat = tryCatch(
    async (req: AuthRequest, res: Response) => {
        const userId = req.user?._id;

        if (!userId) {
            res.status(400).json({ message: "User ID is required" });
            return;
        }

        const { chatId } = req.params;

        if (!chatId) {
            res.status(400).json({ message: "Chat ID is required" });
            return;
        }

        const chat = await Chat.findById(chatId);

        if (!chat) {
            res.status(404).json({ message: "No Chat found" });
            return;
        }

        const isUserInChat = chat.users.some(
            (userId) => userId.toString() === userId.toString()
        );

        if (!isUserInChat) {
            res.status(403).json({ message: "You are not part of this chat" });
            return;
        }

        const otherUserId = chat.users.find(
            (id) => id.toString() !== userId.toString()
        );

        if (!otherUserId) {
            res.status(404).json({ message: "No other user found" });
            return;
        }

        const messagesToMarkAsRead = await Message.find({
            chatId: chatId,
            sender: { $ne: userId },
            read: false,
        });

        await Message.updateMany(
            { chatId: chatId, sender: { $ne: userId }, read: false },
            { $set: { read: true, readAt: Date.now() } }
        );

        const messages = await Message.find({ chatId: chatId }).sort({
            createdAt: -1,
        });

        try {
            const { data } = await axios.get(
                `${process.env.USER_SERVICE_URL}/users/${otherUserId}`
            );

            if (!otherUserId) {
                res.status(400).json({
                    message: "No other user found",
                });
                return;
            }
            // Socket Work here
            if (messagesToMarkAsRead.length > 0) {
                const receiverSocketId = getReceiverSocketId(
                    otherUserId.toString()
                );
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("message-read", {
                        chatId: chatId,
                        readBy: userId,
                        messageIds: messagesToMarkAsRead.map((msg) => msg._id),
                    });
                }
            }

            res.set("Cache-Control", "no-store");
            res.json({
                messages,
                user: data.user,
            });
        } catch (error) {
            console.log(error);
            res.json({
                messages,
                userId: {
                    _id: otherUserId,
                    name: "Unknown User",
                },
            });
        }
    }
);
