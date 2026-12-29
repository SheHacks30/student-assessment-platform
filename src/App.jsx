import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { WebsiteProvider } from './context/WebsiteContext'
import SiteLayout from './pages/site/SiteLayout'
import SiteHome from './pages/site/SiteHome'
import SiteProgrammes from './pages/site/SiteProgrammes'
import SiteAbout from './pages/site/SiteAbout'
import SiteCertifications from './pages/site/SiteCertifications'
import SitePlacements from './pages/site/SitePlacements'
import SiteGallery from './pages/site/SiteGallery'
import SiteInsights from './pages/site/SiteInsights'
import SiteEvents from './pages/site/SiteEvents'
import SiteFaq from './pages/site/SiteFaq'
import SiteContact from './pages/site/SiteContact'
import SiteAdmin from './pages/site/SiteAdmin'
import { LEGACY_ANCHOR_ROUTES } from './data/siteContent'
import AdminLayout from './components/layout/AdminLayout'
import StudentLayout from './components/layout/StudentLayout'
import { ToastHost } from './components/ui'
import Login from './pages/Login'
import Blueprint from './pages/Blueprint'
import NotFound from './pages/NotFound'
import AdminDashboard from './pages/admin/Dashboard'
import LevelRequests from './pages/admin/LevelRequests'
import Students from './pages/admin/Students'
import Levels from './pages/admin/Levels'
import QuestionBank from './pages/admin/QuestionBank'
import Tests from './pages/admin/Tests'
import TestBuilder from './pages/admin/TestBuilder'
import TestDetail from './pages/admin/TestDetail'
import Assignments from './pages/admin/Assignments'
import Reports from './pages/admin/Reports'
import AttemptReviews from './pages/admin/AttemptReviews'
import Leaderboard from './pages/admin/Leaderboard'
import Security from './pages/admin/Security'
import Settings from './pages/admin/Settings'
import StudentDashboard from './pages/student/Dashboard'
import MyTests from './pages/student/MyTests'
import Profile from './pages/student/Profile'
import Instructions from './pages/student/Instructions'
import TestStatus from './pages/student/TestStatus'
import TestRunner from './pages/student/TestRunner'

const PUBLIC_ROUTE_TITLES = {
  '/': 'Sunrise Institute of Cyber Security — Cyber Security Courses in Thane, Mumbai',
  '/programmes': 'Programmes — Sunrise Institute of Cyber Security',
  '/about': 'About — Sunrise Institute of Cyber Security',
  '/certifications': 'Certifications & Curriculum — Sunrise Institute of Cyber Security',
  '/placements': 'Placements & Careers — Sunrise Institute of Cyber Security',
  '/gallery': 'Gallery — Sunrise Institute of Cyber Security',
  '/insights': 'Insights — Sunrise Institute of Cyber Security',
  '/events': 'Events & Workshops — Sunrise Institute of Cyber Security',
  '/faq': 'FAQ — Sunrise Institute of Cyber Security',
  '/contact': 'Contact — Sunrise Institute of Cyber Security',
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
    let title = PUBLIC_ROUTE_TITLES[pathname.replace(/\/+$/, '') || '/']
    if (!title) title = 'Sunrise Institute of Cyber Security — Cyber Security Courses in Thane, Mumbai'
    if (pathname === '/site-admin') title = 'Website admin — Sunrise Institute of Cyber Security'
    else if (pathname === '/exams' || pathname === '/login') title = 'Student Assessment Portal — Sunrise Institute of Cyber Security'
    else if (pathname === '/blueprint') title = 'Project blueprint — Sunrise Assessment'
    else if (pathname.startsWith('/assessment-admin') || pathname === '/admin' || pathname === '/admin/') title = 'Admin workspace — Sunrise Assessment'
    else if (pathname.startsWith('/student')) title = 'Student portal — Sunrise Assessment'
    document.title = title
  }, [pathname])
  return null
}

/* Old single-page hash links (#services, #about, ...) land on the matching
   dedicated route instead of an in-page anchor. */
function LegacyHashBridge() {
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    const raw = window.location.hash
    if (!raw || raw.startsWith('#/')) return
    const key = raw.slice(1).split(/[?&]/)[0].toLowerCase()
    const target = LEGACY_ANCHOR_ROUTES[key]
    if (!target) return
    navigate(target, { replace: true })
  }, [location, navigate])
  return null
}

function Protected({ role, children }) {
  const { session, authReady } = useApp()
  if (!authReady) {
    return (
      <div className="auth-boot" role="status" aria-live="polite">
        <div className="auth-boot__inner">
          <span className="spinner" />
          <span>Restoring your secure session…</span>
        </div>
      </div>
    )
  }
  if (!session) return <Navigate to="/exams" replace />
  if (session.role !== role) return <Navigate to={session.role === 'admin' ? '/assessment-admin' : '/student'} replace />
  return children
}

function AppRoutes() {
  const { toasts, dismissToast } = useApp()
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<SiteHome />} />
          <Route path="/programmes" element={<SiteProgrammes />} />
          <Route path="/about" element={<SiteAbout />} />
          <Route path="/certifications" element={<SiteCertifications />} />
          <Route path="/placements" element={<SitePlacements />} />
          <Route path="/gallery" element={<SiteGallery />} />
          <Route path="/insights" element={<SiteInsights />} />
          <Route path="/events" element={<SiteEvents />} />
          <Route path="/faq" element={<SiteFaq />} />
          <Route path="/contact" element={<SiteContact />} />
        </Route>
        <Route path="/services" element={<Navigate to="/programmes" replace />} />
        <Route path="/services/*" element={<Navigate to="/programmes" replace />} />
        <Route path="/courses" element={<Navigate to="/programmes" replace />} />
        <Route path="/courses/*" element={<Navigate to="/programmes" replace />} />
        <Route path="/curriculum" element={<Navigate to="/certifications" replace />} />
        <Route path="/curriculum/*" element={<Navigate to="/certifications" replace />} />
        <Route path="/journey" element={<Navigate to="/placements" replace />} />
        <Route path="/journey/*" element={<Navigate to="/placements" replace />} />
        <Route path="/team" element={<Navigate to="/about" replace />} />
        <Route path="/team/*" element={<Navigate to="/about" replace />} />
        <Route path="/blog" element={<Navigate to="/insights" replace />} />
        <Route path="/blog/*" element={<Navigate to="/insights" replace />} />
        <Route path="/testimonials" element={<Navigate to="/placements" replace />} />
        <Route path="/site-admin" element={<SiteAdmin />} />
        <Route path="/admin" element={<Navigate to="/site-admin" replace />} />
        <Route path="/admin/*" element={<Navigate to="/site-admin" replace />} />
        <Route path="/exams" element={<Login />} />
        <Route path="/exams/*" element={<Navigate to="/exams" replace />} />
        <Route path="/login" element={<Navigate to="/exams" replace />} />
        <Route path="/login/*" element={<Navigate to="/exams" replace />} />
        <Route path="/assessment" element={<Navigate to="/exams" replace />} />
        <Route path="/assessment/*" element={<Navigate to="/exams" replace />} />
        <Route path="/blueprint" element={<Blueprint standalone />} />

        <Route
          path="/assessment-admin"
          element={
            <Protected role="admin">
              <AdminLayout />
            </Protected>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="level-requests" element={<LevelRequests />} />
          <Route path="students" element={<Students />} />
          <Route path="levels" element={<Levels />} />
          <Route path="questions" element={<QuestionBank />} />
          <Route path="tests" element={<Tests />} />
          <Route path="tests/new" element={<TestBuilder />} />
          <Route path="tests/:testId/edit" element={<TestBuilder />} />
          <Route path="tests/:testId" element={<TestDetail />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="reports" element={<Reports />} />
          <Route path="reviews" element={<AttemptReviews />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="security" element={<Security />} />
          <Route path="settings" element={<Settings />} />
          <Route path="blueprint" element={<Blueprint />} />
        </Route>

        <Route
          path="/student"
          element={
            <Protected role="student">
              <StudentLayout />
            </Protected>
          }
        >
          <Route index element={<StudentDashboard />} />
          <Route path="tests" element={<MyTests />} />
          <Route path="account" element={<Profile />} />
          <Route path="profile" element={<Navigate to="/student/account" replace />} />
          <Route path="results" element={<Navigate to="/student" replace />} />
          <Route path="leaderboard" element={<Navigate to="/student" replace />} />
          <Route path="help" element={<Navigate to="/student" replace />} />
          <Route path="result/:testId" element={<Navigate to="/student" replace />} />
          <Route path="instructions/:testId" element={<Instructions />} />
          <Route path="tests/:testId/status" element={<TestStatus />} />
        </Route>

        <Route
          path="/student/attempt/:testId"
          element={
            <Protected role="student">
              <TestRunner />
            </Protected>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}

export default function App() {
  return (
    <WebsiteProvider>
      <AppProvider>
        <HashRouter>
          <LegacyHashBridge />
          <AppRoutes />
        </HashRouter>
      </AppProvider>
    </WebsiteProvider>
  )
}
