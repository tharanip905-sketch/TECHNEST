import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
  Mail,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BRAND_CONFIG } from '../config/siteConfig';

export default function AuthPage({ defaultMode = 'login' }) {
  const {
    user,
    loading,
    isUserBackendConfigured,
    signInUser,
    signUpUser,
    verifyEmailLink,
    requestPasswordReset,
    completePasswordRecovery,
    resendConfirmationEmail,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || '/dashboard';

  const searchParams = new URLSearchParams(location.search);
  const oobCode = searchParams.get('oobCode') || '';
  const queryMode = searchParams.get('mode') || '';
  const isVerifiedRedirect = searchParams.get('verified') === '1';

  const [mode, setMode] = useState(
    queryMode === 'resetPassword' && oobCode
      ? 'recovery'
      : queryMode === 'verifyEmail' && oobCode
        ? 'login'
        : defaultMode
  ); // 'login' | 'register' | 'forgot' | 'recovery' | 'resend'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(location.state?.email || '');
  const [phone, setPhone] = useState('');
  const [academicLevel, setAcademicLevel] = useState('Undergraduate');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendingConfirm, setResendingConfirm] = useState(false);
  const [verifyingEmailLink, setVerifyingEmailLink] = useState(
    queryMode === 'verifyEmail' && Boolean(oobCode)
  );
  const [needsConfirmation, setNeedsConfirmation] = useState(
    Boolean(location.state?.verificationRequired)
  );
  const [resendNeedsPassword, setResendNeedsPassword] = useState(false);
  const [existingAccountPrompt, setExistingAccountPrompt] = useState(false);
  const [error, setError] = useState(
    location.state?.verificationRequired
      ? 'Please verify your email address before accessing your dashboard.'
      : ''
  );
  const [successMsg, setSuccessMsg] = useState(
    isVerifiedRedirect
      ? 'Email verified successfully! You can now sign in with your email and password.'
      : location.state?.passwordResetSuccess
        ? 'Your password has been updated successfully. Please sign in with your new password.'
        : ''
  );
  const submitLockRef = useRef(false);
  const processedOobRef = useRef('');

  useEffect(() => {
    if (queryMode === 'resetPassword' && oobCode) {
      setMode('recovery');
    }
  }, [queryMode, oobCode]);

  useEffect(() => {
    if (queryMode !== 'verifyEmail' || !oobCode || processedOobRef.current === oobCode) {
      return;
    }
    processedOobRef.current = oobCode;
    let active = true;
    setVerifyingEmailLink(true);
    setError('');
    setSuccessMsg('');

    verifyEmailLink(oobCode)
      .then(() => {
        if (!active) return;
        setMode('login');
        setNeedsConfirmation(false);
        setSuccessMsg(
          'Email verified successfully! You can now sign in to your TECHNEST account.'
        );
      })
      .catch((err) => {
        if (!active) return;
        setMode('login');
        setNeedsConfirmation(true);
        setError(
          err?.message ||
            'This verification link has expired or is invalid. Please request a new verification email.'
        );
      })
      .finally(() => {
        if (active) setVerifyingEmailLink(false);
      });

    return () => {
      active = false;
    };
  }, [queryMode, oobCode, verifyEmailLink]);

  if (!loading && user && user.emailVerified && mode !== 'recovery') {
    return <Navigate to={redirectTarget} replace />;
  }

  const switchMode = (nextMode) => {
    if (isSubmitting) return;
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
    setNeedsConfirmation(false);
    setResendNeedsPassword(false);
    setExistingAccountPrompt(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) {
      return;
    }

    setError('');
    setSuccessMsg('');
    setNeedsConfirmation(false);
    setExistingAccountPrompt(false);

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError('Please enter your registered email address.');
        return;
      }
      submitLockRef.current = true;
      setIsSubmitting(true);
      try {
        await requestPasswordReset(email, '/reset-password');
        setSuccessMsg(
          `Password reset link sent to ${email.trim()}. Check your inbox (and spam folder) to choose a new password.`
        );
      } catch (err) {
        setError(err.message || 'Unable to send password reset email.');
      } finally {
        submitLockRef.current = false;
        setIsSubmitting(false);
      }
      return;
    }

    if (mode === 'recovery') {
      if (!password || password.length < 6) {
        setError('Please choose a stronger password.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      submitLockRef.current = true;
      setIsSubmitting(true);
      try {
        await completePasswordRecovery(password, oobCode);
        setSuccessMsg('Password updated! You can now sign in with your new password.');
        setPassword('');
        setConfirmPassword('');
        setMode('login');
      } catch (err) {
        setError(err.message || 'Unable to reset password.');
      } finally {
        submitLockRef.current = false;
        setIsSubmitting(false);
      }
      return;
    }

    if (mode === 'resend') {
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
      if (resendNeedsPassword && !password) {
        setError('Please enter your account password to resend your verification email.');
        return;
      }
      submitLockRef.current = true;
      setIsSubmitting(true);
      try {
        const res = await resendConfirmationEmail({
          email: email.trim(),
          password: resendNeedsPassword ? password : '',
          redirectPath: '/login?verified=1',
        });
        setNeedsConfirmation(false);
        setResendNeedsPassword(false);
        setSuccessMsg(
          res?.message ||
            'If an unverified account exists for this email address, a verification email has been sent. Please check your inbox and spam folder.'
        );
      } catch (err) {
        if (err?.code === 'resend/password-required') {
          setResendNeedsPassword(true);
        }
        setError(err.message || 'Unable to resend verification email.');
      } finally {
        submitLockRef.current = false;
        setIsSubmitting(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Please choose a stronger password.');
        return;
      }
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        await signInUser(email, password);
        navigate(redirectTarget, { replace: true });
      } else {
        const result = await signUpUser({ fullName, email, password, phone, academicLevel });
        setMode('login');
        setPassword('');
        setConfirmPassword('');
        if (result?.emailVerificationSent) {
          setNeedsConfirmation(false);
          setSuccessMsg(
            `Account created! We sent a verification link to ${email.trim()}. Please check your inbox (and spam folder) to verify your email address, then sign in.`
          );
        } else {
          setNeedsConfirmation(true);
          setError(
            result?.verificationWarning ||
              'Account created, but the verification email could not be sent right now. Please try Resend Verification Email below.'
          );
        }
      }
    } catch (err) {
      const code = err?.code || '';
      const msgLower = (err?.message || '').toLowerCase();
      if (code === 'auth/email-already-in-use') {
        setExistingAccountPrompt(true);
      }
      if (
        code === 'auth/email-not-verified' ||
        code === 'email_not_confirmed' ||
        msgLower.includes('email not confirmed') ||
        msgLower.includes('not verified')
      ) {
        setNeedsConfirmation(true);
      }
      setError(err.message || 'Unable to complete your request right now. Please try again later.');
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!email.trim()) {
      switchMode('resend');
      return;
    }
    setResendingConfirm(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await resendConfirmationEmail({
        email: email.trim(),
        password,
        redirectPath: '/login?verified=1',
      });
      setNeedsConfirmation(false);
      setSuccessMsg(
        res?.message ||
          `Verification email sent to ${email.trim()}. Check your inbox (and spam folder) to verify.`
      );
    } catch (err) {
      if (err?.code === 'resend/password-required') {
        setMode('resend');
        setResendNeedsPassword(true);
      }
      setError(err.message || 'Unable to resend verification email.');
    } finally {
      setResendingConfirm(false);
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
            {mode === 'login'
              ? 'User Sign In'
              : mode === 'register'
                ? 'Create TECHNEST Account'
                : mode === 'forgot'
                  ? 'Reset Account Password'
                  : mode === 'resend'
                    ? 'Resend Verification Email'
                    : 'Set New Password'}
          </h1>
          <p className="mt-1.5 text-xs text-slate-400">
            {mode === 'forgot'
              ? 'Enter your email address to receive a Firebase password reset link.'
              : mode === 'resend'
                ? 'Request a fresh email verification link to activate your account.'
                : mode === 'recovery'
                  ? 'Enter and confirm your new account password.'
                  : 'Access your AI chat history, saved documents, and downloads.'}
          </p>
        </div>

        {(mode === 'login' || mode === 'register') && (
          <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-[#040914] p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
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
              onClick={() => switchMode('register')}
              className={`rounded-lg py-2 font-heading text-xs font-semibold transition ${
                mode === 'register'
                  ? 'bg-cyan-500/20 text-cyan-200'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Register
            </button>
          </div>
        )}

        {!isUserBackendConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-100">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Configure your Firebase Web App credentials (
              <code className="text-cyan-300">VITE_FIREBASE_API_KEY</code>,{' '}
              <code className="text-cyan-300">VITE_FIREBASE_AUTH_DOMAIN</code>,{' '}
              <code className="text-cyan-300">VITE_FIREBASE_PROJECT_ID</code>,{' '}
              <code className="text-cyan-300">VITE_FIREBASE_APP_ID</code>) in{' '}
              <code className="text-cyan-300">.env</code> to enable Firebase user registration and
              login.
            </span>
          </div>
        )}

        {verifyingEmailLink && (
          <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-cyan-500/35 bg-cyan-500/10 p-3.5 text-xs text-cyan-100">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cyan-300" />
            <span>Verifying your email address...</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-rose-500/45 bg-rose-500/10 p-3.5 text-xs text-rose-200"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
            {existingAccountPrompt && (
              <div className="mt-2.5 pl-6">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Go to Sign In</span>
                </button>
              </div>
            )}
            {needsConfirmation && (
              <div className="mt-2.5 pl-6">
                <button
                  type="button"
                  disabled={resendingConfirm}
                  onClick={handleResendConfirmation}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-60"
                >
                  {resendingConfirm ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Mail className="h-3.5 w-3.5" />
                  )}
                  <span>{resendingConfirm ? 'Sending...' : 'Resend Verification Email'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {successMsg && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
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

          {(mode === 'login' || mode === 'register' || mode === 'forgot' || mode === 'resend') && (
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
          )}

          {(mode === 'login' ||
            mode === 'register' ||
            mode === 'recovery' ||
            (mode === 'resend' && resendNeedsPassword)) && (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                {mode === 'recovery' ? 'New Password *' : 'Password *'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="input-futuristic pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:text-cyan-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'recovery' && (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Confirm New Password *
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="input-futuristic"
              />
            </div>
          )}

          <button type="submit" disabled={isSubmitting} className="neon-button w-full">
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === 'login' ? (
              <LogIn className="h-4 w-4" />
            ) : mode === 'register' ? (
              <UserPlus className="h-4 w-4" />
            ) : mode === 'resend' ? (
              <Mail className="h-4 w-4" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            <span>
              {isSubmitting
                ? mode === 'register'
                  ? 'Creating Account...'
                  : mode === 'login'
                    ? 'Signing In...'
                    : mode === 'forgot' || mode === 'resend'
                      ? 'Sending Email...'
                      : 'Updating Password...'
                : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : mode === 'forgot'
                      ? 'Send Password Reset Email'
                      : mode === 'resend'
                        ? 'Send Verification Email'
                        : 'Update Password'}
            </span>
          </button>

          {mode === 'login' && (
            <div className="flex flex-col items-center gap-2 text-center">
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="text-xs font-medium text-cyan-300 hover:text-white"
              >
                Forgot Password? Reset via Email
              </button>
              <button
                type="button"
                onClick={() => switchMode('resend')}
                className="text-xs font-medium text-slate-400 hover:text-cyan-300"
              >
                Resend Verification Email
              </button>
            </div>
          )}

          {(mode === 'forgot' || mode === 'recovery' || mode === 'resend') && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-xs font-medium text-cyan-300 hover:text-white"
              >
                Back to Sign In
              </button>
            </div>
          )}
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
