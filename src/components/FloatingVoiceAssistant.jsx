import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  Loader2,
  Mic,
  MicOff,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchChatHistory,
  saveChatMessage,
  clearChatHistory,
  invokeAiGatewayStream,
  speakAiVoice,
  stopAiVoice,
} from '../services/aiPlatformService';
import WhatsAppQuickButtons from './WhatsAppQuickButtons';

const LANGUAGES = [
  { id: 'English', label: 'English', speechLang: 'en-IN' },
  { id: 'Tamil', label: 'தமிழ் (Tamil)', speechLang: 'ta-IN' },
  { id: 'Tanglish', label: 'Tanglish', speechLang: 'en-IN' },
];

export default function FloatingVoiceAssistant() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState('English');
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [streamingReply, setStreamingReply] = useState('');
  const [micError, setMicError] = useState('');
  const [configNotice, setConfigNotice] = useState('');

  const inFlightRef = useRef(false);
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  const SpeechRecognitionApi =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  useEffect(() => {
    if (!user?.id) return;
    fetchChatHistory(user.id).then((rows) => {
      if (rows.length > 0) {
        setMessages(
          [...rows]
            .reverse()
            .slice(-30)
            .map((r) => ({ id: r.id, role: r.role, content: r.content, language: r.language }))
        );
      }
    });
  }, [user?.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, streamingReply]);

  useEffect(() => {
    return () => {
      stopAiVoice();
      recognitionRef.current?.stop();
    };
  }, []);

  const handleStopVoice = () => {
    stopAiVoice();
    setSpeaking(false);
  };

  const sendMessage = async (rawText) => {
    const text = (rawText || '').trim();
    if (!text || loading || inFlightRef.current) return;

    inFlightRef.current = true;
    // Interrupt any active speech when user sends a new prompt
    handleStopVoice();
    setConfigNotice('');
    setMicError('');
    setStreamingReply('');

    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: text, language };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputText('');
    setLoading(true);

    if (user?.id) {
      saveChatMessage({ userId: user.id, channel: 'voice-assistant', language, role: 'user', content: text });
    }

    const res = await invokeAiGatewayStream({
      channel: 'voice-assistant',
      language,
      messages: updatedMessages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
      onChunk: (_delta, partial) => {
        setStreamingReply(partial);
      },
    });

    inFlightRef.current = false;
    setLoading(false);
    setStreamingReply('');

    if (!res.configured) {
      const missingText = res.requiredCredentials?.join(', ') || 'GEMINI_API_KEY or OPENAI_API_KEY';
      setMessages(messages);
      setInputText(text);
      setConfigNotice(
        `${res.error || 'AI backend is not configured.'} Required server secret: ${missingText}.`
      );
      return;
    }

    if (res.error) {
      setMessages(messages);
      setInputText(text);
      setConfigNotice(res.error);
      return;
    }

    const replyMsg = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: res.content,
      language,
    };
    setMessages((prev) => [...prev, replyMsg]);

    if (user?.id) {
      saveChatMessage({
        userId: user.id,
        channel: 'voice-assistant',
        language,
        role: 'assistant',
        content: res.content,
      });
    }

    if (voiceEnabled) {
      speakAiVoice({
        text: res.content,
        language,
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
      });
    }
  };

  const toggleMicrophone = () => {
    setMicError('');
    if (!SpeechRecognitionApi) {
      setMicError(
        'Voice input (Web Speech API) is not supported in this browser. Use the text chat input below.'
      );
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    // Interrupt AI voice immediately when user starts speaking
    handleStopVoice();

    try {
      const recognition = new SpeechRecognitionApi();
      const langObj = LANGUAGES.find((l) => l.id === language) || LANGUAGES[0];
      recognition.lang = langObj.speechLang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        setListening(false);
        if (transcript.trim()) {
          sendMessage(transcript);
        }
      };
      recognition.onerror = (event) => {
        setListening(false);
        setMicError(
          event.error === 'not-allowed'
            ? 'Microphone permission denied. Please allow mic access or use text chat below.'
            : `Speech recognition error: ${event.error}. Text chat remains available.`
        );
      };
      recognition.onend = () => setListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListening(false);
      setMicError('Unable to start microphone. Please use text chat below.');
    }
  };

  const handleClearHistory = async () => {
    handleStopVoice();
    setMessages([]);
    if (user?.id) {
      await clearChatHistory(user.id);
    }
  };

  const handleSubmitRequirementsFromChat = () => {
    setOpen(false);
    navigate('/order-project');
  };

  return (
    <>
      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close AI Voice Assistant' : 'Open TECHNEST AI Voice Assistant'}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full border border-cyan-400/60 bg-gradient-to-r from-[#0077ff] to-[#00e5ff] px-4 py-3.5 font-heading text-xs font-bold tracking-wider text-slate-950 shadow-neon-strong transition-transform duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-cyan-300"
      >
        {open ? <X className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        <span className="hidden sm:inline">{open ? 'Close AI' : 'AI Voice Assistant'}</span>
      </button>

      {/* Assistant Drawer */}
      {open && (
        <div
          role="dialog"
          aria-label="TECHNEST AI Voice Assistant"
          className="glass-panel fixed bottom-20 right-4 z-50 flex max-h-[80vh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-cyan-400/40 shadow-neon-strong sm:right-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-cyan-500/20 bg-[#040a18]/90 px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-white">
                  TECHNEST AI Voice
                </h2>
                <p className="font-mono text-[10px] text-cyan-300">
                  Tamil • English • Tanglish
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (voiceEnabled) handleStopVoice();
                  setVoiceEnabled((v) => !v);
                }}
                title={voiceEnabled ? 'Mute voice output' : 'Enable voice output'}
                className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-white"
              >
                {voiceEnabled ? <Volume2 className="h-4 w-4 text-cyan-300" /> : <VolumeX className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handleClearHistory}
                title="Clear conversation history"
                className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-rose-400 hover:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close panel"
                className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Language Switcher & Audio Waveform Bar */}
          <div className="border-b border-slate-800/80 bg-[#030712]/90 px-4 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => {
                      handleStopVoice();
                      if (listening) {
                        recognitionRef.current?.stop();
                        setListening(false);
                      }
                      setLanguage(lang.id);
                    }}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
                      language === lang.id
                        ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400'
                        : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              {speaking && (
                <button
                  type="button"
                  onClick={handleStopVoice}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-400/50 bg-rose-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-rose-200 hover:bg-rose-500/25"
                >
                  <Square className="h-2.5 w-2.5 fill-current" />
                  <span>Stop Voice</span>
                </button>
              )}
            </div>

            {/* Animated Waveform Indicator */}
            {(listening || speaking) && (
              <div className="mt-2.5 flex items-center justify-center gap-1 rounded-xl border border-cyan-500/25 bg-cyan-500/10 py-2">
                {[14, 24, 18, 28, 16, 26, 20, 14].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}px`, animationDelay: `${i * 90}ms` }}
                    className={`w-1 rounded-full animate-pulse ${
                      listening ? 'bg-rose-400' : 'bg-cyan-400'
                    }`}
                  />
                ))}
                <span className="ml-2 font-mono text-[11px] text-cyan-200">
                  {listening ? `Listening (${language})...` : 'Speaking response...'}
                </span>
              </div>
            )}
          </div>

          {/* Conversation Body */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            {messages.length === 0 && (
              <div className="rounded-2xl border border-cyan-500/20 bg-[#040914] p-4 text-slate-300">
                <p className="font-heading font-semibold text-cyan-300">
                  Vanakkam! Welcome to TECHNEST AI Assistant.
                </p>
                <p className="mt-1.5 leading-relaxed text-slate-400">
                  Ask about TECHNEST services, projects, tech stack, or dictate your project
                  requirements in <strong>Tamil</strong>, <strong>English</strong>, or{' '}
                  <strong>Tanglish</strong>.
                </p>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-[#0077ff] to-[#00b8ff] text-slate-950 font-medium'
                      : 'border border-cyan-500/25 bg-[#061024] text-slate-100'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}

            {streamingReply && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl border border-cyan-500/25 bg-[#061024] px-3.5 py-2.5 leading-relaxed text-slate-100">
                  <p className="whitespace-pre-wrap">
                    {streamingReply}
                    <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse bg-cyan-400 align-middle" />
                  </p>
                </div>
              </div>
            )}

            {loading && !streamingReply && (
              <div className="flex items-center gap-2 text-cyan-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="font-mono text-[11px]">Thinking...</span>
              </div>
            )}

            {micError && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-[11px] text-amber-100">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>{micError}</span>
              </div>
            )}

            {configNotice && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-[11px] text-amber-100">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>{configNotice}</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Quick Actions: Submit Voice Requirements & WhatsApp */}
          <div className="border-t border-slate-800/80 bg-[#030712]/90 px-4 py-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleSubmitRequirementsFromChat}
                className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-1.5 font-heading text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
              >
                <span>Order Your Project</span>
                <ArrowRight className="h-3 w-3" />
              </button>
              <WhatsAppQuickButtons compact className="justify-end" />
            </div>

            {/* Text & Mic Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(inputText);
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={toggleMicrophone}
                aria-label={listening ? 'Stop microphone' : 'Start voice input'}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                  listening
                    ? 'animate-pulse border-rose-400 bg-rose-500/20 text-rose-300'
                    : 'border-cyan-400/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
                }`}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Type or speak in ${language}...`}
                className="input-futuristic flex-1 py-2 text-xs"
              />

              <button
                type="submit"
                disabled={loading || !inputText.trim()}
                aria-label="Send message"
                className="neon-button h-10 px-3.5 py-2 text-xs"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
