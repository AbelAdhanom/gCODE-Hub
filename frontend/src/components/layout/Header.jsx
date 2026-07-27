import { Link } from 'react-router-dom';
import Navbar from '../navigation/Navbar';
import Button from '../common/Button';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';

export default function Header() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className="header">
      <div className="header__inner container">
        <Link to={ROUTES.LANDING} className="header__brand">
          <span className="header__logo" aria-hidden="true">◆</span>
          gCODE-HUB
        </Link>

        <Navbar />

        <div className="header__actions">
          {isAuthenticated ? (
            <>
              <span className="header__greeting">Hi, {user?.name?.split(' ')[0]}</span>
              <Button variant="secondary" onClick={logout}>
                Log out
              </Button>
            </>
          ) : (
            <Link to={ROUTES.LOGIN}>
              <Button variant="primary">Log in</Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
