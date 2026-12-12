import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, FolderOpen } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import TiltCard from '../components/TiltCard';
import StatusBadge from '../components/StatusBadge';
import PlaceholderVisual from '../components/PlaceholderVisual';
import { fetchProjects } from '../services/dataService';
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../data/initialCatalog';
import { filterProjects } from '../utils/filtering';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then(({ data, error: fetchErr }) => {
        if (!active) return;
        setProjects(data);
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
        eyebrow="Complete Portfolio"
        title="TECHNEST Project Gallery"
        subtitle="Explore our completed builds, interactive prototypes, and active technology concepts. Every project is honestly classified by its current stage."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
            Showing starter catalog while database sync reported: {error}
          </div>
        )}

        {/* Search & Filters */}
        <div className="glass-panel rounded-2xl p-5">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects by name, tech stack, or keyword..."
                aria-label="Search projects"
                className="input-futuristic pl-10"
              />
            </div>

            <div className="flex items-center gap-2 md:col-span-3">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-cyan-400" />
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

          {/* Quick Category Pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            {PROJECT_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatus(st)}
                className={`rounded-full px-3.5 py-1 font-mono text-xs transition ${
                  status === st
                    ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400'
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

        {/* Loading State */}
        {loading ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="glass-panel h-96 animate-pulse rounded-2xl bg-slate-900/40" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-panel mt-10 flex flex-col items-center justify-center rounded-3xl p-12 text-center">
            <FolderOpen className="h-10 w-10 text-cyan-400/70" />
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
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
              </TiltCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
