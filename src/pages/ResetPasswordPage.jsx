import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import { BRAND_CONFIG } from '../config/siteConfig';
import { useAuth } from '../context/AuthContext';
import {
  getSupabaseRecoveryUser,
  isSupabaseAuthConfigured,
  parseSupabaseRecoveryParams,
  resetPasswordForEmail,
  signOutSupabaseRecoverySession,
  updateUser,
  verifySupabaseRecoveryTokenHash,
} from '../services/supabaseAuthRecovery';
import { validateAdminResetEmail, validateNewPasswordPair } from '../utils/validation';

export default function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { completePasswordRecovery, requestPasswordReset, isFirebaseConfigured } = useAuth();

  const [recoveryProvider, setRecoveryProvider] = useState('checking'); // 'checking' | 'supabase' | 'firebase' | 'request'
  const [supabaseAccessToken, setSupabaseAccessToken] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [firebaseOobCode, setFirebaseOobCode] = useState('');

  const [requestEmail, setRequestEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [resetDone, setResetDone] = useState(false);
  const initializedRef = useRef('');

  useEffect(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    const search = location.search || (typeof window !== 'undefined' ? window.location.search : '');
    const signature = `${search}|${hash}`;
    if (initializedRef.current === signature) return;
    initializedRef.current = signature;

    const searchParams = new URLSearchParams(search);
    const fbMode = searchParams.get('mode') || '';
    const oobCode = searchParams.get('oobCode') || '';
    const sb = parseSupabaseRecoveryParams(hash, search);

    if (sb.error || sb.errorDescription) {
      setRecoveryProvider('request');
      setError(
        sb.errorCode === 'otp_expired'
          ? 'This password reset link has expired. Please request a fresh reset email below.'
          : decodeURIComponent(sb.errorDescription || sb.error).replace(/\+/g, ' ')
      );
      return;
    }

    if (fbMode === 'resetPassword' && oobCode) {
      setRecoveryProvider('firebase');
      setFirebaseOobCode(oobCode);
      setError('');
      return;
    }

    const establishSupabaseSession = async () => {
      try {
        if (sb.type === 'recovery' && sb.accessToken) {
          const user = await getSupabaseRecoveryUser(sb.accessToken);
          setSupabaseAccessToken(sb.accessToken);
          setRecoveryEmail(user?.email || '');
          setRecoveryProvider('supabase');
          // Remove access_token fragment from address bar after establishing recovery session
          if (typeof window !== 'undefined' && window.history?.replaceState) {
            window.history.replaceState(null, '', '/reset-password');
          }
          return;
        }

        if (sb.type === 'recovery' && sb.tokenHash) {
          const verified = await verifySupabaseRecoveryTokenHash(sb.tokenHash);
          setSupabaseAccessToken(verified.accessToken);
          setRecoveryEmail(verified.user?.email || '');
          setRecoveryProvider('supabase');
          if (typeof window !== 'undefined' && window.history?.replaceState) {
            window.history.replaceState(null, '', '/reset-password');
          }
          return;
        }

        setRecoveryProvider('request');
      } catch (err) {
        setRecoveryProvider('request');
        setError(
          err instanceof Error
            ? err.message
            : 'This password recovery link is invalid or has expired. Request a new link below.'
        );
      }
    };

    establishSupabaseSession();
  }, [location.search]);

  useEffect(() => {
    if (!resetDone) return undefined;
    const timer = setTimeout(() => {
      navigate('/admin/login', {
        replace: true,
        state: { passwordResetSuccess: true },
      });
    }, 1800);
    return () => clearTimeout(timer);
  }, [resetDone, navigate]);

  const handleUpdatePassword = async (e) => {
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
      if (recoveryProvider === 'supabase') {
        await updateUser({ password: newPassword }, supabaseAccessToken);
        await signOutSupabaseRecoverySession(supabaseAccessToken);
        setSupabaseAccessToken('');
        setResetDone(true);
        setSuccessMsg(
          'Your password has been updated successfully! Redirecting to Admin Login...'
        );
      } else if (recoveryProvider === 'firebase') {
        await completePasswordRecovery(newPassword, firebaseOobCode);
        setResetDone(true);
        setSuccessMsg(
          'Your password has been updated successfully! Redirecting to Admin Login...'
        );
      }
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update your password. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestResetLink = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSuccessMsg('');

    const emailErr = validateAdminResetEmail(requestEmail);
    if (emailErr) {
      setFieldErrors({ email: emailErr });
      return;
    }
    setFieldErrors({});
    setSubmitting(true);

    try {
      if (isSupabaseAuthConfigured()) {
        await resetPasswordForEmail(requestEmail.trim());
      } else if (isFirebaseConfigured) {
        await requestPasswordReset(requestEmail.trim(), '/reset-password');
      } else {
        throw new Error('Authentication backend is not configured yet.');
      }
      setSuccessMsg(
        `Password reset instructions sent to ${requestEmail.trim()}. Open the link in your inbox to set a new password.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send password reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="reset-password-heading"
      className="relative flex min-h-[calc(100vh-5rem)] items-center justify-center overflow-hidden bg-[#020409] px-4 py-12 text-slate-100 sm:px-6 sm:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 15%, rgba(0, 119, 255, 0.16), transparent 40%), radial-gradient(circle at 80% 80%, rgba(0, 212, 255, 0.12), transparent 42%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[440px]">
        <div className="rounded-3xl border border-cyan-500/25 bg-[#060d1c]/85 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.8),0_0_40px_rgba(0,119,255,0.1)] backdrop-blur-xl sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="technest-logo-frame overflow-hidden rounded-xl border border-cyan-500/30 p-1.5 shadow-[0_0_24px_rgba(0,119,255,0.28)]">
              <img
                src={BRAND_CONFIG.logoPath}
                alt="TECHNEST Official Logo"
                className="block h-14 w-auto object-contain sm:h-16"
              />
            </div>

            <h1
              id="reset-password-heading"
              className="mt-6 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Reset Password
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              {recoveryProvider === 'checking'
                ? 'Validating your password recovery session...'
                : resetDone
                  ? 'Password update complete.'
                  : recoveryProvider === 'request'
                    ? 'Enter your email address to receive a password recovery link.'
                    : recoveryEmail
                      ? `Choose a strong new password for ${recoveryEmail}`
                      : 'Choose a strong new password for your TECHNEST account.'}
            </p>
          </div>

          {recoveryProvider === 'checking' && (
            <div className="mt-6 flex items-center justify-center gap-3 py-6 text-sm text-cyan-300">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Verifying recovery link...</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/45 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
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

          {resetDone && (
            <div className="mt-6 flex flex-col gap-3">
              <Link
                to="/admin/login"
                className="neon-button w-full py-3 text-center text-sm font-bold"
              >
                Go to Admin Login
              </Link>
              <Link to="/login" className="neon-outline-button w-full py-2.5 text-center text-xs">
                Go to User Sign In
              </Link>
            </div>
          )}

          {!resetDone &&
            (recoveryProvider === 'supabase' || recoveryProvider === 'firebase') && (
              <form onSubmit={handleUpdatePassword} noValidate className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="reset-new-password"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    New Password *
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      id="reset-new-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="input-futuristic pl-10 pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-cyan-300"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.password}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reset-confirm-password"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      id="reset-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="input-futuristic pl-10"
                    />
                  </div>
                  {fieldErrors.confirmPassword && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.confirmPassword}</p>
                  )}
                </div>

                <button type="submit" disabled={submitting} className="neon-button w-full py-3">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" />
                      <span>Update Password</span>
                    </>
                  )}
                </button>
              </form>
            )}

          {!resetDone && recoveryProvider === 'request' && (
            <form onSubmit={handleRequestResetLink} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reset-request-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="reset-request-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={requestEmail}
                    onChange={(e) => setRequestEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-futuristic pl-10"
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.email}</p>
                )}
              </div>

              <button type="submit" disabled={submitting} className="neon-button w-full py-3">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" />
                    <span>Send Password Reset Email</span>
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-7 border-t border-slate-800/80 pt-5 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-cyan-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
