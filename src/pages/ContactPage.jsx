import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import {
  OFFICIAL_CONTACT,
  buildMailtoHref,
  buildWhatsAppHref,
} from '../config/contactConfig';
import { submitContactMessage } from '../services/dataService';
import { isValidMobileNumber } from '../utils/validation';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CONTACT_SERVICE_OPTIONS = [
  'Website Development',
  'Custom Software Development',
  'UI/UX Design',
  'E-Commerce Website Development',
  'AI-Powered Solutions',
  'Website Maintenance',
  'Other',
];

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialServiceParam = searchParams.get('service') || '';
  const initialService = CONTACT_SERVICE_OPTIONS.includes(initialServiceParam)
    ? initialServiceParam
    : CONTACT_SERVICE_OPTIONS[0];

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    service: initialService,
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const isSubmittingRef = useRef(false);
  const submissionKeyRef = useRef('');

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!form.email.trim() || !EMAIL_PATTERN.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!isValidMobileNumber(form.phone)) {
      nextErrors.phone = 'Please enter a valid 10–15 digit phone or WhatsApp number.';
    }
    if (!form.service) {
      nextErrors.service = 'Please select a service.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please enter a brief message (at least 10 characters).';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingRef.current || submitting) return;

    setSubmitError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    isSubmittingRef.current = true;
    setSubmitting(true);
    if (!submissionKeyRef.current) {
      submissionKeyRef.current =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `contact-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }

    try {
      const result = await submitContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service: form.service,
        message: form.message.trim(),
        submissionKey: submissionKeyRef.current,
      });

      submissionKeyRef.current = '';
      setReceipt({
        submittedAt: result.submittedAt,
        adminEmailStatus: result.adminEmailStatus,
        emailReason: result.emailReason,
      });
      setForm({
        name: '',
        email: '',
        phone: '',
        service: CONTACT_SERVICE_OPTIONS[0],
        message: '',
      });
      setErrors({});
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please try again or reach us on WhatsApp.'
      );
    } finally {
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Contact TECHNEST"
        title="Get in Touch"
        subtitle="Have a website or software requirement in mind? Send us a message below or connect directly via email and WhatsApp."
      />

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left: Simple Contact Form */}
        <div className="lg:col-span-7">
          <div className="enterprise-surface rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-white">Send a Message</h2>
            <p className="mt-1 text-sm text-slate-400">
              All fields below help our team understand your request clearly.
            </p>

            {receipt ? (
              <div
                role="status"
                className="mt-6 space-y-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-sm text-emerald-100"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                  <div>
                    <p className="font-heading text-base font-bold text-white">
                      Thank you for contacting TECHNEST!
                    </p>
                    <p className="mt-1 text-slate-300">
                      Your message has been received and saved. Our team will reach out shortly.
                    </p>
                    {receipt.adminEmailStatus === 'sent' ? (
                      <p className="mt-2 text-xs text-emerald-200">
                        Email notification delivered to TECHNEST.
                      </p>
                    ) : (
                      receipt.emailReason && (
                        <p className="mt-2 text-xs text-amber-200">
                          Message saved, but email notification could not be sent yet:{' '}
                          {receipt.emailReason}
                        </p>
                      )
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="neon-outline-button py-2 text-xs"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-rose-500/45 bg-rose-500/10 p-4 text-sm text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="contact_name"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Name <span className="text-sky-400">*</span>
                  </label>
                  <input
                    id="contact_name"
                    type="text"
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Your full name"
                    className="input-futuristic"
                  />
                  {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact_email"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      Email Address <span className="text-sky-400">*</span>
                    </label>
                    <input
                      id="contact_email"
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="you@example.com"
                      className="input-futuristic"
                    />
                    {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="contact_phone"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      Phone Number <span className="text-sky-400">*</span>
                    </label>
                    <input
                      id="contact_phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+91 98765 43210"
                      className="input-futuristic"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact_service"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Service Interested In <span className="text-sky-400">*</span>
                  </label>
                  <select
                    id="contact_service"
                    value={form.service}
                    onChange={(e) => handleChange('service', e.target.value)}
                    className="input-futuristic"
                  >
                    {CONTACT_SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#050a16]">
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.service && (
                    <p className="mt-1 text-xs text-rose-400">{errors.service}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact_message"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Message <span className="text-sky-400">*</span>
                  </label>
                  <textarea
                    id="contact_message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    placeholder="Briefly describe what you need..."
                    className="input-futuristic"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-rose-400">{errors.message}</p>
                  )}
                </div>

                <button type="submit" disabled={submitting} className="neon-button w-full sm:w-auto">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Submit</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right: Configured Contact Information */}
        <div className="space-y-5 lg:col-span-5">
          <div className="enterprise-surface rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-white">Direct Contact</h2>
            <p className="mt-1 text-xs text-slate-400">
              Reach TECHNEST directly using our official channels below.
            </p>

            <div className="mt-5 space-y-4">
              {/* Official Email */}
              <div>
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-sky-400">
                  Email
                </p>
                <div className="space-y-2">
                  {OFFICIAL_CONTACT.emails.map((email) => (
                    <a
                      key={email.id}
                      href={buildMailtoHref(email.address)}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#040914] px-4 py-3 font-mono text-xs text-sky-200 transition hover:border-[#0088ff] hover:text-white"
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Mail className="h-4 w-4 shrink-0 text-sky-400" />
                        <span className="truncate">{email.label}</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>

              {/* WhatsApp */}
              <div>
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-emerald-300">
                  WhatsApp
                </p>
                <div className="space-y-2">
                  {OFFICIAL_CONTACT.whatsappNumbers.map((wa) => (
                    <a
                      key={wa.id}
                      href={buildWhatsAppHref(wa.digits)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/20 hover:text-white"
                    >
                      <span className="flex items-center gap-2.5">
                        <MessageCircle className="h-4 w-4 shrink-0 text-emerald-300" />
                        <span className="font-mono text-xs sm:text-sm">{wa.display}</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Location (rendered only if configured in contactConfig.js) */}
              {OFFICIAL_CONTACT.location && (
                <div>
                  <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-sky-400">
                    Location
                  </p>
                  <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-[#040914] px-4 py-3 text-sm text-slate-300">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                    <span>{OFFICIAL_CONTACT.location}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
