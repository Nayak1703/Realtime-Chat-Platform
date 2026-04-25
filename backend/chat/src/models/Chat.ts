import mongoose from "mongoose";
import type { Document, Schema } from "mongoose";

export interface IChat extends Document {
    users: string[];
    latestMessage: {
        text: string;
        sender: string;
    };
    createdAt: Date;
    updatedAt: Date;
}

const chatSchema: Schema<IChat> = new mongoose.Schema(
    {
        users: [{ type: String, required: true }],
        latestMessage: {
            text: { type: String },
            sender: { type: String },
        },
    },
    { timestamps: true }
);

export const Chat = mongoose.model<IChat>("Chat", chatSchema);
