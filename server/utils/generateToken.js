
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

export const generateAccessToken = (userId) => {
    return jwt.sign(
        {
            userId,
            type: "access",
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: "15m",
        }
    );
};

export const generateRefreshToken = (userId, sessionId) => {
    return jwt.sign(
        {
            userId,
            sessionId,
            type: "refresh",
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: "7d",
        }
    );
};

export const generateSessionId = () => randomUUID();
