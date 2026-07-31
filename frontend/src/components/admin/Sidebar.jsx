import { NavLink, Link } from 'react-router-dom';
import { ADMIN_NAV_SECTIONS } from '../../constants/adminNav';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';
import { hasRole } from '../../constants/roles';
import { classNames } from '../../utils/helpers';

const ICONS = {
  dashboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </svg>
  ),
  users: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="8" r="3.25" />
      <path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
      <circle cx="17" cy="8.5" r="2.5" />
      <path d="M15.5 14.2c2.4.3 4 2 4 4.8" />
    </svg>
  ),
  reports: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 19.5V4.5A1.5 1.5 0 0 1 6.5 3h8l4 4v12.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5Z" />
      <path d="M9 13.5v3M12.5 11v5.5M16 9v7.5" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="3.25" />
      <path d="M12 2.5v2.4M12 19.1v2.4M4.2 6.3l1.7 1.7M18.1 16l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.2 17.7l1.7-1.7M18.1 8l1.7-1.7" />
    </svg>
  ),
  courses: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" />
      <path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20" />
      <path d="M9 8.5h6M9 12h4" strokeLinecap="round" />
    </svg>
  ),
};

export default function Sidebar({ collapsed, onNavigate }) {
  const { user } = useAuth();
  const sections = ADMIN_NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.roles || hasRole(user, ...item.roles)),
  })).filter((section) => section.items.length > 0);

  return (
    <aside className={classNames('admin-sidebar', collapsed && 'admin-sidebar--collapsed')}>
      <Link to={ROUTES.ADMIN_DASHBOARD} className="admin-sidebar__brand">
        <span className="admin-sidebar__logo" aria-hidden="true">◆</span>
        <span className="admin-sidebar__brand-text">gCODE-HUB Admin</span>
      </Link>

      <nav className="admin-sidebar__nav" aria-label="Admin">
        {sections.map((section) => (
          <div className="admin-sidebar__section" key={section.label}>
            <p className="admin-sidebar__section-label">{section.label}</p>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  classNames(
                    'admin-sidebar__link',
                    isActive && 'admin-sidebar__link--active',
                    item.comingSoon && 'admin-sidebar__link--soon'
                  )
                }
                title={item.comingSoon ? `${item.label} — coming soon` : item.label}
              >
                <span className="admin-sidebar__icon" aria-hidden="true">
                  {ICONS[item.icon]}
                </span>
                <span className="admin-sidebar__label">{item.label}</span>
                {item.comingSoon && <span className="admin-sidebar__badge">Soon</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}
