import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../constants/routes';
import { getRoleLabel } from '../../constants/roles';
import { getInitials } from '../../utils/helpers';

export default function Topbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickAway(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickAway);
    return () => document.removeEventListener('mousedown', handleClickAway);
  }, []);

  return (
    <header className="admin-topbar">
      <button
        type="button"
        className="admin-topbar__menu-btn"
        onClick={onToggleSidebar}
        aria-label="Toggle sidebar"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 6.5h16M4 12h16M4 17.5h16" strokeLinecap="round" />
        </svg>
      </button>

      <div className="admin-topbar__search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M19.5 19.5 15 15" strokeLinecap="round" />
        </svg>
        <input type="search" placeholder="Search anything..." aria-label="Search" />
      </div>

      <div className="admin-topbar__actions">
        <button type="button" className="admin-topbar__icon-btn" aria-label="Notifications">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M6 9.5a6 6 0 0 1 12 0c0 4 1.4 5.4 1.4 5.4H4.6S6 13.5 6 9.5Z" strokeLinejoin="round" />
            <path d="M10 18.5a2 2 0 0 0 4 0" strokeLinecap="round" />
          </svg>
          <span className="admin-topbar__dot" aria-hidden="true" />
        </button>

        <div className="admin-topbar__user" ref={menuRef}>
          <button
            type="button"
            className="admin-topbar__user-btn"
            onClick={() => setMenuOpen((open) => !open)}
            aria-haspopup="true"
            aria-expanded={menuOpen}
          >
            <span className="admin-topbar__avatar">{getInitials(user?.name) || 'A'}</span>
            <span className="admin-topbar__user-info">
              <span className="admin-topbar__user-name">{user?.name || 'Admin'}</span>
              <span className="admin-topbar__user-role">{getRoleLabel(user?.role) || 'User'}</span>
            </span>
            <svg
              className={`admin-topbar__chevron${menuOpen ? ' admin-topbar__chevron--open' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="m6.5 9.5 5.5 5 5.5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {menuOpen && (
            <div className="admin-topbar__menu" role="menu">
              <Link to={ROUTES.PROFILE} className="admin-topbar__menu-item" role="menuitem">
                My Profile
              </Link>
              <Link to={ROUTES.LANDING} className="admin-topbar__menu-item" role="menuitem">
                Back to site
              </Link>
              <button
                type="button"
                className="admin-topbar__menu-item admin-topbar__menu-item--danger"
                onClick={logout}
                role="menuitem"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
