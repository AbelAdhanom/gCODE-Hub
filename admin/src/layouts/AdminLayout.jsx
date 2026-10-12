import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Activity, BookOpen, LayoutDashboard, Settings, Menu, X, Briefcase, FileText, Package, GraduationCap, CalendarDays, Newspaper, ChevronRight, BarChart3, ShieldAlert, MessageSquare, MessageCircle, Handshake } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import AdminHeader from '../components/admin/AdminHeader';
import { useTranslation } from 'react-i18next';

// Logo URL - served from public folder or external CDN
const logo = '/gcode-hub-logo.png';

const links = [
  { to: '/', tKey: 'dashboard', icon: LayoutDashboard, end: true },
  { to: '/courses', tKey: 'courses', icon: BookOpen },
  { to: '/products', tKey: 'products', icon: Package },
  { 
    to: '/services', 
    tKey: 'services', 
    icon: Briefcase,
    children: [
      { to: '/services/consultancy', tKey: 'consultancy' },
      { to: '/services/training', tKey: 'training' },
    ]
  },
  { to: '/partnerships', tKey: 'partnerships', icon: Handshake },
  { to: '/vacancies', tKey: 'vacancies', icon: FileText },
  { to: '/internships', tKey: 'internships', icon: GraduationCap },
  { to: '/tenders', tKey: 'tenders', icon: FileText },
  { to: '/events', tKey: 'events', icon: CalendarDays },
  { to: '/news', tKey: 'news', icon: Newspaper },
  { to: '/faqs', tKey: 'faqs', icon: MessageSquare },
  { to: '/communications', tKey: 'communications', icon: MessageCircle },
  { to: '/logs', tKey: 'syncLogs', icon: Activity },
  { to: '/analytics', tKey: 'analytics', icon: BarChart3, end: true },
  { to: '/audit-logs', tKey: 'auditLogs', icon: ShieldAlert, end: true },
  { to: '/settings', tKey: 'settings', icon: Settings },
];

export default function AdminLayout() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState({});

  // Auto-expand Service Management when on service-related pages
  useEffect(() => {
    if (location.pathname.startsWith('/services')) {
      setExpandedMenus(prev => ({ ...prev, '/services': true }));
    }
  }, [location.pathname]);

  const toggleMenu = (to) => {
    setExpandedMenus(prev => ({
      ...prev,
      [to]: !prev[to]
    }));
  };

  const isMenuActive = (to) => {
    if (location.pathname === to) return true;
    // For service management, check if current path starts with /services
    if (to === '/services' && location.pathname.startsWith('/services')) return true;
    return location.pathname.startsWith(to + '/');
  };

  return (
    <div className={`admin-shell ${sidebarOpen ? 'admin-sidebar-open' : ''} ${sidebarCollapsed ? 'admin-sidebar-collapsed' : ''}`}>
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
        <div className="admin-sidebar__header">
          <div className="admin-brand">
            <img src={logo} alt="gCODE-Hub" className="admin-brand__logo" />
            <div className="admin-brand-text">
              <strong>gCODE<span>-Hub</span></strong>
              <small>Admin</small>
            </div>
          </div>
          <button
            type="button"
            className="admin-sidebar__collapse-btn"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            <ChevronRight size={20} style={{ transform: sidebarCollapsed ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {links.map(({ to, tKey, icon: Icon, end, children }) => (
            <div key={to}>
              <NavLink 
                to={to} 
                end={end} 
                onClick={(e) => {
                  if (children) {
                    e.preventDefault();
                    toggleMenu(to);
                  } else {
                    setSidebarOpen(false);
                  }
                }} 
                className={({ isActive }) => `admin-nav__link ${isActive || isMenuActive(to) ? 'active' : ''}`}
              >
                <Icon size={18} /> 
                <span>{t(`admin.sidebar.${tKey}`)}</span>
                {children && (
                  <ChevronRight 
                    size={14} 
                    style={{ 
                      marginLeft: 'auto', 
                      transition: 'transform 0.2s',
                      transform: expandedMenus[to] ? 'rotate(90deg)' : 'rotate(0deg)'
                    }} 
                  />
                )}
              </NavLink>
              
              {children && expandedMenus[to] && (
                <div className="admin-nav__submenu">
                  {children.map(child => (
                    <NavLink
                      key={child.to}
                      to={child.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) => `admin-nav__submenu-link ${isActive ? 'active' : ''}`}
                    >
                      {t(`admin.sidebar.${child.tKey}`)}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>

      <main className="admin-main">
        <AdminHeader />
        <Outlet />
      </main>
    </div>
  );
}
