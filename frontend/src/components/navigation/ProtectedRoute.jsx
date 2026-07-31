import { Navigate } from 'react-router-dom';
import Spinner from '../common/Spinner';
import { useAuth } from '../../hooks/useAuth';
import { hasRole } from '../../constants/roles';
import { ROUTES } from '../../constants/routes';

// Guards a route for authenticated users.
// Pass `allowedRoles={[ROLES.SYSADMIN, ...]}` to enforce role-based access.
export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, initializing } = useAuth();

  if (initializing) {
    return <Spinner label="Checking your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (Array.isArray(allowedRoles) && !hasRole(user, ...allowedRoles)) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />;
  }

  return children;
}
