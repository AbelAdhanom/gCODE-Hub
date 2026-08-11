import { Routes, Route } from 'react-router-dom';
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

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/vacancies" element={<VacanciesPage />} />
      <Route path="/vacancies/:id" element={<VacancyDetailPage />} />
      <Route path="/tenders" element={<TendersPage />} />
      <Route path="/tenders/:id" element={<TenderDetailPage />} />
      <Route path="/courses" element={<CoursesPage />} />
      <Route path="/courses/:id" element={<CourseDetailPage />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/courses" element={<AdminCourseList />} />
      <Route path="/admin/courses/:id" element={<AdminCourseEdit />} />
      <Route path="/admin/logs" element={<AdminSyncLogs />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function NotFound() {
  return (
    <div className="wave-bg" style={{ paddingTop: 68 }}>
      <div className="page-container" style={{ textAlign: 'center', paddingTop: 80 }}>
        <div style={{ fontSize: '5rem', fontWeight: 700, color: 'var(--teal-300)', fontFamily: 'var(--font-display)' }}>404</div>
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--teal-900)', marginBottom: 12 }}>Page not found</h1>
        <p style={{ color: 'var(--slate-500)', marginBottom: 32 }}>The page you're looking for doesn't exist or has been moved.</p>
        <a href="/" className="btn btn-primary">Go Home</a>
      </div>
    </div>
  );
}
