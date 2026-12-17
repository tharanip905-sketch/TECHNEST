import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  applyActionCode,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  getIdTokenResult,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updatePassword,
  updateProfile,
  verifyPasswordResetCode,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase';
import { getPasswordRecoveryRedirectUrl, resolveAuthOrigin } from '../utils/authRedirect';

export const AUTHORIZED_ADMIN_EMAIL = 'technestdigitals1625@gmail.com';

export function isAuthorizedAdminToken(fbUser, claims = {}) {
  const email = String(fbUser?.email || '')
    .trim()
    .toLowerCase();
  return Boolean(
    fbUser?.emailVerified &&
      email === AUTHORIZED_ADMIN_EMAIL &&
      (claims?.admin === true || claims?.role === 'admin')
  );
}

const AuthContext = createContext(null);

function normalizeFirebaseUser(fbUser) {
  if (!fbUser) return null;
  return {
    uid: fbUser.uid,
    id: fbUser.uid,
    email: fbUser.email || '',
    displayName: fbUser.displayName || '',
    emailVerified: Boolean(fbUser.emailVerified),
  };
}

export function formatFirebaseAuthError(err) {
  const code = String(err?.code || '').toLowerCase();
  const raw = String(err?.message || '').toLowerCase();

  if (code === 'auth/email-already-in-use' || raw.includes('email-already-in-use')) {
    return 'This email is already registered. Please sign in.';
  }
  if (
    code === 'auth/email-not-verified' ||
    code === 'email_not_confirmed' ||
    raw.includes('not verified')
  ) {
    return 'Your email address is not verified yet. Please check your inbox (and spam folder) for the verification link, or click "Resend Verification Email" below.';
  }
  if (code === 'auth/too-many-requests' || raw.includes('too-many-requests')) {
    return 'Too many attempts. Please wait before trying again.';
  }
  if (code === 'auth/quota-exceeded' || raw.includes('quota-exceeded')) {
    return 'Email sending limit reached. Please try again later.';
  }
  if (code === 'auth/invalid-email' || raw.includes('invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/weak-password' || raw.includes('weak-password')) {
    return 'Please choose a stronger password.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'Incorrect email address or password. Please check your credentials and try again.';
  }
  if (code === 'auth/user-disabled') {
    return 'This account has been disabled. Please contact TECHNEST support.';
  }
  if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') {
    return 'This action link has expired or is invalid. Please request a new email link.';
  }
  if (
    code === 'auth/unauthorized-continue-uri' ||
    code === 'auth/invalid-continue-uri'
  ) {
    return 'Verification redirect domain is not authorized yet in Firebase Authentication Authorized Domains.';
  }
  if (code === 'auth/network-request-failed' || raw.includes('network-request-failed')) {
    return 'Unable to connect right now. Please check your internet connection and try again.';
  }
  if (
    code === 'auth/configuration-not-found' ||
    raw.includes('configuration_not_found')
  ) {
    return 'Registration is temporarily unavailable because Firebase Authentication is not initialized yet for this project in Firebase Console.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-up is disabled in Firebase Authentication settings. Please enable Email/Password in Firebase Console.';
  }

  return 'Unable to complete your request right now. Please try again later.';
}

function reportAuthDiagnostic(event, err) {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  const code = String(err?.code || err?.message || 'unknown');
  fetch('/api/auth-log', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event,
      code,
      origin: window.location.origin,
      path: window.location.pathname,
      firebaseConfigured: isFirebaseConfigured,
    }),
  }).catch(() => {});
}

export async function executeSingleRegistration({
  signUpLockRef,
  emailVerifyLockRef,
  lastVerificationSentAtRef,
  createAccount,
  afterAccountCreated,
  sendVerification,
}) {
  if (signUpLockRef.current) {
    throw new Error('Registration is already in progress. Please wait.');
  }
  signUpLockRef.current = true;

  try {
    const cred = await createAccount();
    if (afterAccountCreated) {
      await afterAccountCreated(cred);
    }

    // Send exactly ONE verification email (never retry automatically on failure/rate limit)
    let emailVerificationSent = false;
    let verificationWarning = '';
    if (!emailVerifyLockRef.current) {
      emailVerifyLockRef.current = true;
      try {
        await sendVerification(cred);
        emailVerificationSent = true;
        if (lastVerificationSentAtRef) {
          lastVerificationSentAtRef.current = Date.now();
        }
      } catch (verifyErr) {
        verificationWarning = formatFirebaseAuthError(verifyErr);
      } finally {
        emailVerifyLockRef.current = false;
      }
    }

    return {
      cred,
      emailVerificationSent,
      verificationWarning,
    };
  } finally {
    signUpLockRef.current = false;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [authError, setAuthError] = useState('');
  const signUpLockRef = useRef(false);
  const emailVerifyLockRef = useRef(false);
  const lastVerificationSentAtRef = useRef(0);

  const syncFirebaseSession = useCallback(async (fbUser, profileOverrides = null) => {
    if (!fbUser) {
      setUser(null);
      setIsAdmin(false);
      setUserProfile(null);
      return { admin: false, profile: null };
    }

    // Verify cryptographically signed Firebase Auth custom claims + explicitly authorized admin email
    let hasAdminClaim = false;
    try {
      const tokenResult = await getIdTokenResult(fbUser);
      hasAdminClaim = isAuthorizedAdminToken(fbUser, tokenResult.claims);
    } catch {
      hasAdminClaim = false;
    }

    setUser(normalizeFirebaseUser(fbUser));
    setIsAdmin(hasAdminClaim);

    const fallbackProfile = {
      user_id: fbUser.uid,
      full_name: profileOverrides?.full_name ?? fbUser.displayName ?? '',
      email: fbUser.email || '',
      phone: profileOverrides?.phone ?? '',
      academic_level: profileOverrides?.academic_level ?? 'Undergraduate',
      theme_preference: profileOverrides?.theme_preference ?? 'dark',
      is_active: true,
    };

    if (!db) {
      setUserProfile(fallbackProfile);
      return { admin: hasAdminClaim, profile: fallbackProfile };
    }

    try {
      const ref = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(ref);
      if (snap.exists() && !profileOverrides) {
        const resolved = { ...fallbackProfile, ...snap.data(), user_id: fbUser.uid };
        setUserProfile(resolved);
        return { admin: hasAdminClaim, profile: resolved };
      }

      const payload = {
        ...fallbackProfile,
        ...(snap.exists() ? snap.data() : {}),
        ...(profileOverrides || {}),
        user_id: fbUser.uid,
        email: fbUser.email || '',
        updated_at: new Date().toISOString(),
        updated_at_ts: serverTimestamp(),
        ...(snap.exists()
          ? {}
          : { created_at: new Date().toISOString(), created_at_ts: serverTimestamp() }),
      };
      await setDoc(ref, payload, { merge: true });
      setUserProfile(payload);
      return { admin: hasAdminClaim, profile: payload };
    } catch {
      setUserProfile(fallbackProfile);
      return { admin: hasAdminClaim, profile: fallbackProfile };
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setUser(null);
      setIsAdmin(false);
      setUserProfile(null);
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      await syncFirebaseSession(fbUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [syncFirebaseSession]);

  const getActionContinueUrl = (redirectPath = '/login?verified=1') => {
    const publicSite = (
      import.meta.env.VITE_PUBLIC_SITE_URL ||
      import.meta.env.VITE_SITE_URL ||
      ''
    )
      .trim()
      .replace(/\/+$/, '');
    const origin = import.meta.env.PROD
      ? resolveAuthOrigin({ isProd: true, explicitSiteUrl: publicSite })
      : publicSite ||
        (typeof window !== 'undefined' &&
        (window.location.hostname === 'technest-b9926.firebaseapp.com' ||
          window.location.hostname === 'technest-b9926.web.app')
          ? window.location.origin
          : '');
    if (!origin) return undefined;
    const normalizedPath = redirectPath.startsWith('/') ? redirectPath : `/${redirectPath}`;
    return `${origin}${normalizedPath}`;
  };

  const getPersistedVerifyTimestamp = () => {
    let storedTs = 0;
    try {
      storedTs = Number(sessionStorage.getItem('technest_last_verify_sent_at') || 0) || 0;
    } catch {
      storedTs = 0;
    }
    return Math.max(lastVerificationSentAtRef.current, storedTs);
  };

  const markVerifyEmailSent = () => {
    const now = Date.now();
    lastVerificationSentAtRef.current = now;
    try {
      sessionStorage.setItem('technest_last_verify_sent_at', String(now));
    } catch {
      // ignore storage quota errors
    }
  };

  // Send strictly ONE verification email request (never automatically retry failed email requests).
  const sendSingleVerificationEmail = async (fbUser, redirectPath = '/login?verified=1') => {
    const continueUrl = getActionContinueUrl(redirectPath);
    if (!continueUrl) {
      return sendEmailVerification(fbUser);
    }
    return sendEmailVerification(fbUser, {
      url: continueUrl,
      handleCodeInApp: false,
    });
  };

  // --------------------------------------------------------------------------
  // User Registration, Login, Verification & Profile Management (Firebase)
  // --------------------------------------------------------------------------
  const signUpUser = async ({
    fullName,
    email,
    password,
    phone = '',
    academicLevel = 'Undergraduate',
  }) => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      const cfgErr = new Error(
        'Registration service is not configured yet (missing VITE_FIREBASE_* environment variables).'
      );
      reportAuthDiagnostic('signup_missing_firebase_env', cfgErr);
      throw cfgErr;
    }

    try {
      const { cred, emailVerificationSent, verificationWarning } =
        await executeSingleRegistration({
          signUpLockRef,
          emailVerifyLockRef,
          lastVerificationSentAtRef,
          createAccount: () =>
            createUserWithEmailAndPassword(auth, email.trim(), password),
          afterAccountCreated: async (userCred) => {
            if (fullName.trim()) {
              await updateProfile(userCred.user, { displayName: fullName.trim() });
            }
            await syncFirebaseSession(userCred.user, {
              full_name: fullName.trim(),
              phone: phone.trim(),
              academic_level: academicLevel,
              theme_preference: 'dark',
            });
          },
          sendVerification: (userCred) =>
            sendSingleVerificationEmail(userCred.user, '/login?verified=1'),
        });

      if (emailVerificationSent) {
        markVerifyEmailSent();
      }

      const normalizedUser = normalizeFirebaseUser(cred.user);

      // Keep unverified users signed out until they click their verification link
      if (!cred.user.emailVerified) {
        await firebaseSignOut(auth).catch(() => {});
        setUser(null);
        setIsAdmin(false);
        setUserProfile(null);
      }

      if (!emailVerificationSent && verificationWarning) {
        reportAuthDiagnostic('signup_verification_warning', { message: verificationWarning });
      }

      return {
        user: normalizedUser,
        session: null,
        emailVerificationSent,
        verificationWarning,
      };
    } catch (err) {
      if (err?.message === 'Registration is already in progress. Please wait.') {
        throw err;
      }
      reportAuthDiagnostic('signup_failed', err);
      const friendly = new Error(formatFirebaseAuthError(err));
      friendly.code = err?.code;
      setAuthError(friendly.message);
      throw friendly;
    }
  };

  const signInUser = async (email, password) => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase Authentication is not configured yet. Add your VITE_FIREBASE_* keys to .env.'
      );
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await reload(cred.user).catch(() => {});

      if (!cred.user.emailVerified) {
        await firebaseSignOut(auth).catch(() => {});
        setUser(null);
        setIsAdmin(false);
        setUserProfile(null);
        const unverifiedErr = new Error(
          formatFirebaseAuthError({ code: 'auth/email-not-verified' })
        );
        unverifiedErr.code = 'auth/email-not-verified';
        throw unverifiedErr;
      }

      const { profile } = await syncFirebaseSession(cred.user);

      if (profile && profile.is_active === false) {
        await firebaseSignOut(auth).catch(() => {});
        const disabledErr = new Error(
          'This account has been deactivated by an administrator.'
        );
        disabledErr.code = 'account_disabled';
        throw disabledErr;
      }

      return normalizeFirebaseUser(cred.user);
    } catch (err) {
      if (err?.code === 'auth/email-not-verified' || err?.code === 'account_disabled') {
        setAuthError(err.message);
        throw err;
      }
      reportAuthDiagnostic('signin_failed', err);
      const friendly = new Error(formatFirebaseAuthError(err));
      friendly.code = err?.code;
      setAuthError(friendly.message);
      throw friendly;
    }
  };

  const updateUserProfile = async (updates) => {
    if (!user) {
      throw new Error('You must be signed in to update your profile.');
    }

    const nextFields = {
      user_id: user.uid,
      email: user.email || '',
      full_name: (updates.full_name || '').trim(),
      phone: (updates.phone || '').trim(),
      academic_level: updates.academic_level || 'Undergraduate',
      theme_preference: updates.theme_preference || 'dark',
      updated_at: new Date().toISOString(),
    };

    if (auth?.currentUser && nextFields.full_name !== auth.currentUser.displayName) {
      await updateProfile(auth.currentUser, { displayName: nextFields.full_name }).catch(() => {});
    }

    if (db) {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          ...nextFields,
          updated_at_ts: serverTimestamp(),
        },
        { merge: true }
      );
    }

    setUserProfile((prev) => ({ ...(prev || {}), ...nextFields }));
    return nextFields;
  };

  // --------------------------------------------------------------------------
  // Admin Authentication (Firebase Auth + Verified Custom Claims)
  // --------------------------------------------------------------------------
  const signInAdmin = async (email, password) => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase Authentication is not configured yet. Add your VITE_FIREBASE_* keys to .env.'
      );
    }

    const normalizedEmail = String(email || '')
      .trim()
      .toLowerCase();

    if (normalizedEmail !== AUTHORIZED_ADMIN_EMAIL) {
      const deniedErr = new Error(
        'Access denied: Only the explicitly authorized TECHNEST administrator account can access the Admin Portal.'
      );
      deniedErr.code = 'admin/unauthorized-email';
      setAuthError(deniedErr.message);
      throw deniedErr;
    }

    let cred;
    try {
      cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    } catch (err) {
      const friendly = new Error(formatFirebaseAuthError(err));
      friendly.code = err?.code;
      setAuthError(friendly.message);
      throw friendly;
    }

    await reload(cred.user).catch(() => {});

    // Force-refresh ID token so latest custom claims are retrieved from Firebase Auth
    const tokenResult = await getIdTokenResult(cred.user, true);
    const hasAdminClaim = Boolean(
      tokenResult.claims?.admin === true || tokenResult.claims?.role === 'admin'
    );

    if (!hasAdminClaim) {
      await firebaseSignOut(auth);
      setIsAdmin(false);
      const roleErr = new Error(
        'Access denied: This account does not have an authorized Firebase administrator custom claim.'
      );
      setAuthError(roleErr.message);
      throw roleErr;
    }

    if (!cred.user.emailVerified) {
      // Keep user unprivileged (`isAdmin = false`) so /admin/dashboard stays locked
      // while allowing one-click `Resend Verification Email`.
      setIsAdmin(false);
      const verifyErr = new Error(
        'Your admin email has not been verified yet. Click Resend Verification Email below or open the link in your inbox.'
      );
      verifyErr.code = 'email_not_confirmed';
      setAuthError(verifyErr.message);
      throw verifyErr;
    }

    await syncFirebaseSession(cred.user);
    return cred.user;
  };

  const verifyEmailLink = async (oobCode) => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Authentication service is not configured yet.');
    }
    if (!oobCode) {
      throw new Error('Missing verification code in URL.');
    }

    try {
      await applyActionCode(auth, oobCode);
      if (auth.currentUser) {
        await reload(auth.currentUser).catch(() => {});
        await syncFirebaseSession(auth.currentUser);
      }
      return { verified: true };
    } catch (err) {
      const friendly = new Error(formatFirebaseAuthError(err));
      friendly.code = err?.code;
      setAuthError(friendly.message);
      throw friendly;
    }
  };

  const verifyPasswordResetActionCode = async (oobCode) => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Authentication service is not configured yet.');
    }
    if (!oobCode) {
      throw new Error('Missing password reset code in URL.');
    }
    try {
      return await verifyPasswordResetCode(auth, oobCode);
    } catch (err) {
      const friendly = new Error(formatFirebaseAuthError(err));
      friendly.code = err?.code;
      setAuthError(friendly.message);
      throw friendly;
    }
  };

  const requestPasswordReset = async (email, redirectPath = '/reset-password') => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase Authentication is not configured yet. Add your VITE_FIREBASE_* keys to .env.'
      );
    }

    try {
      const url =
        redirectPath === '/reset-password'
          ? getPasswordRecoveryRedirectUrl()
          : getActionContinueUrl(redirectPath);
      await sendPasswordResetEmail(auth, email.trim(), url ? { url } : undefined);
    } catch (err) {
      reportAuthDiagnostic('password_reset_failed', err);
      const friendly = new Error(formatFirebaseAuthError(err));
      friendly.code = err?.code;
      setAuthError(friendly.message);
      throw friendly;
    }
  };

  const resendConfirmationEmail = async (emailOrOptions = '', legacyRedirectPath = '/login?verified=1') => {
    setAuthError('');
    const opts =
      typeof emailOrOptions === 'object' && emailOrOptions !== null
        ? emailOrOptions
        : { email: emailOrOptions, redirectPath: legacyRedirectPath };

    const targetEmail = String(opts.email || '').trim();
    const targetPassword = String(opts.password || '');
    const redirectPath = opts.redirectPath || '/login?verified=1';

    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase Authentication is not configured yet. Add your VITE_FIREBASE_* keys to .env.'
      );
    }
    if (emailVerifyLockRef.current) {
      throw new Error('A verification email request is already in progress. Please wait.');
    }

    const elapsedMs = Date.now() - getPersistedVerifyTimestamp();
    if (elapsedMs < 60_000) {
      const waitSec = Math.ceil((60_000 - elapsedMs) / 1000);
      throw new Error(
        `A verification email was already sent recently. Please check your inbox or wait ${waitSec}s before requesting another.`
      );
    }

    emailVerifyLockRef.current = true;
    try {
      // Case 1: User already has an active Firebase session (e.g. UserDashboard or unverified Admin session)
      if (auth.currentUser && (!targetEmail || auth.currentUser.email === targetEmail)) {
        await reload(auth.currentUser).catch(() => {});
        if (auth.currentUser.emailVerified) {
          await syncFirebaseSession(auth.currentUser);
          return {
            alreadyVerified: true,
            message: 'Your email address is already verified! You can sign in now.',
          };
        }
        await sendSingleVerificationEmail(auth.currentUser, redirectPath);
        markVerifyEmailSent();
        return {
          sent: true,
          message: `Verification email sent to ${auth.currentUser.email}. Check your inbox (and spam folder).`,
        };
      }

      // Case 2: Credentials provided (e.g. user clicked Resend immediately after blocked login)
      if (targetEmail && targetPassword) {
        const cred = await signInWithEmailAndPassword(auth, targetEmail, targetPassword);
        try {
          await reload(cred.user).catch(() => {});
          if (cred.user.emailVerified) {
            return {
              alreadyVerified: true,
              message: 'Your email address is already verified! Click Sign In again to continue.',
            };
          }
          await sendSingleVerificationEmail(cred.user, redirectPath);
          markVerifyEmailSent();
          return {
            sent: true,
            message: `Verification email sent to ${targetEmail}. Please check your inbox (and spam folder), then sign in.`,
          };
        } finally {
          await firebaseSignOut(auth).catch(() => {});
          setUser(null);
          setIsAdmin(false);
          setUserProfile(null);
        }
      }

      // Case 3: Email-only request -> server-side Vercel endpoint using Firebase Admin + Resend
      if (targetEmail) {
        const resp = await fetch('/api/auth-resend-verification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: targetEmail }),
        });
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data?.sent) {
          markVerifyEmailSent();
          return {
            sent: true,
            neutralPrivacyMessage: true,
            message:
              data.message ||
              'If an unverified account exists for this email address, a verification email has been sent. Please check your inbox and spam folder.',
          };
        }
        if (resp.status === 404 || resp.status === 503 || data?.configured === false) {
          const needPwdErr = new Error(
            'Enter your password to resend your Firebase verification email directly, or configure Resend + Firebase Admin on Vercel.'
          );
          needPwdErr.code = 'resend/password-required';
          throw needPwdErr;
        }
        throw new Error(data?.reason || 'Unable to resend verification email right now.');
      }

      throw new Error('Please enter your email address first.');
    } catch (err) {
      if (err?.code === 'resend/password-required') {
        throw err;
      }
      const code = String(err?.code || '').toLowerCase();
      // Preserve privacy: for generic wrong/missing credentials when resending without login,
      // don't expose account existence unless they explicitly typed a wrong password on sign-in.
      if (!targetPassword && (code === 'auth/user-not-found' || code === 'auth/invalid-credential')) {
        return {
          sent: true,
          neutralPrivacyMessage: true,
          message:
            'If an unverified account exists for this email address, a verification email has been sent. Please check your inbox and spam folder.',
        };
      }
      const friendly = new Error(
        err?.message && !err?.code ? err.message : formatFirebaseAuthError(err)
      );
      friendly.code = err?.code;
      setAuthError(friendly.message);
      throw friendly;
    } finally {
      emailVerifyLockRef.current = false;
    }
  };

  const completePasswordRecovery = async (newPassword, oobCode = '') => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase Authentication is not configured yet. Add your VITE_FIREBASE_* keys to .env.'
      );
    }

    try {
      if (oobCode) {
        await verifyPasswordResetCode(auth, oobCode);
        await confirmPasswordReset(auth, oobCode, newPassword);
        return { resetCompleted: true };
      }

      if (!auth.currentUser) {
        throw new Error('No active recovery session or reset code found.');
      }
      await updatePassword(auth.currentUser, newPassword);
      const tokenResult = await getIdTokenResult(auth.currentUser, true);
      setIsAdmin(isAuthorizedAdminToken(auth.currentUser, tokenResult.claims));
      return { resetCompleted: true };
    } catch (err) {
      const friendly = new Error(formatFirebaseAuthError(err));
      friendly.code = err?.code;
      setAuthError(friendly.message);
      throw friendly;
    }
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth) {
      await firebaseSignOut(auth).catch(() => {});
    }
    setUser(null);
    setIsAdmin(false);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        adminUser: isAdmin ? user : null,
        userProfile,
        isAdmin,
        loading,
        authError,
        passwordRecovery: false,
        isBackendConfigured: isFirebaseConfigured,
        isUserBackendConfigured: isFirebaseConfigured,
        isFirebaseConfigured,
        signUpUser,
        signInUser,
        signInAdmin,
        verifyEmailLink,
        verifyPasswordResetActionCode,
        requestPasswordReset,
        requestAdminPasswordReset: (email) => requestPasswordReset(email, '/admin/login'),
        completePasswordRecovery,
        resendConfirmationEmail,
        updateUserProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
