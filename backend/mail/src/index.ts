import express from "express";
import dotenv from "dotenv";
import { startSendOtpConsumer } from "./consumer.js";
import cors from "cors";

dotenv.config();

startSendOtpConsumer();
const app = express();
const PORT = process.env.PORT;

app.use(cors());
app.listen(PORT, () => {
    console.log(`Mail service listening on port ${PORT}`);
});
