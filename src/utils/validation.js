const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MAX_ORDER_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export function isValidMobileNumber(phone) {
  const trimmed = (phone || '').trim();
  if (!trimmed) return false;
  if (!/^[+\d\s()-]+$/.test(trimmed)) return false;
  const digitsOnly = trimmed.replace(/[^\d]/g, '');
  return digitsOnly.length >= 10 && digitsOnly.length <= 15;
}

export function isValidOptionalHttpUrl(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateOrderFile(file) {
  if (!file) return { valid: false, error: 'No file selected.' };
  if (file.size > MAX_ORDER_FILE_BYTES) {
    return { valid: false, error: `File "${file.name}" exceeds the 10 MB size limit.` };
  }
  const lower = file.name.toLowerCase();
  if (!/\.(png|jpg|jpeg|webp|svg|pdf|doc|docx|txt|zip)$/i.test(lower)) {
    return {
      valid: false,
      error: `Unsupported file type "${file.name}". Allowed: PNG, JPG, WebP, SVG, PDF, DOC, DOCX, TXT, ZIP.`,
    };
  }
  return { valid: true, error: '' };
}

export function validateOrderStep(step, values) {
  const errors = {};

  if (step === 1) {
    const name = (values.customer_name || '').trim();
    const whatsapp = (values.whatsapp_number || '').trim();
    const email = (values.customer_email || '').trim();

    if (!name || name.length < 2) {
      errors.customer_name = 'Please enter your full name (at least 2 characters).';
    }
    if (!isValidMobileNumber(whatsapp)) {
      errors.whatsapp_number = 'Please enter a valid 10–15 digit WhatsApp number.';
    }
    if (!email || !EMAIL_PATTERN.test(email)) {
      errors.customer_email =
        'Please enter a valid email address (used to send your order confirmation).';
    }
  }

  if (step === 2) {
    if (!(values.selected_project || '').trim()) {
      errors.selected_project = 'Please select a project type.';
    }
  }

  if (step === 3) {
    const title = (values.project_title || '').trim();
    const desc = (values.project_description || '').trim();
    const refLink = (values.reference_link || '').trim();

    if (!title || title.length < 3) {
      errors.project_title = 'Please enter a project title (at least 3 characters).';
    }
    if (!desc || desc.length < 10) {
      errors.project_description =
        'Please describe your project requirements (at least 10 characters).';
    }
    if (refLink && !isValidOptionalHttpUrl(refLink)) {
      errors.reference_link =
        'Reference link must start with http:// or https:// (or leave blank).';
    }
  }

  if (step === 4) {
    if (!(values.expected_budget || '').trim()) {
      errors.expected_budget = 'Please select an expected budget option.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateOrderForm(values) {
  const merged = {};
  for (const step of [1, 2, 3, 4]) {
    const { errors } = validateOrderStep(step, values);
    Object.assign(merged, errors);
  }
  return {
    isValid: Object.keys(merged).length === 0,
    errors: merged,
  };
}

export function validateAdminLogin({ email = '', password = '' } = {}) {
  const errors = {};
  const trimmedEmail = (email || '').trim();

  if (!trimmedEmail) {
    errors.email = 'Please enter your admin email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid admin email address.';
  }

  if (!password) {
    errors.password = 'Please enter your password.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateAdminResetEmail(email = '') {
  const trimmedEmail = (email || '').trim();
  if (!trimmedEmail) {
    return 'Please enter your admin email address.';
  }
  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    return 'Please enter a valid admin email address.';
  }
  return '';
}

export function validateNewPasswordPair({ password = '', confirmPassword = '' } = {}) {
  const errors = {};
  if (!password) {
    errors.password = 'Please enter a new password.';
  } else if (password.length < 8) {
    errors.password = 'New password must be at least 8 characters.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatAdminAuthError(error) {
  const code = typeof error === 'object' ? String(error?.code || '').toLowerCase() : '';
  const raw = (typeof error === 'string' ? error : error?.message || '').trim();
  const lower = raw.toLowerCase();

  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found' ||
    lower.includes('invalid-credential') ||
    lower.includes('invalid login credentials') ||
    lower.includes('invalid_credentials')
  ) {
    return 'Incorrect admin email or password. Please check your credentials and try again.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid admin email address.';
  }
  if (
    code === 'email_not_confirmed' ||
    lower.includes('email not confirmed') ||
    lower.includes('email has not been verified')
  ) {
    return 'Your admin email has not been verified yet. Check your inbox or click Resend Verification Email below.';
  }
  if (code === 'auth/too-many-requests' || lower.includes('too many') || lower.includes('rate limit')) {
    return 'Too many login attempts. Please wait a few minutes before trying again.';
  }
  if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') {
    return 'This password reset link is invalid or has expired. Please request a new reset email.';
  }
  if (lower.includes('access denied') || lower.includes('not authorized') || lower.includes('custom claim')) {
    return 'Access denied. This account does not have authorized Firebase administrator privileges.';
  }
  if (!raw) {
    return 'Unable to sign in. Please verify your admin credentials and try again.';
  }
  return raw;
}

export function generateOrderCode(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TN-ORD-${yyyy}${mm}${dd}-${suffix}`;
}
