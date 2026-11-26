import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { siteConfig } from '../config';
import { captureAttribution } from '../utils/attribution';
import {
  INITIAL_FORM_VALUES,
  type InterestFormValues,
  type Step1ValidationErrors,
  buildSubmissionPayload,
  createSubmissionId,
  isHoneypotTriggered,
  submitInterest,
  validateEmail,
  validateFullName,
  validateStep1,
  validateWhatsApp,
} from '../utils/form';
import { trackEvent } from '../utils/tracking';
import { useRevealOnce } from '../utils/useReveal';

type StepNumber = 1 | 2 | 3;

export function InterestFormSection() {
  const [step, setStep] = useState<StepNumber>(1);
  const [values, setValues] = useState<InterestFormValues>(INITIAL_FORM_VALUES);
  const [errors, setErrors] = useState<Step1ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const fullNameRef = useRef<HTMLInputElement>(null);
  const whatsappRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const submissionIdRef = useRef<string>(createSubmissionId());
  const reveal = useRevealOnce<HTMLDivElement>(0.02);

  useEffect(() => {
    captureAttribution();
  }, []);

  const { fields } = siteConfig.interestForm;
  const totalSteps = siteConfig.interestForm.totalSteps;
  const progressRatio = step / totalSteps;

  function focusFirstInvalidField(stepErrors: Step1ValidationErrors) {
    if (stepErrors.fullName) {
      fullNameRef.current?.focus();
    } else if (stepErrors.whatsapp) {
      whatsappRef.current?.focus();
    } else if (stepErrors.email) {
      emailRef.current?.focus();
    }
  }

  function handleStep1Change(
    field: 'fullName' | 'whatsapp' | 'email',
    nextValue: string,
  ) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      const nextError =
        field === 'fullName'
          ? validateFullName(nextValue)
          : field === 'whatsapp'
            ? validateWhatsApp(nextValue)
            : validateEmail(nextValue);
      setErrors((prev) => ({ ...prev, [field]: nextError }));
    }
  }

  function scrollFormTop() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    document.getElementById('interest')?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  function handleNextStep() {
    if (step === 1) {
      const stepErrors = validateStep1(values);
      setErrors(stepErrors);
      if (Object.keys(stepErrors).length > 0) {
        focusFirstInvalidField(stepErrors);
        return;
      }
      trackEvent('form_step_change', { fromStep: 1, toStep: 2 });
      setStep(2);
      scrollFormTop();
      return;
    }

    if (step === 2) {
      trackEvent('form_step_change', { fromStep: 2, toStep: 3 });
      setStep(3);
      scrollFormTop();
    }
  }

  function handlePrevStep() {
    if (step === 2) {
      trackEvent('form_step_change', { fromStep: 2, toStep: 1 });
      setStep(1);
      scrollFormTop();
    } else if (step === 3) {
      trackEvent('form_step_change', { fromStep: 3, toStep: 2 });
      setStep(2);
      scrollFormTop();
    }
  }

  function toggleGoal(goal: string) {
    setValues((prev) => {
      const exists = prev.goals.includes(goal);
      return {
        ...prev,
        goals: exists
          ? prev.goals.filter((item) => item !== goal)
          : [...prev.goals, goal],
      };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (step < 3) {
      handleNextStep();
      return;
    }

    if (isSubmitting) {
      return;
    }

    const stepErrors = validateStep1(values);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      setStep(1);
      requestAnimationFrame(() => focusFirstInvalidField(stepErrors));
      return;
    }

    if (isHoneypotTriggered(values.honeypot)) {
      setIsSubmitted(true);
      return;
    }

    trackEvent('cta_click', { cta_location: 'submit-interest' });
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const payload = buildSubmissionPayload(values, {
        submissionId: submissionIdRef.current,
        useStoredAttribution: true,
        search: typeof window !== 'undefined' ? window.location.search : '',
        referrer: typeof document !== 'undefined' ? document.referrer : '',
        pageUrl: typeof window !== 'undefined' ? window.location.href : '',
      });

      await submitInterest(payload);
      trackEvent('generate_lead', {
        programme: 'PMBP',
        location_bucket: payload.location || 'unspecified',
        goals_count: payload.goals.length,
      });
      setIsSubmitted(true);
    } catch {
      setSubmitError(siteConfig.interestForm.errorBannerText);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="interest"
      aria-labelledby="interest-heading"
      className="px-2 sm:px-3 md:px-4 lg:px-5 pb-4 sm:pb-5 scroll-mt-24"
    >
      <div
        ref={reveal.ref}
        className="w-full rounded-[28px] sm:rounded-[36px] bg-surface-white border border-plum-border"
      >
        <div className="max-w-[1440px] min-[1920px]:max-w-[1680px] mx-auto px-6 md:px-10 lg:px-16 py-10 sm:py-14 lg:py-20">
          <div
            className={`max-w-[760px] mx-auto transition-[opacity,transform] duration-500 ease-out ${
              reveal.isVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-3'
            }`}
          >
            <h2
              id="interest-heading"
              className="font-display font-light text-[clamp(1.85rem,3.2vw,2.9rem)] leading-[1.12] tracking-[-0.015em] text-ink-plum text-balance"
            >
              {siteConfig.interestForm.heading}
            </h2>

            <p className="mt-4 text-[15px] sm:text-base leading-[1.65] text-near-black">
              {siteConfig.interestForm.supportingText}
            </p>

            {/* 3-step What happens next row */}
            <div className="mt-7 sm:mt-8 rounded-2xl border border-plum-border bg-blush p-4 sm:p-5">
              <p className="text-[11px] font-medium tracking-[0.08em] uppercase text-ink-plum">
                {siteConfig.interestForm.nextStepsTitle}
              </p>
              <ol className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5">
                {siteConfig.interestForm.nextSteps.map((item) => (
                  <li
                    key={item.step}
                    className="flex items-baseline gap-2 text-sm text-near-black leading-snug"
                  >
                    <span className="font-semibold tabular-nums shrink-0 text-berry">
                      {item.step}
                    </span>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ol>
            </div>

            {isSubmitted ? (
              <div
                role="status"
                aria-live="polite"
                data-testid="form-success"
                className="kws-step-enter mt-8 rounded-2xl border border-success/25 bg-success-bg p-6 sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-white border border-success/30 shrink-0 mt-0.5">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5 text-success"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12.5l4.5 4.5L19 7" className="kws-check-draw" />
                    </svg>
                  </span>
                  <p className="text-[15px] sm:text-base leading-[1.65] text-near-black">
                    {siteConfig.interestForm.successMessage}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-8 sm:mt-10">
                {/* Hidden honeypot field */}
                <div
                  aria-hidden="true"
                  className="absolute -left-[9999px] h-px w-px overflow-hidden opacity-0 pointer-events-none"
                >
                  <label htmlFor="kws-website-field">Website</label>
                  <input
                    id="kws-website-field"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.honeypot}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, honeypot: e.target.value }))
                    }
                  />
                </div>

                {/* Multi-step Progress Bar: berry on a blush track, eases over 300ms */}
                <div className="mb-7 sm:mb-8">
                  <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.08em] text-ink-plum mb-2.5">
                    <span data-testid="step-indicator" className="tabular-nums">
                      Step {step} of {totalSteps}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuemin={1}
                    aria-valuemax={totalSteps}
                    aria-valuenow={step}
                    aria-label={`Step ${step} of ${totalSteps}`}
                    className="h-2.5 w-full rounded-full bg-blush border border-plum-border overflow-hidden"
                  >
                    <div
                      className="h-full w-full rounded-full bg-berry origin-left transition-transform duration-300 ease-out"
                      style={{ transform: `scaleX(${progressRatio})` }}
                    />
                  </div>
                </div>

                {/* Step 1: Questions 1-3 (masked from Clarity session replay) */}
                {step === 1 && (
                  <div
                    key="step-1"
                    data-clarity-mask="true"
                    className="kws-step-enter space-y-5 sm:space-y-6"
                  >
                    <div>
                      <label
                        htmlFor="pmbp-full-name"
                        className="block text-sm sm:text-[15px] font-medium text-ink-plum mb-2"
                      >
                        1. {fields.fullName.label}{' '}
                        <span className="text-berry" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        ref={fullNameRef}
                        id="pmbp-full-name"
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        data-clarity-mask="true"
                        value={values.fullName}
                        onChange={(e) => handleStep1Change('fullName', e.target.value)}
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'pmbp-full-name-error' : undefined}
                        className={`w-full min-h-[48px] rounded-xl border bg-surface-white px-4 py-3 text-base text-near-black placeholder:text-body-muted focus:outline-none focus:ring-2 focus:ring-berry ${
                          errors.fullName
                            ? 'border-error bg-error-bg/40'
                            : 'border-plum-border-strong'
                        }`}
                      />
                      {errors.fullName && (
                        <p
                          id="pmbp-full-name-error"
                          role="alert"
                          data-clarity-mask="true"
                          className="mt-1.5 text-xs sm:text-sm text-error font-medium"
                        >
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="pmbp-whatsapp"
                        className="block text-sm sm:text-[15px] font-medium text-ink-plum mb-2"
                      >
                        2. {fields.whatsapp.label}{' '}
                        <span className="text-berry" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        ref={whatsappRef}
                        id="pmbp-whatsapp"
                        name="whatsapp"
                        type="tel"
                        inputMode="tel"
                        required
                        autoComplete="tel"
                        data-clarity-mask="true"
                        value={values.whatsapp}
                        onChange={(e) => handleStep1Change('whatsapp', e.target.value)}
                        aria-invalid={Boolean(errors.whatsapp)}
                        aria-describedby={errors.whatsapp ? 'pmbp-whatsapp-error' : undefined}
                        className={`w-full min-h-[48px] rounded-xl border bg-surface-white px-4 py-3 text-base text-near-black placeholder:text-body-muted focus:outline-none focus:ring-2 focus:ring-berry ${
                          errors.whatsapp
                            ? 'border-error bg-error-bg/40'
                            : 'border-plum-border-strong'
                        }`}
                      />
                      {errors.whatsapp && (
                        <p
                          id="pmbp-whatsapp-error"
                          role="alert"
                          data-clarity-mask="true"
                          className="mt-1.5 text-xs sm:text-sm text-error font-medium"
                        >
                          {errors.whatsapp}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="pmbp-email"
                        className="block text-sm sm:text-[15px] font-medium text-ink-plum mb-2"
                      >
                        3. {fields.email.label}{' '}
                        <span className="text-berry" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        ref={emailRef}
                        id="pmbp-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        required
                        autoComplete="email"
                        data-clarity-mask="true"
                        value={values.email}
                        onChange={(e) => handleStep1Change('email', e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'pmbp-email-error' : undefined}
                        className={`w-full min-h-[48px] rounded-xl border bg-surface-white px-4 py-3 text-base text-near-black placeholder:text-body-muted focus:outline-none focus:ring-2 focus:ring-berry ${
                          errors.email
                            ? 'border-error bg-error-bg/40'
                            : 'border-plum-border-strong'
                        }`}
                      />
                      {errors.email && (
                        <p
                          id="pmbp-email-error"
                          role="alert"
                          data-clarity-mask="true"
                          className="mt-1.5 text-xs sm:text-sm text-error font-medium"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 2: Questions 4-6 */}
                {step === 2 && (
                  <div key="step-2" className="kws-step-enter space-y-7 sm:space-y-8">
                    <fieldset>
                      <legend className="text-sm sm:text-[15px] font-medium text-ink-plum mb-3">
                        4. {fields.location.label}
                      </legend>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {fields.location.options.map((option) => {
                          const selected = values.location === option;
                          return (
                            <label
                              key={option}
                              className={`flex items-center justify-between gap-3 min-h-[48px] rounded-xl border px-4 py-3 text-sm font-medium cursor-pointer transition-colors duration-150 focus-within:ring-2 focus-within:ring-berry ${
                                selected
                                  ? 'kws-chip-selected border-berry bg-blush text-ink-plum'
                                  : 'border-plum-border-strong bg-surface-white text-near-black hover:border-berry'
                              }`}
                            >
                              <input
                                type="radio"
                                name="location"
                                value={option}
                                checked={selected}
                                onChange={() =>
                                  setValues((prev) => ({ ...prev, location: option }))
                                }
                                className="sr-only"
                              />
                              <span>{option}</span>
                              <span
                                aria-hidden="true"
                                className={`inline-flex h-5 w-5 items-center justify-center rounded-full border shrink-0 ${
                                  selected
                                    ? 'border-berry bg-surface-white text-berry'
                                    : 'border-plum-border-strong bg-surface-white'
                                }`}
                              >
                                {selected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <fieldset>
                      <legend className="text-sm sm:text-[15px] font-medium text-ink-plum mb-3">
                        5. {fields.status.label}
                      </legend>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {fields.status.options.map((option) => {
                          const selected = values.status === option;
                          return (
                            <label
                              key={option}
                              className={`flex items-center justify-between gap-3 min-h-[48px] rounded-xl border px-4 py-3 text-sm font-medium cursor-pointer transition-colors duration-150 focus-within:ring-2 focus-within:ring-berry ${
                                selected
                                  ? 'kws-chip-selected border-berry bg-blush text-ink-plum'
                                  : 'border-plum-border-strong bg-surface-white text-near-black hover:border-berry'
                              }`}
                            >
                              <input
                                type="radio"
                                name="status"
                                value={option}
                                checked={selected}
                                onChange={() =>
                                  setValues((prev) => ({ ...prev, status: option }))
                                }
                                className="sr-only"
                              />
                              <span>{option}</span>
                              <span
                                aria-hidden="true"
                                className={`inline-flex h-5 w-5 items-center justify-center rounded-full border shrink-0 ${
                                  selected
                                    ? 'border-berry bg-surface-white text-berry'
                                    : 'border-plum-border-strong bg-surface-white'
                                }`}
                              >
                                {selected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <fieldset>
                      <legend className="text-sm sm:text-[15px] font-medium text-ink-plum mb-3">
                        6. {fields.area.label}
                      </legend>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {fields.area.options.map((option) => {
                          const selected = values.area === option;
                          return (
                            <label
                              key={option}
                              className={`flex items-center justify-between gap-3 min-h-[48px] rounded-xl border px-4 py-3 text-sm font-medium cursor-pointer transition-colors duration-150 focus-within:ring-2 focus-within:ring-berry ${
                                selected
                                  ? 'kws-chip-selected border-berry bg-blush text-ink-plum'
                                  : 'border-plum-border-strong bg-surface-white text-near-black hover:border-berry'
                              }`}
                            >
                              <input
                                type="radio"
                                name="area"
                                value={option}
                                checked={selected}
                                onChange={() =>
                                  setValues((prev) => ({ ...prev, area: option }))
                                }
                                className="sr-only"
                              />
                              <span>{option}</span>
                              <span
                                aria-hidden="true"
                                className={`inline-flex h-5 w-5 items-center justify-center rounded-full border shrink-0 ${
                                  selected
                                    ? 'border-berry bg-surface-white text-berry'
                                    : 'border-plum-border-strong bg-surface-white'
                                }`}
                              >
                                {selected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  </div>
                )}

                {/* Step 3: Questions 7-8 */}
                {step === 3 && (
                  <div key="step-3" className="kws-step-enter space-y-7 sm:space-y-8">
                    <fieldset>
                      <legend className="text-sm sm:text-[15px] font-medium text-ink-plum mb-3">
                        7. {fields.goals.label}
                      </legend>
                      <div className="grid grid-cols-1 gap-2.5">
                        {fields.goals.options.map((option) => {
                          const checked = values.goals.includes(option);
                          return (
                            <label
                              key={option}
                              className={`flex items-center justify-between gap-3 min-h-[48px] rounded-xl border px-4 py-3 text-sm font-medium cursor-pointer transition-colors duration-150 focus-within:ring-2 focus-within:ring-berry ${
                                checked
                                  ? 'kws-chip-selected border-berry bg-blush text-ink-plum'
                                  : 'border-plum-border-strong bg-surface-white text-near-black hover:border-berry'
                              }`}
                            >
                              <input
                                type="checkbox"
                                name="goals"
                                value={option}
                                checked={checked}
                                onChange={() => toggleGoal(option)}
                                className="sr-only"
                              />
                              <span>{option}</span>
                              <span
                                aria-hidden="true"
                                className={`inline-flex h-5 w-5 items-center justify-center rounded-md border shrink-0 ${
                                  checked
                                    ? 'border-berry bg-surface-white text-berry'
                                    : 'border-plum-border-strong bg-surface-white'
                                }`}
                              >
                                {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <fieldset>
                      <legend className="text-sm sm:text-[15px] font-medium text-ink-plum mb-3">
                        8. {fields.readiness.label}
                      </legend>
                      <div className="grid grid-cols-1 gap-2.5">
                        {fields.readiness.options.map((option) => {
                          const selected = values.readiness === option;
                          return (
                            <label
                              key={option}
                              className={`flex items-center justify-between gap-3 min-h-[48px] rounded-xl border px-4 py-3 text-sm font-medium cursor-pointer transition-colors duration-150 focus-within:ring-2 focus-within:ring-berry ${
                                selected
                                  ? 'kws-chip-selected border-berry bg-blush text-ink-plum'
                                  : 'border-plum-border-strong bg-surface-white text-near-black hover:border-berry'
                              }`}
                            >
                              <input
                                type="radio"
                                name="readiness"
                                value={option}
                                checked={selected}
                                onChange={() =>
                                  setValues((prev) => ({ ...prev, readiness: option }))
                                }
                                className="sr-only"
                              />
                              <span>{option}</span>
                              <span
                                aria-hidden="true"
                                className={`inline-flex h-5 w-5 items-center justify-center rounded-full border shrink-0 ${
                                  selected
                                    ? 'border-berry bg-surface-white text-berry'
                                    : 'border-plum-border-strong bg-surface-white'
                                }`}
                              >
                                {selected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  </div>
                )}

                {submitError && (
                  <div
                    role="alert"
                    className="mt-6 rounded-xl border border-error/30 bg-error-bg px-4 py-3 text-sm text-error font-medium"
                  >
                    {submitError}
                  </div>
                )}

                {/* Navigation & Submit Controls */}
                <div className="mt-8 flex items-center justify-between gap-3">
                  {step > 1 ? (
                    <button
                      key="btn-back"
                      type="button"
                      onClick={handlePrevStep}
                      disabled={isSubmitting}
                      className="group inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full border border-plum-border-strong bg-surface-white text-xs font-medium uppercase tracking-[0.08em] text-ink-plum hover:border-berry hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.98] transition-all duration-150 ease-out cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-plum"
                    >
                      <ArrowLeft
                        className="h-4 w-4 transition-transform duration-150 ease-out group-hover:-translate-x-1"
                        aria-hidden="true"
                      />
                      <span>{siteConfig.interestForm.backLabel}</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {step < 3 ? (
                    <button
                      key="btn-next"
                      type="button"
                      onClick={handleNextStep}
                      className="group inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-full bg-berry text-surface-white text-xs font-medium uppercase tracking-[0.08em] hover:bg-berry-hover hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] transition-all duration-150 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-plum"
                    >
                      <span>{siteConfig.interestForm.nextLabel}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-150 ease-out group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    <button
                      key="btn-submit"
                      type="submit"
                      data-cta="submit-interest"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-full bg-berry text-surface-white text-xs font-medium uppercase tracking-[0.08em] whitespace-nowrap hover:bg-berry-hover hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] transition-all duration-150 ease-out cursor-pointer disabled:opacity-80 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-plum"
                    >
                      <span>
                        {isSubmitting
                          ? siteConfig.interestForm.submittingLabel
                          : siteConfig.interestForm.submitLabel}
                      </span>
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
