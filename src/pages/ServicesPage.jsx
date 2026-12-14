import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  AtSign,
  Bot,
  CheckCircle2,
  Cpu,
  Globe,
  Image as ImageIcon,
  Layout,
  PenTool,
  Search,
  Server,
  Share2,
  ShoppingCart,
  Smartphone,
  Sparkles,
  TrendingUp,
  Wrench,
  X,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ServiceIllustration from '../components/ServiceIllustration';
import WhatsAppQuickButtons from '../components/WhatsAppQuickButtons';
import { CORE_SERVICES_HIGHLIGHT, SERVICES_LIST } from '../config/siteConfig';

const SERVICE_ICONS = {
  Globe,
  ShoppingCart,
  Smartphone,
  Cpu,
  Layout,
  Image: ImageIcon,
  Sparkles,
  Search,
  Share2,
  TrendingUp,
  PenTool,
  AtSign,
  Server,
  Wrench,
  Bot,
};

export default function ServicesPage() {
  const [selectedService, setSelectedService] = useState(null);

  return (
    <div>
      <PageHeader
        eyebrow="IT & Software Solutions"
        title="Engineering, Design & Digital Services"
        subtitle="Structured web development, operational software, applied AI integrations, UI/UX design systems, and end-to-end digital delivery."
      />

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        {/* Primary Core Practices with Realistic Software Illustrations */}
        <section>
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-sky-400">
                Core Engineering Practices
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                Primary Software &amp; Web Solutions
              </h2>
            </div>
            <Link to="/order-project" className="neon-button self-start text-xs">
              <span>Start Requirement Form</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CORE_SERVICES_HIGHLIGHT.map((item) => (
              <div
                key={item.id}
                className="enterprise-surface flex flex-col justify-between rounded-3xl p-6 transition hover:border-[#0088ff]/60"
              >
                <div>
                  <ServiceIllustration variant={item.illustration} />
                  <p className="font-mono text-[11px] uppercase tracking-wider text-sky-400">
                    {item.eyebrow}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{item.summary}</p>
                  <ul className="mt-4 space-y-2 border-t border-slate-800/80 pt-3">
                    {item.capabilities.map((cap) => (
                      <li key={cap} className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-4">
                  <Link
                    to={`/order-project?service=${encodeURIComponent(item.serviceTitle)}`}
                    className="neon-button w-full py-2.5 text-xs"
                  >
                    <span>Order {item.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Full 15-Service Directory */}
        <section>
          <div className="mb-8">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-sky-400">
              Complete Catalog
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              All 15 Digital Services
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES_LIST.map((service) => {
              const Icon = SERVICE_ICONS[service.iconName] || Sparkles;
              return (
                <div
                  key={service.id}
                  className="enterprise-surface flex flex-col justify-between rounded-3xl p-7 transition hover:border-[#0088ff]/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#0088ff]/35 bg-[#07152b] text-sky-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="inline-flex items-center rounded-full border border-[#0088ff]/30 bg-[#07152b] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-sky-300">
                        {service.shortTag}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-bold text-white">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {service.description}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-slate-800/80 pt-4">
                      {service.deliverables.map((item) => (
                        <li key={item} className="flex items-center gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedService(service)}
                        className="neon-outline-button py-2.5 text-xs"
                      >
                        <span>Learn More</span>
                      </button>
                      <Link
                        to={`/order-project?service=${encodeURIComponent(service.title)}`}
                        className="neon-button py-2.5 text-xs"
                      >
                        <span>Order Project</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                    <WhatsAppQuickButtons serviceName={service.title} compact />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Learn More Service Modal */}
      {selectedService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedService.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="enterprise-surface relative w-full max-w-lg rounded-3xl border border-[#0088ff]/40 p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedService(null)}
              aria-label="Close service details"
              className="absolute right-4 top-4 rounded-xl border border-slate-700 bg-slate-950 p-2 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="font-mono text-xs uppercase tracking-widest text-sky-400">
              {selectedService.shortTag}
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              {selectedService.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {selectedService.details || selectedService.description}
            </p>

            <div className="mt-5 space-y-2 border-t border-slate-800/80 pt-4">
              <p className="font-mono text-xs uppercase tracking-wider text-sky-300">
                Key Deliverables
              </p>
              {selectedService.deliverables.map((d) => (
                <p key={d} className="flex items-center gap-2 text-xs text-slate-200">
                  <CheckCircle2 className="h-4 w-4 text-sky-400" />
                  <span>{d}</span>
                </p>
              ))}
            </div>

            <div className="mt-6 space-y-3 border-t border-slate-800/80 pt-5">
              <Link
                to={`/order-project?service=${encodeURIComponent(selectedService.title)}`}
                className="neon-button w-full text-xs"
              >
                <span>Order Your Project ({selectedService.title})</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <WhatsAppQuickButtons serviceName={selectedService.title} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
