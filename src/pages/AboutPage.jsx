import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Cpu, Eye, Flag, Layers, Users } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import RevealSection from '../components/RevealSection';
import { BRAND_CONFIG } from '../config/siteConfig';

const PILLARS = [
  {
    icon: Users,
    title: 'Who We Are',
    content:
      'TECHNEST is a creative technology and digital development brand focused on building modern web platforms, interactive applications, user-centered interfaces, and visual brand designs. We combine structured software engineering with futuristic aesthetic clarity.',
  },
  {
    icon: Compass,
    title: 'Our Mission',
    content:
      'To empower individuals, startups, and growing organizations with reliable, responsive, and thoughtfully crafted digital solutions—turning requirements and prototypes into polished online experiences.',
  },
  {
    icon: Eye,
    title: 'Our Vision',
    content:
      'To establish TECHNEST as a forward-thinking innovation hub where practical engineering, clean design systems, and emerging technology ideas converge under the ethos: INNOVATE NOW.',
  },
];

const WHAT_WE_CREATE = [
  'Custom Business & Portfolio Websites',
  'Full-Stack Web Applications & Dashboards',
  'E-Commerce Storefronts & Product Portals',
  'Interactive Web Utilities & Frontend Prototypes',
  'Futuristic UI/UX Systems & Design Languages',
  'Brand Posters, Launch Visuals & Graphic Assets',
];

const GOALS = [
  {
    step: '01',
    title: 'Craft High-Reliability Web Software',
    desc: 'Every website and application we ship prioritizes clean architecture, responsive ergonomics, and zero broken user flows.',
  },
  {
    step: '02',
    title: 'Advance Prototype-to-Product Incubation',
    desc: 'We refine digital applications—from business billing and attendance systems to AI-assisted interfaces—through honest prototyping and iteration.',
  },
  {
    step: '03',
    title: 'Deliver Cohesive Brand Visuals',
    desc: 'Beyond code, we pair digital products with unified UI/UX systems, posters, and launch visuals that leave a lasting impression.',
  },
];

export default function AboutPage() {
  return (
    <div>
      <PageHeader
        eyebrow="About TECHNEST"
        title="Where Engineering Meets Futuristic Design"
        subtitle="TECHNEST is built around a straightforward principle: INNOVATE NOW. We design and develop digital products that look distinctive and work reliably."
      />

      {/* Brand Identity + Logo Section */}
      <RevealSection className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-panel grid items-center gap-10 rounded-3xl p-8 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-5">
            <div className="technest-logo-frame overflow-hidden rounded-2xl border border-cyan-400/25 p-3 shadow-neon">
              <img
                src={BRAND_CONFIG.logoPath}
                alt="TECHNEST Official Logo"
                className="block h-auto w-full rounded-xl object-contain"
              />
            </div>
          </div>
          <div className="space-y-4 lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
              Brand Philosophy
            </p>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Practical Innovation. Unmistakable Identity.
            </h2>
            <p className="text-base leading-relaxed text-slate-300">
              From lightweight frontend utilities and responsive websites to multi-module digital
              platforms and custom applications, TECHNEST approaches every project with clarity and
              honesty—distinguishing completed builds from prototypes and demo showcases while keeping
              every interaction responsive across mobile and desktop devices.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/projects" className="neon-button text-xs">
                <span>Browse Project Gallery</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/order-project" className="neon-outline-button text-xs">
                <span>Order Your Project</span>
              </Link>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* Who We Are / Mission / Vision */}
      <RevealSection className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, content }) => (
            <div key={title} className="glass-panel-hover rounded-2xl p-7">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-300">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-white">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{content}</p>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* What We Create & Our Goals */}
      <RevealSection className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* What We Create */}
          <div className="glass-panel rounded-3xl p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-300">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="font-display text-2xl font-bold text-white">What We Create</h2>
            </div>
            <p className="mt-3 text-sm text-slate-400">
              Our studio spans full-stack web engineering, interface architecture, and digital
              brand design:
            </p>
            <ul className="mt-6 space-y-3">
              {WHAT_WE_CREATE.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 rounded-xl border border-slate-800/90 bg-[#050b18]/80 px-4 py-3 text-sm text-slate-200"
                >
                  <Cpu className="h-4 w-4 shrink-0 text-cyan-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Goals */}
          <div className="glass-panel rounded-3xl p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-300">
                <Flag className="h-5 w-5" />
              </div>
              <h2 className="font-display text-2xl font-bold text-white">Our Goals</h2>
            </div>
            <div className="mt-6 space-y-4">
              {GOALS.map((goal) => (
                <div
                  key={goal.step}
                  className="rounded-2xl border border-cyan-500/20 bg-[#050b18]/80 p-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-cyan-400">{goal.step}</span>
                    <h3 className="font-heading text-base font-bold text-white">{goal.title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{goal.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </RevealSection>
    </div>
  );
}
