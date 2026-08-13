import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Activity, BookOpen, LayoutDashboard, LogOut, Settings, Menu, X, Briefcase, FileText } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import logo from '../assets/gcode-hub-logo.png';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/vacancies', label: 'Vacancies Management', icon: Briefcase },
  { to: '/admin/tenders', label: 'Tenders Management', icon: FileText },
  { to: '/admin/logs', label: 'Sync Logs', icon: Activity },
  { to: '/admin/settings', label: 'Account Settings', icon: Settings },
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
          <div className="admin-brand__icon"><img src={logo} alt="gCODE-Hub logo" /></div>
          <span>gCODE<span>-Hub</span></span>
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
          <div>
            <span className="badge badge-teal">Admin Portal</span>
            <span className="admin-topbar__label">Secure administration</span>
          </div>
          <div className="admin-topbar-actions">
            <NavLink to="/admin/settings" className="admin-profile-link">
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
