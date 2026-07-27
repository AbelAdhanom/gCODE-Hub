const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s\-().]{7,20}$/;

export function isRequired(value) {
  return value !== undefined && value !== null && String(value).trim().length > 0;
}

export function isValidEmail(value) {
  return EMAIL_REGEX.test(String(value || '').trim());
}

export function isValidPhone(value) {
  if (!value) return true; // optional field
  return PHONE_REGEX.test(String(value).trim());
}

export function isValidPassword(value) {
  // At least 8 chars, one letter, one number
  return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(String(value || ''));
}

export function passwordStrength(value) {
  const v = String(value || '');
  let score = 0;
  if (v.length >= 8) score += 1;
  if (v.length >= 12) score += 1;
  if (/[A-Z]/.test(v)) score += 1;
  if (/\d/.test(v)) score += 1;
  if (/[^A-Za-z0-9]/.test(v)) score += 1;
  if (score <= 1) return 'Weak';
  if (score <= 3) return 'Medium';
  return 'Strong';
}

/**
 * Validate a set of fields against simple rule objects.
 * rules: { fieldName: [{ test: fn, message: string }, ...] }
 * values: { fieldName: value }
 * returns: { fieldName: 'error message' } only for failing fields
 */
export function validateFields(values, rules) {
  const errors = {};
  Object.keys(rules).forEach((field) => {
    const fieldRules = rules[field];
    for (const rule of fieldRules) {
      if (!rule.test(values[field], values)) {
        errors[field] = rule.message;
        break;
      }
    }
  });
  return errors;
}

export const loginValidationRules = {
  email: [
    { test: isRequired, message: 'Email is required.' },
    { test: isValidEmail, message: 'Enter a valid email address.' },
  ],
  password: [
    { test: isRequired, message: 'Password is required.' },
  ],
};

export const forgotPasswordValidationRules = {
  email: [
    { test: isRequired, message: 'Email is required.' },
    { test: isValidEmail, message: 'Enter a valid email address.' },
  ],
};

export const resetPasswordValidationRules = {
  password: [
    { test: isRequired, message: 'Password is required.' },
    { test: isValidPassword, message: 'Min 8 characters, incl. a letter and a number.' },
  ],
  confirmPassword: [
    { test: isRequired, message: 'Please confirm your password.' },
    {
      test: (value, values) => value === values.password,
      message: 'Passwords do not match.',
    },
  ],
};

export const changePasswordValidationRules = {
  currentPassword: [
    { test: isRequired, message: 'Current password is required.' },
  ],
  newPassword: [
    { test: isRequired, message: 'New password is required.' },
    { test: isValidPassword, message: 'Min 8 characters, incl. a letter and a number.' },
  ],
  confirmPassword: [
    { test: isRequired, message: 'Please confirm your new password.' },
    {
      test: (value, values) => value === values.newPassword,
      message: 'Passwords do not match.',
    },
  ],
};

export const profileValidationRules = {
  name: [
    { test: isRequired, message: 'Name is required.' },
  ],
  email: [
    { test: isRequired, message: 'Email is required.' },
    { test: isValidEmail, message: 'Enter a valid email address.' },
  ],
  phone: [
    { test: isValidPhone, message: 'Enter a valid phone number.' },
  ],
};
