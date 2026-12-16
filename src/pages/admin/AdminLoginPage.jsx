import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BRAND_CONFIG } from '../../config/siteConfig';
import { resetPasswordForEmail } from '../../services/supabaseAuthRecovery';
import {
  PRODUCTION_RESET_PASSWORD_URL,
  getPasswordRecoveryRedirectUrl,
} from '../../utils/authRedirect';
import {
  formatAdminAuthError,
  validateAdminLogin,
  validateAdminResetEmail,
  validateNewPasswordPair,
} from '../../utils/validation';

function fieldBorderClass(hasError) {
  return hasError
    ? 'border-rose-500/75 focus:border-rose-400 focus:ring-rose-500/30'
    : 'border-slate-700/90 focus:border-cyan-400 focus:ring-cyan-500/25';
}

function EmailInputField({
  id,
  name,
  label = 'Admin Email Address',
  value,
  onChange,
  error,
  placeholder = 'technestdigitals1625@gmail.com',
}) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300"
      >
        {label}
      </label>
      <div className="group relative">
        <Mail
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-cyan-400"
        />
        <input
          id={id}
          name={name}
          type="email"
          required
          autoComplete="email"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full rounded-xl border bg-[#040914]/90 py-3.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 transition-all duration-200 hover:border-slate-600 focus:outline-none focus:ring-2 ${fieldBorderClass(
            Boolean(error)
          )}`}
        />
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

function PasswordInputField({
  id,
  name,
  label,
  value,
  onChange,
  showPassword,
  onToggleShow,
  autoComplete,
  placeholder,
  error,
  toggleSubject = 'password',
}) {
  const errorId = `${id}-error`;
  const toggleLabel = showPassword ? `Hide ${toggleSubject}` : `Show ${toggleSubject}`;
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300"
      >
        {label}
      </label>
      <div className="group relative">
        <Lock
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-cyan-400"
        />
        <input
          id={id}
          name={name}
          type={showPassword ? 'text' : 'password'}
          required
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full rounded-xl border bg-[#040914]/90 py-3.5 pl-10 pr-12 text-sm text-slate-100 placeholder-slate-500 transition-all duration-200 hover:border-slate-600 focus:outline-none focus:ring-2 ${fieldBorderClass(
            Boolean(error)
          )}`}
        />
        <button
          type="button"
          onClick={onToggleShow}
          aria-label={toggleLabel}
          aria-pressed={showPassword}
          title={toggleLabel}
          className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800/80 hover:text-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

const VIEW_HEADERS = {
  login: {
    title: 'Admin Login',
    subtitle: 'Enter your Admin Email Address and Password',
    large: true,
  },
  forgot: {
    title: 'Reset Password',
    subtitle: 'Enter your Admin Email Address to receive a secure reset link',
    large: false,
  },
  recovery: {
    title: 'Set New Password',
    subtitle: 'Choose a strong new password for your TECHNEST Admin account',
    large: false,
  },
};

export default function AdminLoginPage() {
  const {
    user,
    adminUser,
    isAdmin,
    loading,
    passwordRecovery,
    isBackendConfigured,
    signInAdmin,
    requestAdminPasswordReset,
    completePasswordRecovery,
    resendConfirmationEmail,
    signOut,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const requestedPath = location.state?.from?.pathname;
  const redirectPath =
    requestedPath && requestedPath.startsWith('/admin') && requestedPath !== '/admin/login'
      ? requestedPath
      : '/admin/dashboard';

  const searchParams = new URLSearchParams(location.search);
  const oobCode = searchParams.get('oobCode') || '';
  const resetModeParam = searchParams.get('mode') || '';
  const isResetQuery =
    resetModeParam === 'reset' || (resetModeParam === 'resetPassword' && Boolean(oobCode));

  const [view, setView] = useState('login'); // 'login' | 'forgot' | 'recovery'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [resendingConfirm, setResendingConfirm] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(
    location.state?.passwordResetSuccess
      ? 'Your password has been updated. Please sign in with your new password.'
      : ''
  );

  useEffect(() => {
    if (passwordRecovery || isResetQuery) {
      setView('recovery');
      setError('');
      setFieldErrors({});
    }
  }, [passwordRecovery, isResetQuery]);

  // Redirect verified admin users straight to dashboard unless completing password recovery;
  // redirect already-signed-in standard users to the normal user page.
  if (!loading && adminUser && isAdmin && !passwordRecovery && view !== 'recovery') {
    return <Navigate to={redirectPath} replace />;
  }
  if (!loading && user && !isAdmin && !passwordRecovery && view !== 'recovery') {
    return <Navigate to="/dashboard" replace state={{ adminAccessDenied: true }} />;
  }

  const switchView = (nextView) => {
    setView(nextView);
    setError('');
    setSuccessMsg('');
    setNeedsConfirmation(false);
    setFieldErrors({});
  };

  const clearFieldError = (key) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
    if (error) setError('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSuccessMsg('');

    const validation = validateAdminLogin({ email, password });
    setFieldErrors(validation.errors);
    if (!validation.isValid) return;

    setSubmitting(true);
    setNeedsConfirmation(false);
    try {
      await signInAdmin(email.trim(), password);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      const rawMsg = (err?.message || '').toLowerCase();
      if (
        err?.code === 'email_not_confirmed' ||
        rawMsg.includes('email not confirmed') ||
        rawMsg.includes('not been verified')
      ) {
        setNeedsConfirmation(true);
      }
      setError(formatAdminAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendConfirmation = async () => {
    const emailErr = validateAdminResetEmail(email);
    if (emailErr) {
      setFieldErrors((prev) => ({ ...prev, email: emailErr }));
      return;
    }
    setResendingConfirm(true);
    setError('');
    setSuccessMsg('');
    try {
      await resendConfirmationEmail(email.trim(), '/admin/login');
      setNeedsConfirmation(false);
      setSuccessMsg(
        `Verification email sent to ${email.trim()}. Please open the confirmation link in your inbox (or spam folder), then log in.`
      );
    } catch (err) {
      setError(formatAdminAuthError(err));
    } finally {
      setResendingConfirm(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSuccessMsg('');

    const emailErr = validateAdminResetEmail(email);
    if (emailErr) {
      setFieldErrors({ email: emailErr });
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      const redirectTo = import.meta.env.PROD
        ? PRODUCTION_RESET_PASSWORD_URL
        : getPasswordRecoveryRedirectUrl();
      await resetPasswordForEmail(email.trim(), { redirectTo });
      setSuccessMsg(
        `Password reset instructions have been sent to ${email.trim()}. Check your inbox and open the recovery link to set a new password.`
      );
    } catch (err) {
      setError(formatAdminAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoverySubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSuccessMsg('');

    const validation = validateNewPasswordPair({
      password: newPassword,
      confirmPassword,
    });
    setFieldErrors(validation.errors);
    if (!validation.isValid) return;

    setSubmitting(true);
    try {
      await completePasswordRecovery(newPassword, oobCode);
      if (oobCode) {
        setSuccessMsg('Your admin password has been reset. Please sign in with your new password.');
        setNewPassword('');
        setConfirmPassword('');
        setView('login');
      } else {
        navigate(redirectPath, { replace: true });
      }
    } catch (err) {
      setError(formatAdminAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const header = VIEW_HEADERS[view];

  return (
    <section
      aria-labelledby="admin-login-heading"
      className="relative flex min-h-[calc(100vh-5rem)] items-center justify-center overflow-hidden bg-[#020409] px-4 py-12 text-slate-100 sm:px-6 sm:py-16"
    >
      {/* TECHNEST dark background gradients & subtle electric-blue atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 15%, rgba(0, 119, 255, 0.16), transparent 40%), radial-gradient(circle at 80% 80%, rgba(0, 212, 255, 0.12), transparent 42%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/10 blur-[110px]"
      />

      <div className="relative z-10 w-full max-w-[440px]">
        <div className="rounded-3xl border border-cyan-500/25 bg-[#060d1c]/85 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.8),0_0_40px_rgba(0,119,255,0.1)] backdrop-blur-xl transition-all duration-300 sm:p-10">
          {/* Official Unmodified TECHNEST Logo & Centered Header */}
          <div className="flex flex-col items-center text-center">
            <div className="technest-logo-frame overflow-hidden rounded-xl border border-cyan-500/30 p-1.5 shadow-[0_0_24px_rgba(0,119,255,0.28)]">
              <img
                src={BRAND_CONFIG.logoPath}
                alt="TECHNEST Official Logo"
                className="block h-14 w-auto object-contain sm:h-16"
              />
            </div>

            <h1
              id="admin-login-heading"
              className={`mt-6 font-display font-bold tracking-tight text-white ${
                header.large ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {header.title}
            </h1>
            <p className="mt-2.5 text-sm text-slate-400">{header.subtitle}</p>
          </div>

          {!isBackendConfigured && (
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-100">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div>
                <p className="font-semibold text-amber-200">Firebase Auth Not Configured</p>
                <p className="mt-1 leading-relaxed text-amber-100/90">
                  Add your <code className="text-cyan-300">VITE_FIREBASE_*</code> configuration from
                  Firebase Console to <code className="text-cyan-300">.env</code>, deploy{' '}
                  <code className="text-cyan-300">firestore.rules</code>, and grant admin custom
                  claims using <code className="text-cyan-300">scripts/set-admin-claim.mjs</code>.
                </p>
              </div>
            </div>
          )}

          {!loading && user && !isAdmin && view === 'login' && (
            <div className="mt-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-100">
              <p className="leading-relaxed">
                Signed in as <span className="font-semibold text-white">{user.email}</span>,
                which is not registered as an administrator.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 font-medium text-cyan-200 transition hover:bg-cyan-500/25"
                >
                  <span>Go to User Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 font-medium text-amber-200 transition hover:bg-amber-500/25"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out Current Account</span>
                </button>
              </div>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-500/45 bg-emerald-500/10 p-3.5 text-xs leading-relaxed text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-rose-500/45 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
              {needsConfirmation && (
                <div className="mt-3 border-t border-rose-500/25 pt-2.5 pl-6">
                  <button
                    type="button"
                    disabled={resendingConfirm}
                    onClick={handleResendConfirmation}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-3 py-1.5 font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-60"
                  >
                    {resendingConfirm ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Sending Confirmation...</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-3.5 w-3.5" />
                        <span>Resend Confirmation Email</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {view === 'login' && (
            <form onSubmit={handleLoginSubmit} noValidate className="mt-7 space-y-5">
              <EmailInputField
                id="admin-email"
                name="email"
                value={email}
                error={fieldErrors.email}
                onChange={(val) => {
                  setEmail(val);
                  clearFieldError('email');
                  if (needsConfirmation) setNeedsConfirmation(false);
                }}
              />

              <PasswordInputField
                id="admin-password"
                name="password"
                label="Password"
                value={password}
                error={fieldErrors.password}
                showPassword={showPassword}
                onToggleShow={() => setShowPassword((prev) => !prev)}
                autoComplete="current-password"
                placeholder="Enter your password"
                onChange={(val) => {
                  setPassword(val);
                  clearFieldError('password');
                }}
              />

              <div className="flex justify-end pt-0.5">
                <button
                  type="button"
                  onClick={() => switchView('forgot')}
                  className="rounded text-xs font-semibold text-cyan-400 underline-offset-4 transition-colors hover:text-cyan-300 hover:underline focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="neon-button w-full py-3.5 text-sm font-bold tracking-wide"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>Login Now</span>
                  </>
                )}
              </button>

              <div className="pt-1 text-center">
                <p className="text-xs text-slate-400">
                  Forgot Password?{' '}
                  <button
                    type="button"
                    onClick={() => switchView('forgot')}
                    className="rounded font-semibold text-cyan-400 underline-offset-4 transition-colors hover:text-cyan-300 hover:underline focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
                  >
                    Click to Reset
                  </button>
                </p>
              </div>
            </form>
          )}

          {view === 'forgot' && (
            <form onSubmit={handleForgotSubmit} noValidate className="mt-7 space-y-5">
              <EmailInputField
                id="admin-reset-email"
                name="resetEmail"
                value={email}
                error={fieldErrors.email}
                onChange={(val) => {
                  setEmail(val);
                  clearFieldError('email');
                  if (needsConfirmation) setNeedsConfirmation(false);
                }}
              />

              <button
                type="submit"
                disabled={submitting}
                className="neon-button w-full py-3.5 text-sm font-bold tracking-wide"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" />
                    <span>Send Password Reset Link</span>
                  </>
                )}
              </button>

              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => switchView('login')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 transition-colors hover:text-cyan-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Admin Login</span>
                </button>
              </div>
            </form>
          )}

          {view === 'recovery' && (
            <form onSubmit={handleRecoverySubmit} noValidate className="mt-7 space-y-5">
              <PasswordInputField
                id="admin-new-password"
                name="newPassword"
                label="New Password"
                value={newPassword}
                error={fieldErrors.password}
                showPassword={showNewPassword}
                onToggleShow={() => setShowNewPassword((prev) => !prev)}
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                toggleSubject="new password"
                onChange={(val) => {
                  setNewPassword(val);
                  clearFieldError('password');
                }}
              />

              <PasswordInputField
                id="admin-confirm-password"
                name="confirmPassword"
                label="Confirm New Password"
                value={confirmPassword}
                error={fieldErrors.confirmPassword}
                showPassword={showConfirmPassword}
                onToggleShow={() => setShowConfirmPassword((prev) => !prev)}
                autoComplete="new-password"
                placeholder="Re-enter new password"
                toggleSubject="confirm password"
                onChange={(val) => {
                  setConfirmPassword(val);
                  clearFieldError('confirmPassword');
                }}
              />

              <button
                type="submit"
                disabled={submitting}
                className="neon-button w-full py-3.5 text-sm font-bold tracking-wide"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" />
                    <span>Update Password &amp; Sign In</span>
                  </>
                )}
              </button>

              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => switchView('login')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition-colors hover:text-cyan-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Cancel and Return to Login</span>
                </button>
              </div>
            </form>
          )}

          <div className="mt-7 border-t border-slate-800/80 pt-5 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-cyan-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to TECHNEST Website</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
