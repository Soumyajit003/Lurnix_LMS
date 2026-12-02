import { useContext, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import axiosInstance from "../../api/axiosInstance";
import { AppContext } from "../../context/AppContext";

const Loading = () => {
  const { path } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { authLoading, fetchUserEnrolledCourses, setUserData } = useContext(AppContext);

  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!path) return;

    if (sessionId) {
      if (authLoading) return;

      const verifyAndRedirect = async () => {
        try {
          const { data } = await axiosInstance.post("/api/user/verify-purchase", {
            sessionId,
          });

          if (data.success) {
            const userRes = await axiosInstance.get("/api/user/data");
            if (userRes.data.success) {
              setUserData(userRes.data.user);
            }
            await fetchUserEnrolledCourses();
          } else {
            toast.error(data.message || "Unable to verify payment");
          }
        } catch (error) {
          toast.error(error.response?.data?.message || error.message);
        } finally {
          navigate(`/${path}`, { replace: true });
        }
      };

      verifyAndRedirect();
      return;
    }

    const timer = setTimeout(() => {
      navigate(`/${path}`);
    }, 5000);

    // Cleanup the timer on component unmount
    return () => clearTimeout(timer);
  }, [path, sessionId, authLoading]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-16 sm:w-20 aspect-square border-4 border-gray-300 border-t-4 border-t-primary rounded-full animate-spin"></div>
    </div>
  );
};

export default Loading;
