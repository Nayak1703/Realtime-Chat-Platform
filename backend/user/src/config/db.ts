import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

/**
 * Function to Connect MongoDB
 */
const connectDB = async () => {
    const URI = process.env.MONGODB_URI || "";
    if (!URI) {
        throw new Error("MongoDB URI is not defined");
    }
    try {
        await mongoose.connect(URI, {
            dbName: "chat-app",
        });
        console.log("✅ Successfully Connected to MongoDB");
    } catch (error) {
        console.error("❌ Failed to connect to MongoDB:", error);
        process.exit(1);
    }
};

export default connectDB;
