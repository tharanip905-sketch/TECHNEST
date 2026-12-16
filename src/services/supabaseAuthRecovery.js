import { getPasswordRecoveryRedirectUrl } from '../utils/authRedirect';

function getSupabaseAuthConfig() {
  const url = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey && !url.includes('your-project-id')),
  };
}

export function isSupabaseAuthConfigured() {
  return getSupabaseAuthConfig().configured;
}

/**
 * Extracts Supabase recovery tokens, token_hash, or error params from location hash & search.
 */
export function parseSupabaseRecoveryParams(hash = '', search = '') {
  const cleanHash = String(hash || '').replace(/^#/, '');
  const cleanSearch = String(search || '').replace(/^\?/, '');
  const hashParams = new URLSearchParams(cleanHash);
  const searchParams = new URLSearchParams(cleanSearch);

  const error =
    hashParams.get('error') || searchParams.get('error') || '';
  const errorCode =
    hashParams.get('error_code') || searchParams.get('error_code') || '';
  const errorDescription =
    hashParams.get('error_description') || searchParams.get('error_description') || '';

  const type = hashParams.get('type') || searchParams.get('type') || '';
  const accessToken = hashParams.get('access_token') || '';
  const refreshToken = hashParams.get('refresh_token') || '';
  const tokenHash = searchParams.get('token_hash') || hashParams.get('token_hash') || '';

  return {
    type,
    accessToken,
    refreshToken,
    tokenHash,
    error,
    errorCode,
    errorDescription,
  };
}

export async function getSupabaseRecoveryUser(accessToken) {
  const { url, anonKey, configured } = getSupabaseAuthConfig();
  if (!configured) {
    throw new Error('Supabase Auth configuration is missing.');
  }
  if (!accessToken) {
    throw new Error('No active recovery access token was found.');
  }

  const resp = await fetch(`${url}/auth/v1/user`, {
    method: 'GET',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data?.id) {
    throw new Error(
      data?.msg ||
        data?.error_description ||
        'This password recovery session has expired or is invalid. Please request a new reset link.'
    );
  }
  return data;
}

export async function verifySupabaseRecoveryTokenHash(tokenHash) {
  const { url, anonKey, configured } = getSupabaseAuthConfig();
  if (!configured) {
    throw new Error('Supabase Auth configuration is missing.');
  }
  if (!tokenHash) {
    throw new Error('Missing recovery verification token.');
  }

  const resp = await fetch(`${url}/auth/v1/verify`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      type: 'recovery',
      token_hash: tokenHash,
    }),
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data?.access_token) {
    throw new Error(
      data?.msg ||
        data?.error_description ||
        'This password reset link has expired or has already been used.'
    );
  }
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || '',
    user: data.user || null,
  };
}

/**
 * Equivalent to supabase.auth.updateUser({ password: newPassword }) for an active recovery session.
 */
export async function updateSupabaseRecoveryPassword(
  { password },
  accessToken
) {
  const { url, anonKey, configured } = getSupabaseAuthConfig();
  if (!configured) {
    throw new Error('Supabase Auth configuration is missing.');
  }
  if (!accessToken) {
    throw new Error('Your password recovery session is missing or expired. Please request a new link.');
  }

  const resp = await fetch(`${url}/auth/v1/user`, {
    method: 'PUT',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ password }),
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(
      data?.msg ||
        data?.error_description ||
        data?.message ||
        'Unable to update password. Please request a new reset link and try again.'
    );
  }

  return { user: data };
}

export async function signOutSupabaseRecoverySession(accessToken) {
  const { url, anonKey, configured } = getSupabaseAuthConfig();
  if (!configured || !accessToken) return;
  await fetch(`${url}/auth/v1/logout`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
    },
  }).catch(() => {});
}

export async function requestSupabasePasswordRecovery(email, redirectOptions = {}) {
  const { url, anonKey, configured } = getSupabaseAuthConfig();
  if (!configured) {
    throw new Error('Supabase Auth configuration is missing.');
  }

  const redirectTo = getPasswordRecoveryRedirectUrl(redirectOptions);
  const resp = await fetch(`${url}/auth/v1/recover`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: String(email || '').trim(),
      redirect_to: redirectTo,
    }),
  });

  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(
      data?.msg || data?.error_description || 'Unable to send password recovery email.'
    );
  }

  return { sent: true, redirectTo };
}

export async function resetPasswordForEmail(email, { redirectTo } = {}) {
  const { url, anonKey, configured } = getSupabaseAuthConfig();
  if (!configured) {
    throw new Error('Supabase Auth configuration is missing.');
  }

  const targetRedirect = (redirectTo || getPasswordRecoveryRedirectUrl()).trim();
  const resp = await fetch(`${url}/auth/v1/recover`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: String(email || '').trim(),
      redirect_to: targetRedirect,
    }),
  });

  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(
      data?.msg || data?.error_description || 'Unable to send password recovery email.'
    );
  }

  return { sent: true, redirectTo: targetRedirect };
}

export const updateUser = updateSupabaseRecoveryPassword;
