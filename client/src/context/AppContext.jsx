
import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import humanizeDuration from "humanize-duration";

import axiosInstance, {
    setAccessToken,
    getAccessToken,
    refreshAccessToken,
} from "../api/axiosInstance";

export const AppContext = createContext();

export const AppContextProvider = ({ children }) => {

    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const currency = import.meta.env.VITE_CURRENCY;

    const navigate = useNavigate();

    const [showLogin, setShowLogin] = useState(false);
    const [isEducator, setIsEducator] = useState(false);
    const [allCourses, setAllCourses] = useState([]);
    const [userData, setUserData] = useState(null);
    const [enrolledCourses, setEnrolledCourses] = useState([]);

    // Indicates whether we are checking the existing login session.
    const [authLoading, setAuthLoading] = useState(true);


    // ------------------------------------
    // AUTHENTICATION FUNCTIONS
    // ------------------------------------

    // Fetch logged-in user's information.
    const fetchUserData = async () => {
        try {
            const { data } = await axiosInstance.get("/api/user/data");

            if (data.success) {
                setUserData(data.user);
                setIsEducator(data.user.role === "educator");
                return data.user;
            }

            throw new Error(data.message || "Unable to fetch user data");

        } catch (error) {
            console.error("Fetch user data error:", error);
            throw error;
        }
    };


    // Register a new user.
    const register = async (name, email, password, role) => {
        try {
            const { data } = await axiosInstance.post("/api/auth/register", {
                name,
                email,
                password,
                role,
            });

            if (!data.success) {
                throw new Error(data.message || "Registration failed");
            }

            setAccessToken(data.accessToken);

            if (data.user) {
                setUserData(data.user);
                setIsEducator(data.user.role === "educator");
            } else {
                await fetchUserData();
            }

            await fetchUserEnrolledCourses();

            toast.success(data.message || "Registration successful!");
            navigate("/");

            return data;

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Registration failed"
            );

            throw error;
        }
    };


    // Login an existing user.
    const login = async (email, password) => {
        try {
            const { data } = await axiosInstance.post("/api/auth/login", {
                email,
                password,
            });

            if (!data.success) {
                throw new Error(data.message || "Login failed");
            }

            setAccessToken(data.accessToken);

            let loggedInUser;

            if (data.user) {
                loggedInUser = data.user;
                setUserData(data.user);
                setIsEducator(data.user.role === "educator");
            } else {
                loggedInUser = await fetchUserData();
            }

            await fetchUserEnrolledCourses();

            toast.success(data.message || "Login successful!");

            // Redirect based on user role
            navigate("/");

            return data;

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Login failed"
            );

            throw error;
        }
    };


    // Logout the current user.
    const logout = async () => {
        try {
            await axiosInstance.post("/api/auth/logout");
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            setAccessToken(null);
            setUserData(null);
            setEnrolledCourses([]);
            setIsEducator(false);

            toast.success("Logged out successfully!");
            navigate("/");
        }
    };


    // Get enrolled courses of the logged-in user.
    const fetchUserEnrolledCourses = async () => {
        if (!getAccessToken()) return;

        try {
            const { data } = await axiosInstance.get(
                "/api/user/enrolled-courses"
            );

            if (data.success) {
                setEnrolledCourses(data.enrolledCourses.reverse());
            } else {
                toast.error(data.message);
            }

        } catch (error) {
            console.error("Fetch enrolled courses error:", error);
        }
    };


    // ------------------------------------
    // COURSE FUNCTIONS
    // ------------------------------------

    // Fetch all courses.
    const fetchAllCourses = async () => {
        try {
            const { data } = await axiosInstance.get("/api/course/all");

            if (data.success) {
                setAllCourses(data.courses);
            } else {
                toast.error(data.message);
            }

        } catch (error) {
            toast.error(error.message);
        }
    };


    // Calculate chapter duration.
    const calculateChapterTime = (chapter) => {
        let time = 0;

        chapter.chapterContent.forEach((lecture) => {
            time += lecture.lectureDuration;
        });

        return humanizeDuration(time * 60 * 1000, {
            units: ["h", "m"],
        });
    };


    // Calculate complete course duration.
    const calculateCourseDuration = (course) => {
        let time = 0;

        course.courseContent.forEach((chapter) => {
            chapter.chapterContent.forEach((lecture) => {
                time += lecture.lectureDuration;
            });
        });

        return humanizeDuration(time * 60 * 1000, {
            units: ["h", "m"],
        });
    };


    // Calculate average course rating.
    const calculateRating = (course) => {
        if (!course.courseRatings || course.courseRatings.length === 0) {
            return 0;
        }

        let totalRating = 0;

        course.courseRatings.forEach((rating) => {
            totalRating += rating.rating;
        });

        return Math.floor(totalRating / course.courseRatings.length);
    };


    // Calculate total number of lectures.
    const calculateNoOfLectures = (course) => {
        let totalLectures = 0;

        course.courseContent.forEach((chapter) => {
            if (Array.isArray(chapter.chapterContent)) {
                totalLectures += chapter.chapterContent.length;
            }
        });

        return totalLectures;
    };


    // ------------------------------------
    // INITIAL DATA AND SESSION RESTORATION
    // ------------------------------------

    // Fetch all courses when the application starts.
    useEffect(() => {
        fetchAllCourses();
    }, []);


    // Restore the login session after page reload.
    useEffect(() => {
        const restoreSession = async () => {
            try {
                await refreshAccessToken();

                await fetchUserData();
                await fetchUserEnrolledCourses();

            } catch (error) {
                // No valid session exists.
                setAccessToken(null);
                setUserData(null);
                setEnrolledCourses([]);
                setIsEducator(false);

            } finally {
                setAuthLoading(false);
            }
        };

        restoreSession();
    }, []);


    // ------------------------------------
    // CONTEXT VALUE
    // ------------------------------------

    const value = {
        showLogin,
        setShowLogin,

        backendUrl,
        currency,
        navigate,

        userData,
        setUserData,

        isEducator,
        setIsEducator,

        authLoading,
        login,
        register,
        logout,
        getToken: getAccessToken,

        allCourses,
        fetchAllCourses,

        enrolledCourses,
        fetchUserEnrolledCourses,

        calculateChapterTime,
        calculateCourseDuration,
        calculateRating,
        calculateNoOfLectures,
    };


    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};
