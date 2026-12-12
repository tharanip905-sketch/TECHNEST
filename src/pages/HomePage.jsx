import { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Code2,
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Zap,
  ExternalLink,
  Mail,
  Instagram,
  Linkedin,
  ArrowUpRight,
} from 'lucide-react';
import { BRAND_CONFIG, SERVICES_LIST } from '../config/siteConfig';
import { OFFICIAL_CONTACT, buildMailtoHref } from '../config/contactConfig';
import { fetchProjects } from '../services/dataService';
const TechSceneCanvas = lazy(() => import('../components/three/TechSceneCanvas'));
import RevealSection from '../components/RevealSection';
import TiltCard from '../components/TiltCard';
import StatusBadge from '../components/StatusBadge';
import PlaceholderVisual from '../components/PlaceholderVisual';
import WhatsAppQuickButtons from '../components/WhatsAppQuickButtons';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Cpu,
    title: 'Modern Engineering Stack',
    description:
      'Built on React, Tailwind CSS, Three.js, and Supabase for clean, maintainable, and scalable digital products.',
  },
  {
    icon: Sparkles,
    title: 'Futuristic UI & Visual Identity',
    description:
      'High-contrast dark-mode aesthetics, glassmorphism surfaces, and purposeful motion that elevate brand presence.',
  },
  {
    icon: Smartphone,
    title: 'Responsive Across Every Screen',
    description:
      'Carefully tested layouts across Android phones, iPhones, tablets, laptops, and wide desktop displays.',
  },
  {
    icon: ShieldCheck,
    title: 'Honest & Transparent Delivery',
    description:
      'Clear project stages—from Concept and Prototype to Completed deployment—with secure backend architecture.',
  },
];

export default function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then(({ data }) => {
        if (!active) return;
        const featured = data.filter((p) => p.featured).slice(0, 6);
        setFeaturedProjects(featured.length > 0 ? featured : data.slice(0, 6));
      })
      .finally(() => {
        if (active) setLoadingProjects(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative">
      {/* HERO SECTION */}
      <section className="relative flex min-h-[88vh] items-center overflow-hidden border-b border-cyan-500/15 bg-[#020409] py-16 sm:py-24">
        <Suspense fallback={null}>
          <TechSceneCanvas showOrbitalCore particleCountDesktop={260} particleCountMobile={100} />
        </Suspense>

        {/* Subtle cyber grid & blue ambient lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:42px_42px] opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"
        />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
                <Zap className="h-3.5 w-3.5" />
                <span>
                  {BRAND_CONFIG.name} — {BRAND_CONFIG.tagline}
                </span>
              </span>

              <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight tracking-wide text-white sm:text-5xl lg:text-6xl">
                <span className="bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-transparent">
                  {BRAND_CONFIG.heroHeadline}
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {OFFICIAL_CONTACT.concept} TECHNEST crafts futuristic websites, full-stack web
                applications, interactive prototypes, UI/UX systems, and high-impact brand visuals.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link to="/projects" className="neon-button">
                  <span>Explore Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/services" className="neon-outline-button">
                  <span>Our Services</span>
                </Link>
                <Link to="/order-project" className="neon-outline-button">
                  <span>Order Your Project</span>
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-cyan-500/15 pt-6 sm:max-w-lg">
                <div>
                <p className="font-display text-xl font-bold text-cyan-300 sm:text-2xl">35+</p>
                <p className="text-xs text-slate-400">Portfolio & Demo Projects</p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-cyan-300 sm:text-2xl">15</p>
                  <p className="text-xs text-slate-400">Digital Services</p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-cyan-300 sm:text-2xl">100%</p>
                  <p className="text-xs text-slate-400">Responsive Design</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Unmodified Official Logo Frame with Ambient Electric-Blue Aura */}
          <div className="lg:col-span-5">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="relative mx-auto max-w-md"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-[#0077ff]/30 via-[#00e5ff]/20 to-[#0077ff]/30 blur-2xl"
              />
              <div className="glass-panel technest-logo-frame relative overflow-hidden rounded-3xl border border-cyan-400/30 p-4 shadow-neon-strong">
                <img
                  src={BRAND_CONFIG.logoPath}
                  alt="TECHNEST — INNOVATE NOW Official Logo"
                  className="block h-auto w-full rounded-xl object-contain"
                />
                <div className="mt-4 flex items-center justify-between border-t border-cyan-500/20 pt-3 text-xs">
                  <span className="font-mono uppercase tracking-widest text-cyan-300">
                    Digital Studio & Lab
                  </span>
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-1 font-heading font-semibold text-slate-300 transition hover:text-cyan-300"
                  >
                    <span>About Us</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* OUR SERVICES PREVIEW */}
      <RevealSection className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
              Capabilities
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Our Services
            </h2>
          </div>
          <Link to="/services" className="neon-outline-button self-start text-xs">
            <span>View All Services</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES_LIST.slice(0, 6).map((service) => (
            <TiltCard
              key={service.id}
              className="glass-panel-hover flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                  <Code2 className="h-5 w-5" />
                </div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                  {service.shortTag}
                </p>
                <h3 className="mt-1 font-heading text-lg font-bold text-white">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {service.description}
                </p>
              </div>
                <div className="mt-5 space-y-2.5 border-t border-slate-800/80 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to="/services"
                    className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-300 transition hover:text-white"
                  >
                    Learn More
                  </Link>
                  <Link
                    to={`/order-project?service=${encodeURIComponent(service.title)}`}
                    className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold uppercase tracking-wider text-cyan-300 transition hover:text-white"
                  >
                    <span>Order Your Project</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <WhatsAppQuickButtons serviceName={service.title} compact />
              </div>
            </TiltCard>
          ))}
        </div>
      </RevealSection>

      {/* FEATURED PROJECTS */}
      <RevealSection className="border-y border-cyan-500/15 bg-[#030713]/75 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
                Portfolio & Lab
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
                Featured Projects
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                A curated look at TECHNEST builds, prototypes, and forward-looking digital concepts.
              </p>
            </div>
            <Link to="/projects" className="neon-button self-start text-xs">
              <span>Explore All 35 Projects</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loadingProjects ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="glass-panel h-80 animate-pulse rounded-2xl bg-slate-900/40"
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProjects.map((project) => (
                <TiltCard
                  key={project.id || project.slug}
                  className="glass-panel-hover flex h-full flex-col overflow-hidden rounded-2xl"
                >
                  {project.thumbnail_url ? (
                    <img
                      src={project.thumbnail_url}
                      alt={project.title}
                      className="h-48 w-full shrink-0 object-cover"
                    />
                  ) : (
                    <PlaceholderVisual
                      title={project.title}
                      category={project.category}
                      label="Project Preview"
                    />
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                        {project.category}
                      </span>
                      <StatusBadge status={project.status} />
                    </div>
                    <h3 className="mt-3 font-heading text-lg font-bold text-white">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {project.short_description}
                    </p>
                  </div>
                </TiltCard>
              ))}
            </div>
          )}
        </div>
      </RevealSection>

      {/* WHY CHOOSE TECHNEST */}
      <RevealSection className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
            The TECHNEST Standard
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Why Choose TECHNEST
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_ITEMS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="glass-panel-hover rounded-2xl p-6">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/35 bg-[#061228] text-cyan-300 shadow-neon">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-lg font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* CONTACT CTA & OFFICIAL CONTACT CHANNELS */}
      <RevealSection className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="glass-panel relative overflow-hidden rounded-3xl border border-cyan-400/30 p-8 sm:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl"
          />
          <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
                <Layers className="h-4 w-4" />
                <span>Ready to Build?</span>
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-4xl">
                Bring Your Next Digital Idea to Life with TECHNEST
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                Connect directly via WhatsApp Business, official email, or place your custom
                project order and receive an instant order confirmation.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/order-project" className="neon-button">
                  <span>Order Your Project</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/contact" className="neon-outline-button">
                  <span>Contact Page</span>
                </Link>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-cyan-500/20 bg-[#040914]/90 p-5 sm:p-6 lg:col-span-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                  WhatsApp Business (Choose a Number)
                </p>
                <WhatsAppQuickButtons className="mt-2.5" />
              </div>

              <div className="border-t border-slate-800/80 pt-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                  Official Email
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {OFFICIAL_CONTACT.emails.map((email) => (
                    <a
                      key={email.id}
                      href={buildMailtoHref(email.address)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-slate-950 px-3 py-2 font-mono text-xs text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/15 hover:text-white"
                    >
                      <Mail className="h-3.5 w-3.5 text-cyan-400" />
                      <span>{email.label}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800/80 pt-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                  Social Profiles
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <a
                    href={OFFICIAL_CONTACT.socials.instagram.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-slate-950 px-3 py-2 text-xs text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/15 hover:text-white"
                  >
                    <Instagram className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Instagram</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                  {OFFICIAL_CONTACT.socials.linkedin.map((profile) => (
                    <a
                      key={profile.id}
                      href={profile.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-slate-950 px-3 py-2 text-xs text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/15 hover:text-white"
                    >
                      <Linkedin className="h-3.5 w-3.5 text-cyan-400" />
                      <span>{profile.shortLabel}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>
    </div>
  );
}
