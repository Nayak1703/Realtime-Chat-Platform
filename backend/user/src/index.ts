import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { connectRabbitMQ } from "./config/rabbitmq.js";
import { createClient } from "redis";
import userRoutes from "./routes/user.js";
import cors from "cors";

dotenv.config();

connectDB();
connectRabbitMQ();

export const redisClient = createClient({ url: process.env.REDIS_URL! });
redisClient
    .connect()
    .then(() => {
        console.log("✅ Sucessfully connected to redis");
    })
    .catch(() => {
        console.error("❌ Failed to connect to redis");
    });

const app = express();

app.use(express.json());
app.use(cors());

app.use("/api/v1", userRoutes);

const PORT = process.env.PORT;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
