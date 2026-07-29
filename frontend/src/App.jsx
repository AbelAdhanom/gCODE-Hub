import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/navigation/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { ROUTES } from './constants/routes';

// Public site pages
import Home from './pages/Home';
import CoursesPage from './pages/courses/CoursesPage';
import CourseDetailPage from './pages/courses/CourseDetailPage';
import ServicesPage from './pages/services/ServicesPage';
import About from './pages/About';
import Contact from './pages/Contact';

// Auth pages
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Authenticated user pages
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import ChangePassword from './pages/ChangePassword';

// Admin pages
import DashboardHome from './pages/admin/DashboardHome';
import ComingSoon from './pages/admin/ComingSoon';

import NotFound from './pages/NotFound';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ── All public + auth routes share MainLayout ────────────────── */}
          <Route element={<MainLayout />}>
            {/* Public site */}
            <Route path={ROUTES.LANDING} element={<Home />} />
            <Route path={ROUTES.COURSES} element={<CoursesPage />} />
            <Route path={ROUTES.COURSE_DETAIL} element={<CourseDetailPage />} />
            <Route path={ROUTES.SERVICES} element={<ServicesPage />} />
            <Route path={ROUTES.ABOUT} element={<About />} />
            <Route path={ROUTES.CONTACT} element={<Contact />} />

            {/* Auth */}
            <Route path={ROUTES.LOGIN} element={<Login />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
            <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />

            {/* Protected user routes */}
            <Route
              path={ROUTES.PROFILE}
              element={<ProtectedRoute><Profile /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.EDIT_PROFILE}
              element={<ProtectedRoute><EditProfile /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.CHANGE_PASSWORD}
              element={<ProtectedRoute><ChangePassword /></ProtectedRoute>}
            />

            <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
          </Route>

          {/* ── Admin routes use AdminLayout (fully protected) ────────────── */}
          <Route
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path={ROUTES.ADMIN_DASHBOARD} element={<DashboardHome />} />
            <Route path={ROUTES.ADMIN_USERS} element={<ComingSoon title="User management" />} />
            <Route path={ROUTES.ADMIN_REPORTS} element={<ComingSoon title="Reports" />} />
            <Route path={ROUTES.ADMIN_SETTINGS} element={<ComingSoon title="Settings" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
