import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { useAuth } from '../../hooks/useAuth';
import { authApi } from '../../services/authApi';
import { validateFields, loginValidationRules } from '../../utils/validation';
import { ROUTES } from '../../constants/routes';
import { getRoleLabel } from '../../constants/roles';
import { Icon, faEye, faEyeSlash, faGoogle } from '../common/Icon';

export default function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Reads the current demo credentials straight from the mock store each
  // render, so this hint stays accurate even after a password change.
  const demoAccounts = authApi.getDemoAccounts();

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
        type={showPassword ? 'text' : 'password'}
        value={values.password}
        onChange={handleChange('password')}
        error={errors.password}
        autoComplete="current-password"
        required
        rightElement={
          <button
            type="button"
            className="field__toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            <Icon icon={showPassword ? faEyeSlash : faEye} />
          </button>
        }
      />

      <div className="auth-form__row">
        <Link to={ROUTES.FORGOT_PASSWORD} className="auth-form__link">
          Forgot password?
        </Link>
      </div>

      <Button type="submit" fullWidth loading={submitting}>
        Log in
      </Button>

      <div className="auth-form__divider">
        <span className="auth-form__divider-text">OR CONTINUE WITH</span>
      </div>

      <button type="button" className="auth-form__social-btn" disabled>
        <Icon icon={faGoogle} className="auth-form__social-icon" />
        Sign in with Google
      </button>

      {demoAccounts.length > 0 && (
        <div className="auth-form__hint">
          <p className="auth-form__hint-title">Demo accounts — try each role</p>
          <ul className="auth-form__demo-list">
            {demoAccounts.map((account) => (
              <li key={account.id}>
                <span className="auth-form__demo-role">{getRoleLabel(account.role)}</span>
                <span>
                  <strong>{account.email}</strong> / {account.password}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
