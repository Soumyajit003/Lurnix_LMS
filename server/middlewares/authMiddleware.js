
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Verify JWT and authenticate user
export const protect = async (req, res, next) => {
    try {
        let token;

        // Get access token from Authorization header
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer ")
        ) {
            token = req.headers.authorization.split(" ")[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Not authorized. Token missing.",
            });
        }

        // Verify access token
        const decoded = jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET
        );

        // Ensure this is an access token
        if (decoded.type !== "access") {
            return res.status(401).json({
                success: false,
                message: "Invalid token type",
            });
        }

        // Find user in database
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists",
            });
        }

        // Attach authenticated user to request
        req.user = user;
        req.userId = user._id;

        next();

    } catch (error) {
        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired access token",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Authentication failed",
        });
    }
};
