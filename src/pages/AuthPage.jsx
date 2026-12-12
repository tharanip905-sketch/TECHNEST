import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Database, Loader2, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BRAND_CONFIG } from '../config/siteConfig';

export default function AuthPage({ defaultMode = 'login' }) {
  const { user, loading, isBackendConfigured, signInUser, signUpUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || '/dashboard';

  const [mode, setMode] = useState(defaultMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [academicLevel, setAcademicLevel] = useState('Undergraduate');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!loading && user) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'register' && (!fullName.trim() || password.length < 6)) {
      setError('Please enter your full name and a password of at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signInUser(email, password);
        navigate(redirectTarget, { replace: true });
      } else {
        const res = await signUpUser({ fullName, email, password, phone, academicLevel });
        if (res?.session) {
          navigate('/dashboard', { replace: true });
        } else {
          setSuccessMsg(
            'Account created! Please check your email inbox to verify your email address, then sign in.'
          );
          setMode('login');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-14">
      <div className="glass-panel w-full rounded-3xl p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <div className="technest-logo-frame overflow-hidden rounded-xl border border-cyan-500/25 p-1.5 shadow-neon">
            <img
              src={BRAND_CONFIG.logoPath}
              alt="TECHNEST Official Logo"
              className="block h-14 w-auto object-contain"
            />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-white">
            {mode === 'login' ? 'User Sign In' : 'Create TECHNEST Account'}
          </h1>
          <p className="mt-1.5 text-xs text-slate-400">
            Access your AI chat history, assignments, saved documents, and downloads.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-[#040914] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2 font-heading text-xs font-semibold transition ${
              mode === 'login'
                ? 'bg-cyan-500/20 text-cyan-200'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-lg py-2 font-heading text-xs font-semibold transition ${
              mode === 'register'
                ? 'bg-cyan-500/20 text-cyan-200'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Register
          </button>
        </div>

        {!isBackendConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-100">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Configure Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) in `.env` to enable
              user accounts.
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/45 bg-rose-500/10 p-3.5 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="input-futuristic"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91..."
                    className="input-futuristic"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Academic / Role Level
                  </label>
                  <select
                    value={academicLevel}
                    onChange={(e) => setAcademicLevel(e.target.value)}
                    className="input-futuristic"
                  >
                    <option value="High School">High School</option>
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Research / Professional">Research / Professional</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Email Address *
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-futuristic"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Password *
            </label>
            <input
              type="password"
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="input-futuristic"
            />
          </div>

          <button type="submit" disabled={submitting} className="neon-button w-full">
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === 'login' ? (
              <LogIn className="h-4 w-4" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
          </button>
        </form>

        <div className="mt-5 border-t border-slate-800 pt-4 text-center text-xs text-slate-400">
          Are you an administrator?{' '}
          <Link to="/admin/login" className="text-cyan-300 hover:text-white">
            Open Admin Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
