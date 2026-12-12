// ============================================================================
// TECHNEST - Optional Cloud Text-to-Speech (TTS) Edge Function
// Deploy: supabase functions deploy ai-tts
// Secret: supabase secrets set OPENAI_API_KEY=your_key (or ELEVENLABS_API_KEY)
// Falls back cleanly to browser Web Speech API synthesis if unconfigured.
// ============================================================================

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const openaiKey = (Deno.env.get('OPENAI_API_KEY') || '').trim();
    const { text = '' } = await req.json();

    if (!openaiKey) {
      return new Response(
        JSON.stringify({
          configured: false,
          reason: 'Cloud TTS secret (OPENAI_API_KEY) is not configured; using browser Web Speech TTS.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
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
      return new Response(
        JSON.stringify({ configured: false, reason: `Cloud TTS returned HTTP ${resp.status}` }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const audioBuffer = await resp.arrayBuffer();
    const bytes = new Uint8Array(audioBuffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    const audioBase64 = btoa(binary);

    return new Response(
      JSON.stringify({ configured: true, mimeType: 'audio/mpeg', audioBase64 }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        configured: false,
        reason: err instanceof Error ? err.message : 'TTS error',
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
