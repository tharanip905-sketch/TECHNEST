const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

// Server-side secrets managed via `firebase functions:secrets:set <SECRET_NAME>`
const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');
const OPENAI_API_KEY = defineSecret('OPENAI_API_KEY');
const RESEND_API_KEY = defineSecret('RESEND_API_KEY');
const FROM_EMAIL = defineSecret('FROM_EMAIL');

const OFFICIAL_RECIPIENT_EMAILS = ['technestdigitals1625@gmail.com'];

const TECHNEST_KNOWLEDGE_CONTEXT = `
Brand: TECHNEST (Tagline: INNOVATE NOW)
Concept: Creative Technology, Digital Innovation and Web Development.
Official Email: technestdigitals1625@gmail.com
WhatsApp Business: +91 8270430051, +91 6382626967
Core Services: Website Development, Custom Software Development, UI/UX Design, E-Commerce Website Development, AI-Powered Solutions, Website Maintenance.
Pricing Policy: TECHNEST does NOT quote fixed prices upfront. Budget inputs only clarify expectations; TECHNEST provides final custom quotations after reviewing full requirements.
Projects Catalog: E-Commerce Website, Weather IQ – Live Weather Dashboard, Day Spark, Calculator App, Profile Card App, Quiz App, Portfolio App, Surprise Wishes, Student Attendance Management System, Bakery Billing System, Agri Linkage, Responsive Product Pricing Cards, AI Voice Assistant.
`;

function setCorsHeaders(res) {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function estimateCostUsd(model, promptTokens, completionTokens) {
  const m = String(model || '').toLowerCase();
  if (m.includes('dall-e') || m.includes('image')) return 0.04;
  if (m.includes('gpt-4o-mini')) {
    return (promptTokens * 0.00015 + completionTokens * 0.0006) / 1000;
  }
  return (promptTokens * 0.000075 + completionTokens * 0.0003) / 1000;
}

function buildSystemInstruction({ language = 'English', toolId = '' }) {
  const langInstruction =
    language === 'Tamil'
      ? 'Respond naturally in clear Tamil script (தமிழ்).'
      : language === 'Tanglish'
        ? 'Respond naturally in conversational Tanglish (Tamil written in English/Latin letters mixed naturally with English tech terms).'
        : 'Respond naturally in concise, clear English.';

  const roleMap = {
    'ai-project-assistant':
      'You are the TECHNEST AI Project Assistant. Convert the client idea into structured functional requirements, user roles, recommended tech stack, and acceptance criteria.',
    'ai-website-builder':
      'You are the TECHNEST AI Website Planner. Produce a clear page-by-page sitemap, homepage section breakdown, responsive UX priorities, and conversion CTAs.',
    'ai-design-assistant':
      'You are the TECHNEST AI Design Assistant. Recommend realistic enterprise typography hierarchy, dark/navy + electric-blue palette tokens, layout spacing, and WCAG accessibility guidelines.',
    'ai-project-planner':
      'You are the TECHNEST AI Project Estimator. Provide a phased engineering breakdown, sprint milestones, integration risks, and approximate timeline drivers. Never quote fixed dollar/INR prices—explain TECHNEST issues formal quotations after review.',
    'ai-chat-assistant':
      'You are the TECHNEST AI Client Support Assistant. Answer service, workflow, hosting, maintenance, and project onboarding questions accurately.',
  };

  const rolePrompt =
    roleMap[String(toolId)] ||
    'You are the TECHNEST AI Voice & Service Assistant. Keep spoken responses concise (2-5 clear sentences) unless asked for detailed steps. If the user describes a project requirement, summarize it clearly and encourage submitting it on the Project Requirement Form (/order-project) or connecting via WhatsApp.';

  return [rolePrompt, TECHNEST_KNOWLEDGE_CONTEXT, langInstruction].join('\n\n');
}

function normalizeMessages(rawMessages, fallbackPrompt) {
  const cleaned = (Array.isArray(rawMessages) ? rawMessages : [])
    .map((m) => ({
      role: m?.role === 'assistant' ? 'assistant' : 'user',
      content: String(m?.content || '').trim(),
    }))
    .filter((m) => m.content.length > 0);

  if (cleaned.length === 0 && String(fallbackPrompt || '').trim()) {
    cleaned.push({ role: 'user', content: String(fallbackPrompt).trim() });
  }

  while (cleaned.length > 0 && cleaned[0].role === 'assistant') {
    cleaned.shift();
  }

  const merged = [];
  for (const msg of cleaned) {
    const prev = merged[merged.length - 1];
    if (prev && prev.role === msg.role) {
      prev.content = `${prev.content}\n${msg.content}`;
    } else {
      merged.push({ role: msg.role, content: msg.content });
    }
  }
  return merged;
}

async function verifyOptionalFirebaseToken(req) {
  const authHeader = req.get('Authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  try {
    return await admin.auth().verifyIdToken(token);
  } catch {
    return null;
  }
}

async function callGeminiText(apiKey, systemInstruction, messages) {
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '') }],
  }));

  const modelsToTry = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  let lastError = 'Gemini request failed.';

  for (const modelName of modelsToTry) {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
        }),
      }
    );

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      lastError = data?.error?.message || `Gemini API error (${resp.status})`;
      if (resp.status === 404 || resp.status === 400) continue;
      throw new Error(lastError);
    }

    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text)
        .filter(Boolean)
        .join('\n') || '';
    if (!text.trim()) {
      lastError = `${modelName} returned an empty response.`;
      continue;
    }

    const usage = data?.usageMetadata || {};
    return {
      model: modelName,
      provider: 'Gemini',
      content: text.trim(),
      promptTokens: Number(usage.promptTokenCount || 0),
      completionTokens: Number(usage.candidatesTokenCount || 0),
    };
  }

  throw new Error(lastError);
}

async function callOpenAIText(apiKey, systemInstruction, messages) {
  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemInstruction },
        ...messages.map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: String(m.content || ''),
        })),
      ],
    }),
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data?.error?.message || `OpenAI API error (${resp.status})`);
  }

  const text = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!text) throw new Error('OpenAI returned an empty response.');

  return {
    model: 'gpt-4o-mini',
    provider: 'OpenAI',
    content: text,
    promptTokens: Number(data?.usage?.prompt_tokens || 0),
    completionTokens: Number(data?.usage?.completion_tokens || 0),
  };
}

async function callOpenAIImage(apiKey, prompt) {
  const resp = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'dall-e-3',
      prompt,
      n: 1,
      size: '1024x1024',
    }),
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data?.error?.message || `OpenAI Image API error (${resp.status})`);
  }

  return {
    model: 'dall-e-3',
    provider: 'OpenAI Images',
    imageUrl: data?.data?.[0]?.url || '',
    content: data?.data?.[0]?.revised_prompt || 'Image generated successfully.',
    promptTokens: 0,
    completionTokens: 0,
  };
}

exports.aiGateway = onRequest(
  { secrets: [GEMINI_API_KEY, OPENAI_API_KEY], cors: false },
  async (req, res) => {
    setCorsHeaders(res);
    if (req.method === 'OPTIONS') {
      res.status(204).send('');
      return;
    }

    try {
      const geminiKey = (GEMINI_API_KEY.value() || '').trim();
      const openaiKey = (OPENAI_API_KEY.value() || '').trim();
      const payload = req.body && typeof req.body === 'object' ? req.body : {};
      const {
        channel = 'ai-tool',
        toolId = '',
        messages = [],
        prompt = '',
        language = 'English',
        action = 'text',
      } = payload;

      const decoded = await verifyOptionalFirebaseToken(req);
      const userId = decoded?.uid || null;
      const forwardedIp = (req.get('x-forwarded-for') || 'anon-client').split(',')[0].trim();
      const actorKey = userId ? `user:${userId}` : `ip:${forwardedIp}`;

      if (userId) {
        const userSnap = await db.collection('users').doc(userId).get();
        if (userSnap.exists && userSnap.data()?.is_active === false) {
          res.status(403).json({
            configured: true,
            error: 'Your account has been suspended by an administrator.',
          });
          return;
        }
      }

      let dailyLimit = userId ? 80 : 30;
      if (toolId) {
        const toolSnap = await db.collection('ai_tools_config').doc(String(toolId)).get();
        if (toolSnap.exists) {
          const toolCfg = toolSnap.data();
          if (toolCfg.is_enabled === false) {
            res.status(403).json({
              configured: true,
              error: 'This AI tool is currently disabled by the TECHNEST administrator.',
            });
            return;
          }
          dailyLimit = Number(toolCfg.daily_limit || dailyLimit);
        }
      }

      const oneMinuteAgo = new Date(Date.now() - 60_000).toISOString();
      const oneDayAgo = new Date(Date.now() - 86_400_000).toISOString();

      try {
        const daySnap = await db
          .collection('ai_usage_logs')
          .where('actor_key', '==', actorKey)
          .where('created_at', '>=', oneDayAgo)
          .get();

        const dayCount = daySnap.size;
        const minCount = daySnap.docs.filter((d) => (d.data().created_at || '') >= oneMinuteAgo).length;

        if (minCount >= 15) {
          res.status(429).json({
            configured: true,
            rateLimited: true,
            error: 'Rate limit exceeded (15 requests/minute). Please wait a moment and try again.',
          });
          return;
        }
        if (dayCount >= dailyLimit) {
          res.status(429).json({
            configured: true,
            rateLimited: true,
            error: `Daily AI usage limit (${dailyLimit} requests/24h) reached.`,
          });
          return;
        }
      } catch {
        // Skip optional rate-limit check cleanly until composite index builds
      }

      if (action === 'image') {
        if (!openaiKey) {
          res.status(200).json({
            configured: false,
            requiredCredentials: ['OPENAI_API_KEY'],
            message:
              'AI Image Generation requires OPENAI_API_KEY configured in Firebase Functions secrets.',
          });
          return;
        }

        const imgResult = await callOpenAIImage(openaiKey, String(prompt || '').slice(0, 1000));
        await db.collection('ai_usage_logs').add({
          user_id: userId,
          actor_key: actorKey,
          endpoint: channel,
          tool_id: toolId || 'ai-image-generator',
          model: imgResult.model,
          prompt_tokens: 0,
          completion_tokens: 0,
          estimated_cost_usd: estimateCostUsd(imgResult.model, 0, 0),
          status: 'ok',
          created_at: new Date().toISOString(),
        });

        res.status(200).json({ configured: true, ...imgResult });
        return;
      }

      if (!geminiKey && !openaiKey) {
        res.status(200).json({
          configured: false,
          requiredCredentials: ['GEMINI_API_KEY or OPENAI_API_KEY'],
          message:
            'No LLM API key (GEMINI_API_KEY or OPENAI_API_KEY) is configured on Firebase Cloud Functions (aiGateway).',
        });
        return;
      }

      const chatMessages = normalizeMessages(messages, prompt);
      if (chatMessages.length === 0) {
        res.status(400).json({
          configured: true,
          error: 'Please enter a non-empty message before sending.',
        });
        return;
      }

      const systemInstruction = buildSystemInstruction({ channel, language, toolId });
      let llmResult;
      if (geminiKey && openaiKey) {
        try {
          llmResult = await callGeminiText(geminiKey, systemInstruction, chatMessages);
        } catch {
          llmResult = await callOpenAIText(openaiKey, systemInstruction, chatMessages);
        }
      } else if (geminiKey) {
        llmResult = await callGeminiText(geminiKey, systemInstruction, chatMessages);
      } else {
        llmResult = await callOpenAIText(openaiKey, systemInstruction, chatMessages);
      }

      await db.collection('ai_usage_logs').add({
        user_id: userId,
        actor_key: actorKey,
        endpoint: channel,
        tool_id: toolId,
        model: llmResult.model,
        prompt_tokens: llmResult.promptTokens,
        completion_tokens: llmResult.completionTokens,
        estimated_cost_usd: estimateCostUsd(
          llmResult.model,
          llmResult.promptTokens,
          llmResult.completionTokens
        ),
        status: 'ok',
        created_at: new Date().toISOString(),
      });

      res.status(200).json({ configured: true, ...llmResult });
    } catch (err) {
      res.status(500).json({
        configured: true,
        error: err instanceof Error ? err.message : 'Unexpected AI Gateway error',
      });
    }
  }
);

exports.aiTts = onRequest(
  { secrets: [OPENAI_API_KEY], cors: false },
  async (req, res) => {
    setCorsHeaders(res);
    if (req.method === 'OPTIONS') {
      res.status(204).send('');
      return;
    }

    try {
      const openaiKey = (OPENAI_API_KEY.value() || '').trim();
      const { text = '' } = req.body || {};
      if (!openaiKey) {
        res.status(200).json({
          configured: false,
          reason: 'Cloud TTS secret (OPENAI_API_KEY) is not configured; using browser Web Speech TTS.',
        });
        return;
      }

      const resp = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'tts-1',
          voice: 'alloy',
          input: String(text).slice(0, 1800),
        }),
      });

      if (!resp.ok) {
        res.status(200).json({ configured: false, reason: `Cloud TTS returned HTTP ${resp.status}` });
        return;
      }

      const buf = Buffer.from(await resp.arrayBuffer());
      res.status(200).json({
        configured: true,
        mimeType: 'audio/mpeg',
        audioBase64: buf.toString('base64'),
      });
    } catch (err) {
      res.status(200).json({
        configured: false,
        reason: err instanceof Error ? err.message : 'TTS error',
      });
    }
  }
);

async function sendViaResend({ apiKey, from, to, replyTo, subject, html, text }) {
  const resp = await fetch('https://api.resend.com/emails', {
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
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data?.id) {
    throw new Error(data?.message || data?.error || `Email provider HTTP ${resp.status}`);
  }
  return data;
}

function buildAdminOrderHtml(order) {
  const safeRefLink = /^https?:\/\//i.test(String(order.reference_link || '').trim())
    ? String(order.reference_link).trim()
    : '';
  const features = Array.isArray(order.required_features) ? order.required_features : [];
  const files = Array.isArray(order.uploaded_files) ? order.uploaded_files : [];

  return `
    <div style="font-family:'Segoe UI',Arial,sans-serif;background:#020409;color:#e2e8f0;padding:28px;max-width:720px;margin:0 auto;border:1px solid #00e5ff33;border-radius:14px;">
      <h1 style="margin:0 0 8px;font-size:22px;color:#00e5ff;">TECHNEST — INNOVATE NOW</h1>
      <p style="margin:0 0 18px;font-size:14px;color:#94a3b8;">New Customer Project Order Notification</p>
      <p><strong>Order ID:</strong> ${escapeHtml(order.order_code)}</p>
      <p><strong>Customer:</strong> ${escapeHtml(order.customer_name)} (${escapeHtml(order.whatsapp_number)} • ${escapeHtml(order.customer_email)})</p>
      <p><strong>Selected Project:</strong> ${escapeHtml(order.selected_project)} — ${escapeHtml(order.project_title)}</p>
      <p style="white-space:pre-wrap;"><strong>Description:</strong><br/>${escapeHtml(order.project_description)}</p>
      <p><strong>Required Features:</strong> ${features.length ? features.map(escapeHtml).join(', ') : 'None'}</p>
      <p><strong>Preferred Tech:</strong> ${escapeHtml(order.preferred_tech || 'Not specified')}</p>
      <p><strong>Reference Link:</strong> ${safeRefLink ? `<a href="${escapeHtml(safeRefLink)}" style="color:#00e5ff;">${escapeHtml(safeRefLink)}</a>` : 'Not provided'}</p>
      <p><strong>Expected Budget:</strong> ${escapeHtml(order.expected_budget || 'Not specified')}</p>
      <p><strong>Preferred Date:</strong> ${escapeHtml(order.preferred_completion_date || 'Flexible')}</p>
      <p><strong>Additional Notes:</strong> ${escapeHtml(order.additional_requirements || 'None')}</p>
      ${files.length ? `<p><strong>Attachments:</strong> ${files.map((f) => escapeHtml(f?.name || f?.url || 'File')).join(', ')}</p>` : ''}
    </div>
  `;
}

exports.sendOrderNotification = onRequest(
  { secrets: [RESEND_API_KEY, FROM_EMAIL], cors: false },
  async (req, res) => {
    setCorsHeaders(res);
    if (req.method === 'OPTIONS') {
      res.status(204).send('');
      return;
    }

    try {
      const { orderCode, mode = 'initial', forceRetry = false } = req.body || {};
      if (!orderCode || typeof orderCode !== 'string') {
        res.status(400).json({ reason: 'Missing orderCode.' });
        return;
      }

      if (mode === 'status_update' || forceRetry) {
        const decoded = await verifyOptionalFirebaseToken(req);
        if (!decoded) {
          res.status(401).json({ reason: 'Unauthorized.' });
          return;
        }
        if (
          !decoded.email_verified ||
          String(decoded.email || '').toLowerCase() !== 'technestdigitals1625@gmail.com' ||
          !(decoded.admin === true || decoded.role === 'admin')
        ) {
          res.status(403).json({ reason: 'Authorized admin custom claim required.' });
          return;
        }
      }

      const orderRef = db.collection('project_orders').doc(orderCode);
      const orderSnap = await orderRef.get();
      if (!orderSnap.exists) {
        res.status(404).json({ reason: 'Order not found.' });
        return;
      }

      const order = orderSnap.data();
      const resendApiKey = (RESEND_API_KEY.value() || '').trim();
      const fromEmail = (FROM_EMAIL.value() || '').trim() || 'TECHNEST <onboarding@resend.dev>';

      if (!resendApiKey) {
        const reason = 'Transactional email provider secret (RESEND_API_KEY) is not configured on Firebase Cloud Functions.';
        await orderRef.update({
          admin_email_status: 'not_configured',
          customer_email_status: 'not_configured',
          email_error: reason,
        });
        res.status(200).json({
          adminEmailStatus: 'not_configured',
          customerEmailStatus: 'not_configured',
          reason,
        });
        return;
      }

      const errorNotes = [];

      if (mode === 'status_update') {
        let customerEmailStatus = 'sent';
        try {
          await sendViaResend({
            apiKey: resendApiKey,
            from: fromEmail,
            to: [order.customer_email],
            replyTo: OFFICIAL_RECIPIENT_EMAILS[0],
            subject: `TECHNEST – Project Order Update (${order.order_code})`,
            html: `<div style="font-family:Arial,sans-serif;background:#020409;color:#f1f5f9;padding:24px;"><h2>TECHNEST — PROJECT UPDATE</h2><p>Hello <strong>${escapeHtml(order.customer_name)}</strong>,</p><p>Order <strong>${escapeHtml(order.order_code)}</strong> status is now: <strong>${escapeHtml(order.order_status)}</strong></p>${order.quotation_notes ? `<p>Notes: ${escapeHtml(order.quotation_notes)}</p>` : ''}</div>`,
          });
        } catch (err) {
          customerEmailStatus = 'failed';
          errorNotes.push(err instanceof Error ? err.message : String(err));
        }

        await orderRef.update({
          customer_email_status: customerEmailStatus,
          email_error: errorNotes.join(' | '),
          email_sent_at: customerEmailStatus === 'sent' ? new Date().toISOString() : order.email_sent_at || null,
        });
        res.status(200).json({
          adminEmailStatus: order.admin_email_status,
          customerEmailStatus,
          reason: errorNotes.join(' | '),
        });
        return;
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
          html: `<div style="font-family:Arial,sans-serif;background:#020409;color:#f1f5f9;padding:24px;"><h2>TECHNEST — INNOVATE NOW</h2><p>Hello <strong>${escapeHtml(order.customer_name)}</strong>,</p><p>Thank you for choosing TECHNEST! Your project order has been successfully received.</p><p><strong>Order ID:</strong> ${escapeHtml(order.order_code)}<br/><strong>Project:</strong> ${escapeHtml(order.selected_project)} — ${escapeHtml(order.project_title)}</p></div>`,
        });
      } catch (err) {
        customerEmailStatus = 'failed';
        errorNotes.push(`Customer email failed: ${err instanceof Error ? err.message : String(err)}`);
      }

      await orderRef.update({
        admin_email_status: adminEmailStatus,
        customer_email_status: customerEmailStatus,
        email_error: errorNotes.join(' | '),
        email_sent_at: adminEmailStatus === 'sent' ? new Date().toISOString() : null,
      });

      res.status(200).json({
        adminEmailStatus,
        customerEmailStatus,
        reason: errorNotes.join(' | '),
      });
    } catch (err) {
      res.status(500).json({
        adminEmailStatus: 'failed',
        customerEmailStatus: 'failed',
        reason: err instanceof Error ? err.message : 'Unexpected server error',
      });
    }
  }
);
