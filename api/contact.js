import {
  DEFAULT_FROM_EMAIL,
  OFFICIAL_ADMIN_EMAIL,
  checkRateLimit,
  escapeHtml,
  getClientIp,
  isValidEmail,
  readJsonBody,
  sendViaResend,
} from './_utils.js';

function buildContactMessageHtml({ name, email, phone, service, message, submittedAt }) {
  const formattedDate = new Date(submittedAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });

  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#020409; color:#e2e8f0; padding:28px; max-width:680px; margin:0 auto; border:1px solid #00e5ff33; border-radius:14px;">
      <div style="border-bottom:1px solid #00e5ff44; padding-bottom:16px; margin-bottom:20px;">
        <h1 style="margin:0; font-size:22px; color:#00e5ff; letter-spacing:2px;">TECHNEST — INNOVATE NOW</h1>
        <p style="margin:6px 0 0; font-size:14px; color:#94a3b8;">New Contact Us Message</p>
      </div>

      <table style="width:100%; border-collapse:collapse; margin-bottom:20px; background:#071022; border-radius:10px; overflow:hidden;">
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8; width:170px;"><strong>Customer Name:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#f8fafc;">${escapeHtml(name)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Email Address:</strong></td>
          <td style="padding:10px 14px; font-size:13px;"><a href="mailto:${escapeHtml(email)}" style="color:#00e5ff; text-decoration:underline;">${escapeHtml(email)}</a></td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Phone Number:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#34d399;">${escapeHtml(phone)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Service Interested In:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#38bdf8;"><strong>${escapeHtml(service)}</strong></td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Submitted At:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#f8fafc;">${escapeHtml(formattedDate)} (${escapeHtml(submittedAt)})</td>
        </tr>
      </table>

      <div style="background:#081226; border:1px solid #00e5ff33; border-radius:10px; padding:16px 18px;">
        <p style="margin:0 0 8px; font-size:12px; text-transform:uppercase; letter-spacing:1.2px; color:#38bdf8;"><strong>Customer Message</strong></p>
        <p style="margin:0; font-size:14px; line-height:1.65; color:#f1f5f9; white-space:pre-wrap;">${escapeHtml(message)}</p>
      </div>

      <p style="margin:18px 0 0; font-size:12px; color:#94a3b8;">
        Click <strong>Reply</strong> in your inbox to respond directly to ${escapeHtml(name)} (${escapeHtml(email)}).
      </p>
    </div>
  `;
}

function buildContactMessageText({ name, email, phone, service, message, submittedAt }) {
  return [
    'TECHNEST — INNOVATE NOW',
    'New Contact Us Message',
    '',
    `Customer Name: ${name}`,
    `Customer Email Address: ${email}`,
    `Customer Phone Number: ${phone}`,
    `Service Interested In: ${service}`,
    `Submission Date and Time: ${submittedAt}`,
    '',
    'Customer Message:',
    message,
  ].join('\n');
}

async function supabaseRest({ supabaseUrl, serviceRoleKey, path, method = 'GET', body, prefer }) {
  const resp = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
      ...(prefer ? { Prefer: prefer } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = await resp.json().catch(() => null);
  if (!resp.ok) {
    throw new Error(data?.message || data?.hint || `Database HTTP ${resp.status}`);
  }
  return data;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ saved: false, reason: 'Method not allowed.' });
  }

  try {
    const clientIp = getClientIp(req);
    const rate = checkRateLimit(`contact:${clientIp}`, { windowMs: 60_000, max: 6 });
    if (!rate.allowed) {
      return res.status(429).json({
        saved: false,
        adminEmailStatus: 'failed',
        reason: `Too many requests. Please wait ${rate.retryAfterSec}s before trying again.`,
      });
    }

    const body = await readJsonBody(req);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const service = String(body.service || '').trim();
    const message = String(body.message || '').trim();
    const submissionKey = String(body.submissionKey || '').trim();
    const submittedAt = String(body.submittedAt || new Date().toISOString()).trim();

    if (!name || name.length < 2 || !isValidEmail(email) || !phone || !service || message.length < 10) {
      return res.status(400).json({
        saved: false,
        adminEmailStatus: 'failed',
        reason: 'Please complete all required contact form fields with a valid email address.',
      });
    }

    const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
    const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
    const anonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
    const resendApiKey = (process.env.RESEND_API_KEY || '').trim();

    let savedRecordId = '';
    let resolvedSubmittedAt = submittedAt;
    let savedToDatabase = false;

    if (supabaseUrl && serviceRoleKey) {
      if (submissionKey) {
        const existingByKey = await supabaseRest({
          supabaseUrl,
          serviceRoleKey,
          path: `project_orders?select=id,admin_email_status,email_error,created_at&submission_key=eq.${encodeURIComponent(
            submissionKey
          )}&limit=1`,
        });

        if (Array.isArray(existingByKey) && existingByKey[0]) {
          return res.status(200).json({
            saved: true,
            duplicatePrevented: true,
            submittedAt: existingByKey[0].created_at || submittedAt,
            adminEmailStatus: existingByKey[0].admin_email_status || 'sent',
            reason: existingByKey[0].email_error || '',
          });
        }
      }

      const twoMinutesAgo = new Date(Date.now() - 120_000).toISOString();
      const recentDuplicates = await supabaseRest({
        supabaseUrl,
        serviceRoleKey,
        path: `project_orders?select=id,admin_email_status,email_error,created_at&customer_email=eq.${encodeURIComponent(
          email
        )}&project_description=eq.${encodeURIComponent(
          message
        )}&created_at=gte.${encodeURIComponent(twoMinutesAgo)}&limit=1`,
      });

      if (Array.isArray(recentDuplicates) && recentDuplicates[0]) {
        return res.status(200).json({
          saved: true,
          duplicatePrevented: true,
          submittedAt: recentDuplicates[0].created_at || submittedAt,
          adminEmailStatus: recentDuplicates[0].admin_email_status || 'sent',
          reason: recentDuplicates[0].email_error || '',
        });
      }

      const inserted = await supabaseRest({
        supabaseUrl,
        serviceRoleKey,
        method: 'POST',
        path: 'project_orders?select=id,created_at',
        prefer: 'return=representation',
        body: [
          {
            order_code: null,
            submission_key: submissionKey || null,
            customer_name: name,
            whatsapp_number: phone,
            customer_email: email,
            selected_project: service,
            project_title: `${service} Contact Message`,
            project_description: message,
            required_features: [],
            preferred_tech: '',
            reference_link: '',
            uploaded_files: [],
            expected_budget: '',
            preferred_completion_date: '',
            additional_requirements: 'Submitted via Contact Page (Send a Message)',
            order_status: 'Order Received',
            quotation_notes: '',
            internal_notes: '',
            admin_email_status: 'pending',
            customer_email_status: 'not_configured',
            email_error: '',
          },
        ],
      });

      if (!Array.isArray(inserted) || !inserted[0]?.id) {
        return res.status(500).json({
          saved: false,
          adminEmailStatus: 'failed',
          reason: 'Unable to save contact message to database.',
        });
      }

      savedRecordId = inserted[0].id;
      resolvedSubmittedAt = inserted[0].created_at || submittedAt;
      savedToDatabase = true;
    } else if (supabaseUrl && anonKey) {
      // Fallback insert via RLS-enforced anon key when SUPABASE_SERVICE_ROLE_KEY is absent on Vercel
      const insertResp = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/rest/v1/project_orders`, {
        method: 'POST',
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify([
          {
            order_code: null,
            submission_key: submissionKey || null,
            customer_name: name,
            whatsapp_number: phone,
            customer_email: email,
            selected_project: service,
            project_title: `${service} Contact Message`,
            project_description: message,
            required_features: [],
            preferred_tech: '',
            reference_link: '',
            uploaded_files: [],
            expected_budget: '',
            preferred_completion_date: '',
            additional_requirements: 'Submitted via Contact Page (Send a Message)',
            order_status: 'Order Received',
            quotation_notes: '',
            internal_notes: '',
            admin_email_status: 'pending',
            customer_email_status: 'pending',
            email_error: '',
          },
        ]),
      });

      if (!insertResp.ok) {
        if (insertResp.status === 409 && submissionKey) {
          return res.status(200).json({
            saved: true,
            duplicatePrevented: true,
            submittedAt,
            adminEmailStatus: resendApiKey ? 'sent' : 'not_configured',
            reason: '',
          });
        }
        const errBody = await insertResp.json().catch(() => ({}));
        return res.status(500).json({
          saved: false,
          adminEmailStatus: 'failed',
          reason: errBody?.message || 'Unable to save contact message to database.',
        });
      }
      savedToDatabase = true;
    } else {
      return res.status(503).json({
        saved: false,
        adminEmailStatus: 'not_configured',
        reason: 'Database environment variables (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) are not configured on Vercel.',
      });
    }

    if (!resendApiKey) {
      const reason = 'Transactional email secret (RESEND_API_KEY) is not configured in Vercel environment variables.';
      if (savedRecordId && supabaseUrl && serviceRoleKey) {
        await supabaseRest({
          supabaseUrl,
          serviceRoleKey,
          method: 'PATCH',
          path: `project_orders?id=eq.${encodeURIComponent(savedRecordId)}`,
          body: { admin_email_status: 'not_configured', email_error: reason },
        }).catch(() => {});
      }

      return res.status(200).json({
        saved: savedToDatabase,
        submittedAt: resolvedSubmittedAt,
        adminEmailStatus: 'not_configured',
        reason,
      });
    }

    let adminEmailStatus = 'sent';
    let emailError = '';

    try {
      await sendViaResend({
        apiKey: resendApiKey,
        from: DEFAULT_FROM_EMAIL,
        to: [OFFICIAL_ADMIN_EMAIL],
        replyTo: email,
        subject: `New Contact Message from ${name} – TECHNEST`,
        html: buildContactMessageHtml({
          name,
          email,
          phone,
          service,
          message,
          submittedAt: resolvedSubmittedAt,
        }),
        text: buildContactMessageText({
          name,
          email,
          phone,
          service,
          message,
          submittedAt: resolvedSubmittedAt,
        }),
      });
    } catch (err) {
      adminEmailStatus = 'failed';
      emailError = err instanceof Error ? err.message : String(err);
    }

    if (savedRecordId && supabaseUrl && serviceRoleKey) {
      await supabaseRest({
        supabaseUrl,
        serviceRoleKey,
        method: 'PATCH',
        path: `project_orders?id=eq.${encodeURIComponent(savedRecordId)}`,
        body: {
          admin_email_status: adminEmailStatus,
          email_error: emailError,
          email_sent_at: adminEmailStatus === 'sent' ? new Date().toISOString() : null,
        },
      }).catch(() => {});
    }

    return res.status(200).json({
      saved: savedToDatabase,
      submittedAt: resolvedSubmittedAt,
      adminEmailStatus,
      reason: emailError,
    });
  } catch (err) {
    return res.status(500).json({
      saved: false,
      adminEmailStatus: 'failed',
      reason: err instanceof Error ? err.message : 'Unexpected server error.',
    });
  }
}
