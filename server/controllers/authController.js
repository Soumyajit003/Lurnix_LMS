
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";

import User from "../models/User.js";
import RefreshSession from "../models/RefreshSession.js";

import {
    generateAccessToken,
    generateRefreshToken,
    generateSessionId,
} from "../utils/generateToken.js";

const REFRESH_COOKIE_NAME = "lurnix_refresh";

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
};

const hashToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex");
};

const createSession = async (userId, res) => {
    const sessionId = generateSessionId();

    const accessToken = generateAccessToken(userId);

    const refreshToken = generateRefreshToken(
        userId,
        sessionId
    );

    await RefreshSession.create({
        sessionId,
        userId,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    res.cookie(
        REFRESH_COOKIE_NAME,
        refreshToken,
        cookieOptions
    );

    return accessToken;
};

// REGISTER USER
export const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        if (!["student", "educator"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role",
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail,
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role,
        });

        const accessToken = await createSession(user._id, res);

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            accessToken,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                imageUrl: user.imageUrl,
            },
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed",
        });
    }
};


// LOGIN USER
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail,
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const accessToken = await createSession(user._id, res);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            accessToken,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                imageUrl: user.imageUrl,
            },
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed",
        });
    }
};


// REFRESH ACCESS TOKEN
export const refreshAccessToken = async (req, res) => {
    try {
        const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token not found",
            });
        }

        const decoded = jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );

        if (decoded.type !== "refresh") {
            return res.status(401).json({
                success: false,
                message: "Invalid token type",
            });
        }

        const session = await RefreshSession.findOne({
            sessionId: decoded.sessionId,
            userId: decoded.userId,
            tokenHash: hashToken(refreshToken),
        });

        if (!session || session.expiresAt <= new Date()) {
            return res.status(401).json({
                success: false,
                message: "Session expired or revoked",
            });
        }

        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found",
            });
        }

        const newRefreshToken = generateRefreshToken(
            user._id,
            session.sessionId
        );

        // Rotate the refresh token.
        // Only one request using the old token can succeed.
        const updatedSession = await RefreshSession.findOneAndUpdate(
            {
                sessionId: session.sessionId,
                tokenHash: hashToken(refreshToken),
            },
            {
                tokenHash: hashToken(newRefreshToken),
            },
            {
                new: true,
            }
        );

        if (!updatedSession) {
            return res.status(401).json({
                success: false,
                message: "Refresh token already used",
            });
        }

        const newAccessToken = generateAccessToken(user._id);

        res.cookie(
            REFRESH_COOKIE_NAME,
            newRefreshToken,
            cookieOptions
        );

        return res.status(200).json({
            success: true,
            accessToken: newAccessToken,
        });

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired refresh token",
        });
    }
};


// LOGOUT USER
export const logoutUser = async (req, res) => {
    try {
        const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

        if (refreshToken) {
            try {
                const decoded = jwt.verify(
                    refreshToken,
                    process.env.REFRESH_TOKEN_SECRET
                );

                await RefreshSession.deleteOne({
                    sessionId: decoded.sessionId,
                    userId: decoded.userId,
                    tokenHash: hashToken(refreshToken),
                });
            } catch {
                // Token may already be expired or invalid.
            }
        }

        res.clearCookie(
            REFRESH_COOKIE_NAME,
            {
                ...cookieOptions,
                maxAge: undefined,
            }
        );

        return res.status(200).json({
            success: true,
            message: "Logged out successfully",
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Logout failed",
        });
    }
};
