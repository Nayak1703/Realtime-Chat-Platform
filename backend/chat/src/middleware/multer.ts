import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: "chat-images",
        allowed_formats: ["jpg", "png", "jpeg", "webp", "gif", "svg"],
        transformation: [
            { width: 800, height: 600, crop: "limit" },
            { quality: "auto" },
        ],
    } as any,
});

export const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith("image/")) {
            return cb(new Error("Please upload an image file"));
        }
        cb(null, true);
    },
});
