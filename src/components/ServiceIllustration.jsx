export default function ServiceIllustration({ variant = 'web-platform' }) {
  return (
    <div className="relative mb-5 overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#040915] via-[#071327] to-[#030711] p-4">
      <div className="mb-3 flex items-center justify-between border-b border-slate-800/80 pb-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-slate-700" />
          <span className="h-2 w-2 rounded-full bg-slate-700" />
          <span className="h-2 w-2 rounded-full bg-[#0088ff]" />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-sky-400">
          {variant.replace('-', ' ')}
        </span>
      </div>

      {variant === 'web-platform' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#040914] px-3 py-2">
            <div className="h-2 w-20 rounded bg-sky-400/70" />
            <div className="flex gap-2">
              <div className="h-2 w-8 rounded bg-slate-700" />
              <div className="h-2 w-8 rounded bg-slate-700" />
              <div className="h-2 w-10 rounded bg-[#0077ff]/70" />
            </div>
          </div>
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-7 space-y-1.5 rounded-lg border border-slate-800 bg-[#040914] p-2.5">
              <div className="h-2.5 w-3/4 rounded bg-slate-200/80" />
              <div className="h-2 w-full rounded bg-slate-700" />
              <div className="h-4 w-20 rounded bg-gradient-to-r from-[#0077ff] to-[#00d4ff]" />
            </div>
            <div className="col-span-5 rounded-lg border border-slate-800 bg-[#07152b] p-2.5">
              <div className="h-12 rounded border border-sky-500/25 bg-[#040914]" />
            </div>
          </div>
        </div>
      )}

      {variant === 'software-erp' && (
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-4 space-y-1.5 rounded-lg border border-slate-800 bg-[#040914] p-2">
            <div className="h-2 w-full rounded bg-sky-400/60" />
            <div className="h-2 w-4/5 rounded bg-slate-700" />
            <div className="h-2 w-3/4 rounded bg-slate-700" />
            <div className="h-2 w-4/5 rounded bg-slate-700" />
          </div>
          <div className="col-span-8 space-y-2 rounded-lg border border-slate-800 bg-[#040914] p-2.5">
            <div className="grid grid-cols-3 gap-1.5">
              <div className="h-7 rounded border border-slate-800 bg-[#071429]" />
              <div className="h-7 rounded border border-slate-800 bg-[#071429]" />
              <div className="h-7 rounded border border-slate-800 bg-[#071429]" />
            </div>
            <div className="h-7 rounded border border-slate-800/80 bg-slate-900/70" />
          </div>
        </div>
      )}

      {variant === 'ai-pipeline' && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#040914] p-3 font-mono text-[10px]">
          <div className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-slate-300">
            Prompt / Audio
          </div>
          <span className="text-sky-400">→</span>
          <div className="rounded-lg border border-[#0088ff]/60 bg-[#071938] px-2.5 py-2 text-sky-200">
            Edge Gateway
          </div>
          <span className="text-sky-400">→</span>
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-2 text-emerald-200">
            Verified Reply
          </div>
        </div>
      )}

      {variant === 'design-system' && (
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-slate-800 bg-[#040914] p-2.5">
            <div className="h-5 w-5 rounded-md bg-gradient-to-br from-[#0077ff] to-[#00d4ff]" />
            <div className="mt-2 h-1.5 w-10 rounded bg-slate-700" />
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040914] p-2.5 font-display text-xs font-bold text-white">
            Aa Bb
            <div className="mt-2 h-1.5 w-12 rounded bg-slate-700" />
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040914] p-2.5">
            <div className="h-3 w-full rounded bg-[#0077ff]/60" />
            <div className="mt-2 h-3 w-full rounded border border-sky-400/40" />
          </div>
        </div>
      )}

      {variant === 'business-crm' && (
        <div className="space-y-2 rounded-lg border border-slate-800 bg-[#040914] p-2.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span>Intake → DB → Email → Admin</span>
            <span className="text-emerald-300">Synced</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            <div className="h-8 rounded border border-slate-800 bg-[#08152b]" />
            <div className="h-8 rounded border border-slate-800 bg-[#08152b]" />
            <div className="h-8 rounded border border-slate-800 bg-[#08152b]" />
            <div className="h-8 rounded border border-[#0088ff]/50 bg-[#0a1d3d]" />
          </div>
        </div>
      )}

      {variant === 'responsive-grid' && (
        <div className="flex items-end justify-center gap-3 py-1">
          <div className="h-14 w-24 rounded-md border border-slate-700 bg-[#040914] p-1.5">
            <div className="h-2 w-10 rounded bg-sky-400/60" />
            <div className="mt-1.5 grid grid-cols-2 gap-1">
              <div className="h-6 rounded bg-slate-800" />
              <div className="h-6 rounded bg-slate-800" />
            </div>
          </div>
          <div className="h-12 w-10 rounded-md border border-slate-700 bg-[#040914] p-1">
            <div className="h-1.5 w-6 rounded bg-sky-400/60" />
            <div className="mt-1 h-7 rounded bg-slate-800" />
          </div>
          <div className="h-10 w-6 rounded-md border border-[#0088ff]/70 bg-[#040914] p-1">
            <div className="h-1 w-3 rounded bg-sky-400/60" />
            <div className="mt-1 h-5 rounded bg-slate-800" />
          </div>
        </div>
      )}
    </div>
  );
}
