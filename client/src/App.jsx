import React from 'react'
import { Routes, Route, useMatch } from 'react-router-dom'

import Navbar from './components/student/Navbar'
import Home from './pages/student/Home'
import CourseDetails from './pages/student/CourseDetails'
import CoursesList from './pages/student/CoursesList'
import Player from './pages/student/Player'
import MyEnrollments from './pages/student/MyEnrollments'
import Loading from './components/student/Loading'

import DiscussionPage from './pages/student/DiscussionPage'
import CommunityPage from './pages/student/CommunityPage'
import PostDetailsPage from './pages/student/PostDetailsPage'

import AiQuiz from './features/ai-quiz/pages/AiQuizPage'
import AIRoadmap from './pages/student/AIRoadmap'
import AIResumeReview from './pages/student/AIResumeReview'

import Dashboard from './pages/educator/Dashboard'
import AddCourse from './pages/educator/AddCourse'
import MyCourses from './pages/educator/MyCourses'
import StudentsEnrolled from './pages/educator/StudentsEnrolled'
import Educator from './pages/educator/Educator'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ProtectedRoute from './components/auth/ProtectedRoute'

import 'quill/dist/quill.snow.css'
import 'react-toastify/dist/ReactToastify.css'
import { ToastContainer } from 'react-toastify'

const App = () => {
  // Call every hook unconditionally to preserve the same hook order on every render.
  const educatorWildcardMatch = useMatch('/educator/*')
  const educatorExactMatch = useMatch('/educator')
  const isEducatorRoute = Boolean(educatorWildcardMatch || educatorExactMatch)
  const isActiveQuizRoute = useMatch('/ai-quiz/take/:quizId')

  return (
    <div className="text-default min-h-screen bg-gradient-to-br from-black via-[#0f0524] to-[#2B0F5A] bg-[length:200%_200%] bg-fixed">
      <ToastContainer />

      {/* Hide the student navbar on educator pages and while taking a quiz. */}
      {!isEducatorRoute && !isActiveQuizRoute && <Navbar />}

      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/course/:id" element={<CourseDetails />} />
        <Route path="/course-list" element={<CoursesList />} />
        <Route path="/course-list/:input" element={<CoursesList />} />

        <Route path="/discussion" element={<DiscussionPage />} />
        <Route path="/discussion/:slug" element={<CommunityPage />} />
        <Route path="/discussion/post/:postId" element={<PostDetailsPage />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/loading/:path" element={<Loading />} />

        {/* Pages available to authenticated users */}
        <Route element={<ProtectedRoute />}>
          <Route path="/my-enrollments" element={<MyEnrollments />} />
          <Route path="/player/:courseId" element={<Player />} />

          {/* AI tools are available after login */}
          <Route path="/ai-quiz/*" element={<AiQuiz />} />
          <Route path="/ai-roadmap" element={<AIRoadmap />} />
          <Route path="/ai-resume" element={<AIResumeReview />} />
        </Route>

        {/* Educator-only pages */}
        <Route element={<ProtectedRoute allowedRoles={['educator']} />}>
          <Route path="/educator" element={<Educator />}>
            <Route index element={<Dashboard />} />
            <Route path="add-course" element={<AddCourse />} />
            <Route path="my-courses" element={<MyCourses />} />
            <Route path="student-enrolled" element={<StudentsEnrolled />} />
          </Route>
        </Route>
      </Routes>
    </div>
  )
}

export default App
