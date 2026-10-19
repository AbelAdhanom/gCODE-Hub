import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import LoginPage from '../pages/auth/LoginPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import VerifyOtpPage from '../pages/auth/VerifyOtpPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminCourseList from '../pages/admin/AdminCourseList';
import AdminCourseEdit from '../pages/admin/AdminCourseEdit';
import ProductManagementPage from '../pages/admin/ProductManagementPage';
import ServiceManagementPage from '../pages/admin/ServiceManagementPage';
import AdminProductFormPage from '../pages/admin/AdminProductFormPage';
import ServiceFormPage from '../pages/admin/ServiceFormPage';
import AdminSyncLogs from '../pages/admin/AdminSyncLogs';
import AdminSettings from '../pages/admin/AdminSettings';
import AdminVacancyListPage from '../pages/admin/AdminVacancyListPage';
import InternshipManagementPage from '../pages/admin/InternshipManagementPage';
import ConsultationManagementPage from '../pages/admin/ConsultationManagementPage';
import ConsultationDetailPage from '../pages/admin/ConsultationDetailPage';
import ConsultationFormPage from '../pages/admin/ConsultationFormPage';
import ConsultationApplicationsPage from '../pages/admin/ConsultationApplicationsPage';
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
import ProductInquiriesPage from '../pages/admin/ProductInquiriesPage';
import TrainingApplicationsPage from '../pages/admin/TrainingApplicationsPage';
import AnalyticsDashboard from '../pages/admin/AnalyticsDashboard';
import AdminAuditLogs from '../pages/admin/AdminAuditLogs';
import AdminFaqListPage from '../pages/admin/AdminFaqListPage';
import AdminFaqFormPage from '../pages/admin/AdminFaqFormPage';
import AdminCommunicationsPage from '../pages/admin/AdminCommunicationsPage';
import AdminCommunicationDetailPage from '../pages/admin/AdminCommunicationDetailPage';
import AdminPartnershipListPage from '../pages/admin/AdminPartnershipListPage';
import AdminPartnershipDetailPage from '../pages/admin/AdminPartnershipDetailPage';
import AdminLayout from '../layouts/AdminLayout';
import { useAuth } from '../hooks/useAuth';

function ProtectedAdmin() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();
  
  if (loading && !isAuthenticated) return <LoadingScreen />;
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!isAdmin) return <Navigate to="/login" replace />;
  
  return <AdminLayout />;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  // For development, bypass loading screen for faster UX
  if (loading && !user) return <LoadingScreen />;
  if (user?.role === 'admin' || user?.role === 'staff') return <Navigate to="/dashboard" replace />;
  return children;
}

function LoadingScreen() {
  return (
    <div className="wave-bg" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <div className="card text-center" style={{ minWidth: 280 }}>
        <div className="spinner" />
        <p className="text-muted">Loading admin panel…</p>
        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '8px' }}>
          If this takes too long, please refresh the page
        </p>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/verify-otp" element={<VerifyOtpPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route element={<ProtectedAdmin />}>
        <Route path="/" element={<AdminDashboard />} />
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/courses" element={<AdminCourseList />} />
        <Route path="/courses/:id" element={<AdminCourseEdit />} />
        
        {/* Products Management */}
        <Route path="/products" element={<ProductManagementPage />} />
        <Route path="/products/create" element={<AdminProductFormPage />} />
        <Route path="/products/:id/edit" element={<AdminProductFormPage />} />
        <Route path="/products/inquiries" element={<ProductInquiriesPage />} />
        
        {/* Service Management */}
        <Route path="/services" element={<ServiceManagementPage />} />
        <Route path="/services/consultancy" element={<ServiceManagementPage />} />
        <Route path="/services/consultancy/requests" element={<ConsultationManagementPage />} />
        <Route path="/services/consultancy/applications" element={<ConsultationApplicationsPage />} />
        <Route path="/services/training" element={<ServiceManagementPage />} />
        <Route path="/services/training/applications" element={<TrainingApplicationsPage />} />
        <Route path="/services/create" element={<ServiceFormPage />} />
        <Route path="/services/:id/edit" element={<ServiceFormPage />} />
        
        <Route path="/logs" element={<AdminSyncLogs />} />
        <Route path="/settings" element={<AdminSettings />} />
        <Route path="/vacancies" element={<AdminVacancyListPage />} />
        <Route path="/internships" element={<InternshipManagementPage />} />
        <Route path="/vacancies/create" element={<VacancyFormPage />} />
        <Route path="/vacancies/:id" element={<VacancyFormPage />} />
        <Route path="/vacancies/:id/edit" element={<VacancyFormPage />} />
        <Route path="/internships/create" element={<VacancyFormPage />} />
        <Route path="/internships/:id" element={<VacancyFormPage />} />
        <Route path="/internships/:id/edit" element={<VacancyFormPage />} />
        <Route path="/vacancies/:vacancyId/applicants" element={<VacancyApplicantsPage />} />
        <Route path="/internships/:vacancyId/applicants" element={<VacancyApplicantsPage />} />
        <Route path="/vacancies/:vacancyId/applicants/:applicantId" element={<ApplicantDetailPage />} />
        
        {/* Consultation Routes (under Services) */}
        <Route path="/services/consultancy/requests/:id/edit" element={<ConsultationFormPage />} />
        <Route path="/services/consultancy/requests/:id" element={<ConsultationDetailPage />} />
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
        <Route path="/faqs" element={<AdminFaqListPage />} />
        <Route path="/faqs/create" element={<AdminFaqFormPage />} />
        <Route path="/faqs/:id/edit" element={<AdminFaqFormPage />} />
        <Route path="/communications" element={<AdminCommunicationsPage />} />
        <Route path="/communications/:id" element={<AdminCommunicationDetailPage />} />
        <Route path="/analytics" element={<AnalyticsDashboard />} />
        <Route path="/audit-logs" element={<AdminAuditLogs />} />
        <Route path="/partnerships" element={<AdminPartnershipListPage />} />
        <Route path="/partnerships/:id" element={<AdminPartnershipDetailPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
