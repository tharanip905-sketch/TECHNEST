import { supabase, isSupabaseConfigured } from '../lib/supabase';

const STORAGE_BUCKET = 'technest-media';

// ----------------------------------------------------------------------------
// Unified Secure AI Gateway Client (Never exposes API keys in frontend)
// ----------------------------------------------------------------------------
async function extractFunctionErrorDetails(error) {
  if (!error) return null;
  const ctx = error.context;
  if (ctx && typeof ctx.json === 'function') {
    try {
      const parsed = await ctx.json();
      if (parsed && typeof parsed === 'object') {
        return {
          status: ctx.status,
          ...parsed,
        };
      }
    } catch {
      // ignore non-JSON body
    }
  }
  return {
    status: ctx?.status,
    error: error.message || '',
  };
}

export async function invokeAiGateway({
  channel = 'ai-tool',
  toolId = '',
  messages = [],
  prompt = '',
  language = 'English',
  mode = '',
  action = 'text',
}) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      configured: false,
      requiredCredentials: [
        'VITE_SUPABASE_URL',
        'VITE_SUPABASE_ANON_KEY',
        'GEMINI_API_KEY or OPENAI_API_KEY (server-side)',
      ],
      error:
        'Supabase frontend environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are not configured yet.',
    };
  }

  try {
    const { data, error } = await supabase.functions.invoke('ai-gateway', {
      body: { channel, toolId, messages, prompt, language, mode, action },
    });

    if (error) {
      const details = await extractFunctionErrorDetails(error);
      const isNotDeployedOrNetwork =
        error.name === 'FunctionsFetchError' ||
        error.name === 'FunctionsRelayError' ||
        details?.status === 404;

      if (isNotDeployedOrNetwork) {
        return {
          configured: false,
          requiredCredentials: ['Deploy ai-gateway Edge Function + GEMINI_API_KEY or OPENAI_API_KEY'],
          error:
            'AI Gateway Edge Function (ai-gateway) is unreachable or not deployed yet on your Supabase project.',
        };
      }

      const serverMsg = details?.error || details?.message || error.message;
      return {
        configured: details?.configured !== false,
        rateLimited: Boolean(details?.rateLimited),
        requiredCredentials: details?.requiredCredentials,
        error: serverMsg || 'Unable to process AI request.',
      };
    }

    if (data?.error) {
      return {
        configured: Boolean(data.configured),
        rateLimited: Boolean(data.rateLimited),
        requiredCredentials: data.requiredCredentials,
        error: data.error,
      };
    }

    if (!data?.configured) {
      return {
        configured: false,
        requiredCredentials: data?.requiredCredentials || ['GEMINI_API_KEY or OPENAI_API_KEY'],
        error:
          data?.message ||
          'Backend AI API credentials are not configured on Supabase Edge Function (ai-gateway).',
      };
    }

    const replyContent = String(data.content || '').trim();
    if (action !== 'image' && !replyContent) {
      return {
        configured: true,
        error: 'The AI provider returned an empty response. Please try phrasing your question again.',
      };
    }

    return {
      configured: true,
      provider: data.provider || 'Backend LLM',
      model: data.model || '',
      content: replyContent,
      imageUrl: data.imageUrl || '',
      promptTokens: data.promptTokens || 0,
      completionTokens: data.completionTokens || 0,
    };
  } catch (err) {
    return {
      configured: false,
      error: err instanceof Error ? err.message : 'Unexpected network error reaching AI Gateway.',
    };
  }
}

// ----------------------------------------------------------------------------
// Voice TTS Playback (Cloud TTS Edge Function + Reliable Browser Web Speech TTS)
// ----------------------------------------------------------------------------
let activeAudioElement = null;

export function stopAiVoice() {
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export async function speakAiVoice({ text, language = 'English', onStart, onEnd }) {
  stopAiVoice();
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    onEnd?.();
    return;
  }

  // Try optional high-quality Cloud TTS Edge Function first if Supabase is configured
  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase.functions.invoke('ai-tts', {
        body: { text: cleanText, language },
      });
      if (data?.configured && data?.audioBase64) {
        const audio = new Audio(`data:${data.mimeType || 'audio/mpeg'};base64,${data.audioBase64}`);
        activeAudioElement = audio;
        audio.onplay = () => onStart?.();
        audio.onended = () => {
          activeAudioElement = null;
          onEnd?.();
        };
        audio.onerror = () => {
          activeAudioElement = null;
          onEnd?.();
        };
        await audio.play();
        return;
      }
    } catch {
      // Fall back cleanly to browser Web Speech synthesis
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === 'Tamil' ? 'ta-IN' : 'en-IN';
    utterance.rate = 1.0;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return;
  }

  onEnd?.();
}

// ----------------------------------------------------------------------------
// User Data Persistence (Chat History, Assignments, Tool Runs, Files, Downloads)
// ----------------------------------------------------------------------------
export async function saveChatMessage({ userId, channel = 'voice-assistant', language = 'English', role, content }) {
  if (!supabase || !userId) return null;
  try {
    const { data } = await supabase
      .from('ai_chat_messages')
      .insert([{ user_id: userId, channel, language, role, content }])
      .select()
      .maybeSingle();
    return data;
  } catch {
    return null;
  }
}

export async function fetchChatHistory(userId) {
  if (!supabase || !userId) return [];
  try {
    const { data } = await supabase
      .from('ai_chat_messages')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(100);
    return data || [];
  } catch {
    return [];
  }
}

export async function clearChatHistory(userId) {
  if (!supabase || !userId) return;
  try {
    await supabase.from('ai_chat_messages').delete().eq('user_id', userId);
  } catch {
    // ignore missing optional table errors
  }
}

export async function uploadUserFile({ userId, file, sourceContext = 'dashboard' }) {
  if (!supabase || !userId || !file) return null;
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `user-uploads/${userId}/${Date.now()}-${safeName}`;

  const { error: uploadErr } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, file, { cacheControl: '3600', upsert: false });

  if (uploadErr) throw new Error(uploadErr.message);

  const { data: urlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);
  const { data, error } = await supabase
    .from('user_files')
    .insert([
      {
        user_id: userId,
        file_name: file.name,
        file_size: file.size,
        mime_type: file.type || 'application/octet-stream',
        storage_path: storagePath,
        public_url: urlData.publicUrl,
        source_context: sourceContext,
      },
    ])
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchUserFiles(userId) {
  if (!supabase || !userId) return [];
  const { data } = await supabase
    .from('user_files')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return data || [];
}

export async function deleteUserFile(id) {
  if (!supabase) return;
  await supabase.from('user_files').delete().eq('id', id);
}

export async function recordDownload({ userId, itemTitle, exportFormat, sourceSection }) {
  if (!supabase || !userId) return;
  await supabase.from('download_history').insert([
    {
      user_id: userId,
      item_title: itemTitle,
      export_format: exportFormat,
      source_section: sourceSection,
    },
  ]);
}

export async function fetchDownloadHistory(userId) {
  if (!supabase || !userId) return [];
  const { data } = await supabase
    .from('download_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return data || [];
}

// ----------------------------------------------------------------------------
// Editable Site Content
// ----------------------------------------------------------------------------
export async function fetchSiteContent() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data } = await supabase.from('site_content').select('*').order('key', { ascending: true });
  return data || [];
}

export async function updateSiteContent(key, { title, body }) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('site_content')
    .upsert({ key, title, body }, { onConflict: 'key' })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

// ----------------------------------------------------------------------------
// Admin Platform Management Queries
// ----------------------------------------------------------------------------
export async function fetchAllUsersAdmin() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function toggleUserActiveAdmin(userId, isActive) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('user_profiles')
    .update({ is_active: isActive })
    .eq('user_id', userId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchAiUsageAdmin() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('ai_usage_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  return data || [];
}

export async function fetchAllUserFilesAdmin() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('user_files')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return data || [];
}
