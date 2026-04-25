import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import type { JwtPayload } from "jsonwebtoken";

interface IUser extends Document {
    _id: string;
    email: string;
    name: string;
}

export interface AuthRequest extends Request {
    user?: IUser | null;
}

const isAuth = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({ message: "Unauthorized Access" });
            return;
        }
        const token = authHeader.split(" ")[1];

        const decodedValue = (await jwt.verify(
            token!,
            process.env.JWT_SECRET as string
        )) as JwtPayload;

        if (!decodedValue || !decodedValue.user) {
            res.status(401).json({ message: "Invalid token" });
            return;
        }
        req.user = decodedValue.user;

        next();
    } catch (error) {
        res.status(401).json({
            message: "Please Login - JWT error",
            error: (error as Error).message,
        });
        next(error);
    }
};

export default isAuth;
