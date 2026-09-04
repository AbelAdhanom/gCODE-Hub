import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, Bell, Clock3, Globe } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../context/LanguageContext';
import { isNetworkError, publicApi } from '../../services/publicApi';
import logo from '../../assets/gcode-hub-logo.png';

function notificationStorageKey(user) {
  return `gcode-sprint3-notifications:${String(user?.email || 'user').toLowerCase()}`;
}

function readLocalNotifications(user) {
  try {
    return JSON.parse(localStorage.getItem(notificationStorageKey(user)) || '[]');
  } catch {
    return [];
  }
}

function useNotifications() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(Boolean(user));

  useEffect(() => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return undefined;
    }

    let active = true;
    const key = notificationStorageKey(user);

    const local = () => {
      if (active) setItems(readLocalNotifications(user));
    };

    const load = async () => {
      setLoading(true);
      try {
        const next = await publicApi.getNotifications();
        if (!active) return;
        setItems(next);
        localStorage.setItem(key, JSON.stringify(next));
      } catch (err) {
        console.error('Failed to load notifications:', err);
        // Handle both network errors and auth errors (401)
        if (isNetworkError(err) || err.message?.includes('Unauthorized') || err.message?.includes('401')) {
          local();
        } else if (active) {
          setItems([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    local();
    load();

    const onUpdate = event => {
      if (typeof event.detail?.unread === 'number') {
        setItems(current => current.map(item => ({ ...item })));
      }
      load();
    };

    window.addEventListener('gcode:notifications-updated', onUpdate);
    return () => {
      active = false;
      window.removeEventListener('gcode:notifications-updated', onUpdate);
    };
  }, [user?.email]);

  return { items, loading, user };
}

function NavLinks({ t }) {
  return [
    { label: t('nav.home'), to: '/' },
    { label: t('nav.about'), to: '/about' },
    {
      label: t('nav.services'), to: '/services',
      children: [
        { label: t('nav.allServices'), to: '/services' },
        { label: t('nav.training'), to: '/services?cat=training' },
        { label: t('nav.consultations'), to: '/services?cat=consultations' },
      ],
    },
    { label: t('nav.products'), to: '/products' },
    { label: t('nav.vacancies'), to: '/vacancies' },
    { label: t('nav.tenders'), to: '/tenders' },
    { label: t('nav.courses'), to: '/courses' },
    { label: t('nav.internships'), to: '/internships' },
    {
      label: t('nav.events'), to: '/events',
      children: [
        { label: t('nav.allEvents'), to: '/events' },
        { label: t('nav.news'), to: '/news' },
      ],
    },
  ];
}

function formatNotificationDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function NotificationDropdown({ items, loading, onClose, t }) {
  const latest = items.slice(0, 5);
  const unread = items.filter(item => !item.read).length;

  return (
    <div
      className="public-notification-dropdown"
      role="dialog"
      aria-label="Notifications"
      onClick={event => event.stopPropagation()}
    >
      <div className="public-notification-dropdown__head">
        <div>
          <strong>{t('nav.notifications')}</strong>
          <span>{unread ? `${unread} ${t('nav.unread')}` : t('nav.allCaughtUp')}</span>
        </div>
        <Bell size={18} aria-hidden="true" />
      </div>

      <div className="public-notification-dropdown__list">
        {loading && !items.length ? (
          <div className="public-notification-dropdown__state">{t('nav.loadingNotifications')}</div>
        ) : latest.length ? (
          latest.map(item => (
            <Link
              key={item.id}
              to="/notifications"
              className={`public-notification-dropdown__item ${item.read ? '' : 'is-unread'}`}
              onClick={onClose}
            >
              <span className="public-notification-dropdown__dot" aria-hidden="true" />
              <span className="public-notification-dropdown__content">
                <strong>{item.title || t('nav.notifications')}</strong>
                <span>{item.message || 'You have a new update.'}</span>
                <small><Clock3 size={12} aria-hidden="true" /> {formatNotificationDate(item.date || item.createdAt)}</small>
              </span>
            </Link>
          ))
        ) : (
          <div className="public-notification-dropdown__state">{t('nav.noNotifications')}</div>
        )}
      </div>

      <Link to="/notifications" className="public-notification-dropdown__footer" onClick={onClose}>
        {t('nav.viewAllNotifications')}
      </Link>
    </div>
  );
}

function LanguageDropdown({ isOpen, onClose, currentLanguage, onLanguageChange, t }) {
  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'am', name: 'አማርኛ', flag: '🇪🇹' },
  ];

  return (
    <div
      className={`public-language-dropdown ${isOpen ? 'open' : ''}`}
      role="dialog"
      aria-label={t('nav.language')}
      onClick={event => event.stopPropagation()}
    >
      <div className="public-language-dropdown__list">
        {languages.map(lang => (
          <button
            key={lang.code}
            type="button"
            className={`public-language-dropdown__item ${currentLanguage === lang.code ? 'active' : ''}`}
            onClick={() => {
              onLanguageChange(lang.code);
              onClose();
            }}
          >
            <span className="public-language-dropdown__flag">{lang.flag}</span>
            <span className="public-language-dropdown__name">{lang.name}</span>
            {currentLanguage === lang.code && <span className="public-language-dropdown__check">✓</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdown, setDropdown] = useState(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const notificationRef = useRef(null);
  const languageRef = useRef(null);
  const notificationCloseTimer = useRef(null);
  const { logout } = useAuth();
  const { language, changeLanguage, t } = useLanguage();
  const { items: notifications, loading: notificationsLoading, user } = useNotifications();
  const unread = notifications.filter(item => !item.read).length;
  const navLinks = NavLinks({ t });

  // Sync local language state with context
  useEffect(() => {
    // This ensures the dropdown reflects the current language from context
  }, [language]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDropdown(null);
    setNotificationsOpen(false);
    setLanguageOpen(false);
    if (notificationCloseTimer.current) {
      window.clearTimeout(notificationCloseTimer.current);
      notificationCloseTimer.current = null;
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onPointerDown = event => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (languageRef.current && !languageRef.current.contains(event.target)) {
        setLanguageOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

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
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) => `public-nav-link ${isActive || (link.to === '/services' && new URLSearchParams(location.search).get('cat') === 'consultations') ? 'active' : ''}`}
                >
                  {link.label}
                  {link.children && <ChevronDown size={13} className={dropdown === link.to ? 'rotate-180' : ''} />}
                </NavLink>
                {link.children && dropdown === link.to && (
                  <div className="public-dropdown">
                    {link.children.map(child => (
                      <Link key={child.to} to={child.to} className="public-dropdown__item">
                        <span className="public-dropdown__dot" aria-hidden="true" />
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="public-navbar__actions">
            <div
              ref={languageRef}
              className="public-language-item"
              onMouseEnter={() => setLanguageOpen(true)}
              onMouseLeave={() => setLanguageOpen(false)}
            >
              <button
                type="button"
                className={`public-language-trigger ${languageOpen ? 'is-open' : ''}`}
                aria-label={t('nav.language')}
                aria-expanded={languageOpen}
                aria-haspopup="dialog"
                onClick={() => setLanguageOpen(v => !v)}
              >
                <Globe size={19} strokeWidth={2.1} aria-hidden="true" />
                <span className="public-language-current">{language === 'am' ? 'አማርኛ' : 'EN'}</span>
              </button>
              <LanguageDropdown
                isOpen={languageOpen}
                onClose={() => setLanguageOpen(false)}
                currentLanguage={language}
                onLanguageChange={changeLanguage}
                t={t}
              />
            </div>

            <div
              ref={notificationRef}
              className="public-notification-item"
              onMouseEnter={() => {
                if (notificationCloseTimer.current) {
                  window.clearTimeout(notificationCloseTimer.current);
                  notificationCloseTimer.current = null;
                }
                setNotificationsOpen(true);
              }}
              onMouseLeave={() => {
                if (notificationCloseTimer.current) window.clearTimeout(notificationCloseTimer.current);
                notificationCloseTimer.current = window.setTimeout(() => {
                  setNotificationsOpen(false);
                  notificationCloseTimer.current = null;
                }, 180);
              }}
            >
              <button
                type="button"
                className={`public-notification-trigger ${notificationsOpen || location.pathname === '/notifications' ? 'is-open' : ''}`}
                aria-label={`${t('nav.notifications')}${unread ? `, ${unread} ${t('nav.unread')}` : ''}`}
                aria-expanded={notificationsOpen}
                aria-haspopup="dialog"
                onClick={() => {
                  setNotificationsOpen(false);
                  navigate('/notifications');
                }}
              >
                <Bell size={19} strokeWidth={2.1} aria-hidden="true" />
                {unread > 0 && <span className="public-notification-badge" aria-label={`${unread} ${t('nav.unread')} ${t('nav.notifications')}`}>{unread > 99 ? '99+' : unread}</span>}
              </button>
              {notificationsOpen && (
                <NotificationDropdown
                  items={notifications}
                  loading={notificationsLoading}
                  onClose={() => setNotificationsOpen(false)}
                  t={t}
                />
              )}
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
        </div>
      </nav>

      {open && <div className="public-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside className={`public-drawer ${open ? 'open' : ''}`} aria-hidden={!open} aria-label="Mobile navigation">
        <div className="public-drawer__head">
          <Link to="/" onClick={() => setOpen(false)} className="public-drawer__brand">
            <span className="public-drawer__brand-mark"><img src={logo} alt="" /></span>
            <span>gCODE<span>-Hub</span></span>
          </Link>
          <button onClick={() => setOpen(false)} aria-label="Close navigation" type="button"><X size={22} /></button>
        </div>

        <nav className="public-drawer__links">
          {navLinks.map(link => (
            <div key={link.to} className="public-drawer__group">
              <NavLink
                to={link.to}
                end={link.to === '/'}
                onClick={() => !link.children && setOpen(false)}
                className={({ isActive }) => `public-drawer__link ${isActive || (link.to === '/services' && new URLSearchParams(location.search).get('cat') === 'consultations') ? 'active' : ''}`}
              >
                <span>{link.label}</span>
                {link.children && <ChevronDown size={16} aria-hidden="true" />}
              </NavLink>
              {link.children && (
                <div className="public-drawer__sublinks">
                  {link.children.map(child => (
                    <NavLink key={child.to} to={child.to} onClick={() => setOpen(false)} className="public-drawer__sublink">
                      <span>{child.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Language selector in mobile drawer */}
          <div className="public-drawer__group">
            <div className="public-drawer__link" style={{ cursor: 'default' }}>
              <span>{t('nav.language')}</span>
              <Globe size={16} aria-hidden="true" />
            </div>
            <div className="public-drawer__sublinks">
              <button
                type="button"
                className={`public-drawer__sublink ${language === 'en' ? 'active' : ''}`}
                onClick={() => changeLanguage('en')}
                style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
              >
                <span>🇬🇧 English</span>
              </button>
              <button
                type="button"
                className={`public-drawer__sublink ${language === 'am' ? 'active' : ''}`}
                onClick={() => changeLanguage('am')}
                style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
              >
                <span>🇪🇹 አማርኛ</span>
              </button>
            </div>
          </div>

        </nav>
      </aside>
    </>
  );
}
