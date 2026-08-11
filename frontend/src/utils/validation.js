export const validateFields = (fields, rules) => {
  const errors = {};
  
  for (const [field, value] of Object.entries(fields)) {
    const fieldRules = rules[field];
    if (!fieldRules) continue;

    // Required validation
    if (fieldRules.required && (!value || value.trim() === '')) {
      errors[field] = fieldRules.requiredMessage || `${field} is required`;
      continue;
    }

    // Skip other validations if field is empty and not required
    if (!value || value.trim() === '') continue;

    // Email validation
    if (fieldRules.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        errors[field] = fieldRules.emailMessage || 'Please enter a valid email address';
        continue;
      }
    }

    // Minimum length validation
    if (fieldRules.minLength && value.length < fieldRules.minLength) {
      errors[field] = fieldRules.minLengthMessage || `${field} must be at least ${fieldRules.minLength} characters`;
      continue;
    }

    // Maximum length validation
    if (fieldRules.maxLength && value.length > fieldRules.maxLength) {
      errors[field] = fieldRules.maxLengthMessage || `${field} must be no more than ${fieldRules.maxLength} characters`;
      continue;
    }

    // Pattern validation
    if (fieldRules.pattern && !fieldRules.pattern.test(value)) {
      errors[field] = fieldRules.patternMessage || `${field} format is invalid`;
      continue;
    }

    // Custom validation function
    if (fieldRules.custom) {
      const customError = fieldRules.custom(value, fields);
      if (customError) {
        errors[field] = customError;
        continue;
      }
    }
  }

  return errors;
};

export const loginValidationRules = {
  email: {
    required: true,
    email: true,
    requiredMessage: 'Email is required',
    emailMessage: 'Please enter a valid email address'
  },
  password: {
    required: true,
    minLength: 6,
    requiredMessage: 'Password is required',
    minLengthMessage: 'Password must be at least 6 characters'
  }
};

export const hasErrors = (errors) => {
  return Object.keys(errors).length > 0;
};