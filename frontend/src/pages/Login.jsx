import { Navigate } from 'react-router-dom';
import LoginForm from '../components/forms/LoginForm';
import { useAuth } from '../hooks/useAuth';
import { ROUTES } from '../constants/routes';

export default function Login() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={ROUTES.PROFILE} replace />;
  }

  return (
    <div className="auth-split">
      <div className="auth-split__container">
        <div className="auth-split__form">
          <div className="auth-split__form-inner">
            <h1 className="auth-split__title">
              Welcome <span className="auth-split__title-highlight">Back</span>
            </h1>
            <p className="auth-split__subtitle">Sign in to your account to continue</p>
            <LoginForm />
          </div>
        </div>

        <div className="auth-split__brand">
          <div className="auth-split__brand-inner">
            <div className="auth-split__logo">
              <span className="auth-split__logo-icon" aria-hidden="true">◆</span>
            </div>
            <div className="auth-split__divider" />
            <h2 className="auth-split__brand-title">
              gCODE <span className="auth-split__brand-title-highlight">Hub</span>
            </h2>
            <p className="auth-split__brand-tagline">
              Your intelligent partner for technology solutions, training, and digital transformation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
