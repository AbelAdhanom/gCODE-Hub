import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminCourseList from '../pages/admin/AdminCourseList';
import AdminCourseEdit from '../pages/admin/AdminCourseEdit';
import AdminProductListPage from '../pages/admin/AdminProductListPage';
import AdminProductFormPage from '../pages/admin/AdminProductFormPage';
import AdminSyncLogs from '../pages/admin/AdminSyncLogs';
import AdminSettings from '../pages/admin/AdminSettings';
import AdminVacancyListPage from '../pages/admin/AdminVacancyListPage';
import InternshipManagementPage from '../pages/admin/InternshipManagementPage';
import ConsultationManagementPage from '../pages/admin/ConsultationManagementPage';
import ConsultationDetailPage from '../pages/admin/ConsultationDetailPage';
import ConsultationFormPage from '../pages/admin/ConsultationFormPage';
import VacancyFormPage from '../pages/admin/VacancyFormPage';
import VacancyApplicantsPage from '../pages/admin/VacancyApplicantsPage';
import ApplicantKanbanPage from '../pages/admin/ApplicantKanbanPage';
import ApplicantDetailPage from '../pages/admin/ApplicantDetailPage';
import AdminTenderListPage from '../pages/admin/AdminTenderListPage';
import TenderFormPage from '../pages/admin/TenderFormPage';
import TenderProposalsPage from '../pages/admin/TenderProposalsPage';
import EventManagementPage from '../pages/admin/EventManagementPage';
import EventFormPage from '../pages/admin/EventFormPage';
import EventDetailPage from '../pages/admin/EventDetailPage';
import NewsManagementPage from '../pages/admin/NewsManagementPage';
import NewsFormPage from '../pages/admin/NewsFormPage';
import NewsDetailPage from '../pages/admin/NewsDetailPage';
import AdminLayout from '../layouts/AdminLayout';
import { useAuth } from '../hooks/useAuth';

function ProtectedAdmin() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) return <Navigate to="/login" replace />;
  return <AdminLayout />;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user?.role === 'admin') return <Navigate to="/dashboard" replace />;
  return children;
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

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />

      <Route element={<ProtectedAdmin />}>
        <Route path="/" element={<AdminDashboard />} />
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/courses" element={<AdminCourseList />} />
        <Route path="/courses/:id" element={<AdminCourseEdit />} />
        <Route path="/products-services" element={<AdminProductListPage />} />
        <Route path="/products-services/create" element={<AdminProductFormPage />} />
        <Route path="/products-services/:id/edit" element={<AdminProductFormPage />} />
        <Route path="/logs" element={<AdminSyncLogs />} />
        <Route path="/settings" element={<AdminSettings />} />
        <Route path="/vacancies" element={<AdminVacancyListPage />} />
        <Route path="/internships" element={<InternshipManagementPage />} />
        <Route path="/consultations" element={<ConsultationManagementPage />} />
        <Route path="/consultations/create" element={<ConsultationFormPage />} />
        <Route path="/consultations/:id/edit" element={<ConsultationFormPage />} />
        <Route path="/consultations/:id" element={<ConsultationDetailPage />} />
        <Route path="/vacancies/create" element={<VacancyFormPage />} />
        <Route path="/vacancies/:id/edit" element={<VacancyFormPage />} />
        <Route path="/vacancies/:vacancyId/applicants" element={<VacancyApplicantsPage />} />
        <Route path="/internships/:vacancyId/applicants" element={<VacancyApplicantsPage />} />
        <Route path="/vacancies/:vacancyId/applicants/:applicantId" element={<ApplicantDetailPage />} />
        <Route path="/tenders" element={<AdminTenderListPage />} />
        <Route path="/tenders/create" element={<TenderFormPage />} />
        <Route path="/tenders/:id/edit" element={<TenderFormPage />} />
        <Route path="/tenders/:tenderId/bidders" element={<TenderProposalsPage />} />
        <Route path="/tenders/:tenderId/proposals" element={<TenderProposalsPage />} />
        <Route path="/events" element={<EventManagementPage />} />
        <Route path="/events/create" element={<EventFormPage />} />
        <Route path="/events/:id/edit" element={<EventFormPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/news" element={<NewsManagementPage />} />
        <Route path="/news/create" element={<NewsFormPage />} />
        <Route path="/news/:id/edit" element={<NewsFormPage />} />
        <Route path="/news/:id" element={<NewsDetailPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
