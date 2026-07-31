import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/navigation/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { ROUTES } from './constants/routes';
import { ROLES } from './constants/roles';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ChangePassword from './pages/ChangePassword';
import Forbidden from './pages/Forbidden';
import NotFound from './pages/NotFound';

import DashboardHome from './pages/admin/DashboardHome';
import ComingSoon from './pages/admin/ComingSoon';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.LANDING} element={<Landing />} />
            <Route path={ROUTES.LOGIN} element={<Login />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
            <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />

            <Route
              path={ROUTES.PROFILE}
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.EDIT_PROFILE}
              element={
                <ProtectedRoute>
                  <EditProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CHANGE_PASSWORD}
              element={
                <ProtectedRoute>
                  <ChangePassword />
                </ProtectedRoute>
              }
            />

            <Route path={ROUTES.FORBIDDEN} element={<Forbidden />} />
            <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={[ROLES.SYSADMIN, ROLES.LEADER, ROLES.TRAINER]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path={ROUTES.ADMIN_DASHBOARD} element={<DashboardHome />} />

            <Route
              path={ROUTES.ADMIN_USERS}
              element={
                <ProtectedRoute allowedRoles={[ROLES.SYSADMIN, ROLES.LEADER]}>
                  <ComingSoon title="User management" />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_REPORTS}
              element={
                <ProtectedRoute allowedRoles={[ROLES.SYSADMIN, ROLES.LEADER]}>
                  <ComingSoon title="Reports" />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_COURSES}
              element={
                <ProtectedRoute allowedRoles={[ROLES.SYSADMIN, ROLES.TRAINER]}>
                  <ComingSoon title="Courses" />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_SETTINGS}
              element={
                <ProtectedRoute allowedRoles={[ROLES.SYSADMIN]}>
                  <ComingSoon title="Settings" />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
