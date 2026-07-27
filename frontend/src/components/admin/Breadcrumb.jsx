import { Link, useLocation } from 'react-router-dom';
import { ADMIN_BREADCRUMB_LABELS } from '../../constants/adminNav';

export default function Breadcrumb() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean); // e.g. ['admin', 'users']

  const crumbs = segments.map((segment, index) => {
    const path = '/' + segments.slice(0, index + 1).join('/');
    const label = ADMIN_BREADCRUMB_LABELS[segment] || segment;
    return { path, label, isLast: index === segments.length - 1 };
  });

  return (
    <nav className="admin-breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li>
          <Link to="/admin">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 11.5 12 4l8 7.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M6 10v9.5h12V10" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </li>
        {crumbs.map((crumb) => (
          <li key={crumb.path}>
            <span className="admin-breadcrumb__sep" aria-hidden="true">/</span>
            {crumb.isLast ? (
              <span className="admin-breadcrumb__current" aria-current="page">
                {crumb.label}
              </span>
            ) : (
              <Link to={crumb.path}>{crumb.label}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
