export const PRODUCTION_SITE_URL = 'https://technestdigital.vercel.app';
export const PRODUCTION_RESET_PASSWORD_URL = `${PRODUCTION_SITE_URL}/reset-password`;

function isLocalhost3000(urlString = '') {
  return /^https?:\/\/(localhost|127\.0\.0\.1):3000(\/|$)/i.test(String(urlString || '').trim());
}

function isLocalHostname(urlString = '') {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(String(urlString || '').trim());
}

/**
 * Resolves the canonical site origin for authentication & password recovery redirects.
 * - Production builds never emit localhost:3000 (defaults to https://technestdigital.vercel.app).
 * - Local development keeps localhost origin separate from production.
 */
export function resolveAuthOrigin({
  isProd = Boolean(import.meta.env?.PROD),
  explicitSiteUrl = import.meta.env?.VITE_PUBLIC_SITE_URL || import.meta.env?.VITE_SITE_URL || '',
  windowOrigin = typeof window !== 'undefined' ? window.location.origin : '',
} = {}) {
  const cleanedExplicit = String(explicitSiteUrl || '')
    .trim()
    .replace(/\/+$/, '');
  const cleanedWindow = String(windowOrigin || '')
    .trim()
    .replace(/\/+$/, '');

  if (isProd) {
    if (cleanedExplicit && !isLocalHostname(cleanedExplicit)) {
      return cleanedExplicit;
    }
    if (cleanedWindow && !isLocalHostname(cleanedWindow) && !isLocalhost3000(cleanedWindow)) {
      return cleanedWindow;
    }
    return PRODUCTION_SITE_URL;
  }

  // Local development configuration remains separate from production URL
  if (cleanedExplicit && !isLocalhost3000(cleanedExplicit)) {
    return cleanedExplicit;
  }
  if (cleanedWindow && !isLocalhost3000(cleanedWindow)) {
    return cleanedWindow;
  }
  return 'http://localhost:5173';
}

export function getPasswordRecoveryRedirectUrl(options = {}) {
  const origin = resolveAuthOrigin(options);
  return `${origin}/reset-password`;
}
