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

export default function Navbar() {
  const { isAuthenticated, user } = useAuth();
  const { pathname } = useLocation();
  const onHome = pathname === ROUTES.LANDING;

  const linkClass = ({ isActive }) =>
    classNames('navbar__link', isActive && 'navbar__link--active');

  return (
    <nav className="navbar" aria-label="Primary">
      <NavLink to={ROUTES.LANDING} end className={linkClass}>
        Home
      </NavLink>

      {onHome &&
        SECTION_LINKS.map((link) => (
          <a key={link.hash} href={link.hash} className="navbar__link">
            {link.label}
          </a>
        ))}

      {isAuthenticated ? (
        <>
          <NavLink to={ROUTES.PROFILE} className={linkClass}>
            My Profile
          </NavLink>
          {canAccess(user, 'ADMIN_DASHBOARD') && (
            <NavLink to={ROUTES.ADMIN_DASHBOARD} className={linkClass}>
              Admin
            </NavLink>
          )}
        </>
      ) : (
        <NavLink to={ROUTES.LOGIN} className={linkClass}>
          Login
        </NavLink>
      )}
    </nav>
  );
}
