// ============================================================================
// TECHNEST - Unified Secure AI Gateway Edge Function
// Handles: Voice Assistant, AI Studio Tools & Client Support
// Deploy:  supabase functions deploy ai-gateway --no-verify-jwt
// Secrets (server-side only, NEVER in frontend):
//   supabase secrets set GEMINI_API_KEY=your_gemini_key
//   (and/or) supabase secrets set OPENAI_API_KEY=your_openai_key
// ============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.46.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const TECHNEST_KNOWLEDGE_CONTEXT = `
Brand: TECHNEST (Tagline: INNOVATE NOW)
Concept: Creative Technology, Digital Innovation and Web Development.
Official Email: technestdigitals1625@gmail.com
WhatsApp Business: +91 8270430051, +91 6382626967
Core Services: Website Development, Custom Software Development, UI/UX Design, E-Commerce Website Development, AI-Powered Solutions, Website Maintenance.
Pricing Policy: TECHNEST does NOT quote fixed prices upfront. Budget inputs only clarify expectations; TECHNEST provides final custom quotations after reviewing full requirements.
Projects Catalog: E-Commerce Website, Weather IQ – Live Weather Dashboard, Day Spark, Calculator App, Profile Card App, Quiz App, Portfolio App, Surprise Wishes, Student Attendance Management System, Bakery Billing System, Agri Linkage, Responsive Product Pricing Cards, AI Voice Assistant.
`;

function estimateCostUsd(model: string, promptTokens: number, completionTokens: number): number {
  const m = model.toLowerCase();
  if (m.includes('dall-e') || m.includes('image')) return 0.04;
  if (m.includes('gpt-4o-mini')) {
    return (promptTokens * 0.00015 + completionTokens * 0.0006) / 1000;
  }
  return (promptTokens * 0.000075 + completionTokens * 0.0003) / 1000;
}

function buildSystemInstruction(payload: Record<string, any>): string {
  const { language = 'English', toolId = '' } = payload;

  const langInstruction =
    language === 'Tamil'
      ? 'Respond naturally in clear Tamil script (தமிழ்).'
      : language === 'Tanglish'
        ? 'Respond naturally in conversational Tanglish (Tamil written in English/Latin letters mixed naturally with English tech terms).'
        : 'Respond naturally in concise, clear English.';

  const roleMap: Record<string, string> = {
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

function normalizeMessages(rawMessages: any[], fallbackPrompt: string) {
  const cleaned = (Array.isArray(rawMessages) ? rawMessages : [])
    .map((m) => ({
      role: m?.role === 'assistant' ? 'assistant' : 'user',
      content: String(m?.content || '').trim(),
    }))
    .filter((m) => m.content.length > 0);

  if (cleaned.length === 0 && fallbackPrompt.trim()) {
    cleaned.push({ role: 'user', content: fallbackPrompt.trim() });
  }

  // Gemini requires the first turn to come from 'user' and alternating roles
  while (cleaned.length > 0 && cleaned[0].role === 'assistant') {
    cleaned.shift();
  }

  const merged: Array<{ role: 'user' | 'assistant'; content: string }> = [];
  for (const msg of cleaned) {
    const prev = merged[merged.length - 1];
    if (prev && prev.role === msg.role) {
      prev.content = `${prev.content}\n${msg.content}`;
    } else {
      merged.push({ role: msg.role as 'user' | 'assistant', content: msg.content });
    }
  }

  return merged;
}

async function callGeminiText(apiKey: string, systemInstruction: string, messages: any[]) {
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
      if (resp.status === 404 || resp.status === 400) {
        continue;
      }
      throw new Error(lastError);
    }

    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: any) => p.text)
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

async function callOpenAIText(apiKey: string, systemInstruction: string, messages: any[]) {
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
  if (!text) {
    throw new Error('OpenAI returned an empty response.');
  }

  return {
    model: 'gpt-4o-mini',
    provider: 'OpenAI',
    content: text,
    promptTokens: Number(data?.usage?.prompt_tokens || 0),
    completionTokens: Number(data?.usage?.completion_tokens || 0),
  };
}

async function callOpenAIImage(apiKey: string, prompt: string) {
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

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const geminiKey = (Deno.env.get('GEMINI_API_KEY') || '').trim();
    const openaiKey = (Deno.env.get('OPENAI_API_KEY') || '').trim();

    const payload = await req.json().catch(() => ({}));
    const {
      channel = 'ai-tool',
      toolId = '',
      messages = [],
      prompt = '',
      language = 'English',
      mode = '',
      action = 'text',
    } = payload;

    let userId: string | null = null;
    const forwardedIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon-client';
    let actorKey = `ip:${forwardedIp}`;
    let adminClient: ReturnType<typeof createClient> | null = null;

    if (supabaseUrl && serviceRoleKey) {
      adminClient = createClient(supabaseUrl, serviceRoleKey);
      const authHeader = req.headers.get('Authorization') || '';
      const token = authHeader.replace(/^Bearer\s+/i, '');

      if (token && token.split('.').length === 3) {
        try {
          const { data: userData } = await adminClient.auth.getUser(token);
          if (userData?.user?.id) {
            userId = userData.user.id;
            actorKey = `user:${userId}`;

            const { data: profile } = await adminClient
              .from('user_profiles')
              .select('is_active')
              .eq('user_id', userId)
              .maybeSingle();

            if (profile && profile.is_active === false) {
              return new Response(
                JSON.stringify({
                  configured: true,
                  error: 'Your account has been suspended by an administrator.',
                }),
                { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
              );
            }
          }
        } catch {
          // Proceed as anonymous visitor if token is anon JWT or optional tables do not exist
        }
      }

      try {
        let dailyLimit = userId ? 80 : 30;
        if (toolId) {
          const { data: toolCfg } = await adminClient
            .from('ai_tools_config')
            .select('is_enabled, daily_limit')
            .eq('id', toolId)
            .maybeSingle();
          if (toolCfg) {
            if (!toolCfg.is_enabled) {
              return new Response(
                JSON.stringify({
                  configured: true,
                  error: 'This AI tool is currently disabled by the TECHNEST administrator.',
                }),
                { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
              );
            }
            dailyLimit = Number(toolCfg.daily_limit || dailyLimit);
          }
        }

        const oneMinuteAgo = new Date(Date.now() - 60_000).toISOString();
        const oneDayAgo = new Date(Date.now() - 86_400_000).toISOString();

        const [minRes, dayRes] = await Promise.all([
          adminClient
            .from('ai_usage_logs')
            .select('id', { count: 'exact', head: true })
            .eq('actor_key', actorKey)
            .gte('created_at', oneMinuteAgo),
          adminClient
            .from('ai_usage_logs')
            .select('id', { count: 'exact', head: true })
            .eq('actor_key', actorKey)
            .gte('created_at', oneDayAgo),
        ]);

        if (!minRes.error && (minRes.count || 0) >= 15) {
          return new Response(
            JSON.stringify({
              configured: true,
              rateLimited: true,
              error: 'Rate limit exceeded (15 requests/minute). Please wait a moment and try again.',
            }),
            { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!dayRes.error && (dayRes.count || 0) >= dailyLimit) {
          return new Response(
            JSON.stringify({
              configured: true,
              rateLimited: true,
              error: `Daily AI usage limit (${dailyLimit} requests/24h) reached.`,
            }),
            { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      } catch {
        // Gracefully skip optional rate-limit table check if schema has not been applied yet
      }
    }

    if (action === 'image') {
      if (!openaiKey) {
        return new Response(
          JSON.stringify({
            configured: false,
            requiredCredentials: ['OPENAI_API_KEY'],
            message:
              'AI Image Generation requires OPENAI_API_KEY configured on the Supabase Edge Function (ai-gateway).',
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const imgResult = await callOpenAIImage(openaiKey, String(prompt || '').slice(0, 1000));
      if (adminClient) {
        try {
          await adminClient.from('ai_usage_logs').insert([
            {
              user_id: userId,
              actor_key: actorKey,
              endpoint: channel,
              tool_id: toolId || 'ai-image-generator',
              model: imgResult.model,
              prompt_tokens: 0,
              completion_tokens: 0,
              estimated_cost_usd: estimateCostUsd(imgResult.model, 0, 0),
              status: 'ok',
            },
          ]);
        } catch {
          // ignore optional logging table errors
        }
      }

      return new Response(JSON.stringify({ configured: true, ...imgResult }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!geminiKey && !openaiKey) {
      return new Response(
        JSON.stringify({
          configured: false,
          requiredCredentials: ['GEMINI_API_KEY or OPENAI_API_KEY'],
          message:
            'No LLM API key (GEMINI_API_KEY or OPENAI_API_KEY) is configured on the Supabase Edge Function (ai-gateway).',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const chatMessages = normalizeMessages(messages, String(prompt || ''));
    if (chatMessages.length === 0) {
      return new Response(
        JSON.stringify({
          configured: true,
          error: 'Please enter a non-empty message before sending.',
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const systemInstruction = buildSystemInstruction({ channel, language, toolId, mode });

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

    if (adminClient) {
      try {
        await adminClient.from('ai_usage_logs').insert([
          {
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
          },
        ]);
      } catch {
        // ignore optional logging table errors
      }
    }

    return new Response(
      JSON.stringify({
        configured: true,
        ...llmResult,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        configured: true,
        error: err instanceof Error ? err.message : 'Unexpected AI Gateway error',
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
