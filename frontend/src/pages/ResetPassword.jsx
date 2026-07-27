import Card from '../components/common/Card';
import ResetPasswordForm from '../components/forms/ResetPasswordForm';

export default function ResetPassword() {
  return (
    <div className="auth-page">
      <Card className="auth-page__card">
        <h1 className="auth-page__title">Reset password</h1>
        <p className="auth-page__subtitle">Choose a new password for your account.</p>
        <ResetPasswordForm />
      </Card>
    </div>
  );
}
