import { ImageIcon, Layers } from 'lucide-react';

export default function PlaceholderVisual({
  title,
  label = 'Preview Image Pending Upload',
  category = '',
  className = 'h-48',
}) {
  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-[#040914] bg-grid-pattern bg-[size:24px_24px] px-4 text-center ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,119,255,0.22),transparent_70%)]"
      />
      <div className="relative z-10 flex flex-col items-center gap-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/35 bg-[#071126]/90 text-cyan-300 shadow-neon">
          {category ? <Layers className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
        </div>
        <p className="max-w-[220px] truncate font-heading text-xs font-semibold tracking-wider text-slate-200">
          {title}
        </p>
        <span className="rounded-full border border-cyan-500/25 bg-slate-950/80 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300/80">
          {label}
        </span>
      </div>
    </div>
  );
}
