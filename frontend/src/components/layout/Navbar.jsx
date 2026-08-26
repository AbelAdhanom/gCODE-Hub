import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, Bell } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { isNetworkError, publicApi } from '../../services/publicApi';
import logo from '../../assets/gcode-hub-logo.png';

function useUnreadCount() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!user) { setCount(0); return undefined; }
    let active = true;
    const key = `gcode-sprint3-notifications:${String(user.email || 'user').toLowerCase()}`;
    const local = () => { try { const items = JSON.parse(localStorage.getItem(key) || '[]'); if (active) setCount(items.filter(item => !item.read).length); } catch { if (active) setCount(0); } };
    const load = async () => { try { const items = await publicApi.getNotifications(); if (active) { setCount(items.filter(item => !item.read).length); localStorage.setItem(key, JSON.stringify(items)); } } catch (err) { if (isNetworkError(err)) local(); } };
    local(); load();
    const onUpdate = event => { if (typeof event.detail?.unread === 'number') setCount(event.detail.unread); else load(); };
    window.addEventListener('gcode:notifications-updated', onUpdate);
    return () => { active = false; window.removeEventListener('gcode:notifications-updated', onUpdate); };
  }, [user?.email]);
  return count;
}

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  {
    label: 'Services', to: '/services',
    children: [
      { label: 'All Services', to: '/services' },
      { label: 'Consultancy', to: '/services?cat=consultancy' },
      { label: 'Training', to: '/services?cat=training' },
    ],
  },
  { label: 'Products', to: '/products' },
  { label: 'Vacancies', to: '/vacancies' },
  { label: 'Tenders', to: '/tenders' },
  { label: 'Courses', to: '/courses' },
  { label: 'Internships', to: '/internships' },
  { label: 'Consultations', to: '/consultations' },
  { label: 'Events', to: '/events' },
  { label: 'News', to: '/news' },
  {
    label: 'My Area', to: '/my-applications',
    children: [
      { label: 'My Applications', to: '/my-applications' },
      { label: 'My Consultations', to: '/my-consultations' },
      { label: 'Notifications', to: '/notifications' },
      { label: 'Communication', to: '/communication' },
    ],
  },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdown, setDropdown] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const unread = useUnreadCount();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDropdown(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <>
      <nav
        className="public-navbar"
        style={{
          background: '#030359',
          boxShadow: scrolled ? '0 8px 28px rgba(3,3,89,0.22)' : '0 4px 18px rgba(3,3,89,0.16)',
          borderBottom: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <div className="public-navbar__inner">
          <Link to="/" className="public-brand" aria-label="gCODE-Hub home">
            <span className="public-brand__icon">
              <img src={logo} alt="gCODE-Hub logo" />
            </span>
            <span>gCODE<span>-Hub</span></span>
          </Link>

          <div className="public-nav-desktop">
            {navLinks.map(link => (
              <div
                key={link.to}
                className="public-nav-item"
                onMouseEnter={() => link.children && setDropdown(link.to)}
                onMouseLeave={() => setDropdown(null)}
              >
                <NavLink to={link.to} end={link.to === '/'} className="public-nav-link">
                  {link.label}
                  {link.children && (
                    <ChevronDown size={13} className={dropdown === link.to ? 'rotate-180' : ''} />
                  )}
                </NavLink>
                {link.children && dropdown === link.to && (
                  <div className="public-dropdown">
                    {link.children.map(child => (
                      <Link key={child.to} to={child.to} className="public-dropdown__item">
                        <span />
                        {child.to === '/notifications' && <Bell size={15} aria-hidden="true" />}
                        {child.label}
                        {child.to === '/notifications' && unread > 0 && <span className="s3-badge">{unread}</span>}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <button
            className="public-menu-btn"
            onClick={() => setOpen(v => !v)}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            type="button"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {open && <div className="public-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside
        className={`public-drawer ${open ? 'open' : ''}`}
        aria-hidden={!open}
        aria-label="Mobile navigation"
      >
        <div className="public-drawer__head">
          <Link to="/" onClick={() => setOpen(false)} className="public-drawer__brand">
            <span className="public-drawer__brand-mark">
              <img src={logo} alt="" />
            </span>
            <span>gCODE<span>-Hub</span></span>
          </Link>
          <button onClick={() => setOpen(false)} aria-label="Close navigation" type="button">
            <X size={22} />
          </button>
        </div>

        <nav className="public-drawer__links">
          {navLinks.map(link => (
            <div key={link.to} className="public-drawer__group">
              <NavLink
                to={link.to}
                end={link.to === '/'}
                onClick={() => !link.children && setOpen(false)}
                className="public-drawer__link"
              >
                <span>{link.label}</span>
                {link.children && <ChevronDown size={16} aria-hidden="true" />}
              </NavLink>

              {link.children && (
                <div className="public-drawer__sublinks">
                  {link.children.map(child => (
                    <NavLink
                      key={child.to}
                      to={child.to}
                      onClick={() => setOpen(false)}
                      className="public-drawer__sublink"
                    >
                      <span className="public-drawer__sublink-label">{child.to === '/notifications' && <Bell size={16} aria-hidden="true" />}{child.label}</span>
                      {child.to === '/notifications' && unread > 0 && <span className="s3-badge">{unread}</span>}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
