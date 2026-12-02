import { Request, Response, NextFunction } from 'express';
import { verify, TokenExpiredError } from 'jsonwebtoken';
import dotenv from 'dotenv';
import process from 'process';
import path from 'path';

dotenv.config();

export function AsyncMiddlwares(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const { token } = req.cookies;

    if (!token) {
        return res.status(401).sendFile(path.join(__dirname, "../../../frontend/public/pages/session-expired.html"));
    }

    try {
        const decode = verify(token, process.env.SECRET!) as any;

        res.locals.user = {
            id: decode.id,
            name: decode.name,
            email: decode.email
        };

        next();
    } catch (error) {
        // Identifica especificamente a expiração
        if (error instanceof TokenExpiredError) {
            return res.status(401).sendFile(path.join(__dirname, "../../../frontend/public/pages/session-expired.html"));

        }

        return res.status(401).sendFile(path.join(__dirname, "../../../frontend/public/pages/session-expired.html"));
    }
}
