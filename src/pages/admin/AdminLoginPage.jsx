import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Database, Lock, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BRAND_CONFIG } from '../../config/siteConfig';

export default function AdminLoginPage() {
  const { user, isAdmin, loading, isBackendConfigured, signInAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInAdmin(email, password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md items-center px-4 py-16">
      <div className="glass-panel w-full rounded-3xl p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <div className="technest-logo-frame overflow-hidden rounded-xl border border-cyan-500/25 p-1.5 shadow-neon">
            <img
              src={BRAND_CONFIG.logoPath}
              alt="TECHNEST Official Logo"
              className="block h-14 w-auto object-contain"
            />
          </div>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-cyan-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Protected Portal</span>
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold text-white">Admin Sign In</h1>
          <p className="mt-1.5 text-xs text-slate-400">
            Role-verified authentication via Supabase Auth & PostgreSQL RLS
          </p>
        </div>

        {!isBackendConfigured && (
          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-100">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <p className="font-semibold text-amber-200">Supabase Not Configured</p>
              <p className="mt-1 leading-relaxed">
                Add <code className="text-cyan-300">VITE_SUPABASE_URL</code> and{' '}
                <code className="text-cyan-300">VITE_SUPABASE_ANON_KEY</code> to{' '}
                <code className="text-cyan-300">.env</code>, run{' '}
                <code className="text-cyan-300">supabase/schema.sql</code>, and insert your admin
                user into <code className="text-cyan-300">public.admin_users</code>.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/45 bg-rose-500/10 p-3.5 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yourdomain.com"
              className="input-futuristic"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="input-futuristic"
            />
          </div>

          <button type="submit" disabled={submitting} className="neon-button w-full">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                <span>Sign In to Dashboard</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
