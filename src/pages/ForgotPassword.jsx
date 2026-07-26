import Card from '../components/common/Card';
import ForgotPasswordForm from '../components/forms/ForgotPasswordForm';

export default function ForgotPassword() {
  return (
    <div className="auth-page">
      <Card className="auth-page__card">
        <h1 className="auth-page__title">Forgot password</h1>
        <ForgotPasswordForm />
      </Card>
    </div>
  );
}
