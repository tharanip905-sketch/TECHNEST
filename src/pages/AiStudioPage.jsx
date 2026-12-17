import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Calculator,
  Compass,
  Copy,
  Check,
  Headphones,
  Layers,
  Loader2,
  Palette,
  Send,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { invokeAiGatewayStream } from '../services/aiPlatformService';

const AI_MODULES = [
  {
    id: 'ai-project-assistant',
    icon: Bot,
    title: 'AI Project Assistant',
    tag: 'Requirement Scoping',
    description:
      'Turn a plain-English business goal into structured functional requirements, user roles, and a recommended tech stack.',
    placeholder:
      'Describe your software or business goal (e.g. We need a multi-branch bakery billing and advance order portal)...',
    defaultPrompt:
      'Scope a Student Attendance Management System for a 600-student college with staff portals, daily attendance tracking, and monthly CSV/PDF reports.',
    suggestedService: 'Custom Software Development',
  },
  {
    id: 'ai-website-builder',
    icon: Layers,
    title: 'AI Website Planner',
    tag: 'Sitemap & UX Structure',
    description:
      'Generate a clean page hierarchy, navigation sections, conversion CTAs, and responsive layout blueprint for your website.',
    placeholder:
      'Describe your business type, target audience, and key goals for the website...',
    defaultPrompt:
      'Create a responsive sitemap and homepage wireframe outline for a modern B2B logistics and supply-chain services website.',
    suggestedService: 'Website Development',
  },
  {
    id: 'ai-design-assistant',
    icon: Palette,
    title: 'AI Design Assistant',
    tag: 'UI/UX System Guidance',
    description:
      'Receive practical typography pairings, color hierarchy guidance, component spacing notes, and accessibility checks.',
    placeholder:
      'Describe your brand mood, primary device audience, and UI preferences...',
    defaultPrompt:
      'Recommend a clean dark-navy and electric-blue enterprise UI design system with accessible typography and dashboard card hierarchy.',
    suggestedService: 'UI/UX Design',
  },
  {
    id: 'ai-project-planner',
    icon: Calculator,
    title: 'AI Project Estimator',
    tag: 'Phases & Timeline Estimate',
    description:
      'Estimate engineering phases, sprint milestones, complexity drivers, and realistic timeline ranges. (Formal pricing is confirmed by TECHNEST after review.)',
    placeholder:
      'List your core modules, target launch date, and integrations needed...',
    defaultPrompt:
      'Break down development phases and timeline drivers for an e-commerce store with product filters, cart, admin catalog, and order email notifications.',
    suggestedService: 'E-commerce Development',
  },
  {
    id: 'ai-chat-assistant',
    icon: Headphones,
    title: 'AI Client Support',
    tag: 'EN • தமிழ் • Tanglish',
    description:
      'Ask technical onboarding questions about TECHNEST services, delivery stages, hosting, or project handover in English, Tamil, or Tanglish.',
    placeholder:
      'Ask anything about TECHNEST services, workflow, maintenance, or technology options...',
    defaultPrompt:
      'Explain how TECHNEST handles custom project requirement reviews, timeline planning, and post-launch website maintenance.',
    suggestedService: 'Website Development',
  },
];

export default function AiStudioPage() {
  const [activeId, setActiveId] = useState(AI_MODULES[0].id);
  const [prompt, setPrompt] = useState(AI_MODULES[0].defaultPrompt);
  const [language, setLanguage] = useState('English');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState('');
  const [metaInfo, setMetaInfo] = useState(null);
  const [configError, setConfigError] = useState(null);
  const [copied, setCopied] = useState(false);

  const activeModule = AI_MODULES.find((m) => m.id === activeId) || AI_MODULES[0];

  const handleSelectModule = (mod) => {
    setActiveId(mod.id);
    setPrompt(mod.defaultPrompt);
    setOutput('');
    setMetaInfo(null);
    setConfigError(null);
  };

  const handleRunAi = async (e) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setConfigError(null);
    setOutput('');
    setMetaInfo(null);

    const res = await invokeAiGatewayStream({
      channel: 'ai-tool',
      toolId: activeModule.id,
      language,
      messages: [{ role: 'user', content: trimmed }],
      onChunk: (_delta, partial) => {
        setOutput(partial);
      },
    });

    setLoading(false);

    if (!res.configured) {
      setConfigError({
        message: res.error || 'AI gateway API credentials are not configured yet.',
        required: res.requiredCredentials || [
          'VITE_FIREBASE_API_KEY',
          'VITE_FIREBASE_PROJECT_ID',
          'GEMINI_API_KEY or OPENAI_API_KEY (Firebase Functions secret)',
        ],
      });
      return;
    }

    if (res.error) {
      setConfigError({ message: res.error, required: [] });
      return;
    }

    setOutput(res.content || '');
    setMetaInfo({ provider: res.provider, model: res.model });
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Applied AI Workspace"
        title="TECHNEST AI Studio"
        subtitle="Use our 5 server-secured AI planning and support assistants. All LLM calls route exclusively through Firebase Cloud Functions—never exposing API keys in the browser."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: 5 AI Modules */}
          <div className="space-y-3 lg:col-span-4">
            {AI_MODULES.map((mod) => {
              const Icon = mod.icon;
              const isSelected = mod.id === activeId;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectModule(mod)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-[#0088ff] bg-[#071630] shadow-[0_10px_28px_rgba(0,119,255,0.2)]'
                      : 'border-slate-800/90 bg-[#050b18] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                        isSelected
                          ? 'border-sky-400/50 bg-[#0b234a] text-sky-300'
                          : 'border-slate-800 bg-[#040914] text-slate-400'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-sky-400">
                        {mod.tag}
                      </p>
                      <h2 className="mt-0.5 font-heading text-base font-bold text-white">
                        {mod.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {mod.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Interactive Server-Backed AI Console */}
          <div className="lg:col-span-8">
            <div className="enterprise-surface rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-sky-400">
                    {activeModule.tag}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-white">
                    {activeModule.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="ai-lang" className="font-mono text-xs text-slate-400">
                    Language:
                  </label>
                  <select
                    id="ai-lang"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-[#040914] px-3 py-1.5 font-mono text-xs text-slate-200 focus:border-[#0088ff] focus:outline-none"
                  >
                    <option value="English">English</option>
                    <option value="Tamil">தமிழ் (Tamil)</option>
                    <option value="Tanglish">Tanglish</option>
                  </select>
                </div>
              </div>

              <form onSubmit={handleRunAi} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="ai-prompt"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Your Project / Question Prompt
                  </label>
                  <textarea
                    id="ai-prompt"
                    rows={4}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={activeModule.placeholder}
                    className="input-futuristic"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-slate-400">
                    Secure server-side routing via <code className="text-sky-300">aiGateway</code>
                  </span>
                  <button type="submit" disabled={loading || !prompt.trim()} className="neon-button">
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Running AI Gateway...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Run {activeModule.title}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Honest Configuration / Error State (Zero Fake AI Output) */}
              {configError && (
                <div
                  role="alert"
                  className="mt-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-100"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                    <div className="space-y-2">
                      <p className="font-semibold text-amber-200">
                        Live AI Backend Not Configured Yet
                      </p>
                      <p className="text-xs leading-relaxed text-amber-100/90">
                        {configError.message}
                      </p>
                      {configError.required?.length > 0 && (
                        <div className="rounded-xl border border-amber-400/25 bg-black/40 p-3 font-mono text-[11px] text-amber-200">
                          Required Configuration:{' '}
                          {configError.required.join(' • ')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Real AI Output */}
              {output && (
                <div className="mt-6 rounded-2xl border border-[#0088ff]/35 bg-[#040914] p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <span className="inline-flex items-center gap-2 font-mono text-xs text-sky-300">
                      <Compass className="h-4 w-4" />
                      <span>
                        Response ({metaInfo?.provider || 'Server AI'}
                        {metaInfo?.model ? ` • ${metaInfo.model}` : ''})
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-[11px] text-slate-200 hover:border-sky-400"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                    {output}
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
                <p className="text-xs text-slate-400">
                  Ready to submit your scoped requirements for an official TECHNEST quotation?
                </p>
                <Link
                  to={`/order-project?service=${encodeURIComponent(activeModule.suggestedService)}`}
                  className="neon-outline-button py-2 text-xs"
                >
                  <span>Proceed to Requirement Form</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
