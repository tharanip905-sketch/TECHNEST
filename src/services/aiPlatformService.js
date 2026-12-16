import {
  addDoc,
  collection,
  deleteDoc,
  doc as firestoreDoc,
  getDocs,
  limit,
  orderBy,
  query as firestoreQuery,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { auth, db, functionsBaseUrl, isFirebaseConfigured, storage } from '../firebase';

async function getOptionalAuthHeader() {
  if (!auth?.currentUser) return {};
  try {
    const token = await auth.currentUser.getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

// ----------------------------------------------------------------------------
// Unified Secure AI Gateway Client (Firebase Cloud Functions - zero keys in browser)
// ----------------------------------------------------------------------------
export async function invokeAiGateway({
  channel = 'ai-tool',
  toolId = '',
  messages = [],
  prompt = '',
  language = 'English',
  mode = '',
  action = 'text',
}) {
  if (!isFirebaseConfigured || !functionsBaseUrl) {
    return {
      configured: false,
      requiredCredentials: [
        'VITE_FIREBASE_API_KEY',
        'VITE_FIREBASE_PROJECT_ID',
        'GEMINI_API_KEY or OPENAI_API_KEY (Firebase Functions secret)',
      ],
      error:
        'Firebase frontend configuration (VITE_FIREBASE_*) is not set yet in .env.',
    };
  }

  try {
    const authHeader = await getOptionalAuthHeader();
    const resp = await fetch(`${functionsBaseUrl}/aiGateway`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeader,
      },
      body: JSON.stringify({ channel, toolId, messages, prompt, language, mode, action }),
    });

    if (resp.status === 404) {
      return {
        configured: false,
        requiredCredentials: ['Deploy Firebase Cloud Function (aiGateway) + GEMINI_API_KEY or OPENAI_API_KEY'],
        error:
          'Firebase Cloud Function (aiGateway) is unreachable or has not been deployed yet.',
      };
    }

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      return {
        configured: data?.configured !== false,
        rateLimited: Boolean(data?.rateLimited),
        requiredCredentials: data?.requiredCredentials,
        error: data?.error || data?.message || `AI Gateway returned HTTP ${resp.status}.`,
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
          'Backend AI API credentials are not configured on Firebase Cloud Functions (aiGateway).',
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
      error:
        err instanceof Error
          ? `Unable to reach Firebase AI Gateway: ${err.message}`
          : 'Unexpected network error reaching AI Gateway.',
    };
  }
}

// ----------------------------------------------------------------------------
// Voice TTS Playback (Firebase Cloud TTS + Reliable Browser Web Speech TTS)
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

  if (isFirebaseConfigured && functionsBaseUrl) {
    try {
      const resp = await fetch(`${functionsBaseUrl}/aiTts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText, language }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data?.configured && data?.audioBase64) {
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
// User Data Persistence (Cloud Firestore & Firebase Storage)
// ----------------------------------------------------------------------------
export async function saveChatMessage({ userId, channel = 'voice-assistant', language = 'English', role, content }) {
  if (!isFirebaseConfigured || !db || !userId) return null;
  try {
    const colRef = collection(db, 'users', userId, 'chatMessages');
    const docRef = await addDoc(colRef, {
      user_id: userId,
      channel,
      language,
      role,
      content,
      created_at: new Date().toISOString(),
      created_at_ts: serverTimestamp(),
    });
    return { id: docRef.id, user_id: userId, channel, language, role, content };
  } catch {
    return null;
  }
}

export async function fetchChatHistory(userId) {
  if (!isFirebaseConfigured || !db || !userId) return [];
  try {
    const colRef = collection(db, 'users', userId, 'chatMessages');
    const q = firestoreQuery(colRef, orderBy('created_at', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return [];
  }
}

export async function clearChatHistory(userId) {
  if (!isFirebaseConfigured || !db || !userId) return;
  try {
    const colRef = collection(db, 'users', userId, 'chatMessages');
    const snap = await getDocs(colRef);
    await Promise.all(
      snap.docs.map((d) => deleteDoc(firestoreDoc(db, 'users', userId, 'chatMessages', d.id)))
    );
  } catch {
    // ignore cleanup errors
  }
}

export async function uploadUserFile({ userId, file, sourceContext = 'dashboard' }) {
  if (!isFirebaseConfigured || !db || !storage || !userId || !file) {
    throw new Error('Firebase Storage and Firestore must be configured to upload files.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const objectPath = `user-uploads/${userId}/${Date.now()}-${safeName}`;
  const targetRef = storageRef(storage, objectPath);

  await uploadBytes(targetRef, file, {
    contentType: file.type || 'application/octet-stream',
  });
  const publicUrl = await getDownloadURL(targetRef);

  const payload = {
    user_id: userId,
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type || 'application/octet-stream',
    storage_path: objectPath,
    public_url: publicUrl,
    source_context: sourceContext,
    created_at: new Date().toISOString(),
  };

  const docRef = await addDoc(collection(db, 'user_files'), payload);
  return { id: docRef.id, ...payload };
}

export async function fetchUserFiles(userId) {
  if (!isFirebaseConfigured || !db || !userId) return [];
  try {
    const q = firestoreQuery(
      collection(db, 'user_files'),
      where('user_id', '==', userId),
      orderBy('created_at', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return [];
  }
}

export async function deleteUserFile(id) {
  if (!isFirebaseConfigured || !db || !id) return;
  await deleteDoc(firestoreDoc(db, 'user_files', id));
}

export async function recordDownload({ userId, itemTitle, exportFormat, sourceSection }) {
  if (!isFirebaseConfigured || !db || !userId) return;
  try {
    await addDoc(collection(db, 'download_history'), {
      user_id: userId,
      item_title: itemTitle,
      export_format: exportFormat,
      source_section: sourceSection,
      created_at: new Date().toISOString(),
    });
  } catch {
    // ignore non-blocking history write errors
  }
}

export async function fetchDownloadHistory(userId) {
  if (!isFirebaseConfigured || !db || !userId) return [];
  try {
    const q = firestoreQuery(
      collection(db, 'download_history'),
      where('user_id', '==', userId),
      orderBy('created_at', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return [];
  }
}

// ----------------------------------------------------------------------------
// Editable Site Content (Cloud Firestore)
// ----------------------------------------------------------------------------
export async function fetchSiteContent() {
  if (!isFirebaseConfigured || !db) return [];
  try {
    const q = firestoreQuery(collection(db, 'site_content'), orderBy('key', 'asc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ key: d.id, ...d.data() }));
  } catch {
    return [];
  }
}

export async function updateSiteContent(key, { title, body }) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase Firestore is not configured.');
  const payload = {
    key,
    title,
    body,
    updated_at: new Date().toISOString(),
  };
  await setDoc(firestoreDoc(db, 'site_content', key), payload, { merge: true });
  return payload;
}

// ----------------------------------------------------------------------------
// Admin Platform Management Queries (Cloud Firestore + Custom Claims RLS)
// ----------------------------------------------------------------------------
export async function fetchAllUsersAdmin() {
  if (!isFirebaseConfigured || !db) return [];
  const q = firestoreQuery(collection(db, 'users'), orderBy('created_at', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ user_id: d.id, ...d.data() }));
}

export async function toggleUserActiveAdmin(userId, isActive) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase Firestore is not configured.');
  await updateDoc(firestoreDoc(db, 'users', userId), {
    is_active: isActive,
    updated_at: new Date().toISOString(),
  });
  return { user_id: userId, is_active: isActive };
}

export async function fetchAiUsageAdmin() {
  if (!isFirebaseConfigured || !db) return [];
  const q = firestoreQuery(
    collection(db, 'ai_usage_logs'),
    orderBy('created_at', 'desc'),
    limit(200)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchAllUserFilesAdmin() {
  if (!isFirebaseConfigured || !db) return [];
  const q = firestoreQuery(
    collection(db, 'user_files'),
    orderBy('created_at', 'desc'),
    limit(100)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
