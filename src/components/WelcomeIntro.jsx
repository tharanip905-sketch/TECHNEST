import { Suspense, lazy, useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, SkipForward } from 'lucide-react';
import { BRAND_CONFIG } from '../config/siteConfig';

const TechSceneCanvas = lazy(() => import('./three/TechSceneCanvas'));

export default function WelcomeIntro({ onComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState(prefersReducedMotion ? 3 : 0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setStage(3);
      return;
    }

    // Sequence:
    // 0: Pure black screen
    // 1: Reveal original TECHNEST logo & subtle electric-blue aura
    // 2: Show welcome headline & tagline
    // 3: Show glowing Explore button
    const t1 = setTimeout(() => setStage(1), 450);
    const t2 = setTimeout(() => setStage(2), 1450);
    const t3 = setTimeout(() => setStage(3), 2200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [prefersReducedMotion]);

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    sessionStorage.setItem('technest_intro_seen', 'true');
    setTimeout(() => {
      onComplete();
    }, prefersReducedMotion ? 50 : 550);
  };

  return (
    <AnimatePresence>
      <motion.div
        key="technest-welcome-intro"
        initial={{ opacity: 1 }}
        animate={{ opacity: exiting ? 0 : 1 }}
        transition={{ duration: prefersReducedMotion ? 0.1 : 0.55, ease: 'easeInOut' }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-black px-4 py-8 text-center"
      >
        {/* Skip Intro Button (always accessible) */}
        <button
          type="button"
          onClick={handleEnter}
          className="absolute right-4 top-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-slate-950/70 px-4 py-2 font-mono text-xs uppercase tracking-widest text-cyan-200 backdrop-blur-md transition hover:border-cyan-300 hover:bg-cyan-500/15 hover:text-white sm:right-8 sm:top-8"
        >
          <span>Skip Intro</span>
          <SkipForward className="h-3.5 w-3.5" />
        </button>

        {/* Background futuristic particles & subtle orbital geometry (never overlapping/altering logo pixels) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: stage >= 1 ? 0.85 : 0 }}
          transition={{ duration: 1.4 }}
          className="pointer-events-none absolute inset-0"
        >
          <Suspense fallback={null}>
            <TechSceneCanvas
              showOrbitalCore={false}
              particleCountDesktop={220}
              particleCountMobile={90}
            />
          </Suspense>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,119,255,0.14)_0%,rgba(0,229,255,0.05)_28%,transparent_65%)]" />
        </motion.div>

        {/* Center Content */}
        <div className="relative z-20 flex max-w-2xl flex-col items-center">
          {/* Official TECHNEST Logo — Strictly Unmodified, Flat 2D, Original Proportions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: stage >= 1 ? 1 : 0 }}
            transition={{ duration: prefersReducedMotion ? 0.2 : 1.1, ease: 'easeOut' }}
            className="relative mb-8 flex items-center justify-center"
          >
            {/* Electric-blue lighting aura *around* the logo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-r from-[#0077ff]/25 via-[#00e5ff]/20 to-[#0077ff]/25 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-black p-2 shadow-[0_0_50px_rgba(0,119,255,0.32)]">
              <img
                src={BRAND_CONFIG.logoPath}
                alt="TECHNEST — INNOVATE NOW Official Logo"
                className="block h-auto w-56 max-w-full object-contain sm:w-72 md:w-80"
              />
            </div>
          </motion.div>

          {/* Welcome Headline & Tagline */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: stage >= 2 ? 1 : 0, y: stage >= 2 ? 0 : 18 }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.75, ease: 'easeOut' }}
            className="space-y-3"
          >
            <h1 className="font-display text-2xl font-bold tracking-[0.18em] text-white sm:text-4xl">
              {BRAND_CONFIG.introHeadline}
            </h1>
            <p className="font-heading text-sm font-medium tracking-[0.26em] text-cyan-300 sm:text-base">
              {BRAND_CONFIG.introSubheadline}
            </p>
          </motion.div>

          {/* Glowing Action Button */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: stage >= 3 ? 1 : 0, y: stage >= 3 ? 0 : 16 }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.65, ease: 'easeOut' }}
            className="mt-10"
          >
            <button
              type="button"
              onClick={handleEnter}
              className="neon-button px-8 py-4 text-sm sm:text-base"
            >
              <span>EXPLORE TECHNEST</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
