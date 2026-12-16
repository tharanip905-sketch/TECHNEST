/**
 * Server-side script to create/update an authorized TECHNEST Firebase administrator
 * and assign secure Firebase Custom Claims (`admin: true, role: 'admin'`).
 * Uses Node.js built-in crypto + fetch (no extra npm install required).
 * NEVER run this or ship service keys in browser code.
 *
 * Usage:
 *   $env:GOOGLE_APPLICATION_CREDENTIALS="C:\path\to\serviceAccountKey.json"
 *   node scripts/set-admin-claim.mjs technestdigitals1625@gmail.com
 *
 * Optional (to also create user if missing, verify email, and set/update password):
 *   $env:ADMIN_PASSWORD="YourStrongPassword"
 *   node scripts/set-admin-claim.mjs technestdigitals1625@gmail.com
 */
import fs from 'node:fs';
import { createSign } from 'node:crypto';

const AUTHORIZED_ADMIN_EMAIL = 'technestdigitals1625@gmail.com';
const args = process.argv.slice(2);
const emailArg = (args.find((a) => !a.startsWith('-')) || '').trim().toLowerCase();
const passwordEnv = (process.env.ADMIN_PASSWORD || '').trim();

if (!emailArg) {
  console.error('Usage: node scripts/set-admin-claim.mjs <admin-email>');
  process.exit(1);
}

if (emailArg !== AUTHORIZED_ADMIN_EMAIL) {
  console.error(
    `Refused: Admin privileges are restricted exclusively to ${AUTHORIZED_ADMIN_EMAIL}.`
  );
  process.exit(1);
}

const serviceAccountPath =
  process.env.FIREBASE_SERVICE_ACCOUNT_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!serviceAccountPath || !fs.existsSync(serviceAccountPath)) {
  console.error(
    'Missing Firebase Admin SDK service account JSON.\n' +
      'Set FIREBASE_SERVICE_ACCOUNT_PATH or GOOGLE_APPLICATION_CREDENTIALS to your downloaded key file path.'
  );
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
const projectId = serviceAccount.project_id;
if (!projectId || !serviceAccount.client_email || !serviceAccount.private_key) {
  console.error('Invalid Firebase service account JSON file.');
  process.exit(1);
}

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function getAccessToken() {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64Url(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: 'https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/firebase',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );
  const unsigned = `${header}.${payload}`;
  const signer = createSign('RSA-SHA256');
  signer.update(unsigned);
  signer.end();
  const sig = signer
    .sign(serviceAccount.private_key, 'base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${sig}`,
    }),
  });
  const data = await resp.json();
  if (!resp.ok || !data?.access_token) {
    throw new Error(data?.error_description || 'Failed to get Google OAuth access token.');
  }
  return data.access_token;
}

async function identityToolkit(accessToken, endpoint, body) {
  const url = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/${endpoint}`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data?.error?.message || `Identity Toolkit HTTP ${resp.status}`);
  }
  return data;
}

async function main() {
  const accessToken = await getAccessToken();

  const lookup = await identityToolkit(accessToken, 'accounts:lookup', { email: [emailArg] });
  let user = Array.isArray(lookup?.users) ? lookup.users[0] : null;

  if (!user) {
    if (!passwordEnv || passwordEnv.length < 6) {
      throw new Error(
        `User ${emailArg} does not exist yet in Firebase project ${projectId}. ` +
          'Create it in Firebase Console -> Authentication -> Users, or set $env:ADMIN_PASSWORD (>= 6 chars) and re-run.'
      );
    }
    const created = await identityToolkit(accessToken, 'accounts', {
      email: emailArg,
      password: passwordEnv,
      emailVerified: true,
    });
    user = { localId: created.localId, email: emailArg, customAttributes: '{}' };
    console.log(`Created verified Firebase user ${emailArg} (uid=${user.localId}).`);
  }

  let existingClaims = {};
  try {
    existingClaims = user.customAttributes ? JSON.parse(user.customAttributes) : {};
  } catch {
    existingClaims = {};
  }

  const nextClaims = {
    ...existingClaims,
    admin: true,
    role: 'admin',
  };

  await identityToolkit(accessToken, 'accounts:update', {
    localId: user.localId,
    emailVerified: true,
    ...(passwordEnv ? { password: passwordEnv } : {}),
    customAttributes: JSON.stringify(nextClaims),
  });

  console.log(`Granted admin custom claim to ${emailArg} (uid=${user.localId}).`);
  console.log('Email verified status set to true.');
  if (passwordEnv) {
    console.log('Password updated from ADMIN_PASSWORD.');
  }
}

main().catch((err) => {
  console.error('Failed to configure admin account:', err.message);
  process.exit(1);
});
