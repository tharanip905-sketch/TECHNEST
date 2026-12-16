import { checkRateLimit, getClientIp, getFirebaseServiceAccount, readJsonBody } from './_utils.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const firebaseApiKey = (process.env.VITE_FIREBASE_API_KEY || '').trim();
    const firebaseProjectId = (process.env.VITE_FIREBASE_PROJECT_ID || '').trim();
    const resendConfigured = Boolean((process.env.RESEND_API_KEY || '').trim());
    const supabaseConfigured = Boolean(
      (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim()
    );
    const firebaseAdminConfigured = Boolean(getFirebaseServiceAccount());

    let firebaseAuthStatus = 'not_configured';
    if (firebaseApiKey) {
      try {
        const probeResp = await fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(
            firebaseApiKey
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'probe-invalid', password: '123', returnSecureToken: true }),
          }
        );
        const probeData = await probeResp.json().catch(() => ({}));
        const msg = String(probeData?.error?.message || '');
        if (msg === 'CONFIGURATION_NOT_FOUND') {
          firebaseAuthStatus = 'configuration_not_found';
        } else if (msg === 'OPERATION_NOT_ALLOWED') {
          firebaseAuthStatus = 'operation_not_allowed';
        } else if (msg === 'INVALID_EMAIL' || msg.includes('WEAK_PASSWORD') || probeResp.ok) {
          firebaseAuthStatus = 'enabled';
        } else {
          firebaseAuthStatus = msg.toLowerCase() || `http_${probeResp.status}`;
        }
      } catch {
        firebaseAuthStatus = 'probe_unreachable';
      }
    }

    return res.status(200).json({
      firebaseProjectIdConfigured: Boolean(firebaseProjectId),
      firebaseApiKeyConfigured: Boolean(firebaseApiKey),
      firebaseAuthStatus,
      resendConfigured,
      supabaseConfigured,
      firebaseAdminConfigured,
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ logged: false });
  }

  const clientIp = getClientIp(req);
  const rate = checkRateLimit(`auth-log:${clientIp}`, { windowMs: 60_000, max: 20 });
  if (!rate.allowed) {
    return res.status(429).json({ logged: false });
  }

  try {
    const body = await readJsonBody(req);
    const entry = {
      timestamp: new Date().toISOString(),
      event: String(body.event || 'auth_error').slice(0, 64),
      code: String(body.code || 'unknown').slice(0, 80),
      origin: String(body.origin || '').slice(0, 120),
      path: String(body.path || '').slice(0, 80),
      firebaseConfigured: Boolean(body.firebaseConfigured),
    };
    console.error('[TECHNEST_AUTH_DIAGNOSTIC]', JSON.stringify(entry));
    return res.status(200).json({ logged: true });
  } catch {
    return res.status(400).json({ logged: false });
  }
}
