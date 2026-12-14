import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FolderOpen, Search, SlidersHorizontal } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import PlaceholderVisual from '../components/PlaceholderVisual';
import CaseStudyPreview from '../components/CaseStudyPreview';
import { fetchProjects } from '../services/dataService';
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../data/initialCatalog';
import { filterProjects } from '../utils/filtering';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then(({ data }) => {
        if (!active) return;
        setProjects(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const caseStudies = useMemo(() => projects.filter((p) => p.isCaseStudy), [projects]);

  const dynamicCategories = useMemo(() => {
    const set = new Set(PROJECT_CATEGORIES);
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(
    () => filterProjects(projects, { search, category, status }),
    [projects, search, category, status]
  );

  return (
    <div>
      <PageHeader
        eyebrow="Engineering Case Studies & Catalog"
        title="Software Projects & Architecture"
        subtitle="Explore our 5 highlighted software case studies and full catalog of web systems, business software, and technology prototypes—honestly classified by stage."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Highlighted 5 Core Case Studies */}
        {!loading && caseStudies.length > 0 && !search && category === 'All' && status === 'All' && (
          <section className="mb-14">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-sky-400">
                  Featured Case Studies
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                  Core Systems &amp; Interactive Solutions
                </h2>
              </div>
              <Link to="/order-project" className="neon-outline-button py-2 text-xs">
                <span>Request Custom System</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {caseStudies.map((project) => (
                <div
                  key={project.id || project.slug}
                  className="enterprise-surface flex h-full flex-col overflow-hidden rounded-2xl transition hover:border-[#0088ff]/60"
                >
                  <CaseStudyPreview project={project} compact />

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                          {project.category}
                        </span>
                        <StatusBadge status={project.status} />
                      </div>

                      <h3 className="mt-3 font-heading text-xl font-bold text-white">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">
                        {project.short_description}
                      </p>

                      {Array.isArray(project.features) && project.features.length > 0 && (
                        <ul className="mt-4 space-y-1.5 border-t border-slate-800/80 pt-3">
                          {project.features.slice(0, 3).map((feat) => (
                            <li key={feat} className="flex items-start gap-2 text-xs text-slate-300">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {project.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-slate-800 bg-[#040914] px-2 py-1 font-mono text-[10px] text-slate-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold uppercase tracking-wider text-sky-300 transition hover:text-white"
                      >
                        <span>View Case Study</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        to={`/order-project?project=${encodeURIComponent(project.title)}`}
                        className="font-mono text-[11px] text-slate-400 transition hover:text-white"
                      >
                        Order Similar
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Search & Filters */}
        <div className="enterprise-surface rounded-2xl p-5">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search all projects by name, tech stack, or keyword..."
                aria-label="Search projects"
                className="input-futuristic pl-10"
              />
            </div>

            <div className="flex items-center gap-2 md:col-span-3">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-sky-400" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="input-futuristic"
              >
                {dynamicCategories.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#050a16]">
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filter by status"
                className="input-futuristic"
              >
                {PROJECT_STATUSES.map((st) => (
                  <option key={st} value={st} className="bg-[#050a16]">
                    {st === 'All' ? 'All Stages' : st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {PROJECT_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatus(st)}
                className={`rounded-full px-3.5 py-1 font-mono text-xs transition ${
                  status === st
                    ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400'
                    : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
            <span className="ml-auto self-center font-mono text-xs text-slate-400">
              Showing {filtered.length} of {projects.length} projects
            </span>
          </div>
        </div>

        {/* Full Catalog Grid */}
        {loading ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="enterprise-surface h-96 animate-pulse rounded-2xl bg-slate-900/40" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="enterprise-surface mt-10 flex flex-col items-center justify-center rounded-3xl p-12 text-center">
            <FolderOpen className="h-10 w-10 text-sky-400/70" />
            <h2 className="mt-4 font-display text-xl font-bold text-white">No Matching Projects</h2>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              No projects matched your current search or filter criteria. Clear filters to view all
              TECHNEST projects.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setStatus('All');
              }}
              className="neon-outline-button mt-5 text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <div
                key={project.id || project.slug}
                className="enterprise-surface flex h-full flex-col overflow-hidden rounded-2xl transition hover:border-[#0088ff]/60"
              >
                {project.previewKind ? (
                  <CaseStudyPreview project={project} compact />
                ) : project.thumbnail_url ? (
                  <img
                    src={project.thumbnail_url}
                    alt={project.title}
                    loading="lazy"
                    className="h-48 w-full shrink-0 object-cover"
                  />
                ) : (
                  <PlaceholderVisual
                    title={project.title}
                    category={project.category}
                    label="Project Preview"
                  />
                )}

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                        {project.category}
                      </span>
                      <StatusBadge status={project.status} />
                    </div>

                    <h2 className="mt-3 font-heading text-xl font-bold text-white">
                      {project.title}
                    </h2>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                      {project.short_description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4">
                    <Link
                      to={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold uppercase tracking-wider text-sky-300 transition hover:text-white"
                    >
                      <span>View Case Study</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to={`/order-project?project=${encodeURIComponent(project.title)}`}
                      className="font-mono text-[11px] text-slate-400 transition hover:text-white"
                    >
                      Request Similar
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
