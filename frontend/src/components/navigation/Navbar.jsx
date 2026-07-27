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
      {isAuthenticated ? (
        <NavLink to={ROUTES.PROFILE} className={linkClass}>
          My Profile
        </NavLink>
      ) : (
        <NavLink to={ROUTES.LOGIN} className={linkClass}>
          Login
        </NavLink>
      )}
    </nav>
  );
}
