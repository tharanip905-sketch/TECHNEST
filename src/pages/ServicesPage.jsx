import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Code2,
  Globe,
  Layout,
  ShoppingCart,
  Wrench,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';

const SIMPLE_SERVICES = [
  {
    id: 'website-development',
    icon: Globe,
    title: 'Website Development',
    description:
      'Fast, responsive business and portfolio websites engineered for clean navigation and modern search readiness.',
  },
  {
    id: 'custom-software-development',
    icon: Code2,
    title: 'Custom Software Development',
    description:
      'Tailored operational web applications, dashboards, and management systems built around your exact workflow.',
  },
  {
    id: 'ui-ux-design',
    icon: Layout,
    title: 'UI/UX Design',
    description:
      'Structured user interfaces, clear typography hierarchies, and interactive layouts focused on usability.',
  },
  {
    id: 'ecommerce-website-development',
    icon: ShoppingCart,
    title: 'E-Commerce Website Development',
    description:
      'Scalable online storefronts with organized product catalogs, category filters, and smooth order flows.',
  },
  {
    id: 'ai-powered-solutions',
    icon: Bot,
    title: 'AI-Powered Solutions',
    description:
      'Secure server-side AI assistants, project scoping helpers, and intelligent automation integrated cleanly.',
  },
  {
    id: 'website-maintenance',
    icon: Wrench,
    title: 'Website Maintenance',
    description:
      'Ongoing updates, performance checks, dependency upkeep, and reliable technical support after launch.',
  },
];

export default function ServicesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Our Services"
        title="Software & Digital Services"
        subtitle="Focused web engineering, custom software, UI/UX design, e-commerce, AI integration, and dependable maintenance by TECHNEST."
      />

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SIMPLE_SERVICES.map(({ id, icon: Icon, title, description }) => (
            <div
              key={id}
              className="enterprise-surface flex flex-col justify-between rounded-2xl p-6 transition hover:border-[#0088ff]/60"
            >
              <div>
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#0088ff]/35 bg-[#07152b] text-sky-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-heading text-lg font-bold text-white">{title}</h2>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Interested in our services CTA */}
        <section className="enterprise-surface flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              Interested in our services?
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Share your requirements and our team will get back to you with a clear next step.
            </p>
          </div>
          <Link to="/contact" className="neon-button shrink-0 text-xs">
            <span>Contact Us</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}
