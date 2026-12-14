import { Link } from 'react-router-dom';
import { Mail, MessageCircle, Instagram, Linkedin, ArrowUpRight } from 'lucide-react';
import { BRAND_CONFIG } from '../config/siteConfig';
import {
  OFFICIAL_CONTACT,
  buildMailtoHref,
  buildWhatsAppHref,
} from '../config/contactConfig';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-cyan-500/20 bg-[#02050c] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Block */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="technest-logo-frame overflow-hidden rounded-xl border border-cyan-500/25 p-1 shadow-[0_0_20px_rgba(0,119,255,0.22)]">
                <img
                  src={BRAND_CONFIG.logoPath}
                  alt="TECHNEST Official Logo"
                  className="block h-12 w-auto object-contain"
                />
              </div>
              <div>
                <p className="font-display text-base font-bold tracking-[0.2em] text-white">
                  {BRAND_CONFIG.name}
                </p>
                <p className="font-mono text-[11px] tracking-[0.22em] text-cyan-400">
                  {BRAND_CONFIG.tagline}
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              {OFFICIAL_CONTACT.concept} Engineering modern web platforms, interactive
              applications, and visual brand designs.
            </p>

            {/* Social Media Icons */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={OFFICIAL_CONTACT.socials.instagram.url}
                target="_blank"
                rel="noreferrer"
                aria-label="TECHNEST Instagram"
                title="TECHNEST Instagram (@technest_digital)"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/30 bg-slate-950 text-cyan-300 transition-all duration-300 hover:border-cyan-300 hover:bg-cyan-500/15 hover:text-white hover:shadow-neon"
              >
                <Instagram className="h-4 w-4" />
              </a>

              {OFFICIAL_CONTACT.socials.linkedin.map((profile) => (
                <a
                  key={profile.id}
                  href={profile.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={profile.label}
                  title={profile.label}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-slate-950 px-2.5 py-2 text-xs text-cyan-200 transition-all duration-300 hover:border-cyan-300 hover:bg-cyan-500/15 hover:text-white hover:shadow-neon"
                >
                  <Linkedin className="h-3.5 w-3.5 text-cyan-400" />
                  <span className="font-mono text-[11px]">{profile.shortLabel}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 font-heading text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'About TECHNEST', to: '/about' },
                { label: 'Project Gallery', to: '/projects' },
                { label: 'Our Websites', to: '/websites' },
                { label: 'Posters & Designs', to: '/posters' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-slate-400 transition hover:text-cyan-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services & Actions */}
          <div>
            <h3 className="mb-4 font-heading text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              Client Actions
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Our Services', to: '/services' },
                { label: 'AI Studio', to: '/ai-studio' },
                { label: 'Order Your Project', to: '/order-project' },
                { label: 'User Dashboard', to: '/dashboard' },
                { label: 'Contact Us', to: '/contact' },
                { label: 'Admin Portal', to: '/admin/login' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-slate-400 transition hover:text-cyan-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Email & WhatsApp Channels */}
          <div>
            <h3 className="mb-4 font-heading text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              Official Contact
            </h3>
            <div className="space-y-2.5 text-xs">
              {OFFICIAL_CONTACT.emails.map((email) => (
                <a
                  key={email.id}
                  href={buildMailtoHref(email.address)}
                  className="flex items-center gap-2 text-slate-300 transition hover:text-cyan-300"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <span className="truncate">{email.label}</span>
                </a>
              ))}

              <div className="space-y-2 pt-1.5">
                {OFFICIAL_CONTACT.whatsappNumbers.map((wa) => (
                  <a
                    key={wa.id}
                    href={buildWhatsAppHref(wa.digits)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-emerald-200 transition hover:border-emerald-300 hover:bg-emerald-500/20 hover:text-white"
                  >
                    <span className="flex items-center gap-2 font-mono text-[11px]">
                      <MessageCircle className="h-3.5 w-3.5 text-emerald-300" />
                      <span>{wa.display}</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-900 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {year} {BRAND_CONFIG.name} — {BRAND_CONFIG.tagline}. All rights reserved.
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            {OFFICIAL_CONTACT.concept}
          </p>
        </div>
      </div>
    </footer>
  );
}
