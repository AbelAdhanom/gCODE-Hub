import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';
import { canAccess } from '../../constants/roles';
import { classNames } from '../../utils/helpers';

const SECTION_LINKS = [
  { label: 'Services', hash: '#services' },
  { label: 'Courses', hash: '#courses' },
  { label: 'Testimonials', hash: '#testimonials' },
];

function useActiveHash(hashes) {
  const [activeHash, setActiveHash] = useState('');

  useEffect(() => {
    if (hashes.length === 0) {
      setActiveHash('');
      return;
    }

    const ids = hashes.map((h) => h.replace('#', ''));
    // Track visibility state per section
    const visibilityMap = {};

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          visibilityMap[e.target.id] = e.isIntersecting;
        });

        // Find the topmost visible section
        const visibleId = ids.find((id) => visibilityMap[id]);
        setActiveHash(visibleId ? '#' + visibleId : '');
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0 },
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [hashes.join(',')]);

  return activeHash;
}

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { pathname } = useLocation();
  const onHome = pathname === ROUTES.LANDING;
  const [open, setOpen] = useState(false);

  const sectionHashes = SECTION_LINKS.map((l) => l.hash);
  const activeHash = useActiveHash(onHome ? sectionHashes : []);

  const linkClass = ({ isActive }) =>
    classNames('navbar__link', isActive && 'navbar__link--active');

  const close = () => setOpen(false);

  return (
    <>
      {/* Hamburger button — only visible on mobile */}
      <button
        className="navbar__hamburger"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={classNames('navbar__hamburger-icon', open && 'navbar__hamburger-icon--open')}>
          <span />
          <span />
          <span />
        </span>
      </button>

      {/* Nav links — drawer on mobile, inline on desktop */}
      <nav
        className={classNames('navbar', open && 'navbar--open')}
        aria-label="Primary"
      >
        <NavLink
          to={ROUTES.LANDING}
          end
          className={({ isActive }) =>
            classNames('navbar__link', isActive && !activeHash && 'navbar__link--active')
          }
          onClick={(e) => {
            if (onHome) {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            close();
          }}
        >
          Home
        </NavLink>

        {onHome &&
          SECTION_LINKS.map((link) => (
            <a
              key={link.hash}
              href={link.hash}
              className={classNames(
                'navbar__link',
                activeHash === link.hash && 'navbar__link--active',
              )}
              onClick={close}
            >
              {link.label}
            </a>
          ))}

        {isAuthenticated ? (
          <>
            <NavLink to={ROUTES.PROFILE} className={linkClass} onClick={close}>
              My Profile
            </NavLink>
            {canAccess(user, 'ADMIN_DASHBOARD') && (
              <NavLink to={ROUTES.ADMIN_DASHBOARD} className={linkClass} onClick={close}>
                Admin
              </NavLink>
            )}
            {/* Show logout inside drawer on mobile */}
            <button
              className="navbar__link navbar__link--mobile-only navbar__link--logout"
              onClick={() => { logout(); close(); }}
            >
              Log out
            </button>
          </>
        ) : (
          <NavLink
            to={ROUTES.LOGIN}
            className={classNames('navbar__link', 'navbar__link--mobile-only')}
            onClick={close}
          >
            Log in
          </NavLink>
        )}
      </nav>

      {/* Backdrop — closes menu when tapping outside */}
      {open && <div className="navbar__backdrop" onClick={close} aria-hidden="true" />}
    </>
  );
}
