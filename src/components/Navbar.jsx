import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ShieldCheck, Sparkles, Sun, Moon, User } from 'lucide-react';
import { BRAND_CONFIG } from '../config/siteConfig';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'AI Studio', to: '/ai-studio' },
  { label: 'Websites', to: '/websites' },
  { label: 'Posters', to: '/posters' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar({ onReplayIntro }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-500/15 bg-[#020409]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo — Unmodified Original Image */}
        <Link
          to="/"
          onClick={closeMenu}
          className="group flex shrink-0 items-center gap-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
        >
          <div className="technest-logo-frame overflow-hidden rounded-lg border border-cyan-500/25 shadow-[0_0_16px_rgba(0,119,255,0.28)] transition group-hover:border-cyan-400/60">
            <img
              src={BRAND_CONFIG.logoPath}
              alt="TECHNEST Official Logo"
              className="block h-10 w-auto object-contain sm:h-11"
            />
          </div>
          <div className="hidden xl:block">
            <span className="block font-display text-sm font-bold tracking-[0.2em] text-white">
              {BRAND_CONFIG.name}
            </span>
            <span className="block font-mono text-[10px] tracking-[0.24em] text-cyan-400">
              {BRAND_CONFIG.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-2 py-2 font-heading text-[11px] font-medium tracking-wide uppercase transition xl:px-2.5 ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 shadow-[inset_0_0_0_1px_rgba(0,229,255,0.35)]'
                    : 'text-slate-300 hover:bg-slate-900/70 hover:text-cyan-200'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            aria-label="Toggle color theme"
            className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-300"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {onReplayIntro && (
            <button
              type="button"
              onClick={onReplayIntro}
              title="Replay Welcome Intro"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-2 font-mono text-[11px] text-slate-400 transition hover:border-cyan-500/40 hover:text-cyan-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </button>
          )}

          <Link
            to={user ? '/dashboard' : '/login'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 font-heading text-[11px] font-semibold tracking-wider transition ${
              location.pathname === '/dashboard' || location.pathname === '/login'
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-cyan-500/30 bg-[#060d1e] text-cyan-300 hover:border-cyan-400 hover:bg-cyan-500/15'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>{user ? 'Account' : 'Login'}</span>
          </Link>

          <Link
            to="/order-project"
            className="hidden items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0066ff] to-[#00d4ff] px-3 py-2 font-heading text-[11px] font-semibold tracking-wide text-slate-950 transition hover:brightness-110 xl:inline-flex"
          >
            <span>Start Project</span>
          </Link>

          <Link
            to={isAdmin ? '/admin/dashboard' : '/admin/login'}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 font-heading text-[11px] font-semibold tracking-wider transition ${
              location.pathname.startsWith('/admin')
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-cyan-500/30 bg-[#060d1e] text-cyan-300 hover:border-cyan-400 hover:bg-cyan-500/15'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>
        </div>

        {/* Mobile Actions + Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex items-center justify-center rounded-xl border border-cyan-500/30 bg-slate-950/80 p-2.5 text-cyan-300"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-xl border border-cyan-500/30 bg-slate-950/80 p-2.5 text-cyan-300 transition hover:border-cyan-400 hover:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-cyan-500/15 bg-[#030712]/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <nav aria-label="Mobile Navigation" className="grid grid-cols-2 gap-2">
            {[...NAV_LINKS, { label: 'Order Project', to: '/order-project' }].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 font-heading text-xs font-semibold uppercase tracking-wider transition ${
                    isActive
                      ? 'border border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                      : 'border border-slate-800/80 bg-slate-950/60 text-slate-300 hover:border-cyan-500/30 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-3">
            <Link
              to={user ? '/dashboard' : '/login'}
              onClick={closeMenu}
              className="neon-outline-button py-2 text-xs"
            >
              <User className="h-4 w-4" />
              <span>{user ? 'Dashboard' : 'User Login'}</span>
            </Link>
            <Link
              to={isAdmin ? '/admin/dashboard' : '/admin/login'}
              onClick={closeMenu}
              className="neon-outline-button py-2 text-xs"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{isAdmin ? 'Admin Panel' : 'Admin Login'}</span>
            </Link>
            {onReplayIntro && (
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  onReplayIntro();
                }}
                className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 text-xs text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Replay Welcome Intro</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
