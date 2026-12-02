
import express from "express";

import {
    getCommunities,
    getCommunityPosts,
    createPost,
    getPostDetails,
    addComment,
    seedCommunities,
    deletePost,
    deleteComment
} from "../controllers/discussionController.js";

import { protect } from "../middlewares/authMiddleware.js";

const discussionRouter = express.Router();

// Public routes
discussionRouter.get("/communities", getCommunities);
discussionRouter.get("/seed", seedCommunities);
discussionRouter.get("/:slug/posts", getCommunityPosts);
discussionRouter.get("/post/:postId", getPostDetails);

// Protected routes - JWT authentication required
discussionRouter.post("/post", protect, createPost);
discussionRouter.delete("/post/:postId", protect, deletePost);

discussionRouter.post("/comment", protect, addComment);
discussionRouter.delete("/comment/:commentId", protect, deleteComment);

export default discussionRouter;
