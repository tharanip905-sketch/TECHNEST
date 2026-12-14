import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Maximize2, Search, X, Image as ImageIcon, ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import PlaceholderVisual from '../components/PlaceholderVisual';
import { fetchPosters } from '../services/dataService';
import { POSTER_CATEGORIES } from '../data/initialCatalog';
import { filterPosters } from '../utils/filtering';

export default function PostersPage() {
  const [posters, setPosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [activePoster, setActivePoster] = useState(null);

  useEffect(() => {
    let active = true;
    fetchPosters()
      .then(({ data, error: fetchErr }) => {
        if (!active) return;
        setPosters(data);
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
    const set = new Set(POSTER_CATEGORIES);
    posters.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [posters]);

  const filtered = useMemo(
    () => filterPosters(posters, { search, category }),
    [posters, search, category]
  );

  return (
    <div>
      <PageHeader
        eyebrow="Visual Studio"
        title="Posters & Brand Designs"
        subtitle="Explore digital posters, launch creatives, and futuristic visual assets crafted by TECHNEST. Click any poster to view full-size."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
            Showing starter poster slots while database sync reported: {error}
          </div>
        )}

        {/* Search & Category Controls */}
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search posters & designs..."
                aria-label="Search posters"
                className="input-futuristic pl-10"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {dynamicCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition ${
                    category === cat
                      ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400'
                      : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glass-panel h-96 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-panel mt-10 flex flex-col items-center justify-center rounded-3xl p-12 text-center">
            <ImageIcon className="h-10 w-10 text-cyan-400/70" />
            <h2 className="mt-4 font-display text-xl font-bold text-white">No Posters Found</h2>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              {posters.length === 0
                ? 'No posters have been uploaded yet. Upload posters via the Admin Dashboard.'
                : 'No posters match your search or category filter.'}
            </p>
            {posters.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('All');
                }}
                className="neon-outline-button mt-5 text-xs"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((poster) => (
              <div
                key={poster.id || poster.title}
                className="glass-panel-hover flex flex-col overflow-hidden rounded-2xl"
              >
                <div className="group relative overflow-hidden bg-[#030712]">
                  {poster.image_url ? (
                    <button
                      type="button"
                      onClick={() => setActivePoster(poster)}
                      className="block w-full focus:outline-none"
                      aria-label={`View ${poster.title} full-size`}
                    >
                      <img
                        src={poster.image_url}
                        alt={poster.title}
                        loading="lazy"
                        className="h-72 w-full object-contain p-1.5 transition duration-500 group-hover:scale-[1.03]"
                      />
                    </button>
                  ) : (
                    <PlaceholderVisual
                      title={poster.title}
                      category={poster.category}
                      label="Poster Artwork Pending Upload"
                      className="h-72"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setActivePoster(poster)}
                    className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-slate-950/85 px-3 py-1.5 font-mono text-[11px] text-cyan-200 backdrop-blur-md transition hover:border-cyan-300 hover:bg-cyan-500/20"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Full View</span>
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                      {poster.category}
                    </span>
                    <h2 className="mt-1.5 font-heading text-lg font-bold text-white">
                      {poster.title}
                    </h2>
                    {poster.description && (
                      <p className="mt-2 text-sm text-slate-400">{poster.description}</p>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-4">
                    {poster.downloadable && poster.image_url ? (
                      <a
                        href={poster.image_url}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="neon-outline-button py-2 text-xs"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </a>
                    ) : (
                      <span className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 font-mono text-[11px] text-slate-500">
                        {poster.image_url ? 'Preview Only' : 'Upload Pending'}
                      </span>
                    )}

                    <Link
                      to={`/order-project?poster=${encodeURIComponent(poster.title)}&service=${encodeURIComponent('Graphic Design')}`}
                      className="neon-button ml-auto py-2 text-xs"
                    >
                      <span>Order Design</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full-Size Lightbox Modal */}
      {activePoster && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePoster.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-lg"
          onClick={() => setActivePoster(null)}
        >
          <div
            className="glass-panel relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePoster(null)}
              aria-label="Close full-size preview"
              className="absolute right-4 top-4 rounded-xl border border-cyan-400/30 bg-slate-950 p-2 text-cyan-200 hover:border-cyan-300 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="pr-12">
              <span className="font-mono text-xs uppercase tracking-wider text-cyan-400">
                {activePoster.category}
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                {activePoster.title}
              </h2>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-cyan-500/20 bg-black">
              {activePoster.image_url ? (
                <img
                  src={activePoster.image_url}
                  alt={activePoster.title}
                  className="mx-auto max-h-[62vh] w-auto object-contain"
                />
              ) : (
                <PlaceholderVisual
                  title={activePoster.title}
                  category={activePoster.category}
                  label="Upload Poster Artwork in Admin Dashboard"
                  className="h-80"
                />
              )}
            </div>

            {activePoster.description && (
              <p className="mt-4 text-sm text-slate-300">{activePoster.description}</p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              {activePoster.downloadable && activePoster.image_url && (
                <a
                  href={activePoster.image_url}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="neon-outline-button text-xs"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Full Resolution</span>
                </a>
              )}
              <Link
                to={`/order-project?poster=${encodeURIComponent(activePoster.title)}&service=${encodeURIComponent('Graphic Design')}`}
                className="neon-button text-xs"
              >
                <span>Order Your Project</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
