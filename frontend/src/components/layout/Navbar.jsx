import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, Bell, X as CloseIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { isNetworkError, publicApi } from '../../services/publicApi';
import logo from '../../assets/gcode-hub-logo.png';

function useUnreadCount() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  
  useEffect(() => {
    if (!user) { 
      setCount(0); 
      setNotifications([]);
      return undefined; 
    }
    
    let active = true;
    const key = `gcode-sprint3-notifications:${String(user.email || 'user').toLowerCase()}`;
    
    const local = () => { 
      try { 
        const items = JSON.parse(localStorage.getItem(key) || '[]'); 
        if (active) {
          const unreadCount = items.filter(item => !item.read).length;
          setCount(unreadCount);
          setNotifications(items);
        }
      } catch { 
        if (active) {
          setCount(0);
          setNotifications([]);
        }
      } 
    };
    
    const load = async () => { 
      try { 
        const items = await publicApi.getNotifications(); 
        if (active) { 
          // Map backend notification structure to frontend format
          const mappedItems = items.map(item => ({
            id: item.id,
            title: item.title,
            message: item.body,
            type: item.type || 'system',
            read: item.status === 'read',
            createdAt: item.createdAt
          }));
          
          const unreadCount = mappedItems.filter(item => !item.read).length;
          setCount(unreadCount);
          setNotifications(mappedItems);
          localStorage.setItem(key, JSON.stringify(mappedItems)); 
        } 
      } catch (err) { 
        if (isNetworkError(err)) local(); 
      } 
    };
    
    local(); 
    load();
    
    const onUpdate = event => { 
      if (typeof event.detail?.unread === 'number') {
        setCount(event.detail.unread);
      } else {
        load();
      }
    };
    
    window.addEventListener('gcode:notifications-updated', onUpdate);
    return () => { 
      active = false; 
      window.removeEventListener('gcode:notifications-updated', onUpdate); 
    };
  }, [user?.email]);
  
  return { count, notifications };
}

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  {
    label: 'Services', to: '/services',
    children: [
      { label: 'All Services', to: '/services' },
      { label: 'Consultancy', to: '/consultations' },
      { label: 'Training', to: '/services?cat=training' },
    ],
  },
  { label: 'Products', to: '/products' },
  { label: 'Vacancies', to: '/vacancies' },
  { label: 'Tenders', to: '/tenders' },
  { label: 'Courses', to: '/courses' },
  { label: 'Internships', to: '/internships' },
  { label: 'Events', to: '/events' },
  { label: 'News', to: '/news' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdown, setDropdown] = useState(null);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { count, notifications } = useUnreadCount();
  
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDropdown(null);
    setNotificationOpen(false);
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
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            
            {/* Notification Icon */}
            <div className="public-nav-item" style={{ position: 'relative' }}>
              <button
                className="public-nav-link"
                onClick={() => setNotificationOpen(!notificationOpen)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px 12px' }}
              >
                <Bell size={18} />
                {count > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '6px',
                    right: '6px',
                    width: '8px',
                    height: '8px',
                    background: '#ef4444',
                    borderRadius: '50%',
                    border: '2px solid #030359'
                  }} />
                )}
              </button>
              
              {notificationOpen && (
                <div className="public-dropdown" style={{ 
                  right: '0', 
                  left: 'auto', 
                  minWidth: '320px',
                  maxHeight: '400px',
                  overflowY: 'auto'
                }}>
                  <div style={{ 
                    padding: '12px 16px', 
                    borderBottom: '1px solid rgba(255,255,255,0.1)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Notifications</span>
                    <button
                      onClick={() => setNotificationOpen(false)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#cbd5e1' }}
                    >
                      <CloseIcon size={16} />
                    </button>
                  </div>
                  
                  {notifications.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>
                      No notifications
                    </div>
                  ) : (
                    notifications.map(notification => (
                      <div
                        key={notification.id}
                        style={{
                          padding: '12px 16px',
                          borderBottom: '1px solid rgba(255,255,255,0.08)',
                          cursor: 'pointer',
                          background: notification.read ? 'transparent' : 'rgba(255,255,255,0.05)'
                        }}
                        onClick={() => {
                          // Mark as read and navigate to relevant page
                          const updatedNotifications = notifications.map(n => 
                            n.id === notification.id ? { ...n, read: true } : n
                          );
                          const key = `gcode-sprint3-notifications:${String(user?.email || 'user').toLowerCase()}`;
                          localStorage.setItem(key, JSON.stringify(updatedNotifications));
                          window.dispatchEvent(new CustomEvent('gcode:notifications-updated', { detail: { unread: updatedNotifications.filter(n => !n.read).length } }));
                          setNotificationOpen(false);
                          
                          // Navigate based on notification type (vacancy, tender, course, internship, consultation, training, news, event)
                          if (notification.type === 'vacancy') navigate('/vacancies');
                          else if (notification.type === 'tender') navigate('/tenders');
                          else if (notification.type === 'course') navigate('/courses');
                          else if (notification.type === 'internship') navigate('/internships');
                          else if (notification.type === 'consultation') navigate('/consultations');
                          else if (notification.type === 'training') navigate('/services?cat=training');
                          else if (notification.type === 'news') navigate('/news');
                          else if (notification.type === 'event') navigate('/events');
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                          {!notification.read && (
                            <span style={{
                              width: '6px',
                              height: '6px',
                              background: '#ff8a00',
                              borderRadius: '50%',
                              marginTop: '6px',
                              flexShrink: 0
                            }} />
                          )}
                          <div style={{ flex: 1 }}>
                            <div style={{ 
                              fontSize: '0.85rem', 
                              fontWeight: notification.read ? 400 : 600,
                              marginBottom: '4px'
                            }}>
                              {notification.title}
                            </div>
                            <div style={{ 
                              fontSize: '0.75rem', 
                              color: '#94a3b8',
                              marginBottom: '4px'
                            }}>
                              {notification.message}
                            </div>
                            <div style={{ 
                              fontSize: '0.7rem', 
                              color: '#64748b'
                            }}>
                              {new Date(notification.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  
                  {notifications.length > 0 && (
                    <Link
                      to="/notifications"
                      onClick={() => setNotificationOpen(false)}
                      style={{
                        display: 'block',
                        padding: '12px 16px',
                        textAlign: 'center',
                        color: '#cbd5e1',
                        fontSize: '0.85rem',
                        textDecoration: 'none',
                        borderTop: '1px solid rgba(255,255,255,0.1)'
                      }}
                    >
                      View all notifications
                    </Link>
                  )}
                </div>
              )}
            </div>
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
                      <span className="public-drawer__sublink-label">{child.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
          
          {/* Mobile Notification Icon */}
          <div className="public-drawer__group" style={{ marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
            <div
              className="public-drawer__link"
              onClick={() => {
                setNotificationOpen(!notificationOpen);
                setOpen(false);
              }}
              style={{ cursor: 'pointer' }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Bell size={16} />
                Notifications
                {count > 0 && (
                  <span style={{
                    background: '#ef4444',
                    color: 'white',
                    fontSize: '0.7rem',
                    padding: '2px 6px',
                    borderRadius: '10px',
                    fontWeight: 600
                  }}>
                    {count}
                  </span>
                )}
              </span>
            </div>
            
            {notificationOpen && (
              <div style={{
                marginTop: '12px',
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '8px',
                overflow: 'hidden'
              }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>
                    No notifications
                  </div>
                ) : (
                  notifications.slice(0, 5).map(notification => (
                    <div
                      key={notification.id}
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid rgba(255,255,255,0.08)',
                        cursor: 'pointer',
                        background: notification.read ? 'transparent' : 'rgba(255,255,255,0.05)'
                      }}
                      onClick={() => {
                        const updatedNotifications = notifications.map(n => 
                          n.id === notification.id ? { ...n, read: true } : n
                        );
                        const key = `gcode-sprint3-notifications:${String(user?.email || 'user').toLowerCase()}`;
                        localStorage.setItem(key, JSON.stringify(updatedNotifications));
                        window.dispatchEvent(new CustomEvent('gcode:notifications-updated', { detail: { unread: updatedNotifications.filter(n => !n.read).length } }));
                        setNotificationOpen(false);
                        
                        if (notification.type === 'vacancy') navigate('/vacancies');
                        else if (notification.type === 'tender') navigate('/tenders');
                        else if (notification.type === 'course') navigate('/courses');
                        else if (notification.type === 'internship') navigate('/internships');
                        else if (notification.type === 'consultation') navigate('/consultations');
                        else if (notification.type === 'training') navigate('/services?cat=training');
                        else if (notification.type === 'news') navigate('/news');
                        else if (notification.type === 'event') navigate('/events');
                      }}
                    >
                      <div style={{ fontSize: '0.85rem', fontWeight: notification.read ? 400 : 600, marginBottom: '4px' }}>
                        {notification.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {notification.message}
                      </div>
                    </div>
                  ))
                )}
                
                {notifications.length > 0 && (
                  <Link
                    to="/notifications"
                    onClick={() => setNotificationOpen(false)}
                    style={{
                      display: 'block',
                      padding: '12px 16px',
                      textAlign: 'center',
                      color: '#cbd5e1',
                      fontSize: '0.85rem',
                      textDecoration: 'none',
                      borderTop: '1px solid rgba(255,255,255,0.1)'
                    }}
                  >
                    View all notifications
                  </Link>
                )}
              </div>
            )}
          </div>
        </nav>
      </aside>
    </>
  );
}
