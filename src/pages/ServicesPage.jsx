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
import TiltCard from '../components/TiltCard';
import WhatsAppQuickButtons from '../components/WhatsAppQuickButtons';
import { SERVICES_LIST } from '../config/siteConfig';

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
        eyebrow="15 Digital Services"
        title="IT & Digital Solutions by TECHNEST"
        subtitle="Explore our complete suite of web development, software engineering, UI/UX, branding, digital marketing, hosting, and AI integration services."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES_LIST.map((service) => {
            const Icon = SERVICE_ICONS[service.iconName] || Sparkles;
            return (
              <TiltCard
                key={service.id}
                className="glass-panel-hover flex flex-col justify-between rounded-3xl p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-300 shadow-neon">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                      {service.shortTag}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-xl font-bold text-white">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {service.description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-slate-800/80 pt-4">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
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
                      <span>Order Your Project</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <WhatsAppQuickButtons serviceName={service.title} compact />
                </div>
              </TiltCard>
            );
          })}
        </div>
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
            className="glass-panel relative w-full max-w-lg rounded-3xl border border-cyan-400/35 p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedService(null)}
              aria-label="Close service details"
              className="absolute right-4 top-4 rounded-xl border border-cyan-400/30 bg-slate-950 p-2 text-cyan-200 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              {selectedService.shortTag}
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              {selectedService.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {selectedService.details || selectedService.description}
            </p>

            <div className="mt-5 space-y-2 border-t border-slate-800/80 pt-4">
              <p className="font-mono text-xs uppercase tracking-wider text-cyan-300">
                Key Deliverables
              </p>
              {selectedService.deliverables.map((d) => (
                <p key={d} className="flex items-center gap-2 text-xs text-slate-200">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" />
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
