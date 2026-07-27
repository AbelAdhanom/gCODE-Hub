import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { useAuth } from '../../hooks/useAuth';
import { validateFields, profileValidationRules } from '../../utils/validation';
import { ROUTES } from '../../constants/routes';

export default function ProfileForm() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    department: user?.department || '',
    location: user?.location || '',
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
    const validationErrors = validateFields(values, profileValidationRules);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSubmitting(true);
    try {
      await updateUser(values);
      setSuccess('Profile updated successfully.');
      setTimeout(() => navigate(ROUTES.PROFILE), 900);
    } catch (err) {
      setFormError(err.message || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="profile-form" onSubmit={handleSubmit} noValidate>
      <Alert type="error">{formError}</Alert>
      <Alert type="success">{success}</Alert>

      <Input
        id="name"
        label="Full name"
        value={values.name}
        onChange={handleChange('name')}
        error={errors.name}
        required
      />
      <Input
        id="email"
        label="Email address"
        type="email"
        value={values.email}
        onChange={handleChange('email')}
        error={errors.email}
        required
      />
      <Input
        id="phone"
        label="Phone number"
        type="tel"
        value={values.phone}
        onChange={handleChange('phone')}
        error={errors.phone}
        hint="Optional"
      />
      <Input
        id="department"
        label="Department"
        value={values.department}
        onChange={handleChange('department')}
      />
      <Input
        id="location"
        label="Location"
        value={values.location}
        onChange={handleChange('location')}
      />

      <div className="form-actions">
        <Button type="submit" loading={submitting}>
          Save changes
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => navigate(ROUTES.PROFILE)}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
