
import express from "express";

import {
    addCourse,
    educatorDashboardData,
    getEducatorCourses,
    getEnrolledStudentsData,
} from "../controllers/educatorController.js";

import upload from "../configs/multer.js";

import { protect } from "../middlewares/authMiddleware.js";
import { requireRole } from "../middlewares/roleMiddleware.js";

const educatorRouter = express.Router();

// All educator routes require authentication and educator role
educatorRouter.use(protect, requireRole("educator"));

// Add Courses
educatorRouter.post(
    "/add-course",
    upload.single("image"),
    addCourse
);

// Get Educator Courses
educatorRouter.get("/courses", getEducatorCourses);

// Get Educator Dashboard Data
educatorRouter.get("/dashboard", educatorDashboardData);

// Get Enrolled Students Data
educatorRouter.get("/enrolled-students", getEnrolledStudentsData);

export default educatorRouter;
