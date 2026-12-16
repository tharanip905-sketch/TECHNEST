// ============================================================================
// TECHNEST - Project Order Email Notification Edge Function
// Deploy: supabase functions deploy send-order-notification
// Secrets:
//   supabase secrets set RESEND_API_KEY=re_xxx
//   supabase secrets set FROM_EMAIL="TECHNEST <onboarding@resend.dev>"
// ============================================================================

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.46.1';

const OFFICIAL_RECIPIENT_EMAILS = ['technestdigitals1625@gmail.com'];

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildAdminOrderHtml(order: Record<string, any>): string {
  const safeRefLink = /^https?:\/\//i.test(String(order.reference_link || '').trim())
    ? String(order.reference_link).trim()
    : '';
  const features = Array.isArray(order.required_features) ? order.required_features : [];
  const files = Array.isArray(order.uploaded_files) ? order.uploaded_files : [];

  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#020409; color:#e2e8f0; padding:28px; max-width:720px; margin:0 auto; border:1px solid #00e5ff33; border-radius:14px;">
      <div style="border-bottom:1px solid #00e5ff44; padding-bottom:16px; margin-bottom:20px;">
        <h1 style="margin:0; font-size:22px; color:#00e5ff; letter-spacing:2px;">TECHNEST — INNOVATE NOW</h1>
        <p style="margin:6px 0 0; font-size:14px; color:#94a3b8;">New Customer Project Order Notification</p>
      </div>

      <table style="width:100%; border-collapse:collapse; margin-bottom:20px; background:#071022; border-radius:8px;">
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Order ID:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#00e5ff; font-family:monospace;"><strong>${escapeHtml(order.order_code)}</strong></td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Status:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#38bdf8;">${escapeHtml(order.order_status)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Submitted At:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#f8fafc;">${escapeHtml(order.created_at)}</td>
        </tr>
      </table>

      <h2 style="font-size:15px; color:#38bdf8; margin:18px 0 8px;">1. Customer Information</h2>
      <p style="margin:4px 0; font-size:13px;"><strong>Full Name:</strong> ${escapeHtml(order.customer_name)}</p>
      <p style="margin:4px 0; font-size:13px;"><strong>WhatsApp Number:</strong> ${escapeHtml(order.whatsapp_number)}</p>
      <p style="margin:4px 0; font-size:13px;"><strong>Email Address:</strong> ${escapeHtml(order.customer_email)}</p>

      <h2 style="font-size:15px; color:#38bdf8; margin:18px 0 8px;">2. Selected Project &amp; Requirements</h2>
      <p style="margin:4px 0; font-size:13px;"><strong>Selected Project Type:</strong> ${escapeHtml(order.selected_project)}</p>
      <p style="margin:4px 0; font-size:13px;"><strong>Project Title:</strong> ${escapeHtml(order.project_title)}</p>
      <p style="margin:6px 0 4px; font-size:13px; white-space:pre-wrap;"><strong>Description:</strong><br/>${escapeHtml(order.project_description)}</p>
      <p style="margin:4px 0; font-size:13px;"><strong>Required Features:</strong> ${features.length > 0 ? features.map(escapeHtml).join(', ') : 'None selected'}</p>
      <p style="margin:4px 0; font-size:13px;"><strong>Preferred Technology:</strong> ${escapeHtml(order.preferred_tech || 'Not specified')}</p>
      <p style="margin:4px 0; font-size:13px;"><strong>Reference Link:</strong> ${
        safeRefLink
          ? `<a href="${escapeHtml(safeRefLink)}" style="color:#00e5ff; text-decoration:underline;">${escapeHtml(safeRefLink)}</a>`
          : 'Not provided'
      }</p>

      <h2 style="font-size:15px; color:#38bdf8; margin:18px 0 8px;">3. Project Preferences</h2>
      <p style="margin:4px 0; font-size:13px;"><strong>Expected Budget:</strong> ${escapeHtml(order.expected_budget || 'Not specified')}</p>
      <p style="margin:4px 0; font-size:13px;"><strong>Preferred Completion Date:</strong> ${escapeHtml(order.preferred_completion_date || 'Flexible')}</p>
      <p style="margin:4px 0; font-size:13px; white-space:pre-wrap;"><strong>Additional Notes:</strong> ${escapeHtml(order.additional_requirements || 'None')}</p>

      ${
        files.length > 0
          ? `<h2 style="font-size:15px; color:#38bdf8; margin:18px 0 8px;">4. Uploaded Files</h2><ul style="margin:4px 0 8px 18px; font-size:13px;">${files
              .map((f: any) => {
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
    </div>
  `;
}

function buildCustomerConfirmationText(order: Record<string, any>): string {
  const projectLabel = order.project_title
    ? `${order.selected_project} — ${order.project_title}`
    : order.selected_project;

  return [
    `Hello ${order.customer_name},`,
    '',
    'Thank you for choosing TECHNEST!',
    '',
    'Your project order has been successfully received.',
    '',
    `Order ID: ${order.order_code}`,
    `Project: ${projectLabel}`,
    '',
    'Our team will review your requirements and contact you soon.',
    '',
    'Thank you,',
    'TECHNEST – INNOVATE NOW',
  ].join('\n');
}

function buildCustomerConfirmationHtml(order: Record<string, any>): string {
  const projectLabel = order.project_title
    ? `${order.selected_project} — ${order.project_title}`
    : order.selected_project;

  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#020409; color:#f1f5f9; padding:28px; max-width:640px; margin:0 auto; border:1px solid #00e5ff33; border-radius:14px;">
      <h1 style="margin:0 0 8px; font-size:22px; color:#00e5ff; letter-spacing:2px;">TECHNEST — INNOVATE NOW</h1>
      <p style="margin:0 0 18px; font-size:14px; color:#c084fc;">Thank You for Choosing TECHNEST!</p>

      <p style="font-size:14px; line-height:1.6;">Hello <strong>${escapeHtml(order.customer_name)}</strong>,</p>
      <p style="font-size:14px; line-height:1.6;">Thank you for choosing TECHNEST!</p>
      <p style="font-size:14px; line-height:1.6;">Your project order has been successfully received.</p>

      <div style="background:#081226; border:1px solid #00e5ff44; padding:18px; border-radius:10px; margin:18px 0;">
        <p style="margin:5px 0; font-size:13px;"><strong>Order ID:</strong> <span style="color:#00e5ff; font-family:monospace;">${escapeHtml(order.order_code)}</span></p>
        <p style="margin:5px 0; font-size:13px;"><strong>Project:</strong> ${escapeHtml(projectLabel)}</p>
        <p style="margin:5px 0; font-size:13px;"><strong>Submitted At:</strong> ${escapeHtml(order.created_at)}</p>
      </div>

      <p style="font-size:14px; line-height:1.6;">Our team will review your requirements and contact you soon.</p>
      <p style="font-size:14px; line-height:1.6; margin-bottom:0;">Thank you,<br/><strong>TECHNEST – INNOVATE NOW</strong></p>

      <div style="border-top:1px solid #1e293b; padding-top:14px; margin-top:20px; font-size:12px; color:#94a3b8;">
        <p style="margin:4px 0;"><strong>TECHNEST Contact Information:</strong></p>
        <p style="margin:4px 0;">Email: <a href="mailto:technestdigitals1625@gmail.com" style="color:#00e5ff;">technestdigitals1625@gmail.com</a></p>
        <p style="margin:4px 0;">WhatsApp Business: +91 8270430051 • +91 6382626967</p>
      </div>
    </div>
  `;
}

function buildContactMessageHtml(contact: {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  submittedAt: string;
}): string {
  const formattedDate = new Date(contact.submittedAt).toLocaleString('en-IN', {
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
          <td style="padding:10px 14px; font-size:13px; color:#f8fafc;">${escapeHtml(contact.name)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Email Address:</strong></td>
          <td style="padding:10px 14px; font-size:13px;"><a href="mailto:${escapeHtml(contact.email)}" style="color:#00e5ff; text-decoration:underline;">${escapeHtml(contact.email)}</a></td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Phone Number:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#34d399;">${escapeHtml(contact.phone)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Service Interested In:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#38bdf8;"><strong>${escapeHtml(contact.service)}</strong></td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-size:13px; color:#94a3b8;"><strong>Submitted At:</strong></td>
          <td style="padding:10px 14px; font-size:13px; color:#f8fafc;">${escapeHtml(formattedDate)} (${escapeHtml(contact.submittedAt)})</td>
        </tr>
      </table>

      <div style="background:#081226; border:1px solid #00e5ff33; border-radius:10px; padding:16px 18px;">
        <p style="margin:0 0 8px; font-size:12px; text-transform:uppercase; letter-spacing:1.2px; color:#38bdf8;"><strong>Customer Message</strong></p>
        <p style="margin:0; font-size:14px; line-height:1.65; color:#f1f5f9; white-space:pre-wrap;">${escapeHtml(contact.message)}</p>
      </div>

      <p style="margin:18px 0 0; font-size:12px; color:#94a3b8;">
        Click <strong>Reply</strong> in your inbox to respond directly to ${escapeHtml(contact.name)} (${escapeHtml(contact.email)}).
      </p>
    </div>
  `;
}

function buildContactMessageText(contact: {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  submittedAt: string;
}): string {
  return [
    'TECHNEST — INNOVATE NOW',
    'New Contact Us Message',
    '',
    `Customer Name: ${contact.name}`,
    `Customer Email Address: ${contact.email}`,
    `Customer Phone Number: ${contact.phone}`,
    `Service Interested In: ${contact.service}`,
    `Submission Date and Time: ${contact.submittedAt}`,
    '',
    'Customer Message:',
    contact.message,
  ].join('\n');
}

function buildStatusUpdateHtml(order: Record<string, any>): string {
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

async function sendViaResend({
  apiKey,
  from,
  to,
  replyTo,
  subject,
  html,
  text,
}: {
  apiKey: string;
  from: string;
  to: string[];
  replyTo?: string;
  subject: string;
  html: string;
  text?: string;
}) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to,
      reply_to: replyTo,
      subject,
      html,
      ...(text ? { text } : {}),
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.id) {
    throw new Error(data?.message || data?.error || `Email provider HTTP ${res.status}`);
  }
  return data;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const resendApiKey = (Deno.env.get('RESEND_API_KEY') || '').trim();
    const fromEmail = Deno.env.get('FROM_EMAIL') || 'TECHNEST <onboarding@resend.dev>';

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(
        JSON.stringify({
          adminEmailStatus: 'failed',
          customerEmailStatus: 'failed',
          reason: 'Supabase service credentials are missing on Edge Function.',
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const { orderCode, mode = 'initial', forceRetry = false } = body;

    if (mode === 'contact') {
      const adminClient = createClient(supabaseUrl, serviceRoleKey);
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim();
      const phone = String(body.phone || '').trim();
      const service = String(body.service || '').trim();
      const message = String(body.message || '').trim();
      const submissionKey = String(body.submissionKey || '').trim();
      const submittedAt = String(body.submittedAt || new Date().toISOString()).trim();

      if (!name || name.length < 2 || !email || !phone || !service || !message || message.length < 10) {
        return new Response(
          JSON.stringify({
            saved: false,
            adminEmailStatus: 'failed',
            reason: 'Please complete all required contact form fields.',
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (submissionKey) {
        const { data: existingByKey } = await adminClient
          .from('project_orders')
          .select('id, admin_email_status, email_error, created_at')
          .eq('submission_key', submissionKey)
          .maybeSingle();

        if (existingByKey) {
          return new Response(
            JSON.stringify({
              saved: true,
              duplicatePrevented: true,
              submittedAt: existingByKey.created_at || submittedAt,
              adminEmailStatus: existingByKey.admin_email_status || 'sent',
              reason: existingByKey.email_error || '',
            }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }

      const twoMinutesAgo = new Date(Date.now() - 120_000).toISOString();
      const { data: recentDuplicate } = await adminClient
        .from('project_orders')
        .select('id, admin_email_status, email_error, created_at')
        .eq('customer_email', email)
        .eq('project_description', message)
        .gte('created_at', twoMinutesAgo)
        .limit(1)
        .maybeSingle();

      if (recentDuplicate) {
        return new Response(
          JSON.stringify({
            saved: true,
            duplicatePrevented: true,
            submittedAt: recentDuplicate.created_at || submittedAt,
            adminEmailStatus: recentDuplicate.admin_email_status || 'sent',
            reason: recentDuplicate.email_error || '',
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { data: insertedRow, error: insertError } = await adminClient
        .from('project_orders')
        .insert([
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
        ])
        .select('id, created_at')
        .single();

      if (insertError || !insertedRow) {
        return new Response(
          JSON.stringify({
            saved: false,
            adminEmailStatus: 'failed',
            reason: insertError?.message || 'Unable to save contact message to database.',
          }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!resendApiKey) {
        const reason = 'Transactional email provider secret (RESEND_API_KEY) is not configured.';
        await adminClient
          .from('project_orders')
          .update({
            admin_email_status: 'not_configured',
            email_error: reason,
          })
          .eq('id', insertedRow.id);

        return new Response(
          JSON.stringify({
            saved: true,
            submittedAt: insertedRow.created_at || submittedAt,
            adminEmailStatus: 'not_configured',
            reason,
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      let adminEmailStatus = 'sent';
      let emailError = '';
      try {
        await sendViaResend({
          apiKey: resendApiKey,
          from: fromEmail,
          to: OFFICIAL_RECIPIENT_EMAILS,
          replyTo: email,
          subject: `New Contact Message from ${name} – TECHNEST`,
          html: buildContactMessageHtml({
            name,
            email,
            phone,
            service,
            message,
            submittedAt: insertedRow.created_at || submittedAt,
          }),
          text: buildContactMessageText({
            name,
            email,
            phone,
            service,
            message,
            submittedAt: insertedRow.created_at || submittedAt,
          }),
        });
      } catch (err) {
        adminEmailStatus = 'failed';
        emailError = err instanceof Error ? err.message : String(err);
      }

      await adminClient
        .from('project_orders')
        .update({
          admin_email_status: adminEmailStatus,
          email_error: emailError,
          email_sent_at: adminEmailStatus === 'sent' ? new Date().toISOString() : null,
        })
        .eq('id', insertedRow.id);

      return new Response(
        JSON.stringify({
          saved: true,
          submittedAt: insertedRow.created_at || submittedAt,
          adminEmailStatus,
          reason: emailError,
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!orderCode || typeof orderCode !== 'string') {
      return new Response(
        JSON.stringify({ reason: 'Missing orderCode.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: order, error: fetchError } = await adminClient
      .from('project_orders')
      .select('*')
      .eq('order_code', orderCode)
      .maybeSingle();

    if (fetchError || !order) {
      return new Response(
        JSON.stringify({ reason: fetchError?.message || 'Order not found.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (mode === 'status_update' || forceRetry) {
      const authHeader = req.headers.get('Authorization') || '';
      const token = authHeader.replace(/^Bearer\s+/i, '');
      const { data: userData } = await adminClient.auth.getUser(token);
      const userId = userData?.user?.id;
      if (!userId) {
        return new Response(JSON.stringify({ reason: 'Unauthorized.' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const { data: adminRow } = await adminClient
        .from('admin_users')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();
      if (!adminRow || adminRow.role !== 'admin') {
        return new Response(JSON.stringify({ reason: 'Admin role required.' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (mode === 'initial' && order.admin_email_status === 'sent' && !forceRetry) {
      return new Response(
        JSON.stringify({
          adminEmailStatus: 'sent',
          customerEmailStatus: order.customer_email_status || 'sent',
          alreadySent: true,
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!resendApiKey) {
      const reason = 'Transactional email provider secret (RESEND_API_KEY) is not configured.';
      await adminClient
        .from('project_orders')
        .update({
          admin_email_status: 'not_configured',
          customer_email_status: 'not_configured',
          email_error: reason,
        })
        .eq('id', order.id);

      return new Response(
        JSON.stringify({
          adminEmailStatus: 'not_configured',
          customerEmailStatus: 'not_configured',
          reason,
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const errorNotes: string[] = [];

    if (mode === 'status_update') {
      let customerEmailStatus = 'sent';
      try {
        await sendViaResend({
          apiKey: resendApiKey,
          from: fromEmail,
          to: [order.customer_email],
          replyTo: OFFICIAL_RECIPIENT_EMAILS[0],
          subject: `TECHNEST – Project Order Update (${order.order_code})`,
          html: buildStatusUpdateHtml(order),
        });
      } catch (err) {
        customerEmailStatus = 'failed';
        errorNotes.push(err instanceof Error ? err.message : String(err));
      }

      await adminClient
        .from('project_orders')
        .update({
          customer_email_status: customerEmailStatus,
          email_error: errorNotes.join(' | '),
          email_sent_at:
            customerEmailStatus === 'sent' ? new Date().toISOString() : order.email_sent_at,
        })
        .eq('id', order.id);

      return new Response(
        JSON.stringify({
          adminEmailStatus: order.admin_email_status,
          customerEmailStatus,
          reason: errorNotes.join(' | '),
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let adminEmailStatus = 'sent';
    let customerEmailStatus = 'sent';

    try {
      await sendViaResend({
        apiKey: resendApiKey,
        from: fromEmail,
        to: OFFICIAL_RECIPIENT_EMAILS,
        replyTo: order.customer_email,
        subject: 'NEW PROJECT ORDER RECEIVED – TECHNEST',
        html: buildAdminOrderHtml(order),
      });
    } catch (err) {
      adminEmailStatus = 'failed';
      errorNotes.push(`Admin email failed: ${err instanceof Error ? err.message : String(err)}`);
    }

    try {
      await sendViaResend({
        apiKey: resendApiKey,
        from: fromEmail,
        to: [order.customer_email],
        replyTo: OFFICIAL_RECIPIENT_EMAILS[0],
        subject: 'Your Project Order Has Been Received – TECHNEST',
        html: buildCustomerConfirmationHtml(order),
        text: buildCustomerConfirmationText(order),
      });
    } catch (err) {
      customerEmailStatus = 'failed';
      errorNotes.push(`Customer email failed: ${err instanceof Error ? err.message : String(err)}`);
    }

    await adminClient
      .from('project_orders')
      .update({
        admin_email_status: adminEmailStatus,
        customer_email_status: customerEmailStatus,
        email_error: errorNotes.join(' | '),
        email_sent_at: adminEmailStatus === 'sent' ? new Date().toISOString() : null,
      })
      .eq('id', order.id);

    return new Response(
      JSON.stringify({
        adminEmailStatus,
        customerEmailStatus,
        reason: errorNotes.join(' | '),
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        adminEmailStatus: 'failed',
        customerEmailStatus: 'failed',
        reason: err instanceof Error ? err.message : 'Unexpected server error',
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
