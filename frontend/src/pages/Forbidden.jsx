import { Link } from 'react-router-dom';
import Button from '../components/common/Button';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../hooks/useAuth';
import { getRoleLabel } from '../constants/roles';

export default function Forbidden() {
  const { user } = useAuth();

  return (
    <div className="forbidden-page">
      <div className="forbidden-page__icon" aria-hidden="true">403</div>
      <h1 className="page-title">Access restricted</h1>
      <p className="forbidden-page__text">
        Your current role{user?.role ? ` (${getRoleLabel(user.role)})` : ''} doesn't have
        permission to view this page. If you believe this is a mistake, contact an administrator.
      </p>
      <div className="forbidden-page__actions">
        <Link to={ROUTES.LANDING}>
          <Button variant="primary">Back to home</Button>
        </Link>
        {user && (
          <Link to={ROUTES.PROFILE}>
            <Button variant="ghost">My profile</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
