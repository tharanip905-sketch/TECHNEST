export const PRODUCTION_SITE_URL =
  'https://technestdigital.vercel.app';

export const PRODUCTION_RESET_PASSWORD_URL =
  `${PRODUCTION_SITE_URL}/reset-password`;

export function resolveAuthOrigin({
  isProd = Boolean(import.meta.env?.PROD),
  explicitSiteUrl =
  import.meta.env?.VITE_PUBLIC_SITE_URL ||
  import.meta.env?.VITE_SITE_URL ||
  '',
  windowOrigin =
  typeof window !== 'undefined'
    ? window.location.origin
    : '',
} = {}) {
  const explicit = String(explicitSiteUrl || '')
    .trim()
    .replace(/\/+$/, '');

  const current = String(windowOrigin || '')
    .trim()
    .replace(/\/+$/, '');

  if (isProd) {
    if (explicit && !/localhost|127\.0\.0\.1/i.test(explicit)) {
      return explicit;
    }
    return PRODUCTION_SITE_URL;
  }

  if (current && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(current)) {
    return current;
  }

  if (explicit) return explicit;

  return 'http://localhost:5173';
}

export function getPasswordRecoveryRedirectUrl(options = {}) {
  return `${resolveAuthOrigin(options)}/reset-password`;
}