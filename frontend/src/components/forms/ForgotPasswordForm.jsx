import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { authApi } from '../../services/authApi';
import { validateFields, forgotPasswordValidationRules } from '../../utils/validation';
import { ROUTES } from '../../constants/routes';

export default function ForgotPasswordForm() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const validationErrors = validateFields({ email }, forgotPasswordValidationRules);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSubmitting(true);
    try {
      const result = await authApi.requestPasswordReset(email);
      setSent(true);
      setDevToken(result.devToken || null);
    } catch (err) {
      setFormError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="auth-form">
        <Alert type="success">
          If an account exists for {email}, we've sent password reset instructions.
        </Alert>

        {devToken ? (
          <div className="dev-token-box">
            <p className="dev-token-box__label">
              Demo mode: no real email is sent. Use this link to continue:
            </p>
            <Link
              to={`${ROUTES.RESET_PASSWORD}?token=${devToken}`}
              className="auth-form__link"
            >
              Reset your password &rarr;
            </Link>
          </div>
        ) : null}

        <Link to={ROUTES.LOGIN} className="auth-form__link">
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <Alert type="error">{formError}</Alert>

      <p className="auth-form__description">
        Enter the email associated with your account and we'll send a link to reset
        your password.
      </p>

      <Input
        id="email"
        label="Email address"
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setErrors((prev) => ({ ...prev, email: undefined }));
        }}
        error={errors.email}
        autoComplete="email"
        required
      />

      <Button type="submit" fullWidth loading={submitting}>
        Send reset link
      </Button>

      <Link to={ROUTES.LOGIN} className="auth-form__link">
        Back to login
      </Link>
    </form>
  );
}
