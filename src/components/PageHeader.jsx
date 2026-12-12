import { motion, useReducedMotion } from 'framer-motion';

export default function PageHeader({ eyebrow, title, subtitle, children }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative overflow-hidden border-b border-cyan-500/15 bg-[#030712]/80 py-14 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:36px_36px] opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[42rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#0077ff]/20 via-[#00e5ff]/15 to-[#0077ff]/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl"
        >
          {eyebrow && (
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
              {eyebrow}
            </p>
          )}
          <h1 className="font-display text-3xl font-bold tracking-wide text-white sm:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              {subtitle}
            </p>
          )}
          {children && <div className="mt-6">{children}</div>}
        </motion.div>
      </div>

      {/* Animated neon laser line */}
      <div
        aria-hidden="true"
        className="animate-pulse-beam absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
      />
    </div>
  );
}
