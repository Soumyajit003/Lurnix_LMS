import React, { useContext, useState, useEffect, useRef } from 'react';
import { assets } from '../../assets/assets';
import { Link, useLocation } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';

const Navbar = () => {
  const location = useLocation();
  const isCoursesListPage = location.pathname.includes('/course-list');

  const { isEducator, userData, navigate, logout } = useContext(AppContext);
  const isLoggedIn = Boolean(userData);
  const role = userData?.role;

  const [aiDropdownOpen, setAiDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [moreVisible, setMoreVisible] = useState(false);
  const [mobileAiVisible, setMobileAiVisible] = useState(false);

  const aiRef = useRef(null);
  const moreRef = useRef(null);
  const mobileAiRef = useRef(null);
  const mobileMoreRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const isOutsideAi =
        (!aiRef.current || !aiRef.current.contains(event.target)) &&
        (!mobileAiRef.current || !mobileAiRef.current.contains(event.target));

      const isOutsideMore =
        (!moreRef.current || !moreRef.current.contains(event.target)) &&
        (!mobileMoreRef.current || !mobileMoreRef.current.contains(event.target));

      if (isOutsideAi) setAiDropdownOpen(false);
      if (isOutsideMore) setMoreDropdownOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [aiVisible, setAiVisible] = useState(false);

  useEffect(() => {
    if (aiDropdownOpen) {
      setAiVisible(true);
    } else {
      const timeout = setTimeout(() => setAiVisible(false), 200);
      return () => clearTimeout(timeout);
    }
  }, [aiDropdownOpen]);

  useEffect(() => {
    if (moreDropdownOpen) {
      setMoreVisible(true);
    } else {
      const timeout = setTimeout(() => setMoreVisible(false), 200);
      return () => clearTimeout(timeout);
    }
  }, [moreDropdownOpen]);

  useEffect(() => {
    if (aiDropdownOpen) {
      setMobileAiVisible(true);
    } else {
      const timeout = setTimeout(() => setMobileAiVisible(false), 200);
      return () => clearTimeout(timeout);
    }
  }, [aiDropdownOpen]);

  const handleLogout = async () => {
    setAiDropdownOpen(false);
    setMoreDropdownOpen(false);
    await logout();
  };

  return (
    <div className="flex items-center justify-between px-4 sm:px-10 md:px-14 lg:px-36 border-b border-white/10 py-4 bg-purple-900/30 backdrop-blur-md sticky top-0 z-50">
      <img
        onClick={() => navigate('/')}
        src={assets.logo}
        alt="Logo"
        className="w-20 lg:w-32 cursor-pointer"
      />

      {/* Desktop navigation */}
      <div className="md:flex hidden items-center gap-7 text-gray-300">
        <div className="flex items-center gap-7">
          {isLoggedIn ? (
            <>
              {role === 'educator' ? (
                <button
                  className="text-purple-400 font-medium hover:text-purple-300 transition-colors"
                  onClick={() => navigate('/educator')}
                >
                  Educator Dashboard
                </button>
              ) : (
                <Link to="/my-enrollments" className="hover:text-white transition-colors">
                  My Enrollments
                </Link>
              )}

              <Link to="/discussion" className="hover:text-white transition-colors">
                Discussion
              </Link>
            </>
          ) : (
            <Link to="/discussion" className="hover:text-white transition-colors">
              Discussion
            </Link>
          )}

          {/* AI Tools Dropdown - visible only after login */}
          {isLoggedIn && (
          <div className="relative" ref={aiRef}>
            <button
              onClick={() => setAiDropdownOpen(!aiDropdownOpen)}
              className="flex items-center gap-1 hover:text-white transition-colors"
            >
              AI Tools
              <img
                src={assets.dropdown_icon}
                alt=""
                className={`w-2.5 transition-transform ${aiDropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {aiVisible && (
              <div
                className={`absolute top-10 left-0 w-52 bg-purple-900/30 backdrop-blur-md border border-white/10 rounded-xl shadow-lg p-2 z-50 ${
                  aiDropdownOpen ? 'animate-zoomIn' : 'animate-zoomOut'
                }`}
              >
                <Link to="/ai-quiz" className="block px-4 py-2 hover:bg-white/10 rounded-lg transition-colors">
                  AI Quiz Generator
                </Link>
                <Link to="/ai-roadmap" className="block px-4 py-2 hover:bg-white/10 rounded-lg transition-colors">
                  AI Career Roadmap
                </Link>
                <Link to="/ai-resume" className="block px-4 py-2 hover:bg-white/10 rounded-lg transition-colors">
                  AI Resume Review
                </Link>
              </div>
            )}
          </div>
          )}

          {/* More Dropdown */}
          {isLoggedIn && (
            <div className="relative" ref={moreRef}>
              <button
                onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                className="flex items-center gap-1 hover:text-white transition-colors"
              >
                More
                <img
                  src={assets.dropdown_icon}
                  alt=""
                  className={`w-2.5 transition-transform ${moreDropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {moreVisible && (
                <div
                  className={`absolute top-10 right-0 w-48 bg-purple-900/30 backdrop-blur-md border border-white/10 rounded-xl shadow-lg p-2 z-[9999] ${
                    moreDropdownOpen ? 'animate-zoomIn' : 'animate-zoomOut'
                  }`}
                >
                  <Link
                    to="/my-enrollments"
                    className="block px-4 py-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    My Enrollments
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-red-300 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {isLoggedIn ? (
          <span className="text-sm text-gray-300">
            Hi, {userData?.name?.split(' ')[0]}
          </span>
        ) : (
          <div className="flex items-center gap-5">
            <button
              onClick={() => navigate('/login')}
              className="transition-colors font-medium text-white px-6 py-2 rounded-full border border-primary hover:bg-primary/20"
            >
              Login
            </button>
            <button
              onClick={() => navigate('/register')}
              className="bg-primary text-white px-6 py-2 rounded-full hover:bg-primary/80 transition-colors font-medium"
            >
              Sign Up
            </button>
          </div>
        )}
      </div>

      {/* Mobile navigation */}
      <div className="md:hidden flex items-center gap-2 sm:gap-4 text-gray-300">
        <div className="flex items-center gap-3 sm:gap-4 text-[12px]">
          {isLoggedIn ? (
            <>
              {role === 'educator' ? (
                <button
                  className="text-purple-400 font-medium"
                  onClick={() => navigate('/educator')}
                >
                  Dashboard
                </button>
              ) : (
                <Link to="/my-enrollments" className="hover:text-white transition-colors">
                  Enrolled
                </Link>
              )}

              <Link to="/discussion" className="hover:text-white transition-colors">
                Discussion
              </Link>
            </>
          ) : (
            <Link to="/discussion" className="hover:text-white transition-colors">
              Discussion
            </Link>
          )}

          {/* Mobile AI Tools Dropdown - visible only after login */}
          {isLoggedIn && (
          <div className="relative" ref={mobileAiRef}>
            <button
              onClick={() => setAiDropdownOpen(!aiDropdownOpen)}
              className="flex items-center gap-0.5 hover:text-white transition-colors"
            >
              AI
              <img
                src={assets.dropdown_icon}
                alt=""
                className={`w-2 transition-transform ${aiDropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {mobileAiVisible && (
              <div
                className={`absolute top-8 left-[-80px] w-44 bg-purple-900/30 backdrop-blur-md border border-white/10 rounded-xl shadow-xl shadow-black/30 p-1.5 z-[9999] ${
                  aiDropdownOpen ? 'animate-zoomIn' : 'animate-zoomOut'
                }`}
              >
                <Link to="/ai-quiz" className="block px-3 py-1.5 hover:bg-white/10 rounded-lg transition-colors text-[12px]">
                  AI Quiz
                </Link>
                <Link to="/ai-roadmap" className="block px-3 py-1.5 hover:bg-white/10 rounded-lg transition-colors text-[12px]">
                  AI Roadmap
                </Link>
                <Link to="/ai-resume" className="block px-3 py-1.5 hover:bg-white/10 rounded-lg transition-colors text-[12px]">
                  AI Resume
                </Link>
              </div>
            )}
          </div>
          )}

          {/* Mobile More Dropdown */}
          {isLoggedIn && (
            <div className="relative" ref={mobileMoreRef}>
              <button
                onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                className="flex items-center gap-0.5 hover:text-white transition-colors"
              >
                More
                <img
                  src={assets.dropdown_icon}
                  alt=""
                  className={`w-2 transition-transform ${moreDropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {moreVisible && (
                <div
                  className={`absolute top-10 right-0 w-48 bg-purple-900/30 backdrop-blur-md border border-white/10 rounded-xl shadow-lg p-2 z-[9999] ${
                    moreDropdownOpen ? 'animate-zoomIn' : 'animate-zoomOut'
                  }`}
                >
                  <Link
                    to="/my-enrollments"
                    className="block px-4 py-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    My Enrollments
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-red-300 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {isLoggedIn ? (
          <span className="text-xs text-gray-300">
            {userData?.name?.split(' ')[0]}
          </span>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/login')}
              className="text-gray-200 rounded-full text-xs font-semibold px-4 py-1.5 border border-primary bg-transparent"
            >
              Login
            </button>
            <button
              onClick={() => navigate('/register')}
              className="bg-primary text-white px-4 py-1.5 rounded-full text-xs font-semibold"
            >
              Sign Up
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
