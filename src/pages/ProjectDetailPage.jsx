import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Github, Info, Layers, PhoneCall } from 'lucide-react';
import { fetchProjectBySlug } from '../services/dataService';
import StatusBadge from '../components/StatusBadge';
import PlaceholderVisual from '../components/PlaceholderVisual';
import CaseStudyPreview from '../components/CaseStudyPreview';
import WhatsAppQuickButtons from '../components/WhatsAppQuickButtons';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchProjectBySlug(slug)
      .then(({ data, error: fetchErr }) => {
        if (!active) return;
        setProject(data);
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
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-panel h-96 animate-pulse rounded-3xl" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-10">
          <h1 className="font-display text-2xl font-bold text-white">Project Not Found</h1>
          <p className="mt-3 text-sm text-slate-400">
            {error || 'The requested project could not be found in the TECHNEST catalog.'}
          </p>
          <Link to="/projects" className="neon-button mt-6">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Projects</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 font-heading text-xs font-semibold uppercase tracking-wider text-cyan-300 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Project Gallery</span>
      </Link>

      <div className="enterprise-surface mt-6 overflow-hidden rounded-3xl">
        {project.previewKind ? (
          <CaseStudyPreview project={project} />
        ) : project.thumbnail_url ? (
          <img
            src={project.thumbnail_url}
            alt={project.title}
            className="max-h-[420px] w-full object-cover"
          />
        ) : (
          <PlaceholderVisual
            title={project.title}
            category={project.category}
            label="Project Screenshot Pending Upload"
            className="h-64 sm:h-80"
          />
        )}

        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
              {project.category}
            </span>
            <StatusBadge status={project.status} />
          </div>

          <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            {project.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-300">
            {project.full_description || project.short_description}
          </p>

          {project.architectureSummary && (
            <div className="mt-6 rounded-2xl border border-slate-800 bg-[#040914] p-5">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sky-400">
                <Layers className="h-4 w-4" />
                <span>System Architecture</span>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {project.architectureSummary}
              </p>
            </div>
          )}

          {Array.isArray(project.features) && project.features.length > 0 && (
            <div className="mt-6">
              <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-sky-300">
                Main Features
              </h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {project.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-800/90 bg-[#040914] p-3.5 text-sm text-slate-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {project.status !== 'Completed' && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-4 text-sm text-cyan-100">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
              <p>
                <strong>Stage Notice ({project.status}):</strong>{' '}
                {project.status === 'Demo Project'
                  ? 'This is a sample Demo Project created to showcase layout and technical capabilities—not completed external client work.'
                  : `This project is currently classified as a ${project.status}. External deployment links and final production specifications will be published once verified.`}
              </p>
            </div>
          )}

          <div className="mt-8 grid gap-6 border-t border-slate-800/80 pt-8 md:grid-cols-2">
            <div>
              <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-cyan-300">
                Technologies & Architecture
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {Array.isArray(project.technologies) && project.technologies.length > 0 ? (
                  project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-cyan-500/25 bg-[#050b18] px-3 py-1.5 font-mono text-xs text-slate-200"
                    >
                      {tech}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-500">Stack details pending confirmation.</span>
                )}
              </div>
            </div>

            <div>
              <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-cyan-300">
                Project Links
              </h2>
              <div className="mt-3 flex flex-wrap gap-3">
                {project.demo_url ? (
                  <a
                    href={project.demo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="neon-outline-button text-xs"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Open Live Demo</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 font-mono text-xs text-slate-400">
                    Live Demo: Placeholder (Not Published Yet)
                  </span>
                )}

                {project.github_url ? (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="neon-outline-button text-xs"
                  >
                    <Github className="h-4 w-4" />
                    <span>View GitHub Repo</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 font-mono text-xs text-slate-400">
                    GitHub: Placeholder (Not Linked Yet)
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4 border-t border-slate-800/80 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-400">
                Interested in building a tailored version of <strong>{project.title}</strong>?
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link to="/contact" className="neon-outline-button">
                  <PhoneCall className="h-4 w-4" />
                  <span>Contact TECHNEST</span>
                </Link>
                <Link
                  to={`/order-project?project=${encodeURIComponent(project.title)}`}
                  className="neon-button"
                >
                  <span>Order Your Project</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-emerald-300">
                Quick WhatsApp Project Enquiry (Includes "{project.title}")
              </p>
              <WhatsAppQuickButtons projectName={project.title} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
