import { useState, useCallback } from 'react';
import { useAuth } from './useAuth';
import { validateFields, profileValidationRules } from '../utils/validation';

export function useProfile() {
  const { user, updateUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const save = useCallback(
    async (formValues) => {
      setError('');
      setSuccess('');
      const errors = validateFields(formValues, profileValidationRules);
      if (Object.keys(errors).length > 0) {
        return { ok: false, errors };
      }
      setSaving(true);
      try {
        await updateUser(formValues);
        setSuccess('Profile updated successfully.');
        return { ok: true, errors: {} };
      } catch (err) {
        setError(err.message || 'Failed to update profile.');
        return { ok: false, errors: {} };
      } finally {
        setSaving(false);
      }
    },
    [updateUser]
  );

  return { user, saving, error, success, save };
}
