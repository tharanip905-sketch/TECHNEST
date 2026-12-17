import { checkRateLimit, getClientIp, readJsonBody } from './_utils.js';

const TECHNEST_KNOWLEDGE_CONTEXT = `
Brand: TECHNEST (Tagline: INNOVATE NOW)
Concept: Creative Technology, Digital Innovation and Web Development.
Official Email: technestdigitals1625@gmail.com
WhatsApp Business: +91 8270430051, +91 6382626967
Core Services: Website Development, Custom Software Development, UI/UX Design, E-Commerce Website Development, AI-Powered Solutions, Website Maintenance.
Pricing Policy: TECHNEST does NOT quote fixed prices upfront. Budget inputs only clarify expectations; TECHNEST provides final custom quotations after reviewing full requirements.
Projects Catalog: E-Commerce Website, Weather IQ – Live Weather Dashboard, Day Spark, Calculator App, Profile Card App, Quiz App, Portfolio App, Surprise Wishes, Student Attendance Management System, Bakery Billing System, Agri Linkage, Responsive Product Pricing Cards, AI Voice Assistant.
`;

const UPSTREAM_TIMEOUT_MS = 24_000;
const MAX_HISTORY_TURNS = 6;
const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-2.5-flash'];

function buildGeminiRequestBody({ systemInstruction, contents, channel, disableThinking }) {
  return {
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: channel === 'voice-assistant' ? 420 : 900,
      ...(disableThinking ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
    },
  };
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
    .slice(-MAX_HISTORY_TURNS)
    .map((m) => ({
      role: m?.role === 'assistant' ? 'assistant' : 'user',
      content: String(m?.content || '').trim(),
    }))
    .filter((m) => m.content.length > 0);

  if (cleaned.length === 0 && String(fallbackPrompt || '').trim()) {
    cleaned.push({ role: 'user', content: String(fallbackPrompt || '').trim() });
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

function fetchWithTimeout(url, options = {}, timeoutMs = UPSTREAM_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
}

async function callGeminiText(apiKey, systemInstruction, messages, channel = 'ai-tool') {
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '') }],
  }));

  let lastError = 'Gemini request failed.';

  for (const modelName of GEMINI_MODELS) {
    for (const disableThinking of [true, false]) {
      const resp = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            buildGeminiRequestBody({ systemInstruction, contents, channel, disableThinking })
          ),
        }
      );

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        lastError = data?.error?.message || `Gemini API error (${resp.status})`;
        if (resp.status === 400 && disableThinking) continue;
        if (resp.status === 404 || resp.status === 400) break;
        throw new Error(lastError);
      }

      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text)
          .filter(Boolean)
          .join('\n') || '';

      if (!text.trim()) {
        lastError = `${modelName} returned an empty response.`;
        break;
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
  }

  throw new Error(lastError);
}

async function streamGeminiSse({ apiKey, systemInstruction, messages, channel = 'ai-tool', res }) {
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '') }],
  }));

  let upstreamResp = null;
  let activeModel = GEMINI_MODELS[0];
  let lastError = 'Gemini streaming request failed.';

  for (const modelName of GEMINI_MODELS) {
    activeModel = modelName;
    for (const disableThinking of [true, false]) {
      const candidate = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:streamGenerateContent?alt=sse&key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            buildGeminiRequestBody({ systemInstruction, contents, channel, disableThinking })
          ),
        }
      );

      if (candidate.ok && candidate.body) {
        upstreamResp = candidate;
        break;
      }

      const errData = await candidate.json().catch(() => ({}));
      lastError = errData?.error?.message || `Gemini API error (${candidate.status})`;
      if (candidate.status === 400 && disableThinking) continue;
      if (candidate.status === 404 || candidate.status === 400) break;
      throw new Error(lastError);
    }
    if (upstreamResp) break;
  }

  if (!upstreamResp) {
    throw new Error(lastError);
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const writeSse = (obj) => {
    res.write(`data: ${JSON.stringify(obj)}\n\n`);
  };

  const reader = upstreamResp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let promptTokens = 0;
  let completionTokens = 0;
  let emittedText = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const rawJson = trimmed.slice(5).trim();
      if (!rawJson || rawJson === '[DONE]') continue;

      try {
        const parsed = JSON.parse(rawJson);
        const chunk =
          parsed?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text)
            .filter(Boolean)
            .join('') || '';
        if (chunk) {
          emittedText = true;
          writeSse({ chunk });
        }
        if (parsed?.usageMetadata) {
          promptTokens = Number(parsed.usageMetadata.promptTokenCount || promptTokens);
          completionTokens = Number(parsed.usageMetadata.candidatesTokenCount || completionTokens);
        }
      } catch {
        // Ignore partial keepalive SSE chunks
      }
    }
  }

  if (!emittedText) {
    writeSse({ error: 'The AI provider returned an empty stream.' });
  } else {
    writeSse({
      done: true,
      provider: 'Gemini',
      model: activeModel,
      promptTokens,
      completionTokens,
    });
  }
  res.end();
}

async function callOpenAIText(apiKey, systemInstruction, messages) {
  const resp = await fetchWithTimeout('https://api.openai.com/v1/chat/completions', {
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
  const resp = await fetchWithTimeout('https://api.openai.com/v1/images/generations', {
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

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!geminiKey) {
      return res.status(200).json({ configured: false, models: [] });
    }
    try {
      const resp = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(geminiKey)}`,
        {},
        10_000
      );
      const data = await resp.json().catch(() => ({}));
      const models = Array.isArray(data?.models)
        ? data.models
            .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
            .map((m) => m.name)
            .slice(0, 25)
        : [];
      return res.status(200).json({ configured: true, status: resp.status, models });
    } catch (err) {
      return res.status(500).json({ configured: true, error: err?.message || 'Probe failed' });
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ configured: false, error: 'Method not allowed.' });
  }

  try {
    const clientIp = getClientIp(req);
    const rate = checkRateLimit(`ai-gateway:${clientIp}`, { windowMs: 60_000, max: 20 });
    if (!rate.allowed) {
      return res.status(429).json({
        configured: true,
        rateLimited: true,
        error: `Rate limit reached. Please wait ${rate.retryAfterSec}s before sending another AI request.`,
      });
    }

    const body = await readJsonBody(req);
    const {
      channel = 'ai-tool',
      toolId = '',
      messages = [],
      prompt = '',
      language = 'English',
      action = 'text',
      stream = false,
    } = body;

    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    const openaiKey = (process.env.OPENAI_API_KEY || '').trim();

    if (!geminiKey && !openaiKey) {
      return res.status(200).json({
        configured: false,
        requiredCredentials: ['GEMINI_API_KEY or OPENAI_API_KEY'],
        message:
          'No LLM API key (GEMINI_API_KEY or OPENAI_API_KEY) is configured in Vercel Environment Variables.',
      });
    }

    if (action === 'image') {
      if (!openaiKey) {
        return res.status(200).json({
          configured: false,
          requiredCredentials: ['OPENAI_API_KEY'],
          message: 'AI Image Generation requires OPENAI_API_KEY in Vercel Environment Variables.',
        });
      }
      const cleanPrompt = String(prompt || '').trim();
      if (!cleanPrompt) {
        return res.status(400).json({ configured: true, error: 'Image prompt cannot be empty.' });
      }
      const imgResult = await callOpenAIImage(openaiKey, cleanPrompt);
      return res.status(200).json({ configured: true, ...imgResult });
    }

    const normalizedMessages = normalizeMessages(messages, prompt);
    if (normalizedMessages.length === 0) {
      return res.status(400).json({
        configured: true,
        error: 'Please enter a message or question before sending.',
      });
    }

    const systemInstruction = buildSystemInstruction({ language, toolId });

    if (stream && geminiKey) {
      await streamGeminiSse({
        apiKey: geminiKey,
        systemInstruction,
        messages: normalizedMessages,
        channel,
        res,
      });
      return;
    }

    const result = geminiKey
      ? await callGeminiText(geminiKey, systemInstruction, normalizedMessages, channel)
      : await callOpenAIText(openaiKey, systemInstruction, normalizedMessages);

    return res.status(200).json({ configured: true, ...result });
  } catch (err) {
    const message =
      err?.name === 'AbortError'
        ? 'AI response timed out. Please try a shorter question or try again.'
        : err instanceof Error
          ? err.message
          : 'Unexpected server error in AI Gateway.';

    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
      return;
    }

    return res.status(500).json({
      configured: true,
      error: message,
    });
  }
}
