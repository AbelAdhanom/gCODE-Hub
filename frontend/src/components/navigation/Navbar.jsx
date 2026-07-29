import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';
import { classNames } from '../../utils/helpers';

export default function Navbar() {
  const { isAuthenticated } = useAuth();

  const linkClass = ({ isActive }) =>
    classNames('navbar__link', isActive && 'navbar__link--active');

  return (
    <nav className="navbar" aria-label="Primary">
      <NavLink to={ROUTES.LANDING} end className={linkClass}>
        Home
      </NavLink>
      <NavLink to={ROUTES.COURSES} className={linkClass}>
        Courses
      </NavLink>
      <NavLink to={ROUTES.SERVICES} className={linkClass}>
        Services
      </NavLink>
      <NavLink to={ROUTES.ABOUT} className={linkClass}>
        About
      </NavLink>
      <NavLink to={ROUTES.CONTACT} className={linkClass}>
        Contact
      </NavLink>
      {isAuthenticated && (
        <NavLink to={ROUTES.PROFILE} className={linkClass}>
          My Profile
        </NavLink>
      )}
    </nav>
  );
}
