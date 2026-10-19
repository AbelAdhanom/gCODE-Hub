import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HomePage from '../pages/home/HomePage';
import AboutPage from '../pages/home/AboutPage';
import ServicesPage from '../pages/services/ServicesPage';
import ServiceDetailPage from '../pages/services/ServiceDetailPage';
import TrainingApplicationPage from '../pages/services/TrainingApplicationPage';
import ConsultancyServiceDetailPage from '../pages/services/ConsultancyServiceDetailPage';
import ConsultancyServiceApplicationPage from '../pages/services/ConsultancyServiceApplicationPage';
import ProductsPage from '../pages/products/ProductsPage';
import ProductDetailPage from '../pages/products/ProductDetailPage';
import VacanciesPage from '../pages/vacancies/VacanciesPage';
import VacancyDetailPage from '../pages/vacancies/VacancyDetailPage';
import TendersPage from '../pages/tenders/TendersPage';
import TenderDetailPage from '../pages/tenders/TenderDetailPage';
import CoursesPage from '../pages/courses/CoursesPage';
import CourseDetailPage from '../pages/courses/CourseDetailPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import VerifyOtpPage from '../pages/auth/VerifyOtpPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';
import PublicLayout from '../layouts/PublicLayout';
import { useAuth } from '../hooks/useAuth';
import { MyApplicationsPage, ConsultationsPage, ConsultationDetailsPage, ConsultationBookingPage, EventsPage, EventDetailsPage, EventRegistrationPage, NewsPage, NewsDetailsPage, NotificationsPage, CommunicationPage } from '../pages/Sprint3PublicPages';
import InternshipsPage from '../pages/internships/InternshipsPage';
import InternshipApplicationPage from '../pages/internships/InternshipApplicationPage';
import MyConsultationsPage from '../pages/MyConsultationsPage';
import ConsultationFormPage from '../pages/ConsultationFormPage';
import ConsultationDetailPage from '../pages/ConsultationDetailPage';
import ConsultationEditPage from '../pages/ConsultationEditPage';
import ConsultationDetailPageNew from '../pages/consultations/ConsultationDetailPage';
import ConsultationApplicationPage from '../pages/consultations/ConsultationApplicationPage';
import MyCommunicationsPage from '../pages/communications/MyCommunicationsPage';
import CommunicationThreadPage from '../pages/communications/CommunicationThreadPage';
import PartnershipRequestPage from '../pages/partnerships/PartnershipRequestPage';


function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to="/" replace />;
  return children;
}

// The root URL is the entry point of the application.
// Guests can explore the public website without authentication.
function HomeEntry() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return <HomePage />;
}

function LoadingScreen() {
  const { t } = useTranslation();
  return (
    <div className="wave-bg" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <div className="card text-center" style={{ minWidth: 280 }}>
        <div className="spinner" />
        <p className="text-muted">{t('common.loading')}</p>
      </div>
    </div>
  );
}

function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="wave-bg" style={{ minHeight: '100vh', paddingTop: 32 }}>
      <div className="page-container text-center" style={{ paddingTop: 80 }}>
        <div style={{ fontSize: '5rem', fontWeight: 700, color: '#14b8a6', fontFamily: 'var(--font-display)' }}>404</div>
        <h1 className="page-title">{t('common.pageNotFound')}</h1>
        <p className="page-subtitle" style={{ margin: '0 auto 32px' }}>{t('common.pageNotFoundText')}</p>
        <a href="/" className="btn btn-primary">{t('common.goHome')}</a>
      </div>
    </div>
  );
}

import FaqPage from '../pages/home/FaqPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomeEntry />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/faqs" element={<FaqPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServiceDetailPage />} />
        <Route path="/services/:slug/apply" element={<TrainingApplicationPage />} />
        <Route path="/services/:slug/consultancy" element={<ConsultancyServiceDetailPage />} />
        <Route path="/services/:slug/consultancy-apply" element={<ConsultancyServiceApplicationPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/vacancies" element={<VacanciesPage />} />
        <Route path="/vacancies/:id" element={<VacancyDetailPage />} />
        <Route path="/tenders" element={<TendersPage />} />
        <Route path="/tenders/:id" element={<TenderDetailPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:id" element={<CourseDetailPage />} />
        <Route path="/internships" element={<InternshipsPage />} />
        <Route path="/internships/:id" element={<InternshipApplicationPage />} />
        <Route path="/internships/:id/apply" element={<InternshipApplicationPage />} />
        <Route path="/my-applications" element={<RequireAuth><MyApplicationsPage /></RequireAuth>} />
        <Route path="/consultations" element={<ConsultationsPage />} />
        <Route path="/consultations/:id" element={<ConsultationDetailPageNew />} />
        <Route path="/consultations/:id/apply" element={<ConsultationApplicationPage />} />
        <Route path="/consultations/:id/book" element={<ConsultationBookingPage />} />
        <Route path="/my-consultations" element={<RequireAuth><MyConsultationsPage /></RequireAuth>} />
        <Route path="/consultations/create" element={<RequireAuth><ConsultationFormPage /></RequireAuth>} />
        <Route path="/consultations/:id/view" element={<RequireAuth><ConsultationDetailPage /></RequireAuth>} />
        <Route path="/consultations/:id/edit" element={<RequireAuth><ConsultationEditPage /></RequireAuth>} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailsPage />} />
        <Route path="/events/:id/register" element={<EventRegistrationPage />} />
        <Route path="/events/:id/book" element={<EventRegistrationPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:id" element={<NewsDetailsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/communication" element={<CommunicationPage />} />
        <Route path="/my-communications" element={<RequireAuth><MyCommunicationsPage /></RequireAuth>} />
        <Route path="/my-communications/:id" element={<RequireAuth><CommunicationThreadPage /></RequireAuth>} />
        <Route path="/partnerships/request" element={<PartnershipRequestPage />} />
      </Route>

      <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/verify-otp" element={<VerifyOtpPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Admin panel is now a separate application - redirect to admin portal */}
      <Route path="/admin" element={<Navigate to={(import.meta.env.VITE_ADMIN_URL) || 'http://localhost:5174'} replace />} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
