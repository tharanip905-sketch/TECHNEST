import { CheckCircle2, Mic, Sprout, Receipt, CreditCard, Users } from 'lucide-react';

export default function CaseStudyPreview({ project, compact = false }) {
  const kind = project?.previewKind;
  const heightClass = compact ? 'h-48' : 'h-64 sm:h-80';

  if (kind === 'attendance') {
    return (
      <div
        className={`relative flex ${heightClass} w-full flex-col justify-between overflow-hidden border-b border-slate-800/80 bg-gradient-to-br from-[#040a17] via-[#071429] to-[#030711] p-4`}
      >
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-sky-400" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
              SSAMS • Attendance Console
            </span>
          </div>
          <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
            Sample Telemetry
          </span>
        </div>

        <div className="my-2 grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-slate-800 bg-[#040914] p-2">
            <p className="font-mono text-[9px] text-slate-400">BATCH</p>
            <p className="mt-0.5 font-heading text-xs font-bold text-white">CSE-III</p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040914] p-2">
            <p className="font-mono text-[9px] text-slate-400">PRESENT</p>
            <p className="mt-0.5 font-heading text-xs font-bold text-emerald-300">56 / 60</p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#040914] p-2">
            <p className="font-mono text-[9px] text-slate-400">ABSENT</p>
            <p className="mt-0.5 font-heading text-xs font-bold text-amber-300">4 Alerts</p>
          </div>
        </div>

        <div className="space-y-1.5 rounded-lg border border-slate-800/90 bg-[#040914]/90 p-2.5 font-mono text-[10px]">
          <div className="flex items-center justify-between text-slate-300">
            <span>22CS014 • Arun K.</span>
            <span className="text-emerald-300">Present</span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span>22CS027 • Divya S.</span>
            <span className="text-emerald-300">Present</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>22CS041 • Karthik R.</span>
            <span className="text-amber-300">Absent</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'pricing') {
    return (
      <div
        className={`relative flex ${heightClass} w-full flex-col justify-between overflow-hidden border-b border-slate-800/80 bg-gradient-to-br from-[#040a17] via-[#08152b] to-[#030711] p-4`}
      >
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-2">
            <CreditCard className="h-3.5 w-3.5 text-sky-400" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
              Responsive Pricing Matrix
            </span>
          </div>
          <span className="font-mono text-[10px] text-sky-300">3-Tier Grid</span>
        </div>

        <div className="my-auto grid grid-cols-3 gap-2">
          {[
            { name: 'Starter', tag: 'Core UI', active: false },
            { name: 'Business', tag: 'Popular', active: true },
            { name: 'Scale', tag: 'Custom', active: false },
          ].map((tier) => (
            <div
              key={tier.name}
              className={`rounded-xl border p-2.5 ${
                tier.active
                  ? 'border-[#0088ff] bg-[#0a1c3a] shadow-[0_0_18px_rgba(0,136,255,0.22)]'
                  : 'border-slate-800 bg-[#040914]'
              }`}
            >
              <p className="font-mono text-[9px] uppercase text-sky-300">{tier.tag}</p>
              <p className="mt-0.5 font-heading text-xs font-bold text-white">{tier.name}</p>
              <div className="mt-2 space-y-1">
                <div className="h-1.5 w-full rounded bg-slate-700/80" />
                <div className="h-1.5 w-4/5 rounded bg-slate-800" />
                <div className="h-1.5 w-3/4 rounded bg-slate-800" />
              </div>
              <div
                className={`mt-2.5 h-4 rounded ${
                  tier.active ? 'bg-gradient-to-r from-[#0077ff] to-[#00d4ff]' : 'bg-slate-800'
                }`}
              />
            </div>
          ))}
        </div>

        <p className="font-mono text-[10px] text-slate-400">
          Fluid breakpoints • Keyboard accessible • Clean feature parity
        </p>
      </div>
    );
  }

  if (kind === 'agri') {
    return (
      <div
        className={`relative flex ${heightClass} w-full flex-col justify-between overflow-hidden border-b border-slate-800/80 bg-gradient-to-br from-[#040c16] via-[#061b26] to-[#030711] p-4`}
      >
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-2">
            <Sprout className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
              Agri Linkage • Supply Bridge
            </span>
          </div>
          <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-200">
            Concept UI
          </span>
        </div>

        <div className="my-auto space-y-2">
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#040914] px-3 py-2.5">
            <div>
              <p className="font-heading text-xs font-semibold text-white">Producer Listing</p>
              <p className="font-mono text-[10px] text-slate-400">Fresh Produce • Grade A Lot</p>
            </div>
            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
              Verified Spec
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#040914] px-3 py-2.5">
            <div>
              <p className="font-heading text-xs font-semibold text-white">Buyer &amp; Logistics Link</p>
              <p className="font-mono text-[10px] text-slate-400">Direct Inquiry • Dispatch Route</p>
            </div>
            <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] text-sky-300">
              Matched
            </span>
          </div>
        </div>

        <p className="font-mono text-[10px] text-slate-400">
          Direct farmer-to-buyer communication &amp; agri service coordination
        </p>
      </div>
    );
  }

  if (kind === 'bakery') {
    return (
      <div
        className={`relative flex ${heightClass} w-full flex-col justify-between overflow-hidden border-b border-slate-800/80 bg-gradient-to-br from-[#050a18] via-[#081329] to-[#030711] p-4`}
      >
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-2">
            <Receipt className="h-3.5 w-3.5 text-sky-400" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
              Bakery POS &amp; Billing Ledger
            </span>
          </div>
          <span className="font-mono text-[10px] text-cyan-300">Invoice #BK-104</span>
        </div>

        <div className="my-auto rounded-xl border border-slate-800 bg-[#040914] p-3 font-mono text-[11px]">
          <div className="flex justify-between text-slate-300">
            <span>Butter Croissant × 4</span>
            <span className="text-slate-200">Itemized</span>
          </div>
          <div className="mt-1.5 flex justify-between text-slate-300">
            <span>Custom Truffle Cake × 1</span>
            <span className="text-slate-200">Pre-Order</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-slate-800 pt-2 text-sky-300">
            <span>Daily Ledger Sync</span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> Ready
            </span>
          </div>
        </div>

        <p className="font-mono text-[10px] text-slate-400">
          Catalog pricing • Fast counter checkout • Daily sales summary
        </p>
      </div>
    );
  }

  if (kind === 'voice') {
    return (
      <div
        className={`relative flex ${heightClass} w-full flex-col justify-between overflow-hidden border-b border-slate-800/80 bg-gradient-to-br from-[#040917] via-[#081833] to-[#030711] p-4`}
      >
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-2">
            <Mic className="h-3.5 w-3.5 text-cyan-400" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
              AI Voice &amp; Gateway Pipeline
            </span>
          </div>
          <div className="flex gap-1 font-mono text-[9px]">
            <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-sky-200">EN</span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">தமிழ்</span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">Tanglish</span>
          </div>
        </div>

        <div className="my-auto flex flex-col items-center gap-3 rounded-xl border border-slate-800 bg-[#040914] p-3">
          <div className="flex h-7 items-end gap-1.5">
            {[10, 20, 14, 26, 18, 28, 16, 22, 12].map((h, i) => (
              <span
                key={i}
                className="w-1.5 rounded-full bg-gradient-to-t from-[#0077ff] to-[#00d4ff]"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
          <div className="flex w-full items-center justify-between font-mono text-[10px] text-slate-300">
            <span>Web Speech API</span>
            <span className="text-sky-400">→</span>
            <span>Edge Gateway</span>
            <span className="text-sky-400">→</span>
            <span>Audio Reply</span>
          </div>
        </div>

        <p className="font-mono text-[10px] text-slate-400">
          Server-side API keys • Text fallback • Instant interruption
        </p>
      </div>
    );
  }

  return null;
}
