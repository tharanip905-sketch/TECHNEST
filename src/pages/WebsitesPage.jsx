import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Github, Globe, ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import TiltCard from '../components/TiltCard';
import StatusBadge from '../components/StatusBadge';
import PlaceholderVisual from '../components/PlaceholderVisual';
import { fetchWebsites } from '../services/dataService';

export default function WebsitesPage() {
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchWebsites()
      .then(({ data, error: fetchErr }) => {
        if (!active) return;
        setWebsites(data);
        if (fetchErr) setError(fetchErr);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Web Showcase"
        title="Websites Built by TECHNEST"
        subtitle="A dedicated showcase of web platforms, dashboards, and digital storefronts designed for modern responsiveness and clean performance."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
            Showing starter website list while database sync reported: {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-8 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="glass-panel h-96 animate-pulse rounded-3xl" />
            ))}
          </div>
        ) : websites.length === 0 ? (
          <div className="glass-panel flex flex-col items-center justify-center rounded-3xl p-12 text-center">
            <Globe className="h-10 w-10 text-cyan-400/70" />
            <h2 className="mt-4 font-display text-xl font-bold text-white">
              No Websites Added Yet
            </h2>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              Website showcase entries added through the Admin Dashboard will appear here
              automatically.
            </p>
            <Link to="/order-project?service=Website%20Development" className="neon-button mt-6 text-xs">
              <span>Order Your Project</span>
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {websites.map((site) => (
              <TiltCard
                key={site.id || site.title}
                className="glass-panel-hover flex flex-col overflow-hidden rounded-3xl"
              >
                {site.screenshot_url ? (
                  <img
                    src={site.screenshot_url}
                    alt={`${site.title} screenshot`}
                    className="h-60 w-full object-cover"
                  />
                ) : (
                  <PlaceholderVisual
                    title={site.title}
                    category={site.category}
                    label="Website Screenshot Pending Upload"
                    className="h-60"
                  />
                )}

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs uppercase tracking-wider text-cyan-400">
                        {site.category}
                      </span>
                      <StatusBadge status={site.status || 'Prototype'} />
                    </div>
                    <h2 className="mt-2.5 font-display text-2xl font-bold text-white">
                      {site.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {site.description}
                    </p>

                    {Array.isArray(site.technologies) && site.technologies.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {site.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-slate-800 bg-[#050b18] px-2.5 py-1 font-mono text-[11px] text-cyan-200"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-5">
                    {site.demo_url ? (
                      <a
                        href={site.demo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="neon-outline-button py-2 text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Live Demo</span>
                      </a>
                    ) : (
                      <span className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 font-mono text-[11px] text-slate-500">
                        Demo Pending
                      </span>
                    )}

                    {site.github_url ? (
                      <a
                        href={site.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="neon-outline-button py-2 text-xs"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                      </a>
                    ) : (
                      <span className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 font-mono text-[11px] text-slate-500">
                        GitHub Pending
                      </span>
                    )}

                    <Link
                      to={`/order-project?website=${encodeURIComponent(site.title)}&service=${encodeURIComponent('Website Development')}`}
                      className="neon-button ml-auto py-2 text-xs"
                    >
                      <span>Order Project</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
