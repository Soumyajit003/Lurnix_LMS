
import express from "express";

import {
    addUserRating,
    getUserCourseProgress,
    getUserData,
    purchaseCourse,
    updateUserCourseProgress,
    userEnrolledCourses,
    verifyPurchase,
} from "../controllers/userController.js";

import { protect } from "../middlewares/authMiddleware.js";

const userRouter = express.Router();

// Get User Data
userRouter.get("/data", protect, getUserData);

// Purchase Course
userRouter.post("/purchase", protect, purchaseCourse);

// Verify Course Purchase
userRouter.post("/verify-purchase", protect, verifyPurchase);

// Get Enrolled Courses
userRouter.get("/enrolled-courses", protect, userEnrolledCourses);

// Update Course Progress
userRouter.post("/update-course-progress", protect, updateUserCourseProgress);

// Get Course Progress
userRouter.post("/get-course-progress", protect, getUserCourseProgress);

// Add Course Rating
userRouter.post("/add-rating", protect, addUserRating);

export default userRouter;
