
import axios from "axios";

const backendUrl = import.meta.env.VITE_BACKEND_URL;

// Keep the access token in memory.
// The refresh token remains in the HTTP-only cookie.
let accessToken = null;

// Used to prevent multiple simultaneous refresh requests.
let refreshPromise = null;

export const setAccessToken = (token) => {
    accessToken = token;
};

export const getAccessToken = () => accessToken;

// Axios instance for all backend requests.
const axiosInstance = axios.create({
    baseURL: backendUrl,
    withCredentials: true,
});

// Refresh the access token using the HTTP-only cookie.
export const refreshAccessToken = async () => {
    if (!refreshPromise) {
        refreshPromise = axios.post(
            `${backendUrl}/api/auth/refresh`,
            {},
            { withCredentials: true }
        )
        .then(({ data }) => {
            if (!data.success || !data.accessToken) {
                throw new Error("Unable to refresh access token");
            }

            setAccessToken(data.accessToken);
            return data.accessToken;
        })
        .finally(() => {
            refreshPromise = null;
        });
    }

    return refreshPromise;
};

// Attach access token to outgoing requests.
axiosInstance.interceptors.request.use(
    (config) => {
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Automatically refresh token when an API request returns 401.
axiosInstance.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !originalRequest.url?.includes("/api/auth/")
        ) {
            originalRequest._retry = true;

            try {
                const newToken = await refreshAccessToken();

                originalRequest.headers.Authorization = `Bearer ${newToken}`;

                return axiosInstance(originalRequest);
            } catch (refreshError) {
                setAccessToken(null);
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
