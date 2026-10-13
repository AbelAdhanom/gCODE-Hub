import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, Bell, Clock3, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { useNotificationPolling } from '../../hooks/useNotificationPolling';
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
  const pollingIntervalRef = useRef(null);

  useEffect(() => {
    // Only fetch if user exists AND has an auth token
    const token = localStorage.getItem('auth_token');
    if (!user || !token) {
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

    // Set up polling every 15 seconds (only if user is authenticated)
    if (user && token) {
      pollingIntervalRef.current = setInterval(() => {
        if (active) {
          load();
        }
      }, 15000);
    }

    const onUpdate = event => {
      if (typeof event.detail?.unread === 'number') {
        setItems(current => current.map(item => ({ ...item })));
      }
      load();
    };

    window.addEventListener('gcode:notifications-updated', onUpdate);
    return () => {
      active = false;
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      window.removeEventListener('gcode:notifications-updated', onUpdate);
    };
  }, [user?.email]);

  return { items, loading, user };
}

function NavLinks(t) {
  return [
    { label: t('nav.home', 'Home'), to: '/' },
    { label: t('nav.about', 'About'), to: '/about' },
    {
      label: t('nav.services', 'Services'), to: '/services',
      children: [
        { label: t('nav.allServices', 'All Services'), to: '/services' },
        { label: t('nav.training', 'Training'), to: '/services?cat=training' },
        { label: t('nav.consultations', 'Consultations'), to: '/services?cat=consultations' },
      ],
    },
    { label: t('nav.products', 'Products'), to: '/products' },
    { label: t('nav.vacancies', 'Vacancies'), to: '/vacancies' },
    { label: t('nav.tenders', 'Tenders'), to: '/tenders' },
    { label: t('nav.courses', 'Courses'), to: '/courses' },
    { label: t('nav.internships', 'Internships'), to: '/internships' },
    {
      label: t('nav.events', 'Events'), to: '/events',
      children: [
        { label: t('nav.allEvents', 'All Events'), to: '/events' },
        { label: t('nav.news', 'News'), to: '/news' },
      ],
    },
  ];
}

function formatNotificationDate(value, language) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(language === 'am' ? 'am-ET-u-ca-gregory' : 'en', { month: 'short', day: 'numeric' });
}

function NotificationDropdown({ items, loading, onClose }) {
  const { t, i18n } = useTranslation();
  const latest = items.slice(0, 5);
  const unread = items.filter(item => !item.read).length;

  return (
    <div
      className="public-notification-dropdown"
      role="dialog"
      aria-label={t('common.notifications.title')}
      onClick={event => event.stopPropagation()}
    >
      <div className="public-notification-dropdown__head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <strong>{t('common.notifications.title')}</strong>
          <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b' }}>{unread ? t('common.notifications.unread', { count: unread }) : t('common.notifications.allCaughtUp')}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {unread > 0 && (
            <button
              onClick={async (e) => {
                e.stopPropagation();
                try {
                  await publicApi.markAllNotificationsRead();
                  // Dispatch event to update navbar polling
                  window.dispatchEvent(new CustomEvent('gcode:notifications-updated', { detail: { unread: 0 } }));
                } catch (err) {
                  console.error(err);
                }
              }}
              className="public-nav-link"
              style={{ fontSize: '0.75rem', padding: '2px 6px', background: 'transparent', color: '#8b5cf6', border: 'none', cursor: 'pointer' }}
            >
              {t('common.notifications.markAllRead')}
            </button>
          )}
          <Bell size={18} aria-hidden="true" style={{ marginLeft: 4 }} />
        </div>
      </div>

      <div className="public-notification-dropdown__list">
        {loading && !items.length ? (
          <div className="public-notification-dropdown__state">{t('common.notifications.loading')}</div>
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
                <strong>{item.title || t('common.notifications.title')}</strong>
                <span>{item.message || t('common.notifications.newUpdate')}</span>
                <small><Clock3 size={12} aria-hidden="true" /> {formatNotificationDate(item.date || item.createdAt, i18n.language)}</small>
              </span>
            </Link>
          ))
        ) : (
          <div className="public-notification-dropdown__state">{t('common.notifications.empty')}</div>
        )}
      </div>

      <Link to="/notifications" className="public-notification-dropdown__footer" onClick={onClose}>
        {t('common.notifications.viewAll')}
      </Link>
    </div>
  );
}

function LanguageDropdown({ isOpen, onClose }) {
  const { i18n, t } = useTranslation();
  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'am', name: 'አማርኛ', flag: '🇪🇹' },
  ];

  const changeLanguage = (code) => {
    try {
      localStorage.setItem('language', code);
      localStorage.setItem('gcode-language', code);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = code;
      }
    } catch (err) {
      console.warn('Failed to update language storage:', err);
    }
    i18n.changeLanguage(code);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="public-language-dropdown"
      className="public-language-dropdown open"
      role="dialog"
      aria-label={t('common.language')}
      onClick={event => event.stopPropagation()}
    >
      <div className="public-language-dropdown__list">
        {languages.map(lang => (
          <button
            key={lang.code}
            id={`public-language-option-${lang.code}`}
            type="button"
            className={`public-language-dropdown__item ${i18n.language?.startsWith(lang.code) ? 'active' : ''}`}
            onClick={() => changeLanguage(lang.code)}
          >
            <span className="public-language-dropdown__flag">{lang.flag}</span>
            <span className="public-language-dropdown__name">{lang.name}</span>
            {i18n.language?.startsWith(lang.code) && <span className="public-language-dropdown__check">✓</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Navbar() {
  const { t, i18n } = useTranslation();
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
  const { logout, user } = useAuth();
  const { items: notifications, loading: notificationsLoading, user: notificationUser } = useNotifications();
  const { unreadCount: pollingUnreadCount } = useNotificationPolling(user?.id, !!user && !!user.id);
  const unread = notifications.filter(item => !item.read).length || (user && pollingUnreadCount);
  const navLinks = NavLinks(t);

  // Sync local language state with context
  useEffect(() => {
    // This ensures the dropdown reflects the current language from context
  }, []);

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
            <div className="public-language-item" ref={languageRef}>
              <button
                id="public-language-trigger"
                type="button"
                className={`public-language-trigger ${languageOpen ? 'is-open' : ''}`}
                aria-label={t('common.language')}
                aria-expanded={languageOpen}
                aria-haspopup="dialog"
                onClick={() => setLanguageOpen(v => !v)}
              >
                <Globe size={19} strokeWidth={2.1} aria-hidden="true" />
                <span className="public-language-current" style={{ fontWeight: 'bold' }}>
                  {i18n.language?.startsWith('am') ? 'AM' : 'EN'}
                </span>
              </button>
              <LanguageDropdown
                isOpen={languageOpen}
                onClose={() => setLanguageOpen(false)}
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
                aria-label={unread ? t('common.notifications.unreadLabel', { count: unread }) : t('common.notifications.title')}
                aria-expanded={notificationsOpen}
                aria-haspopup="dialog"
                onClick={() => {
                  setNotificationsOpen(false);
                  navigate('/notifications');
                }}
              >
                <Bell size={19} strokeWidth={2.1} aria-hidden="true" />
                {unread > 0 && <span className="public-notification-badge" aria-label={t('common.notifications.unreadLabel', { count: unread })}>{unread > 99 ? '99+' : unread}</span>}
              </button>
              {notificationsOpen && (
                <NotificationDropdown
                  items={notifications}
                  loading={notificationsLoading}
                  onClose={() => setNotificationsOpen(false)}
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

      <aside className={`public-drawer ${open ? 'open' : ''}`} aria-hidden={!open} aria-label={t('common.mobileNavigation')}>
        <div className="public-drawer__head">
          <Link to="/" onClick={() => setOpen(false)} className="public-drawer__brand">
            <span className="public-drawer__brand-mark"><img src={logo} alt="" /></span>
            <span>gCODE<span>-Hub</span></span>
          </Link>
          <button onClick={() => setOpen(false)} aria-label={t('common.closeNavigation')} type="button"><X size={22} /></button>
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
              <span>{t('common.language', 'Language')}</span>
              <Globe size={16} aria-hidden="true" />
            </div>
            <div className="public-drawer__sublinks">
              <button
                type="button"
                className={`public-drawer__sublink ${i18n.language?.startsWith('en') ? 'active' : ''}`}
                style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
                onClick={() => {
                  try {
                    localStorage.setItem('language', 'en');
                    localStorage.setItem('gcode-language', 'en');
                    if (typeof document !== 'undefined') document.documentElement.lang = 'en';
                  } catch (e) {}
                  i18n.changeLanguage('en');
                  setOpen(false);
                }}
              >
                <span>🇬🇧 English</span>
              </button>
              <button
                type="button"
                className={`public-drawer__sublink ${i18n.language?.startsWith('am') ? 'active' : ''}`}
                style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
                onClick={() => {
                  try {
                    localStorage.setItem('language', 'am');
                    localStorage.setItem('gcode-language', 'am');
                    if (typeof document !== 'undefined') document.documentElement.lang = 'am';
                  } catch (e) {}
                  i18n.changeLanguage('am');
                  setOpen(false);
                }}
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
