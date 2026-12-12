import { Mail, MessageCircle, Instagram, Linkedin, ArrowUpRight, Sparkles } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ProjectOrderForm from '../components/ProjectOrderForm';
import {
  OFFICIAL_CONTACT,
  buildMailtoHref,
  buildWhatsAppHref,
} from '../config/contactConfig';

export default function ContactPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Get in Touch"
        title="Contact TECHNEST"
        subtitle="Reach our team directly via official email, WhatsApp Business, Instagram, or LinkedIn—or order your project directly below."
      />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left: Official Contact Cards */}
        <div className="space-y-5 lg:col-span-5">
          {/* Official Emails */}
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-300 shadow-neon">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                  Official Email Channel
                </p>
                <h2 className="font-heading text-lg font-bold text-white">Email TECHNEST</h2>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {OFFICIAL_CONTACT.emails.map((email) => (
                <a
                  key={email.id}
                  href={buildMailtoHref(email.address)}
                  className="flex items-center justify-between gap-2 rounded-xl border border-cyan-500/25 bg-[#050b18] px-4 py-3 font-mono text-xs text-cyan-200 transition-all duration-300 hover:border-cyan-400 hover:bg-cyan-500/15 hover:text-white hover:shadow-neon sm:text-sm"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Mail className="h-4 w-4 shrink-0 text-cyan-400" />
                    <span className="truncate">{email.label}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </a>
              ))}
            </div>
            <p className="mt-3 font-mono text-[11px] text-slate-400">
              Subject prefilled: {OFFICIAL_CONTACT.emailSubject}
            </p>
          </div>

          {/* WhatsApp Business */}
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/10 text-emerald-300">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-300">
                  Direct Messaging
                </p>
                <h2 className="font-heading text-lg font-bold text-white">WhatsApp Business</h2>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Choose either official TECHNEST WhatsApp Business number to start an instant chat
              with a prefilled enquiry message:
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {OFFICIAL_CONTACT.whatsappNumbers.map((wa, idx) => (
                <a
                  key={wa.id}
                  href={buildWhatsAppHref(wa.digits)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-200 transition-all duration-300 hover:border-emerald-300 hover:bg-emerald-500/20 hover:text-white hover:shadow-[0_0_22px_rgba(16,185,129,0.28)]"
                >
                  <span className="flex items-center gap-2.5">
                    <MessageCircle className="h-4 w-4 shrink-0 text-emerald-300" />
                    <span>
                      WhatsApp {idx + 1}: <span className="font-mono">{wa.display}</span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {/* Social Channels: Instagram + Both LinkedIn Profiles */}
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-300 shadow-neon">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                  Social Channels
                </p>
                <h2 className="font-heading text-lg font-bold text-white">Connect With Us</h2>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {/* Official Instagram */}
              <a
                href={OFFICIAL_CONTACT.socials.instagram.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-cyan-500/30 bg-[#050b18] px-4 py-3 text-sm text-cyan-200 transition-all duration-300 hover:border-cyan-400 hover:bg-cyan-500/15 hover:text-white hover:shadow-neon"
              >
                <span className="flex items-center gap-2.5">
                  <Instagram className="h-4 w-4 text-cyan-400" />
                  <span>
                    {OFFICIAL_CONTACT.socials.instagram.label} (
                    {OFFICIAL_CONTACT.socials.instagram.handle})
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              {/* Both LinkedIn Profiles */}
              {OFFICIAL_CONTACT.socials.linkedin.map((profile) => (
                <a
                  key={profile.id}
                  href={profile.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-cyan-500/30 bg-[#050b18] px-4 py-3 text-sm text-cyan-200 transition-all duration-300 hover:border-cyan-400 hover:bg-cyan-500/15 hover:text-white hover:shadow-neon"
                >
                  <span className="flex items-center gap-2.5">
                    <Linkedin className="h-4 w-4 text-cyan-400" />
                    <span>{profile.label}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Embedded Project Order Form */}
        <div className="lg:col-span-7">
          <ProjectOrderForm />
        </div>
      </div>
    </div>
  );
}
