import type { NextFunction, RequestHandler, Request, Response } from "express";

const tryCatch = (handler: RequestHandler) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await handler(req, res, next);
        } catch (error: any) {
            console.error("❌ Error occurred:", error.message);
            res.status(500).json({ error: error.message });
        }
    };
};

export default tryCatch;
