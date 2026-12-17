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

function formatOrderTimestamp(isoString) {
  const dateObj = new Date(isoString || Date.now());
  if (Number.isNaN(dateObj.getTime())) return String(isoString || '');
  return `${dateObj.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  })} IST (${dateObj.toISOString()})`;
}

function buildAdminOrderEmailHtml(order) {
  const safeRefLink = /^https?:\/\//i.test(String(order.reference_link || '').trim())
    ? String(order.reference_link).trim()
    : '';
  const features = Array.isArray(order.required_features) ? order.required_features : [];
  const files = Array.isArray(order.uploaded_files) ? order.uploaded_files : [];
  const serviceDisplay = order.project_title
    ? `${order.selected_project} — ${order.project_title}`
    : order.selected_project;

  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#020409; color:#e2e8f0; padding:28px; max-width:700px; margin:0 auto; border:1px solid #00e5ff33; border-radius:14px;">
      <div style="border-bottom:1px solid #00e5ff44; padding-bottom:16px; margin-bottom:20px;">
        <h1 style="margin:0; font-size:22px; color:#00e5ff; letter-spacing:2px;">TECHNEST — INNOVATE NOW</h1>
        <p style="margin:6px 0 0; font-size:14px; color:#94a3b8;">New Customer Project Order Notification</p>
      </div>

      <table style="width:100%; border-collapse:collapse; margin-bottom:20px; background:#071022; border-radius:10px; overflow:hidden;">
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8; width:190px;"><strong>Unique Order ID:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#00e5ff; font-family:monospace;"><strong>${escapeHtml(order.order_code)}</strong></td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Order Date &amp; Time:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#f8fafc;">${escapeHtml(formatOrderTimestamp(order.created_at))}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Customer Name:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#f8fafc;">${escapeHtml(order.customer_name)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Customer Email:</strong></td>
          <td style="padding:10px 14px; font-size:13px;"><a href="mailto:${escapeHtml(order.customer_email)}" style="color:#00e5ff; text-decoration:underline;">${escapeHtml(order.customer_email)}</a></td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Phone / WhatsApp:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#34d399;">${escapeHtml(order.whatsapp_number)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Project / Service:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#38bdf8;"><strong>${escapeHtml(serviceDisplay)}</strong></td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Expected Budget:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#f8fafc;">${escapeHtml(order.expected_budget || 'Not specified')}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Completion Timeline:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#f8fafc;">${escapeHtml(order.preferred_completion_date || 'Flexible')}</td>
        </tr>
      </table>

      <div style="background:#081226; border:1px solid #00e5ff33; border-radius:10px; padding:16px 18px; margin-bottom:16px;">
        <p style="margin:0 0 8px; font-size:12px; text-transform:uppercase; letter-spacing:1.2px; color:#38bdf8;"><strong>Project Description</strong></p>
        <p style="margin:0; font-size:14px; line-height:1.65; color:#f1f5f9; white-space:pre-wrap;">${escapeHtml(order.project_description)}</p>
      </div>

      <p style="margin:6px 0; font-size:13px;"><strong>Required Features:</strong> ${features.length > 0 ? features.map(escapeHtml).join(', ') : 'None selected'}</p>
      <p style="margin:6px 0; font-size:13px;"><strong>Preferred Technology:</strong> ${escapeHtml(order.preferred_tech || 'Not specified')}</p>
      <p style="margin:6px 0; font-size:13px;"><strong>Reference Link:</strong> ${
        safeRefLink
          ? `<a href="${escapeHtml(safeRefLink)}" style="color:#00e5ff; text-decoration:underline;">${escapeHtml(safeRefLink)}</a>`
          : 'Not provided'
      }</p>
      ${
        order.additional_requirements
          ? `<p style="margin:6px 0; font-size:13px; white-space:pre-wrap;"><strong>Additional Notes:</strong> ${escapeHtml(order.additional_requirements)}</p>`
          : ''
      }
      ${
        files.length > 0
          ? `<p style="margin:10px 0 4px; font-size:13px;"><strong>Uploaded Attachments:</strong></p><ul style="margin:4px 0 8px 18px; font-size:13px;">${files
              .map((f) => {
                const fileUrl = /^https?:\/\//i.test(String(f?.url || '').trim())
                  ? String(f.url).trim()
                  : '';
                return fileUrl
                  ? `<li><a href="${escapeHtml(fileUrl)}" style="color:#00e5ff; text-decoration:underline;">${escapeHtml(f?.name || fileUrl)}</a></li>`
                  : `<li>${escapeHtml(f?.name || 'Attachment')}</li>`;
              })
              .join('')}</ul>`
          : ''
      }

      <p style="margin:18px 0 0; font-size:12px; color:#94a3b8;">
        Open the TECHNEST Admin Dashboard to review and manage this order (${escapeHtml(order.order_code)}).
      </p>
    </div>
  `;
}

function buildAdminOrderEmailText(order) {
  const serviceDisplay = order.project_title
    ? `${order.selected_project} — ${order.project_title}`
    : order.selected_project;
  return [
    'TECHNEST — INNOVATE NOW',
    'New Project Order Received',
    '',
    `Unique Order ID: ${order.order_code}`,
    `Order Date & Time: ${formatOrderTimestamp(order.created_at)}`,
    `Customer Name: ${order.customer_name}`,
    `Customer Email: ${order.customer_email}`,
    `Phone Number: ${order.whatsapp_number}`,
    `Project / Service: ${serviceDisplay}`,
    `Budget: ${order.expected_budget || 'Not specified'}`,
    `Preferred Completion Date: ${order.preferred_completion_date || 'Flexible'}`,
    '',
    'Project Description:',
    order.project_description,
    '',
    order.preferred_tech ? `Preferred Technology: ${order.preferred_tech}` : '',
    order.reference_link ? `Reference Link: ${order.reference_link}` : '',
    order.additional_requirements ? `Additional Notes: ${order.additional_requirements}` : '',
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

function buildStatusUpdateEmailHtml(order) {
  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#020409; color:#f1f5f9; padding:28px; max-width:640px; margin:0 auto; border:1px solid #00e5ff33; border-radius:14px;">
      <h1 style="margin:0 0 8px; font-size:22px; color:#00e5ff; letter-spacing:2px;">TECHNEST — PROJECT UPDATE</h1>
      <p style="font-size:14px; line-height:1.6;">Hello <strong>${escapeHtml(order.customer_name)}</strong>,</p>
      <p style="font-size:14px; line-height:1.6;">There is a new update regarding your TECHNEST project order:</p>

      <div style="background:#081226; border:1px solid #00e5ff44; padding:18px; border-radius:10px; margin:18px 0;">
        <p style="margin:5px 0; font-size:13px;"><strong>Order ID:</strong> <span style="color:#00e5ff; font-family:monospace;">${escapeHtml(order.order_code)}</span></p>
        <p style="margin:5px 0; font-size:13px;"><strong>Project:</strong> ${escapeHtml(order.selected_project)} — ${escapeHtml(order.project_title)}</p>
        <p style="margin:5px 0; font-size:14px;"><strong>Current Status:</strong> <span style="color:#00e5ff; font-weight:bold;">${escapeHtml(order.order_status)}</span></p>
        ${
          order.quotation_notes
            ? `<p style="margin:10px 0 0; font-size:13px; white-space:pre-wrap;"><strong>Notes from TECHNEST:</strong><br/>${escapeHtml(order.quotation_notes)}</p>`
            : ''
        }
      </div>

      <p style="font-size:12px; color:#94a3b8;">Questions? Email <a href="mailto:technestdigitals1625@gmail.com" style="color:#00e5ff;">technestdigitals1625@gmail.com</a> or WhatsApp +91 8270430051 / +91 6382626967.</p>
    </div>
  `;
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
    const rate = checkRateLimit(`order-notify:${clientIp}`, { windowMs: 60_000, max: 12 });
    if (!rate.allowed) {
      return res.status(429).json({
        saved: false,
        adminEmailStatus: 'failed',
        customerEmailStatus: 'admin_only',
        reason: `Too many requests. Please wait ${rate.retryAfterSec}s before trying again.`,
      });
    }

    const body = await readJsonBody(req);
    const orderCode = String(body.orderCode || body.order?.order_code || '').trim();
    const mode = String(body.mode || 'initial').trim();
    const forceRetry = Boolean(body.forceRetry);
    const incomingOrder = body.order && typeof body.order === 'object' ? body.order : null;

    if (!orderCode) {
      return res.status(400).json({
        saved: false,
        adminEmailStatus: 'failed',
        customerEmailStatus: 'admin_only',
        reason: 'Missing orderCode.',
      });
    }

    const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
    const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
    const resendApiKey = (process.env.RESEND_API_KEY || '').trim();

    let orderRecord = incomingOrder
      ? {
          order_code: orderCode,
          customer_name: String(incomingOrder.customer_name || '').trim(),
          whatsapp_number: String(incomingOrder.whatsapp_number || '').trim(),
          customer_email: String(incomingOrder.customer_email || '').trim(),
          selected_project: String(incomingOrder.selected_project || '').trim(),
          project_title: String(incomingOrder.project_title || '').trim(),
          project_description: String(incomingOrder.project_description || '').trim(),
          required_features: Array.isArray(incomingOrder.required_features)
            ? incomingOrder.required_features
            : [],
          preferred_tech: String(incomingOrder.preferred_tech || '').trim(),
          reference_link: String(incomingOrder.reference_link || '').trim(),
          uploaded_files: Array.isArray(incomingOrder.uploaded_files)
            ? incomingOrder.uploaded_files
            : [],
          expected_budget: String(incomingOrder.expected_budget || '').trim(),
          preferred_completion_date: String(incomingOrder.preferred_completion_date || '').trim(),
          additional_requirements: String(incomingOrder.additional_requirements || '').trim(),
          order_status: String(incomingOrder.order_status || 'Pending').trim(),
          quotation_notes: String(incomingOrder.quotation_notes || '').trim(),
          internal_notes: String(incomingOrder.internal_notes || '').trim(),
          created_at: String(incomingOrder.created_at || new Date().toISOString()).trim(),
        }
      : null;

    let dbRowId = '';

    // 1. Check / persist order record in Supabase `project_orders` (prevents duplicates, preserves order on email fail)
    if (supabaseUrl && serviceRoleKey) {
      const existingRows = await supabaseRest({
        supabaseUrl,
        serviceRoleKey,
        path: `project_orders?select=*&order_code=eq.${encodeURIComponent(orderCode)}&limit=1`,
      }).catch(() => []);

      const existing = Array.isArray(existingRows) ? existingRows[0] : null;
      if (existing) {
        dbRowId = existing.id;
        if (!orderRecord) {
          orderRecord = existing;
        }
        if (mode === 'initial' && existing.admin_email_status === 'sent' && !forceRetry) {
          return res.status(200).json({
            saved: true,
            alreadySent: true,
            adminEmailStatus: 'sent',
            customerEmailStatus: existing.customer_email_status || 'admin_only',
            reason: '',
          });
        }
      }

      if (mode === 'sync_status' && existing) {
        await supabaseRest({
          supabaseUrl,
          serviceRoleKey,
          method: 'PATCH',
          path: `project_orders?id=eq.${encodeURIComponent(existing.id)}`,
          body: {
            order_status: String(body.order_status || existing.order_status),
            quotation_notes: String(body.quotation_notes ?? existing.quotation_notes ?? ''),
            internal_notes: String(body.internal_notes ?? existing.internal_notes ?? ''),
          },
        });
        return res.status(200).json({ saved: true, synced: true });
      }

      if (!existing && orderRecord) {
        const inserted = await supabaseRest({
          supabaseUrl,
          serviceRoleKey,
          method: 'POST',
          path: 'project_orders?select=id,created_at',
          prefer: 'return=representation',
          body: [
            {
              order_code: orderRecord.order_code,
              submission_key: orderRecord.order_code,
              customer_name: orderRecord.customer_name,
              whatsapp_number: orderRecord.whatsapp_number,
              customer_email: orderRecord.customer_email,
              selected_project: orderRecord.selected_project,
              project_title: orderRecord.project_title,
              project_description: orderRecord.project_description,
              required_features: orderRecord.required_features,
              preferred_tech: orderRecord.preferred_tech,
              reference_link: orderRecord.reference_link,
              uploaded_files: orderRecord.uploaded_files,
              expected_budget: orderRecord.expected_budget,
              preferred_completion_date: orderRecord.preferred_completion_date,
              additional_requirements: orderRecord.additional_requirements,
              order_status: orderRecord.order_status,
              quotation_notes: orderRecord.quotation_notes,
              internal_notes: orderRecord.internal_notes,
              admin_email_status: 'pending',
              customer_email_status: 'admin_only',
              email_error: '',
            },
          ],
        }).catch(() => null);

        if (Array.isArray(inserted) && inserted[0]?.id) {
          dbRowId = inserted[0].id;
        }
      }
    }

    if (!orderRecord || !orderRecord.customer_name || !isValidEmail(orderRecord.customer_email)) {
      return res.status(400).json({
        saved: Boolean(dbRowId),
        adminEmailStatus: 'failed',
        customerEmailStatus: 'admin_only',
        reason: 'Complete order details could not be loaded for notification.',
      });
    }

    if (!resendApiKey) {
      const reason =
        'Transactional email secret (RESEND_API_KEY) is not configured in Vercel Environment Variables.';
      if (dbRowId && supabaseUrl && serviceRoleKey) {
        await supabaseRest({
          supabaseUrl,
          serviceRoleKey,
          method: 'PATCH',
          path: `project_orders?id=eq.${encodeURIComponent(dbRowId)}`,
          body: { admin_email_status: 'not_configured', email_error: reason },
        }).catch(() => {});
      }
      return res.status(200).json({
        saved: true,
        adminEmailStatus: 'not_configured',
        customerEmailStatus: 'admin_only',
        reason,
      });
    }

    // 2. Send optional admin-initiated status update to customer ONLY when mode === 'status_update'
    if (mode === 'status_update') {
      let customerEmailStatus = 'sent';
      let statusError = '';
      try {
        await sendViaResend({
          apiKey: resendApiKey,
          from: DEFAULT_FROM_EMAIL,
          to: [orderRecord.customer_email],
          replyTo: OFFICIAL_ADMIN_EMAIL,
          subject: `TECHNEST – Project Order Update (${orderRecord.order_code})`,
          html: buildStatusUpdateEmailHtml(orderRecord),
        });
      } catch (err) {
        customerEmailStatus = 'failed';
        statusError = err instanceof Error ? err.message : String(err);
      }

      if (dbRowId && supabaseUrl && serviceRoleKey) {
        await supabaseRest({
          supabaseUrl,
          serviceRoleKey,
          method: 'PATCH',
          path: `project_orders?id=eq.${encodeURIComponent(dbRowId)}`,
          body: {
            customer_email_status: customerEmailStatus,
            email_error: statusError,
            email_sent_at: customerEmailStatus === 'sent' ? new Date().toISOString() : null,
          },
        }).catch(() => {});
      }

      return res.status(200).json({
        saved: true,
        adminEmailStatus: 'sent',
        customerEmailStatus,
        reason: statusError,
      });
    }

    // 3. Initial / Retry order notification: send EXCLUSIVELY to configured TECHNEST Admin email
    let adminEmailStatus = 'sent';
    let emailError = '';

    try {
      await sendViaResend({
        apiKey: resendApiKey,
        from: DEFAULT_FROM_EMAIL,
        to: [OFFICIAL_ADMIN_EMAIL],
        replyTo: orderRecord.customer_email,
        subject: 'New Project Order Received – TECHNEST',
        html: buildAdminOrderEmailHtml(orderRecord),
        text: buildAdminOrderEmailText(orderRecord),
      });
    } catch (err) {
      adminEmailStatus = 'failed';
      emailError = err instanceof Error ? err.message : String(err);
      console.error('[TECHNEST_ORDER_EMAIL_ERROR]', orderCode, emailError);
    }

    if (dbRowId && supabaseUrl && serviceRoleKey) {
      await supabaseRest({
        supabaseUrl,
        serviceRoleKey,
        method: 'PATCH',
        path: `project_orders?id=eq.${encodeURIComponent(dbRowId)}`,
        body: {
          admin_email_status: adminEmailStatus,
          customer_email_status: 'admin_only',
          email_error: emailError,
          email_sent_at: adminEmailStatus === 'sent' ? new Date().toISOString() : null,
        },
      }).catch(() => {});
    }

    return res.status(200).json({
      saved: true,
      adminEmailStatus,
      customerEmailStatus: 'admin_only',
      reason: emailError,
    });
  } catch (err) {
    return res.status(500).json({
      saved: false,
      adminEmailStatus: 'failed',
      customerEmailStatus: 'admin_only',
      reason: err instanceof Error ? err.message : 'Unexpected server error.',
    });
  }
}
