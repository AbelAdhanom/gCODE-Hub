import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { useAuth } from '../../hooks/useAuth';
import {
  validateFields,
  changePasswordValidationRules,
  passwordStrength,
} from '../../utils/validation';
import { ROUTES } from '../../constants/routes';

export default function ChangePasswordForm() {
  const { changePassword } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccess('');

    const validationErrors = validateFields(values, changePasswordValidationRules);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await changePassword(values.currentPassword, values.newPassword);
      setSuccess('Password changed successfully.');
      setValues({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => navigate(ROUTES.PROFILE), 1200);
    } catch (err) {
      setFormError(err.message || 'Unable to change password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <Alert type="error">{formError}</Alert>
      <Alert type="success">{success}</Alert>

      <Input
        id="currentPassword"
        label="Current password"
        type="password"
        value={values.currentPassword}
        onChange={handleChange('currentPassword')}
        error={errors.currentPassword}
        autoComplete="current-password"
        required
      />
      <Input
        id="newPassword"
        label="New password"
        type="password"
        value={values.newPassword}
        onChange={handleChange('newPassword')}
        error={errors.newPassword}
        hint={
          values.newPassword
            ? `Strength: ${passwordStrength(values.newPassword)}`
            : 'Min 8 characters, incl. a letter and a number.'
        }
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

      <div className="form-actions">
        <Button type="submit" loading={submitting}>
          Update password
        </Button>
        <Button type="button" variant="ghost" onClick={() => navigate(ROUTES.PROFILE)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
