import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import HomePage from '../pages/home/HomePage';
import AboutPage from '../pages/home/AboutPage';
import ProductsPage from '../pages/products/ProductsPage';
import ProductDetailPage from '../pages/products/ProductDetailPage';
import VacanciesPage from '../pages/vacancies/VacanciesPage';
import VacancyDetailPage from '../pages/vacancies/VacancyDetailPage';
import TendersPage from '../pages/tenders/TendersPage';
import TenderDetailPage from '../pages/tenders/TenderDetailPage';
import CoursesPage from '../pages/courses/CoursesPage';
import CourseDetailPage from '../pages/courses/CourseDetailPage';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminCourseList from '../pages/admin/AdminCourseList';
import AdminCourseEdit from '../pages/admin/AdminCourseEdit';
import AdminSyncLogs from '../pages/admin/AdminSyncLogs';
import AdminSettings from '../pages/admin/AdminSettings';
import AdminVacancyListPage from '../pages/admin/AdminVacancyListPage';
import VacancyFormPage from '../pages/admin/VacancyFormPage';
import ApplicantKanbanPage from '../pages/admin/ApplicantKanbanPage';
import ApplicantDetailPage from '../pages/admin/ApplicantDetailPage';
import AdminTenderListPage from '../pages/admin/AdminTenderListPage';
import TenderFormPage from '../pages/admin/TenderFormPage';
import TenderProposalsPage from '../pages/admin/TenderProposalsPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import PublicLayout from '../layouts/PublicLayout';
import AdminLayout from '../layouts/AdminLayout';
import { useAuth } from '../hooks/useAuth';

function ProtectedAdmin() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <AdminLayout />;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  if (user) return <Navigate to="/" replace />;
  return children;
}

// The root URL is the entry point of the application.
// Guests must authenticate first; regular users see the public website,
// while admins go directly to the protected admin dashboard.
function HomeEntry() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  return <HomePage />;
}

function LoadingScreen() {
  return (
    <div className="wave-bg" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <div className="card text-center" style={{ minWidth: 280 }}>
        <div className="spinner" />
        <p className="text-muted">Loading…</p>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="wave-bg" style={{ minHeight: '100vh', paddingTop: 32 }}>
      <div className="page-container text-center" style={{ paddingTop: 80 }}>
        <div style={{ fontSize: '5rem', fontWeight: 700, color: '#14b8a6', fontFamily: 'var(--font-display)' }}>404</div>
        <h1 className="page-title">Page not found</h1>
        <p className="page-subtitle" style={{ margin: '0 auto 32px' }}>The page you're looking for doesn't exist or has been moved.</p>
        <a href="/" className="btn btn-primary">Go Home</a>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomeEntry />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ProductsPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/vacancies" element={<VacanciesPage />} />
        <Route path="/vacancies/:id" element={<VacancyDetailPage />} />
        <Route path="/tenders" element={<TendersPage />} />
        <Route path="/tenders/:id" element={<TenderDetailPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:id" element={<CourseDetailPage />} />
      </Route>

      <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />

      <Route path="/admin" element={<ProtectedAdmin />}>
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="courses" element={<AdminCourseList />} />
        <Route path="courses/:id" element={<AdminCourseEdit />} />
        <Route path="logs" element={<AdminSyncLogs />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="vacancies" element={<AdminVacancyListPage />} />
        <Route path="vacancies/create" element={<VacancyFormPage />} />
        <Route path="vacancies/:id/edit" element={<VacancyFormPage />} />
        <Route path="vacancies/:id/applicants" element={<ApplicantKanbanPage />} />
        <Route path="vacancies/:vacancyId/applicants/:applicantId" element={<ApplicantDetailPage />} />
        <Route path="tenders" element={<AdminTenderListPage />} />
        <Route path="tenders/create" element={<TenderFormPage />} />
        <Route path="tenders/:id/edit" element={<TenderFormPage />} />
        <Route path="tenders/:tenderId/proposals" element={<TenderProposalsPage />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
