import { Navigate } from 'react-router-dom';
import Card from '../components/common/Card';
import LoginForm from '../components/forms/LoginForm';
import { useAuth } from '../hooks/useAuth';
import { ROUTES } from '../constants/routes';

export default function Login() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={ROUTES.PROFILE} replace />;
  }

  return (
    <div className="auth-page">
      <Card className="auth-page__card">
        <h1 className="auth-page__title">Log in</h1>
        <p className="auth-page__subtitle">Welcome back! Please enter your details.</p>
        <LoginForm />
      </Card>
    </div>
  );
}
