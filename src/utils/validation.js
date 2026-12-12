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

export function generateOrderCode(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TN-ORD-${yyyy}${mm}${dd}-${suffix}`;
}
