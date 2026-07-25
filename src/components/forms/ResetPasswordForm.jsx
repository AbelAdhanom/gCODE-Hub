import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { authApi } from '../../services/authApi';
import {
  validateFields,
  resetPasswordValidationRules,
  passwordStrength,
} from '../../utils/validation';
import { ROUTES } from '../../constants/routes';

export default function ResetPasswordForm() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();

  const [values, setValues] = useState({ password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (field) => (e) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!token) {
      setFormError('Missing or invalid reset token.');
      return;
    }

    const validationErrors = validateFields(values, resetPasswordValidationRules);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await authApi.resetPassword(token, values.password);
      setSuccess(true);
      setTimeout(() => navigate(ROUTES.LOGIN), 1500);
    } catch (err) {
      setFormError(err.message || 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <Alert type="success">
        Your password has been reset. Redirecting you to login...
      </Alert>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <Alert type="error">{formError}</Alert>

      {!token ? (
        <Alert type="warning">
          No reset token found in the URL. Please use the link from your email, or
          request a new one from the{' '}
          <Link to={ROUTES.FORGOT_PASSWORD}>forgot password</Link> page.
        </Alert>
      ) : null}

      <Input
        id="password"
        label="New password"
        type="password"
        value={values.password}
        onChange={handleChange('password')}
        error={errors.password}
        hint={values.password ? `Strength: ${passwordStrength(values.password)}` : 'Min 8 characters, incl. a letter and a number.'}
        autoComplete="new-password"
        required
      />

      <Input
        id="confirmPassword"
        label="Confirm new password"
        type="password"
        value={values.confirmPassword}
        onChange={handleChange('confirmPassword')}
        error={errors.confirmPassword}
        autoComplete="new-password"
        required
      />

      <Button type="submit" fullWidth loading={submitting}>
        Reset password
      </Button>
    </form>
  );
}
