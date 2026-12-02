
import express from "express";

import {
    generateQuiz,
    getQuizById,
    getUserQuizzes,
    submitQuiz,
    generateRoadmap,
    saveRoadmap,
    getUserRoadmaps,
    reviewResume,
    getUserResumeReviews
} from "../controllers/aiController.js";

import upload from "../configs/multer.js";
import { protect } from "../middlewares/authMiddleware.js";

const aiRouter = express.Router();

// Quiz Routes
aiRouter.post("/generate-quiz", protect, generateQuiz);
aiRouter.post("/submit-quiz", protect, submitQuiz);
aiRouter.get("/user-quizzes", protect, getUserQuizzes);
aiRouter.get("/quiz/:quizId", protect, getQuizById);

// Roadmap Routes
aiRouter.post("/roadmap", protect, generateRoadmap);
aiRouter.post("/roadmap/save", protect, saveRoadmap);
aiRouter.get("/roadmap/user", protect, getUserRoadmaps);

// Resume Review Routes
aiRouter.post(
    "/resume-review",
    protect,
    upload.single("resume"),
    reviewResume
);

aiRouter.get("/resume-reviews", protect, getUserResumeReviews);

export default aiRouter;
