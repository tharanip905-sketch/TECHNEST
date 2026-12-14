import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  Pencil,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ORDER_BUDGET_OPTIONS,
  ORDER_DESIGN_PREFERENCES,
  ORDER_FEATURE_OPTIONS,
  ORDER_PROJECT_OPTIONS,
  ORDER_STEPS,
  mapIncomingToOrderProject,
} from '../config/orderOptions';
import { submitProjectOrder } from '../services/dataService';
import {
  generateOrderCode,
  validateOrderFile,
  validateOrderForm,
  validateOrderStep,
} from '../utils/validation';
import WhatsAppQuickButtons from './WhatsAppQuickButtons';
import ProjectOrderSuccessCard from './ProjectOrderSuccessCard';

function createInitialOrderValues(preselectedProject = '', refTitle = '') {
  return {
    customer_name: '',
    whatsapp_number: '',
    customer_email: '',
    selected_project: preselectedProject,
    project_title: refTitle,
    project_description: '',
    required_features: ['Responsive Mobile & Desktop Layout'],
    design_preference: ORDER_DESIGN_PREFERENCES[0],
    preferred_tech: '',
    reference_link: '',
    expected_budget: '',
    preferred_completion_date: '',
    additional_requirements: '',
    honeypot: '',
  };
}

export default function ProjectOrderForm() {
  const [searchParams] = useSearchParams();
  const rawIncoming =
    searchParams.get('project') ||
    searchParams.get('service') ||
    searchParams.get('website') ||
    searchParams.get('poster') ||
    '';

  const mappedProject = mapIncomingToOrderProject(rawIncoming);
  const prefilledTitle =
    rawIncoming && mappedProject && rawIncoming !== mappedProject ? rawIncoming : '';

  const [currentStep, setCurrentStep] = useState(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState(1);
  const [formValues, setFormValues] = useState(() =>
    createInitialOrderValues(mappedProject, prefilledTitle)
  );
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const isSubmittingRef = useRef(false);
  const pendingOrderCodeRef = useRef('');

  useEffect(() => {
    if (mappedProject || prefilledTitle) {
      setFormValues((prev) => ({
        ...prev,
        selected_project: mappedProject || prev.selected_project,
        project_title: prev.project_title || prefilledTitle,
      }));
    }
  }, [mappedProject, prefilledTitle]);

  const handleFieldChange = (name, value) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const toggleFeature = (feature) => {
    const exists = formValues.required_features.includes(feature);
    const updated = exists
      ? formValues.required_features.filter((f) => f !== feature)
      : [...formValues.required_features, feature];
    handleFieldChange('required_features', updated);
  };

  const handleFileAdd = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    for (const file of incoming) {
      const check = validateOrderFile(file);
      if (!check.valid) {
        setSubmitError(check.error);
        return;
      }
    }
    setSubmitError('');
    setAttachedFiles((prev) => [...prev, ...incoming]);
  };

  const handleFileRemove = (index) => {
    setAttachedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const goToStep = (targetStep) => {
    if (targetStep < 1 || targetStep > ORDER_STEPS.length) return;
    if (targetStep <= maxVisitedStep) {
      setFieldErrors({});
      setSubmitError('');
      setCurrentStep(targetStep);
    }
  };

  const handleNext = () => {
    setSubmitError('');
    const { isValid, errors } = validateOrderStep(currentStep, formValues);
    if (!isValid) {
      setFieldErrors(errors);
      return;
    }

    const nextStep = Math.min(ORDER_STEPS.length, currentStep + 1);
    setFieldErrors({});
    setCurrentStep(nextStep);
    setMaxVisitedStep((prev) => Math.max(prev, nextStep));
  };

  const handlePrevious = () => {
    setFieldErrors({});
    setSubmitError('');
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    if (isSubmittingRef.current || submitting) return;
    setSubmitError('');

    if (formValues.honeypot.trim()) {
      setSubmitError('Order submission blocked by spam check.');
      return;
    }

    const { isValid, errors } = validateOrderForm(formValues);
    if (!isValid) {
      setFieldErrors(errors);
      if (errors.customer_name || errors.whatsapp_number || errors.customer_email) setCurrentStep(1);
      else if (errors.selected_project) setCurrentStep(2);
      else if (errors.project_title || errors.project_description || errors.reference_link) {
        setCurrentStep(3);
      } else if (errors.expected_budget) {
        setCurrentStep(4);
      }
      return;
    }

    isSubmittingRef.current = true;
    setSubmitting(true);
    if (!pendingOrderCodeRef.current) {
      pendingOrderCodeRef.current = generateOrderCode();
    }

    try {
      const mergedAdditional = [
        formValues.design_preference ? `Design Preference: ${formValues.design_preference}` : '',
        (formValues.additional_requirements || '').trim(),
      ]
        .filter(Boolean)
        .join('\n');

      const result = await submitProjectOrder(
        {
          ...formValues,
          additional_requirements: mergedAdditional,
        },
        attachedFiles,
        pendingOrderCodeRef.current
      );
      pendingOrderCodeRef.current = '';
      setReceipt({
        ...result,
        selectedProject: formValues.selected_project,
        projectTitle: formValues.project_title,
        customerEmail: formValues.customer_email.trim(),
      });
      setFieldErrors({});
    } catch (err) {
      setSubmitError(err.message || 'Unable to save project order. Please try again.');
    } finally {
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    pendingOrderCodeRef.current = '';
    setReceipt(null);
    setCurrentStep(1);
    setMaxVisitedStep(1);
    setFormValues(createInitialOrderValues('', ''));
    setAttachedFiles([]);
    setFieldErrors({});
    setSubmitError('');
  };

  if (receipt) {
    return <ProjectOrderSuccessCard receipt={receipt} onReset={resetForm} />;
  }

  const progressPercent = Math.round((currentStep / ORDER_STEPS.length) * 100);
  const currentMeta = ORDER_STEPS[currentStep - 1];

  return (
    <div className="space-y-6">
      <form onSubmit={handleConfirmOrder} noValidate className="glass-panel rounded-3xl p-5 sm:p-8">
        {/* Progress Header */}
        <div className="border-b border-slate-800/80 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-400">
                Step {currentStep} of {ORDER_STEPS.length}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                {currentMeta.title}
              </h2>
            </div>
            <span className="rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 font-mono text-xs font-semibold text-cyan-200">
              {progressPercent}% Complete
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-900"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0077ff] via-[#00e5ff] to-purple-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-5 gap-1.5">
            {ORDER_STEPS.map((step) => {
              const isActive = step.id === currentStep;
              const isCompleted = step.id < currentStep;
              const isAccessible = step.id <= maxVisitedStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  disabled={!isAccessible}
                  onClick={() => goToStep(step.id)}
                  className={`flex flex-col items-center rounded-xl border px-1.5 py-2 text-center transition ${
                    isActive
                      ? 'border-cyan-400 bg-cyan-500/20 text-white shadow-neon'
                      : isCompleted
                        ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                        : isAccessible
                          ? 'border-slate-700 bg-slate-900/70 text-slate-300'
                          : 'cursor-not-allowed border-slate-900 bg-slate-950/60 text-slate-600'
                  }`}
                >
                  <span className="font-mono text-[11px] font-bold">
                    {isCompleted ? <Check className="mx-auto h-3.5 w-3.5" /> : step.id}
                  </span>
                  <span className="mt-0.5 hidden truncate font-heading text-[10px] sm:block">
                    {step.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/45 bg-rose-500/10 p-4 text-sm text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Hidden Honeypot */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={formValues.honeypot}
            onChange={(e) => handleFieldChange('honeypot', e.target.value)}
          />
        </div>

        {/* STEP 1: CUSTOMER INFORMATION */}
        {currentStep === 1 && (
          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor="customer_name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Full Name <span className="text-cyan-400">*</span>
              </label>
              <input
                id="customer_name"
                type="text"
                value={formValues.customer_name}
                onChange={(e) => handleFieldChange('customer_name', e.target.value)}
                placeholder="Enter your full name"
                className="input-futuristic"
              />
              {fieldErrors.customer_name && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.customer_name}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="whatsapp_number" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  WhatsApp Number <span className="text-cyan-400">*</span>
                </label>
                <input
                  id="whatsapp_number"
                  type="tel"
                  value={formValues.whatsapp_number}
                  onChange={(e) => handleFieldChange('whatsapp_number', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="input-futuristic"
                />
                {fieldErrors.whatsapp_number && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.whatsapp_number}</p>
                )}
              </div>

              <div>
                <label htmlFor="customer_email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Email Address <span className="text-cyan-400">*</span>
                </label>
                <input
                  id="customer_email"
                  type="email"
                  value={formValues.customer_email}
                  onChange={(e) => handleFieldChange('customer_email', e.target.value)}
                  placeholder="you@example.com"
                  className="input-futuristic"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Your order confirmation will be sent to this email.
                </p>
                {fieldErrors.customer_email && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.customer_email}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: SELECT PROJECT */}
        {currentStep === 2 && (
          <div className="mt-6 space-y-4">
            <p className="text-xs text-slate-300">
              Choose the project or digital solution you would like TECHNEST to build:
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {ORDER_PROJECT_OPTIONS.map((projectName) => {
                const selected = formValues.selected_project === projectName;
                return (
                  <button
                    key={projectName}
                    type="button"
                    onClick={() => handleFieldChange('selected_project', projectName)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition ${
                      selected
                        ? 'border-cyan-400 bg-cyan-500/20 text-white shadow-neon'
                        : 'border-slate-800 bg-[#040914] text-slate-300 hover:border-cyan-500/40 hover:text-white'
                    }`}
                  >
                    <span>{projectName}</span>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-cyan-300 bg-cyan-400 text-slate-950'
                          : 'border-slate-700 bg-slate-950'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
            {fieldErrors.selected_project && (
              <p className="text-xs text-rose-400">{fieldErrors.selected_project}</p>
            )}
          </div>
        )}

        {/* STEP 3: PROJECT REQUIREMENTS */}
        {currentStep === 3 && (
          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="project_title" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Project Title <span className="text-cyan-400">*</span>
              </label>
              <input
                id="project_title"
                type="text"
                value={formValues.project_title}
                onChange={(e) => handleFieldChange('project_title', e.target.value)}
                placeholder="e.g., FreshBite Bakery Billing Portal"
                className="input-futuristic"
              />
              {fieldErrors.project_title && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.project_title}</p>
              )}
            </div>

            <div>
              <label htmlFor="project_description" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Project Description <span className="text-cyan-400">*</span>
              </label>
              <textarea
                id="project_description"
                rows={4}
                value={formValues.project_description}
                onChange={(e) => handleFieldChange('project_description', e.target.value)}
                placeholder="Describe what your project needs to accomplish, key users, and workflow..."
                className="input-futuristic"
              />
              {fieldErrors.project_description && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.project_description}</p>
              )}
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Required Features
              </span>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {ORDER_FEATURE_OPTIONS.map((feature) => {
                  const checked = formValues.required_features.includes(feature);
                  return (
                    <button
                      key={feature}
                      type="button"
                      onClick={() => toggleFeature(feature)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                        checked
                          ? 'border-cyan-400 bg-cyan-500/15 text-white'
                          : 'border-slate-800 bg-[#040914] text-slate-300 hover:border-cyan-500/40'
                      }`}
                    >
                      <span>{feature}</span>
                      {checked && <Check className="h-3.5 w-3.5 shrink-0 text-cyan-300" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="design_preference" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Design Preference <span className="text-slate-500">(UI Aesthetic)</span>
              </label>
              <select
                id="design_preference"
                value={formValues.design_preference}
                onChange={(e) => handleFieldChange('design_preference', e.target.value)}
                className="input-futuristic"
              >
                {ORDER_DESIGN_PREFERENCES.map((pref) => (
                  <option key={pref} value={pref} className="bg-[#050a16]">
                    {pref}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="preferred_tech" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Preferred Technology <span className="text-slate-500">(Optional)</span>
                </label>
                <input
                  id="preferred_tech"
                  type="text"
                  value={formValues.preferred_tech}
                  onChange={(e) => handleFieldChange('preferred_tech', e.target.value)}
                  placeholder="e.g., React, Node.js, Supabase"
                  className="input-futuristic"
                />
              </div>

              <div>
                <label htmlFor="reference_link" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Reference Website / Project Link <span className="text-slate-500">(Optional)</span>
                </label>
                <input
                  id="reference_link"
                  type="url"
                  value={formValues.reference_link}
                  onChange={(e) => handleFieldChange('reference_link', e.target.value)}
                  placeholder="https://example.com"
                  className="input-futuristic"
                />
                {fieldErrors.reference_link && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.reference_link}</p>
                )}
              </div>
            </div>

            {/* Optional File Upload */}
            <div className="rounded-2xl border border-cyan-500/25 bg-[#040a16]/90 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-heading text-xs font-bold uppercase tracking-wider text-cyan-300">
                    File Upload (Optional)
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Logos, sketches, PDFs, DOCX, or specs (Max 10 MB per file).
                  </p>
                </div>
                <label className="neon-outline-button cursor-pointer py-2 text-xs">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Attach Files</span>
                  <input
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.webp,.svg,.pdf,.doc,.docx,.txt,.zip"
                    onChange={(e) => handleFileAdd(e.target.files)}
                    className="hidden"
                  />
                </label>
              </div>
              {attachedFiles.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {attachedFiles.map((file, idx) => (
                    <li
                      key={`${file.name}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                        <span className="truncate">{file.name}</span>
                        <span className="font-mono text-[10px] text-slate-400">
                          ({Math.max(1, Math.round(file.size / 1024))} KB)
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFileRemove(idx)}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: PROJECT PREFERENCES */}
        {currentStep === 4 && (
          <div className="mt-6 space-y-5">
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-100">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <p>
                Expected budget helps TECHNEST understand your target scope. Our team will send a
                tailored quotation after reviewing your project order.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="expected_budget" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Expected Budget <span className="text-cyan-400">*</span>
                </label>
                <select
                  id="expected_budget"
                  value={formValues.expected_budget}
                  onChange={(e) => handleFieldChange('expected_budget', e.target.value)}
                  className="input-futuristic"
                >
                  <option value="" className="bg-[#050a16]">
                    -- Select Expected Budget --
                  </option>
                  {ORDER_BUDGET_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#050a16]">
                      {opt}
                    </option>
                  ))}
                </select>
                {fieldErrors.expected_budget && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.expected_budget}</p>
                )}
              </div>

              <div>
                <label htmlFor="preferred_completion_date" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Preferred Completion Date <span className="text-slate-500">(Optional)</span>
                </label>
                <input
                  id="preferred_completion_date"
                  type="date"
                  value={formValues.preferred_completion_date}
                  onChange={(e) => handleFieldChange('preferred_completion_date', e.target.value)}
                  className="input-futuristic"
                />
              </div>
            </div>

            <div>
              <label htmlFor="additional_requirements" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Additional Requirements <span className="text-slate-500">(Optional)</span>
              </label>
              <textarea
                id="additional_requirements"
                rows={3}
                value={formValues.additional_requirements}
                onChange={(e) => handleFieldChange('additional_requirements', e.target.value)}
                placeholder="Any extra instructions, hosting preferences, or notes..."
                className="input-futuristic"
              />
            </div>
          </div>
        )}

        {/* STEP 5: REVIEW AND CONFIRM */}
        {currentStep === 5 && (
          <div className="mt-6 space-y-4 text-xs">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-cyan-500/20 bg-[#040914] p-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-heading font-bold text-cyan-300">1. Customer Info</span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="inline-flex items-center gap-1 text-cyan-200 hover:text-white"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                </div>
                <p className="mt-2 text-slate-200">{formValues.customer_name}</p>
                <p className="text-slate-300">WhatsApp: {formValues.whatsapp_number}</p>
                <p className="text-slate-300">Email: {formValues.customer_email}</p>
              </div>

              <div className="rounded-2xl border border-cyan-500/20 bg-[#040914] p-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-heading font-bold text-cyan-300">2. Selected Project</span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="inline-flex items-center gap-1 text-cyan-200 hover:text-white"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                </div>
                <p className="mt-2 font-semibold text-white">{formValues.selected_project}</p>
                <p className="text-slate-300">Title: {formValues.project_title}</p>
              </div>

              <div className="rounded-2xl border border-cyan-500/20 bg-[#040914] p-4 sm:col-span-2">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-heading font-bold text-cyan-300">3. Project Requirements</span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="inline-flex items-center gap-1 text-cyan-200 hover:text-white"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-slate-200">
                  {formValues.project_description}
                </p>
                {formValues.design_preference && (
                  <p className="mt-2 text-slate-300">
                    <strong>Design Preference:</strong> {formValues.design_preference}
                  </p>
                )}
                <p className="mt-2 text-slate-300">
                  <strong>Features:</strong>{' '}
                  {formValues.required_features.join(', ') || 'None selected'}
                </p>
                {formValues.preferred_tech && (
                  <p className="text-slate-300">
                    <strong>Preferred Tech:</strong> {formValues.preferred_tech}
                  </p>
                )}
                {formValues.reference_link && (
                  <p className="text-cyan-300">
                    <strong>Reference Link:</strong> {formValues.reference_link}
                  </p>
                )}
                <p className="text-slate-300">
                  <strong>Files Attached:</strong> {attachedFiles.length} file(s)
                </p>
              </div>

              <div className="rounded-2xl border border-cyan-500/20 bg-[#040914] p-4 sm:col-span-2">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-heading font-bold text-cyan-300">4. Project Preferences</span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(4)}
                    className="inline-flex items-center gap-1 text-cyan-200 hover:text-white"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                </div>
                <p className="mt-2 text-slate-200">
                  <strong>Expected Budget:</strong> {formValues.expected_budget}
                </p>
                <p className="text-slate-300">
                  <strong>Preferred Completion Date:</strong>{' '}
                  {formValues.preferred_completion_date || 'Flexible'}
                </p>
                {formValues.additional_requirements && (
                  <p className="mt-1 whitespace-pre-wrap text-slate-300">
                    <strong>Additional Notes:</strong> {formValues.additional_requirements}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step Navigation Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
          {currentStep > 1 ? (
            <button type="button" onClick={handlePrevious} className="neon-outline-button">
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>
          ) : (
            <span className="font-mono text-[11px] text-slate-500">
              Entered details are preserved across steps
            </span>
          )}

          {currentStep < ORDER_STEPS.length ? (
            <button type="button" onClick={handleNext} className="neon-button ml-auto">
              <span>Next Step</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button type="submit" disabled={submitting} className="neon-button ml-auto">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Confirming Project Order...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Confirm Project Order</span>
                </>
              )}
            </button>
          )}
        </div>
      </form>

      {/* Quick WhatsApp Integration */}
      <div className="glass-panel rounded-2xl p-5">
        <p className="font-mono text-xs uppercase tracking-wider text-emerald-300">
          Prefer Quick Chat? Contact TECHNEST on WhatsApp
        </p>
        <WhatsAppQuickButtons
          projectName={formValues.project_title || formValues.selected_project}
          className="mt-3"
        />
      </div>
    </div>
  );
}
