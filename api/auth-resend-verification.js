import {
  DEFAULT_FROM_EMAIL,
  checkRateLimit,
  escapeHtml,
  getClientIp,
  getFirebaseServiceAccount,
  getGoogleAccessToken,
  isValidEmail,
  readJsonBody,
  resolveSiteOrigin,
  sendViaResend,
} from './_utils.js';

function buildVerificationEmailHtml({ displayName, verifyLink }) {
  const safeName = displayName ? escapeHtml(displayName) : 'there';
  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#020409; color:#f1f5f9; padding:28px; max-width:600px; margin:0 auto; border:1px solid #00e5ff33; border-radius:14px;">
      <div style="border-bottom:1px solid #00e5ff33; padding-bottom:14px; margin-bottom:20px;">
        <h1 style="margin:0; font-size:20px; color:#00e5ff; letter-spacing:2px;">TECHNEST — INNOVATE NOW</h1>
        <p style="margin:6px 0 0; font-size:13px; color:#94a3b8;">Verify Your Email Address</p>
      </div>
      <p style="font-size:14px; line-height:1.6;">Hello ${safeName},</p>
      <p style="font-size:14px; line-height:1.6;">
        Please verify your email address to activate your TECHNEST account and sign in securely.
      </p>
      <div style="margin:24px 0; text-align:center;">
        <a href="${escapeHtml(verifyLink)}" style="display:inline-block; background:#00e5ff; color:#020409; font-weight:700; text-decoration:none; padding:12px 24px; border-radius:10px; font-size:14px;">
          Verify Email Address
        </a>
      </div>
      <p style="font-size:12px; color:#94a3b8; line-height:1.6;">
        If the button does not work, copy and paste this link into your browser:<br/>
        <a href="${escapeHtml(verifyLink)}" style="color:#38bdf8; word-break:break-all;">${escapeHtml(verifyLink)}</a>
      </p>
      <p style="font-size:12px; color:#64748b; margin-top:18px;">
        If you did not request this email, you can safely ignore it.
      </p>
    </div>
  `;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ sent: false, reason: 'Method not allowed.' });
  }

  try {
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();

    if (!isValidEmail(email)) {
      return res.status(400).json({
        sent: false,
        reason: 'Please enter a valid email address.',
      });
    }

    const clientIp = getClientIp(req);
    const ipRate = checkRateLimit(`resend-ip:${clientIp}`, { windowMs: 60_000, max: 5 });
    if (!ipRate.allowed) {
      return res.status(429).json({
        sent: false,
        reason: `Too many requests. Please wait ${ipRate.retryAfterSec}s before trying again.`,
      });
    }

    const emailRate = checkRateLimit(`resend-email:${email}`, { windowMs: 60_000, max: 1 });
    if (!emailRate.allowed) {
      return res.status(429).json({
        sent: false,
        reason: `Please wait ${emailRate.retryAfterSec}s before requesting another verification email.`,
      });
    }

    const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
    const serviceAccount = getFirebaseServiceAccount();

    if (!resendApiKey || !serviceAccount) {
      return res.status(503).json({
        sent: false,
        configured: false,
        reason: 'Server-side Resend verification is not configured on Vercel yet.',
      });
    }

    const accessToken = await getGoogleAccessToken(serviceAccount);
    const baseToolkitUrl = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
      serviceAccount.projectId
    )}`;

    const lookupResp = await fetch(`${baseToolkitUrl}/accounts:lookup`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: [email] }),
    });

    const lookupData = await lookupResp.json().catch(() => ({}));
    if (!lookupResp.ok) {
      throw new Error(lookupData?.error?.message || 'Unable to inspect verification status.');
    }

    const foundUser = Array.isArray(lookupData?.users) ? lookupData.users[0] : null;

    // Never reveal whether an arbitrary email address exists or is already verified
    if (!foundUser || foundUser.emailVerified) {
      return res.status(200).json({
        sent: true,
        message:
          'If an unverified account exists for this email address, a verification email has been sent. Please check your inbox and spam folder.',
      });
    }

    const origin = resolveSiteOrigin(req);
    const continueUrl = `${origin}/login?verified=1`;

    const oobResp = await fetch(`${baseToolkitUrl}/accounts:sendOobCode`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requestType: 'VERIFY_EMAIL',
        email,
        continueUrl,
        returnOobLink: true,
      }),
    });

    const oobData = await oobResp.json().catch(() => ({}));
    if (!oobResp.ok || !oobData?.oobLink) {
      throw new Error(oobData?.error?.message || 'Unable to generate verification link.');
    }

    await sendViaResend({
      apiKey: resendApiKey,
      from: DEFAULT_FROM_EMAIL,
      to: [email],
      subject: 'Verify Your Email Address – TECHNEST',
      html: buildVerificationEmailHtml({
        displayName: foundUser.displayName || '',
        verifyLink: oobData.oobLink,
      }),
      text: [
        'TECHNEST — INNOVATE NOW',
        '',
        'Verify your email address to activate your TECHNEST account:',
        oobData.oobLink,
      ].join('\n'),
    });

    return res.status(200).json({
      sent: true,
      message:
        'If an unverified account exists for this email address, a verification email has been sent. Please check your inbox and spam folder.',
    });
  } catch (err) {
    return res.status(500).json({
      sent: false,
      reason: err instanceof Error ? err.message : 'Unable to send verification email right now.',
    });
  }
}
