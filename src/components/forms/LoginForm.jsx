import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { useAuth } from '../../hooks/useAuth';
import { authApi } from '../../services/authApi';
import { validateFields, loginValidationRules } from '../../utils/validation';
import { ROUTES } from '../../constants/routes';

export default function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reads the current demo credentials straight from the mock store each
  // render, so this hint stays accurate even after a password change.
  const demoCredentials = authApi.getDemoCredentials();

  const handleChange = (field) => (e) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const validationErrors = validateFields(values, loginValidationRules);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSubmitting(true);
    try {
      await login(values.email, values.password);
      navigate(ROUTES.PROFILE);
    } catch (err) {
      setFormError(err.message || 'Unable to log in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <Alert type="error">{formError}</Alert>

      <Input
        id="email"
        label="Email address"
        type="email"
        value={values.email}
        onChange={handleChange('email')}
        error={errors.email}
        autoComplete="email"
        required
      />

      <Input
        id="password"
        label="Password"
        type="password"
        value={values.password}
        onChange={handleChange('password')}
        error={errors.password}
        autoComplete="current-password"
        required
      />

      <div className="auth-form__row">
        <Link to={ROUTES.FORGOT_PASSWORD} className="auth-form__link">
          Forgot password?
        </Link>
      </div>

      <Button type="submit" fullWidth loading={submitting}>
        Log in
      </Button>

      <p className="auth-form__hint">
        Demo credentials:{' '}
        {demoCredentials ? (
          <>
            <strong>{demoCredentials.email}</strong> /{' '}
            <strong>{demoCredentials.password}</strong>
          </>
        ) : (
          <strong>demo@example.com</strong>
        )}
      </p>
    </form>
  );
}
