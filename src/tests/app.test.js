import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import contactHandler from '../../api/contact';
import resendVerificationHandler from '../../api/auth-resend-verification';
import authLogHandler from '../../api/auth-log';
import aiGatewayHandler from '../../api/ai-gateway';
import orderNotificationHandler from '../../api/order-notification';
import ProjectOrderSuccessCard from '../components/ProjectOrderSuccessCard';
import AdminLoginPage from '../pages/admin/AdminLoginPage';
import AuthPage from '../pages/AuthPage';
import ResetPasswordPage from '../pages/ResetPasswordPage';
import ContactPage from '../pages/ContactPage';
import ProtectedAdminRoute from '../components/ProtectedAdminRoute';
import {
  PRODUCTION_RESET_PASSWORD_URL,
  getPasswordRecoveryRedirectUrl,
  resolveAuthOrigin,
} from '../utils/authRedirect';
import {
  parseSupabaseRecoveryParams,
  resetPasswordForEmail,
  updateUser,
} from '../services/supabaseAuthRecovery';
import {
  AUTHORIZED_ADMIN_EMAIL,
  AuthProvider,
  executeSingleRegistration,
  formatFirebaseAuthError,
  isAuthorizedAdminToken,
} from '../context/AuthContext';
import { firebaseConfig, isFirebaseConfigured, functionsBaseUrl } from '../firebase';
import { INITIAL_PROJECTS, INITIAL_POSTERS } from '../data/initialCatalog';
import { SERVICES_LIST, BRAND_CONFIG } from '../config/siteConfig';
import {
  OFFICIAL_CONTACT,
  buildMailtoHref,
  buildWhatsAppHref,
  buildWhatsAppMessage,
} from '../config/contactConfig';
import {
  ORDER_STEPS,
  ORDER_PROJECT_OPTIONS,
  ORDER_STATUSES,
  mapIncomingToOrderProject,
} from '../config/orderOptions';
import { filterProjects, filterPosters } from '../utils/filtering';
import { getSeoMetaForPath } from '../utils/seo';
import {
  validateOrderStep,
  validateOrderForm,
  validateOrderFile,
  validateAdminLogin,
  validateAdminResetEmail,
  validateNewPasswordPair,
  formatAdminAuthError,
  generateOrderCode,
  isValidMobileNumber,
  isValidOptionalHttpUrl,
} from '../utils/validation';

describe('TECHNEST Platform & Project Order Suite', () => {
  it('includes 30 non-concept catalog projects including all 8 custom software systems and 4 featured case studies', () => {
    expect(INITIAL_PROJECTS).toHaveLength(30);

    const requiredSystemsAndCaseStudies = [
      'Student Attendance Management System',
      'Student Management System',
      'Employee Management System',
      'Inventory Management System',
      'Billing Management System',
      'Hospital Management System',
      'Library Management System',
      'Fee Management System',
      'Responsive Product Pricing Cards',
      'Bakery Billing System',
      'AI Voice Assistant',
    ];
    const titles = INITIAL_PROJECTS.map((p) => p.title);
    for (const name of requiredSystemsAndCaseStudies) {
      expect(titles).toContain(name);
    }

    const featuredCaseStudies = INITIAL_PROJECTS.filter((p) => p.isCaseStudy);
    expect(featuredCaseStudies).toHaveLength(4);

    for (const project of INITIAL_PROJECTS) {
      expect(['Completed', 'Prototype', 'Demo Project']).toContain(project.status);
      expect(project.demo_url).toBe('');
      expect(project.github_url).toBe('');
    }
  });

  it('includes all 15 required digital services', () => {
    expect(SERVICES_LIST).toHaveLength(15);
    expect(SERVICES_LIST.map((s) => s.title)).toContain('AI Integration Services');
    expect(SERVICES_LIST.map((s) => s.title)).toContain('Domain Registration');
    expect(SERVICES_LIST.map((s) => s.title)).toContain('Web Hosting');
  });

  it('uses the unmodified official logo path', () => {
    expect(BRAND_CONFIG.logoPath).toBe('/images/technest-logo.jpg');
  });

  it('filters projects and posters accurately', () => {
    const bakery = filterProjects(INITIAL_PROJECTS, { search: 'Bakery Billing System' });
    expect(bakery).toHaveLength(1);
    expect(bakery[0].title).toBe('Bakery Billing System');

    const samplePosters = [
      { title: 'Brand Launch', description: 'Neon poster', category: 'Brand Campaign' },
      { title: 'Summit 2026', description: 'Event art', category: 'Tech Event' },
    ];
    expect(filterPosters(samplePosters, { category: 'Tech Event' })).toHaveLength(1);
    expect(filterPosters(samplePosters, { search: 'neon' })).toHaveLength(1);
  });

  it('validates 5-step Project Order form, 7 project options, 8 internal statuses, files, and order codes', () => {
    expect(ORDER_STEPS).toHaveLength(5);
    expect(ORDER_PROJECT_OPTIONS).toEqual([
      'Website Development',
      'E-commerce Website',
      'Student Attendance Management System',
      'Bakery Billing System',
      'Responsive Product Pricing Cards',
      'Custom Software',
      'Other Projects',
    ]);
    expect(ORDER_STATUSES).toEqual([
      'Pending',
      'Order Received',
      'Under Review',
      'Discussion Required',
      'Quotation Sent',
      'Payment Pending',
      'Project Confirmed',
      'In Progress',
      'Completed',
      'Cancelled',
    ]);

    expect(mapIncomingToOrderProject('Bakery Billing System')).toBe('Bakery Billing System');
    expect(mapIncomingToOrderProject('E-commerce Development')).toBe('E-commerce Website');

    expect(isValidMobileNumber('+91 9876543210')).toBe(true);
    expect(isValidMobileNumber('98765')).toBe(false);

    expect(isValidOptionalHttpUrl('')).toBe(true);
    expect(isValidOptionalHttpUrl('https://drive.google.com/file/d/abc123/view')).toBe(true);
    expect(isValidOptionalHttpUrl('javascript:alert(1)')).toBe(false);

    expect(validateOrderFile({ name: 'spec.pdf', size: 1024 }).valid).toBe(true);
    expect(validateOrderFile({ name: 'bad.exe', size: 1024 }).valid).toBe(false);
    expect(validateOrderFile({ name: 'huge.zip', size: 20 * 1024 * 1024 }).valid).toBe(false);

    const step1Invalid = validateOrderStep(1, {
      customer_name: '',
      whatsapp_number: '123',
      customer_email: 'not-email',
    });
    expect(step1Invalid.isValid).toBe(false);
    expect(step1Invalid.errors.customer_name).toBeTruthy();
    expect(step1Invalid.errors.whatsapp_number).toBeTruthy();
    expect(step1Invalid.errors.customer_email).toBeTruthy();

    const validFull = validateOrderForm({
      customer_name: 'Alex Morgan',
      whatsapp_number: '+91 9876543210',
      customer_email: 'alex@example.com',
      selected_project: 'Bakery Billing System',
      project_title: 'SweetCrust POS',
      project_description: 'Need daily bakery billing, GST invoices, and sales tracking.',
      reference_link: 'https://example.com',
      expected_budget: 'Standard Business Budget (Expectation Only)',
    });
    expect(validFull.isValid).toBe(true);

    const code = generateOrderCode(new Date('2026-12-12T10:00:00Z'));
    expect(code).toMatch(/^TN-ORD-20261212-[A-Z0-9]{4}$/);
  });

  it('configures exact official email technestdigitals1625@gmail.com, WhatsApp numbers, Instagram, and LinkedIn links', () => {
    expect(OFFICIAL_CONTACT.primaryEmail).toBe('technestdigitals1625@gmail.com');
    expect(OFFICIAL_CONTACT.emails.map((e) => e.address)).toEqual([
      'technestdigitals1625@gmail.com',
    ]);

    const mailto1 = buildMailtoHref(OFFICIAL_CONTACT.emails[0].address);
    expect(mailto1).toContain('mailto:technestdigitals1625@gmail.com?subject=');
    expect(decodeURIComponent(mailto1.split('subject=')[1])).toBe('TECHNEST – New Project Order');

    expect(OFFICIAL_CONTACT.whatsappNumbers.map((w) => w.digits)).toEqual([
      '918270430051',
      '916382626967',
    ]);

    const defaultMsg = buildWhatsAppMessage();
    expect(defaultMsg).toContain('Hello TECHNEST!');

    const projectHref = buildWhatsAppHref('918270430051', {
      projectName: 'Bakery Billing System',
    });
    expect(decodeURIComponent(projectHref)).toContain('Bakery Billing System');

    expect(OFFICIAL_CONTACT.socials.instagram.url).toBe(
      'https://www.instagram.com/technest_digital?knvt=cjQxNm9vMTM3ZXFw'
    );
    expect(OFFICIAL_CONTACT.socials.linkedin).toHaveLength(2);
  });

  it('renders ProjectOrderSuccessCard with required Thank You text, Order Received badge, and Back to Home link', () => {
    const html = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(ProjectOrderSuccessCard, {
          receipt: {
            orderCode: 'TN-ORD-20261212-AB12',
            selectedProject: 'Bakery Billing System',
            projectTitle: 'SweetCrust Billing',
            customerEmail: 'alex@example.com',
            submittedAt: '2026-12-12T07:15:00.000Z',
            adminEmailStatus: 'sent',
            customerEmailStatus: 'sent',
          },
          onReset: () => {},
        })
      )
    );

    expect(html).toContain('Order Received');
    expect(html).toContain('Thank You for Choosing TECHNEST! 💙');
    expect(html).toContain('Your project order has been received successfully.');
    expect(html).toContain('Your order confirmation has been queued for your email.');
    expect(html).toContain('Back to Home');
    expect(html).toContain('TN-ORD-20261212-AB12');
  });

  it('marks public routes indexable and keeps admin/account routes noindex', () => {
    expect(getSeoMetaForPath('/').robots).toBe('index, follow');
    expect(getSeoMetaForPath('/projects').robots).toBe('index, follow');
    expect(getSeoMetaForPath('/services').robots).toBe('index, follow');
    expect(getSeoMetaForPath('/ai-studio').robots).toBe('index, follow');
    expect(getSeoMetaForPath('/order-project').robots).toBe('index, follow');
    expect(getSeoMetaForPath('/admin/login').robots).toBe('noindex, nofollow');
    expect(getSeoMetaForPath('/admin/dashboard').robots).toBe('noindex, nofollow');
    expect(getSeoMetaForPath('/dashboard').robots).toBe('noindex, nofollow');
    expect(getSeoMetaForPath('/login').robots).toBe('noindex, nofollow');
  });

  it('includes all 10 uploaded project posters in INITIAL_POSTERS with valid image paths', () => {
    expect(INITIAL_POSTERS).toHaveLength(10);
    for (const poster of INITIAL_POSTERS) {
      expect(poster.image_url).toMatch(/^\/images\/posters\/[a-z0-9-]+\.jpg$/);
      expect(poster.downloadable).toBe(true);
    }
  });

  it('validates Admin Login, password reset inputs, and formats Supabase auth errors safely', () => {
    const empty = validateAdminLogin({ email: '', password: '' });
    expect(empty.isValid).toBe(false);
    expect(empty.errors.email).toBeTruthy();
    expect(empty.errors.password).toBeTruthy();

    const invalidEmail = validateAdminLogin({ email: 'not-an-email', password: 'secret-password' });
    expect(invalidEmail.isValid).toBe(false);
    expect(invalidEmail.errors.email).toBeTruthy();

    const shortPassword = validateAdminLogin({ email: 'admin@technest.com', password: '123' });
    expect(shortPassword.isValid).toBe(false);
    expect(shortPassword.errors.password).toBeTruthy();

    const valid = validateAdminLogin({ email: 'admin@technest.com', password: 'strongPassword1' });
    expect(valid.isValid).toBe(true);
    expect(valid.errors).toEqual({});

    expect(validateAdminResetEmail('')).toBeTruthy();
    expect(validateAdminResetEmail('bad-email')).toBeTruthy();
    expect(validateAdminResetEmail('admin@technest.com')).toBe('');

    const mismatch = validateNewPasswordPair({
      password: 'newStrongPassword1',
      confirmPassword: 'differentPassword1',
    });
    expect(mismatch.isValid).toBe(false);
    expect(mismatch.errors.confirmPassword).toBeTruthy();

    const matched = validateNewPasswordPair({
      password: 'newStrongPassword1',
      confirmPassword: 'newStrongPassword1',
    });
    expect(matched.isValid).toBe(true);

    expect(formatAdminAuthError({ code: 'auth/invalid-credential' })).toContain(
      'Incorrect admin email or password'
    );
    expect(formatAdminAuthError(new Error('Invalid login credentials'))).toContain(
      'Incorrect admin email or password'
    );
    expect(formatAdminAuthError({ code: 'email_not_confirmed', message: 'Email not confirmed' })).toContain(
      'has not been verified yet'
    );
    expect(formatAdminAuthError({ code: 'auth/too-many-requests' })).toContain(
      'Too many login attempts'
    );
    expect(formatAdminAuthError('Access denied: not in custom claims')).toContain('Access denied');

    expect(formatFirebaseAuthError({ code: 'auth/email-already-in-use' })).toBe(
      'This email is already registered. Please sign in.'
    );
    expect(formatFirebaseAuthError({ code: 'auth/too-many-requests' })).toBe(
      'Too many attempts. Please wait before trying again.'
    );
    expect(formatFirebaseAuthError({ code: 'auth/invalid-email' })).toBe(
      'Please enter a valid email address.'
    );
    expect(formatFirebaseAuthError({ code: 'auth/weak-password' })).toBe(
      'Please choose a stronger password.'
    );
    expect(formatFirebaseAuthError({ code: 'auth/quota-exceeded' })).toBe(
      'Email sending limit reached. Please try again later.'
    );
    // Technical Firebase details must never leak to normal users
    expect(
      formatFirebaseAuthError({ code: 'auth/internal-error', message: 'Firebase internal stack xyz' })
    ).not.toContain('internal stack');
  });

  it('enforces single account creation and single verification email with zero automatic retries', async () => {
    const signUpLockRef = { current: false };
    const emailVerifyLockRef = { current: false };
    const lastVerificationSentAtRef = { current: 0 };

    let createCalls = 0;
    let verifyCalls = 0;

    const firstAttempt = executeSingleRegistration({
      signUpLockRef,
      emailVerifyLockRef,
      lastVerificationSentAtRef,
      createAccount: async () => {
        createCalls += 1;
        await new Promise((r) => setTimeout(r, 15));
        return { user: { uid: 'u-1' } };
      },
      sendVerification: async () => {
        verifyCalls += 1;
      },
    });

    const duplicateAttempt = executeSingleRegistration({
      signUpLockRef,
      emailVerifyLockRef,
      lastVerificationSentAtRef,
      createAccount: async () => {
        createCalls += 1;
        return { user: { uid: 'u-2' } };
      },
      sendVerification: async () => {
        verifyCalls += 1;
      },
    });

    const [firstResult] = await Promise.all([firstAttempt, duplicateAttempt.catch((e) => e)]);
    expect(firstResult.emailVerificationSent).toBe(true);
    expect(createCalls).toBe(1);
    expect(verifyCalls).toBe(1);

    // Verify failed verification email does NOT auto-retry and shows friendly quota message
    let failedVerifyCalls = 0;
    const quotaRes = await executeSingleRegistration({
      signUpLockRef,
      emailVerifyLockRef,
      lastVerificationSentAtRef,
      createAccount: async () => ({ user: { uid: 'u-3' } }),
      sendVerification: async () => {
        failedVerifyCalls += 1;
        const err = new Error('Firebase: Quota exceeded (auth/quota-exceeded).');
        err.code = 'auth/quota-exceeded';
        throw err;
      },
    });
    expect(failedVerifyCalls).toBe(1);
    expect(quotaRes.emailVerificationSent).toBe(false);
    expect(quotaRes.verificationWarning).toBe(
      'Email sending limit reached. Please try again later.'
    );
  });

  it('renders dark-themed AdminLoginPage matching reference layout with logo, fields, Login Now, and Forgot Password reset', () => {
    const html = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(AuthProvider, null, createElement(AdminLoginPage))
      )
    );

    expect(html).toContain('/images/technest-logo.jpg');
    expect(html).toContain('Admin Login');
    expect(html).toContain('Enter your Admin Email Address and Password');
    expect(html).toContain('Admin Email Address');
    expect(html).toContain('Password');
    expect(html).toContain('Show password');
    expect(html).toContain('Login Now');
    expect(html).toContain('Forgot Password?');
    expect(html).toContain('Click to Reset');
    expect(html).toContain('bg-[#020409]');
  });

  it('initializes Firebase configuration module cleanly and blocks unauthenticated admin routes', () => {
    expect(firebaseConfig).toHaveProperty('apiKey');
    expect(firebaseConfig).toHaveProperty('authDomain');
    expect(firebaseConfig).toHaveProperty('projectId');
    expect(firebaseConfig).toHaveProperty('storageBucket');
    expect(firebaseConfig).toHaveProperty('messagingSenderId');
    expect(firebaseConfig).toHaveProperty('appId');
    expect(typeof isFirebaseConfigured).toBe('boolean');
    expect(typeof functionsBaseUrl).toBe('string');

    const protectedHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        { initialEntries: ['/admin/dashboard'] },
        createElement(
          AuthProvider,
          null,
          createElement(ProtectedAdminRoute, null, createElement('div', null, 'SECRET_DASHBOARD'))
        )
      )
    );
    expect(protectedHtml).not.toContain('SECRET_DASHBOARD');

    const html = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(AuthProvider, null, createElement(AuthPage, { defaultMode: 'login' }))
      )
    );

    expect(html).toContain('/images/technest-logo.jpg');
    expect(html).toContain('User Sign In');
    expect(html).toContain('Forgot Password? Reset via Email');
    expect(html).toContain('Resend Verification Email');
    expect(html).toContain('Sign In');
    expect(html).toContain('Register');

    const verifiedHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        { initialEntries: ['/login?verified=1'] },
        createElement(AuthProvider, null, createElement(AuthPage, { defaultMode: 'login' }))
      )
    );
    expect(verifiedHtml).toContain('Email verified successfully!');

    expect(formatFirebaseAuthError({ code: 'auth/email-not-verified' })).toContain(
      'not verified yet'
    );
    expect(formatFirebaseAuthError({ code: 'auth/unauthorized-continue-uri' })).toContain(
      'Authorized Domains'
    );
    expect(formatFirebaseAuthError({ code: 'auth/expired-action-code' })).toContain(
      'expired or is invalid'
    );
    expect(formatFirebaseAuthError({ code: 'auth/configuration-not-found' })).toContain(
      'not initialized yet'
    );
    expect(formatFirebaseAuthError({ code: 'auth/operation-not-allowed' })).toContain(
      'disabled in Firebase Authentication'
    );
  });

  it('validates /api/contact & /api/auth-resend-verification behavior without exposing secrets', async () => {
    const createMockRes = () => {
      const state = { statusCode: 200, body: null, headers: {} };
      return {
        state,
        setHeader(k, v) {
          state.headers[k] = v;
        },
        status(code) {
          state.statusCode = code;
          return this;
        },
        json(payload) {
          state.body = payload;
          return this;
        },
      };
    };

    // Method guard check
    const resMethod = createMockRes();
    await contactHandler({ method: 'GET', headers: {} }, resMethod);
    expect(resMethod.state.statusCode).toBe(405);

    // Invalid email rejected cleanly on /api/auth-resend-verification
    const resBadEmail = createMockRes();
    await resendVerificationHandler(
      { method: 'POST', headers: { 'x-forwarded-for': '127.0.0.10' }, body: { email: 'bad' } },
      resBadEmail
    );
    expect(resBadEmail.state.statusCode).toBe(400);

    // When RESEND_API_KEY / server admin creds are unset, returns honest 503 configured:false
    const resUnconfigured = createMockRes();
    await resendVerificationHandler(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '127.0.0.11' },
        body: { email: 'verify-test@example.com' },
      },
      resUnconfigured
    );
    expect(resUnconfigured.state.statusCode).toBe(503);
    expect(resUnconfigured.state.body.configured).toBe(false);

    // Verify contact handler preserves DB save and reports honest not_configured when RESEND_API_KEY is absent
    const origEnv = { ...process.env };
    const origFetch = globalThis.fetch;
    try {
      process.env.SUPABASE_URL = 'https://mock.supabase.co';
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-key';
      delete process.env.RESEND_API_KEY;

      let patchCalled = false;
      globalThis.fetch = vi.fn(async (url, opts) => {
        if (String(url).includes('submission_key=eq.') || String(url).includes('customer_email=eq.')) {
          return { ok: true, status: 200, json: async () => [] };
        }
        if (opts?.method === 'POST') {
          return {
            ok: true,
            status: 201,
            json: async () => [{ id: 'row-1', created_at: '2026-12-16T10:00:00Z' }],
          };
        }
        if (opts?.method === 'PATCH') {
          patchCalled = true;
          return { ok: true, status: 200, json: async () => ({}) };
        }
        return { ok: false, status: 500, json: async () => ({}) };
      });

      const resContact = createMockRes();
      await contactHandler(
        {
          method: 'POST',
          headers: { 'x-forwarded-for': '127.0.0.12' },
          body: {
            name: 'Test Visitor',
            email: 'visitor@example.com',
            phone: '+91 9876543210',
            service: 'Website Development',
            message: 'Testing Vercel contact API saving and honest email status.',
            submissionKey: 'test-key-123',
          },
        },
        resContact
      );
      expect(resContact.state.statusCode).toBe(200);
      expect(resContact.state.body.saved).toBe(true);
      expect(resContact.state.body.adminEmailStatus).toBe('not_configured');
      expect(patchCalled).toBe(true);
    } finally {
      process.env = origEnv;
      globalThis.fetch = origFetch;
    }

    // Verify /api/auth-log POST diagnostic logging & GET configuration probe
    const resLog = createMockRes();
    await authLogHandler(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '127.0.0.15' },
        body: { event: 'signup_failed', code: 'auth/configuration-not-found', firebaseConfigured: true },
      },
      resLog
    );
    expect(resLog.state.statusCode).toBe(200);
    expect(resLog.state.body.logged).toBe(true);
  });

  it('enforces strict admin authorization (authorized email + verified + custom claim) and Firestore security rules', () => {
    expect(AUTHORIZED_ADMIN_EMAIL).toBe('technestdigitals1625@gmail.com');

    // Authorized admin passes ONLY with verified email + admin custom claim
    expect(
      isAuthorizedAdminToken(
        { email: 'technestdigitals1625@gmail.com', emailVerified: true },
        { admin: true, role: 'admin' }
      )
    ).toBe(true);

    // Rejects unverified admin email
    expect(
      isAuthorizedAdminToken(
        { email: 'technestdigitals1625@gmail.com', emailVerified: false },
        { admin: true, role: 'admin' }
      )
    ).toBe(false);

    // Rejects authorized email without custom claim
    expect(
      isAuthorizedAdminToken(
        { email: 'technestdigitals1625@gmail.com', emailVerified: true },
        {}
      )
    ).toBe(false);

    // Rejects unauthorized email even if it holds custom claims
    expect(
      isAuthorizedAdminToken(
        { email: 'other@example.com', emailVerified: true },
        { admin: true, role: 'admin' }
      )
    ).toBe(false);

    // Verify Firestore rules protect admin data and block user self-escalation
    const rulesText = fs.readFileSync(path.resolve('firestore.rules'), 'utf8');
    expect(rulesText).toContain("request.auth.token.email == 'technestdigitals1625@gmail.com'");
    expect(rulesText).toContain('request.auth.token.email_verified == true');
    expect(rulesText).toContain("request.auth.token.admin == true || request.auth.token.role == 'admin'");
    expect(rulesText).toContain("!('role' in request.resource.data)");
    expect(rulesText).toContain("!('admin' in request.resource.data)");
  });

  it('resolves production password recovery redirect URL without localhost:3000 and updates Supabase recovery password', async () => {
    expect(PRODUCTION_RESET_PASSWORD_URL).toBe('https://technestdigital.vercel.app/reset-password');
    expect(
      getPasswordRecoveryRedirectUrl({
        isProd: true,
        explicitSiteUrl: '',
        windowOrigin: 'http://localhost:3000',
      })
    ).toBe('https://technestdigital.vercel.app/reset-password');

    expect(
      resolveAuthOrigin({
        isProd: false,
        explicitSiteUrl: '',
        windowOrigin: 'http://localhost:5174',
      })
    ).toBe('http://localhost:5174');

    expect(getSeoMetaForPath('/reset-password').robots).toBe('noindex, nofollow');

    const parsed = parseSupabaseRecoveryParams(
      '#access_token=sb-rec-token&refresh_token=sb-ref&type=recovery',
      ''
    );
    expect(parsed.type).toBe('recovery');
    expect(parsed.accessToken).toBe('sb-rec-token');

    const origFetch = globalThis.fetch;
    try {
      let calledUrl = '';
      let calledMethod = '';
      let calledBody = '';
      globalThis.fetch = vi.fn(async (url, opts) => {
        calledUrl = String(url);
        calledMethod = opts?.method || 'GET';
        calledBody = String(opts?.body || '');
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: 'user-1', email: 'member@example.com' }),
        };
      });

      const origUrl = import.meta.env.VITE_SUPABASE_URL;
      const origAnon = import.meta.env.VITE_SUPABASE_ANON_KEY;
      import.meta.env.VITE_SUPABASE_URL = 'https://mock.supabase.co';
      import.meta.env.VITE_SUPABASE_ANON_KEY = 'mock-anon';

      await resetPasswordForEmail('technestdigitals1625@gmail.com', {
        redirectTo: 'https://technestdigital.vercel.app/reset-password',
      });
      expect(calledUrl).toMatch(/\/auth\/v1\/recover$/);
      expect(calledMethod).toBe('POST');
      expect(JSON.parse(calledBody)).toEqual({
        email: 'technestdigitals1625@gmail.com',
        redirect_to: 'https://technestdigital.vercel.app/reset-password',
      });

      await updateUser({ password: 'NewStrongPassword1!' }, 'sb-rec-token');
      expect(calledUrl).toMatch(/\/auth\/v1\/user$/);
      expect(calledMethod).toBe('PUT');
      expect(JSON.parse(calledBody)).toEqual({ password: 'NewStrongPassword1!' });

      import.meta.env.VITE_SUPABASE_URL = origUrl;
      import.meta.env.VITE_SUPABASE_ANON_KEY = origAnon;
    } finally {
      globalThis.fetch = origFetch;
    }

    const resetHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        { initialEntries: ['/reset-password'] },
        createElement(AuthProvider, null, createElement(ResetPasswordPage))
      )
    );
    expect(resetHtml).toContain('Reset Password');
    expect(resetHtml).toContain('/images/technest-logo.jpg');
  });

  it('handles /api/ai-gateway with Vercel GEMINI_API_KEY and reports honest not_configured when absent', async () => {
    const createMockRes = () => {
      const state = { statusCode: 200, body: null, headers: {} };
      return {
        state,
        setHeader(k, v) {
          state.headers[k] = v;
        },
        status(code) {
          state.statusCode = code;
          return this;
        },
        json(payload) {
          state.body = payload;
          return this;
        },
      };
    };

    const origEnv = { ...process.env };
    const origFetch = globalThis.fetch;
    try {
      delete process.env.GEMINI_API_KEY;
      delete process.env.OPENAI_API_KEY;

      const resMissing = createMockRes();
      await aiGatewayHandler(
        {
          method: 'POST',
          headers: { 'x-forwarded-for': '127.0.0.21' },
          body: { channel: 'voice-assistant', prompt: 'What services does TECHNEST offer?' },
        },
        resMissing
      );
      expect(resMissing.state.statusCode).toBe(200);
      expect(resMissing.state.body.configured).toBe(false);
      expect(resMissing.state.body.requiredCredentials).toContain('GEMINI_API_KEY or OPENAI_API_KEY');

      process.env.GEMINI_API_KEY = 'mock-gemini-key';
      globalThis.fetch = vi.fn(async (url) => {
        expect(String(url)).toContain('generativelanguage.googleapis.com');
        return {
          ok: true,
          status: 200,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: 'TECHNEST builds websites and AI tools.' }] } }],
            usageMetadata: { promptTokenCount: 12, candidatesTokenCount: 8 },
          }),
        };
      });

      const resGemini = createMockRes();
      await aiGatewayHandler(
        {
          method: 'POST',
          headers: { 'x-forwarded-for': '127.0.0.22' },
          body: {
            channel: 'voice-assistant',
            language: 'English',
            messages: [{ role: 'user', content: 'Tell me about TECHNEST.' }],
          },
        },
        resGemini
      );
      expect(resGemini.state.statusCode).toBe(200);
      expect(resGemini.state.body.configured).toBe(true);
      expect(resGemini.state.body.provider).toBe('Gemini');
      expect(resGemini.state.body.content).toBe('TECHNEST builds websites and AI tools.');
    } finally {
      process.env = origEnv;
      globalThis.fetch = origFetch;
    }
  });

  it('saves project orders via /api/order-notification and sends notification strictly to TECHNEST admin email', async () => {
    const createMockRes = () => {
      const state = { statusCode: 200, body: null, headers: {} };
      return {
        state,
        setHeader(k, v) {
          state.headers[k] = v;
        },
        status(code) {
          state.statusCode = code;
          return this;
        },
        json(payload) {
          state.body = payload;
          return this;
        },
      };
    };

    const origEnv = { ...process.env };
    const origFetch = globalThis.fetch;
    try {
      process.env.SUPABASE_URL = 'https://mock.supabase.co';
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-key';
      process.env.RESEND_API_KEY = 'mock-resend-key';

      let resendPayload = null;
      let dbPatchedStatus = '';

      globalThis.fetch = vi.fn(async (url, opts) => {
        const u = String(url);
        if (u.includes('order_code=eq.') && (opts?.method || 'GET') === 'GET') {
          return { ok: true, status: 200, json: async () => [] };
        }
        if (u.includes('/rest/v1/project_orders') && opts?.method === 'POST') {
          return {
            ok: true,
            status: 201,
            json: async () => [{ id: 'db-ord-1', created_at: '2026-12-17T04:30:00Z' }],
          };
        }
        if (u.includes('api.resend.com/emails')) {
          resendPayload = JSON.parse(String(opts.body));
          return { ok: true, status: 200, json: async () => ({ id: 'email-123' }) };
        }
        if (u.includes('/rest/v1/project_orders') && opts?.method === 'PATCH') {
          dbPatchedStatus = JSON.parse(String(opts.body)).admin_email_status;
          return { ok: true, status: 200, json: async () => ({}) };
        }
        return { ok: false, status: 500, json: async () => ({}) };
      });

      const resOrder = createMockRes();
      await orderNotificationHandler(
        {
          method: 'POST',
          headers: { 'x-forwarded-for': '127.0.0.31' },
          body: {
            orderCode: 'TN-ORD-20261217-TEST',
            mode: 'initial',
            order: {
              order_code: 'TN-ORD-20261217-TEST',
              customer_name: 'Priya Sharma',
              customer_email: 'priya@example.com',
              whatsapp_number: '+91 9876543210',
              selected_project: 'Website Development',
              project_title: 'Priya Boutique Store',
              project_description: 'Need modern responsive portfolio and inquiry form.',
              expected_budget: 'Standard Business Budget',
              created_at: '2026-12-17T04:30:00Z',
            },
          },
        },
        resOrder
      );

      expect(resOrder.state.statusCode).toBe(200);
      expect(resOrder.state.body.saved).toBe(true);
      expect(resOrder.state.body.adminEmailStatus).toBe('sent');
      expect(dbPatchedStatus).toBe('sent');
      expect(resendPayload.to).toEqual(['technestdigitals1625@gmail.com']);
      expect(resendPayload.to).not.toContain('priya@example.com');
      expect(resendPayload.reply_to).toBe('priya@example.com');
      expect(resendPayload.subject).toBe('New Project Order Received – TECHNEST');
      expect(resendPayload.html).toContain('TN-ORD-20261217-TEST');
      expect(resendPayload.html).toContain('Priya Sharma');
      expect(resendPayload.html).toContain('Standard Business Budget');
    } finally {
      process.env = origEnv;
      globalThis.fetch = origFetch;
    }
  });

  it('renders ContactPage without Reference ID generation or fields', () => {
    const html = renderToStaticMarkup(
      createElement(MemoryRouter, null, createElement(ContactPage))
    );

    expect(html).toContain('Get in Touch');
    expect(html).toContain('Send a Message');
    expect(html).toContain('Service Interested In');
    expect(html).not.toContain('Reference ID');
    expect(html).not.toContain('TN-ORD-');
  });
});
