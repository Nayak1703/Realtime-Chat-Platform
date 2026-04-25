import { generateToken } from "../config/generateToken.js";
import { publishToQueue } from "../config/rabbitmq.js";
import tryCatch from "../config/TryCatch.js";
import { redisClient } from "../index.js";
import type { AuthenticatedRequest } from "../middleware/isAuth.js";
import type { Response, Request } from "express";
import { User } from "../model/User.js";

export const loginUser = tryCatch(async (req, res) => {
    const { email } = req.body;
    const rateLimitKey = `otp:ratelimit:${email}`;
    const ratelimit = await redisClient.get(rateLimitKey);
    if (ratelimit) {
        // Handle rate limit exceeded
        res.status(429).json({
            message: "Too many requests, Please try again later",
        });
        return;
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpKey = `otp:${email}`;

    await redisClient.set(otpKey, otp, { EX: 300 });
    await redisClient.set(rateLimitKey, "1", { EX: 30 });

    const message = {
        to: email,
        subject: "Your OTP Code",
        body: `Your OTP code is ${otp}. It is valid for 5 minutes.`,
    };
    // Send OTP to user via email/SMS
    await publishToQueue("send-otp", message);

    res.set("Cache-Control", "no-store");
    res.status(200).json({
        message: "OTP sent to your email successfully",
    });
});

export const verifyUser = tryCatch(async (req, res) => {
    const { email, otp: enteredOtp } = req.body;

    if (!email || !enteredOtp) {
        res.status(400).json({ message: "Email and OTP are required" });
        return;
    }

    const otpKey = `otp:${email}`;
    const storedOtp = await redisClient.get(otpKey);
    if (!storedOtp) {
        res.status(400).json({
            message: "Invalid or expired OTP",
        });
        return;
    }

    if (storedOtp !== enteredOtp) {
        res.status(400).json({
            message: "Invalid OTP",
        });
        return;
    }

    await redisClient.del(otpKey);
    let user = await User.findOne({ email });

    if (!user) {
        const name = email.split("@")[0];
        user = await User.create({ email, name });
    }
    const token = generateToken(user);
    res.set("Cache-Control", "no-store");
    res.status(200).json({
        message: "OTP verified successfully",
        user,
        token,
    });
});

export const myProfile = tryCatch(
    async (req: AuthenticatedRequest, res: Response) => {
        const user = req.user;
        if (!user) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }
        res.set("Cache-Control", "no-store");
        res.status(200).json({
            message: "User profile fetched successfully",
            user,
        });
    }
);

export const updateName = tryCatch(
    async (req: AuthenticatedRequest, res: Response) => {
        const user = await User.findById(req.user?._id);
        if (!user) {
            res.status(404).json({ message: "Please Login" });
            return;
        }
        user.name = req.body.name;
        await user.save();
        const token = generateToken(user);

        res.set("Cache-Control", "no-store");
        res.status(200).json({
            message: "User name updated successfully",
            user,
            token,
        });
    }
);

export const getAllUser = tryCatch(
    async (req: AuthenticatedRequest, res: Response) => {
        const currentUserId = req.user?._id || req.body.user?._id;
        if (!currentUserId) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }
        const users = await User.find({ _id: { $ne: currentUserId } });
        if (!users || users.length === 0) {
            res.status(404).json({ message: "No users found" });
            return;
        }
        res.set("Cache-Control", "no-store");
        res.json({ users });
    }
);

export const getUser = tryCatch(async (req: Request, res: Response) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404).json({ message: "User not found" });
        return;
    }
    res.set("Cache-Control", "no-store");
    res.status(200).json({ user });
});
