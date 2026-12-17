import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Heart, MailCheck, Sparkles, Star } from 'lucide-react';
import { formatDateTime } from '../utils/filtering';
import WhatsAppQuickButtons from './WhatsAppQuickButtons';

const CONFETTI_PIECES = [
  { left: '8%', delay: 0.05, color: 'bg-cyan-400', size: 'h-2 w-2' },
  { left: '16%', delay: 0.25, color: 'bg-purple-400', size: 'h-2.5 w-1.5' },
  { left: '25%', delay: 0.12, color: 'bg-sky-400', size: 'h-2 w-2' },
  { left: '36%', delay: 0.35, color: 'bg-indigo-400', size: 'h-1.5 w-2.5' },
  { left: '48%', delay: 0.18, color: 'bg-cyan-300', size: 'h-2 w-2' },
  { left: '60%', delay: 0.08, color: 'bg-purple-300', size: 'h-2.5 w-1.5' },
  { left: '70%', delay: 0.3, color: 'bg-blue-400', size: 'h-2 w-2' },
  { left: '80%', delay: 0.15, color: 'bg-cyan-400', size: 'h-1.5 w-2.5' },
  { left: '90%', delay: 0.28, color: 'bg-violet-400', size: 'h-2 w-2' },
];

function SmilingRocketBadge({ reducedMotion }) {
  return (
    <motion.div
      initial={reducedMotion ? false : { y: 12, scale: 0.85, opacity: 0 }}
      animate={
        reducedMotion
          ? { opacity: 1 }
          : {
              opacity: 1,
              scale: 1,
              y: [0, -7, 0],
            }
      }
      transition={
        reducedMotion
          ? { duration: 0.2 }
          : {
              opacity: { duration: 0.45 },
              scale: { duration: 0.45, ease: 'easeOut' },
              y: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
            }
      }
      className="relative mx-auto flex h-32 w-32 items-center justify-center"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-blue-500/30 via-cyan-400/25 to-purple-500/30 blur-xl"
      />
      <svg
        viewBox="0 0 120 120"
        className="relative z-10 h-28 w-28 drop-shadow-[0_0_16px_rgba(0,229,255,0.45)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="orderRocketBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="60%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
          <linearGradient id="orderRocketWing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00e5ff" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <linearGradient id="orderRocketFlame" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00e5ff" />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M36 68 L22 86 L40 82 Z" fill="url(#orderRocketWing)" />
        <path d="M84 68 L98 86 L80 82 Z" fill="url(#orderRocketWing)" />
        <path d="M51 89 Q60 114 69 89 Z" fill="url(#orderRocketFlame)" />
        <path
          d="M60 14 C79 30 84 56 80 86 L40 86 C36 56 41 30 60 14 Z"
          fill="url(#orderRocketBody)"
          stroke="#00e5ff"
          strokeWidth="2"
        />
        <path d="M60 14 C69 22 74 30 76 36 L44 36 C46 30 51 22 60 14 Z" fill="#a855f7" fillOpacity="0.85" />
        <circle cx="60" cy="57" r="14" fill="#040b18" stroke="#00e5ff" strokeWidth="2.5" />
        <circle cx="55" cy="54" r="2" fill="#00e5ff" />
        <circle cx="65" cy="54" r="2" fill="#00e5ff" />
        <path
          d="M54 60 Q60 66 66 60"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>

      <motion.div
        initial={reducedMotion ? false : { scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={reducedMotion ? { duration: 0.1 } : { delay: 0.35, type: 'spring', stiffness: 260, damping: 18 }}
        className="absolute -bottom-1 -right-1 z-20 flex h-10 w-10 items-center justify-center rounded-full border-2 border-cyan-300 bg-[#051025] shadow-[0_0_18px_rgba(0,229,255,0.5)]"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <motion.path
            d="M5 13l4 4L19 7"
            fill="none"
            stroke="#00e5ff"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={reducedMotion ? { duration: 0.1 } : { delay: 0.5, duration: 0.45, ease: 'easeOut' }}
          />
        </svg>
      </motion.div>
    </motion.div>
  );
}

export default function ProjectOrderSuccessCard({ receipt, onReset }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0.15 : 0.45, ease: 'easeOut' }}
      className="glass-panel relative overflow-hidden rounded-3xl border border-cyan-400/40 p-6 text-center shadow-[0_0_50px_rgba(0,119,255,0.22)] sm:p-10"
    >
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden">
          {CONFETTI_PIECES.map((piece, idx) => (
            <motion.span
              key={idx}
              style={{ left: piece.left }}
              initial={{ y: -16, opacity: 0, rotate: 0 }}
              animate={{
                y: [0, 145],
                opacity: [0, 0.9, 0],
                rotate: [0, 180],
              }}
              transition={{
                duration: 2.8,
                delay: piece.delay,
                repeat: Infinity,
                repeatDelay: 1.6,
                ease: 'easeOut',
              }}
              className={`absolute top-0 rounded-sm ${piece.color} ${piece.size}`}
            />
          ))}
        </div>
      )}

      <div className="relative mx-auto max-w-md pt-2">
        <motion.span
          aria-hidden="true"
          animate={reducedMotion ? undefined : { y: [-4, 5, -4], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-8 top-4 text-purple-400 sm:left-14"
        >
          <Heart className="h-4 w-4 fill-purple-400/70" />
        </motion.span>
        <motion.span
          aria-hidden="true"
          animate={reducedMotion ? undefined : { y: [4, -5, 4], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-8 top-5 text-cyan-300 sm:right-14"
        >
          <Sparkles className="h-5 w-5" />
        </motion.span>
        <motion.span
          aria-hidden="true"
          animate={reducedMotion ? undefined : { scale: [0.9, 1.18, 0.9], opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-2 left-12 text-sky-300 sm:left-20"
        >
          <Star className="h-4 w-4 fill-sky-300/70" />
        </motion.span>
        <motion.span
          aria-hidden="true"
          animate={reducedMotion ? undefined : { y: [-3, 4, -3], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-3 right-12 text-cyan-400 sm:right-20"
        >
          <Heart className="h-3.5 w-3.5 fill-cyan-400/70" />
        </motion.span>

        <SmilingRocketBadge reducedMotion={Boolean(reducedMotion)} />
      </div>

      <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
        <span>Order Received</span>
      </div>

      <h3 className="mt-4 font-display text-2xl font-bold text-white sm:text-4xl">
        Thank You for Choosing TECHNEST! 💙
      </h3>
      <p className="mt-2 font-heading text-base font-semibold text-cyan-200 sm:text-lg">
        Your project order has been received successfully.
      </p>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-purple-200">
        {receipt.customerEmailStatus === 'admin_only'
          ? 'Your project order has been saved and our TECHNEST admin team has been notified.'
          : 'Your order confirmation has been queued for your email.'}
      </p>

      <div className="mx-auto mt-6 max-w-md space-y-2 rounded-2xl border border-cyan-500/25 bg-[#040914]/90 p-4 text-left text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">Order ID</span>
          <span className="font-mono font-semibold text-cyan-300">{receipt.orderCode}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">Selected Project</span>
          <span className="font-semibold text-white">{receipt.selectedProject}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">Submitted At</span>
          <span className="font-mono text-slate-200">{formatDateTime(receipt.submittedAt)}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">
            {receipt.customerEmailStatus === 'admin_only'
              ? 'Admin Notification'
              : 'Confirmation Email'}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-slate-300">
            <MailCheck className="h-3.5 w-3.5 text-cyan-400" />
            <span>
              {receipt.customerEmailStatus === 'admin_only'
                ? receipt.adminEmailStatus === 'sent'
                  ? 'Sent to TECHNEST Admin'
                  : receipt.adminEmailStatus === 'failed'
                    ? 'Email notification failed (order saved)'
                    : 'Pending admin notification'
                : receipt.customerEmailStatus === 'sent'
                  ? `Sent to ${receipt.customerEmail}`
                  : receipt.customerEmailStatus === 'failed'
                    ? 'Delivery failed (admin notified)'
                    : 'Pending email delivery'}
            </span>
          </span>
        </div>
      </div>

      {(receipt.adminEmailStatus !== 'sent' ||
        (receipt.customerEmailStatus !== 'sent' &&
          receipt.customerEmailStatus !== 'admin_only')) && (
        <p className="mx-auto mt-3 max-w-md text-xs text-amber-200">
          Your project order is safely stored under <strong>{receipt.orderCode}</strong>, though
          automated email delivery reported:{' '}
          {receipt.emailReason || 'Email service pending backend RESEND_API_KEY configuration.'}
        </p>
      )}

      <div className="mx-auto mt-5 max-w-md rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-left">
        <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-emerald-300">
          Need Instant Discussion? Chat on WhatsApp:
        </p>
        <WhatsAppQuickButtons projectName={`${receipt.projectTitle} (${receipt.orderCode})`} />
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="neon-button text-xs">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
        <button type="button" onClick={onReset} className="neon-outline-button text-xs">
          Place Another Order
        </button>
      </div>
    </motion.div>
  );
}
