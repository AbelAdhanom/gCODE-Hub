import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Activity, BookOpen, LayoutDashboard, LogOut, Settings, Menu, X, Briefcase, FileText, Package, GraduationCap, MessageSquare, CalendarDays, Newspaper } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

// Logo URL - served from public folder or external CDN
const logo = '/gcode-hub-logo.png';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/products-services', label: 'Products & Services', icon: Package },
  { to: '/vacancies', label: 'Vacancies Management', icon: Briefcase },
  { to: '/internships', label: 'Internship Management', icon: GraduationCap },
  { to: '/consultations', label: 'Consultations Management', icon: MessageSquare },
  { to: '/tenders', label: 'Tenders Management', icon: FileText },
  { to: '/events', label: 'Events Management', icon: CalendarDays },
  { to: '/news', label: 'News Management', icon: Newspaper },
  { to: '/logs', label: 'Sync Logs', icon: Activity },
  { to: '/settings', label: 'Account Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className={`admin-shell ${sidebarOpen ? 'admin-sidebar-open' : ''}`}>
      <button
        type="button"
        className="admin-mobile-toggle"
        aria-label={sidebarOpen ? 'Close admin navigation' : 'Open admin navigation'}
        aria-expanded={sidebarOpen}
        onClick={() => setSidebarOpen(open => !open)}
      >
        {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          aria-label="Close admin navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <img src={logo} alt="gCODE-Hub" className="admin-brand__logo" />
          <div>
            <strong>gCODE<span>-Hub</span></strong>
            <small>Admin</small>
          </div>
        </div>

        <div className="admin-user">
          <div className="admin-avatar">{(user?.name || 'A').charAt(0).toUpperCase()}</div>
          <div>
            <strong>{user?.name || 'Administrator'}</strong>
            <small>{user?.email}</small>
          </div>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setSidebarOpen(false)} className={({ isActive }) => `admin-nav__link ${isActive ? 'active' : ''}`}>
              <Icon size={18} /> <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div className="admin-topbar__info">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="badge badge-orange">Admin Portal</span>
              <span className="admin-topbar__divider">•</span>
              <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>Secure Administration</span>
            </div>
            <p style={{ margin: '8px 0 0 0', fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 6 }}>
              📊 Dashboard Overview • 🔒 Restricted Access
            </p>
          </div>
          <div className="admin-topbar-actions">
            <NavLink to="/settings" className="admin-profile-link">
              <Settings size={16} /> Settings
            </NavLink>
            <button className="admin-profile-link" onClick={handleLogout}>
              <LogOut size={16} /> Log out
            </button>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
