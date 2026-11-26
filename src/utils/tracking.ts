declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
    __kwsAnalyticsInitialized?: boolean;
  }
}

const DEFAULT_GA_MEASUREMENT_ID = 'G-METE022P03';
const DEFAULT_CLARITY_PROJECT_ID = 'zjnj8tpd4f';

const PII_KEY_PATTERN =
  /name|email|mail|phone|whatsapp|mobile|tel|contact|address|fullName/i;
const EMAIL_VALUE_PATTERN = /[^\s@]+@[^\s@]+\.[^\s@]{2,}/;
const PHONE_VALUE_PATTERN = /\d{7,}/;

export function getGaMeasurementId(): string {
  const envId =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_GA_MEASUREMENT_ID
      : undefined;
  return (typeof envId === 'string' && envId.trim()) || DEFAULT_GA_MEASUREMENT_ID;
}

export function getClarityProjectId(): string {
  const envId =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_CLARITY_PROJECT_ID
      : undefined;
  return (
    (typeof envId === 'string' && envId.trim()) || DEFAULT_CLARITY_PROJECT_ID
  );
}

/**
 * Strips any accidental PII keys or email/phone-like string values before
 * sending parameters to analytics providers.
 */
export function sanitizeAnalyticsParams(
  params?: Record<string, unknown>,
): Record<string, string | number | boolean> {
  if (!params) return {};
  const clean: Record<string, string | number | boolean> = {};

  for (const [key, value] of Object.entries(params)) {
    if (PII_KEY_PATTERN.test(key)) continue;
    if (typeof value === 'string') {
      if (EMAIL_VALUE_PATTERN.test(value) || PHONE_VALUE_PATTERN.test(value)) {
        continue;
      }
      clean[key] = value.slice(0, 100);
    } else if (typeof value === 'number' && Number.isFinite(value)) {
      clean[key] = value;
    } else if (typeof value === 'boolean') {
      clean[key] = value;
    }
  }

  return clean;
}

function initGa4(measurementId: string): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (!measurementId || !/^G-[A-Z0-9]+$/i.test(measurementId)) return;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  if (!document.querySelector('script[data-kws-ga4="true"]')) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.dataset.kwsGa4 = 'true';
    document.head.appendChild(script);
  }

  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    send_page_view: true,
    anonymize_ip: true,
  });
}

function initClarity(projectId: string): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (!projectId || !/^[a-z0-9]+$/i.test(projectId)) return;
  if (document.querySelector('script[data-kws-clarity="true"]')) return;

  type ClarityQueueFn = ((...args: unknown[]) => void) & { q?: unknown[][] };
  const clarityFn: ClarityQueueFn =
    (window.clarity as ClarityQueueFn | undefined) ||
    function (...args: unknown[]) {
      (clarityFn.q = clarityFn.q || []).push(args);
    };
  window.clarity = clarityFn;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(projectId)}`;
  script.dataset.kwsClarity = 'true';
  document.head.appendChild(script);
}

/**
 * Initializes GA4 and Microsoft Clarity once per page load.
 */
export function initAnalytics(): void {
  if (typeof window === 'undefined') return;
  if (window.__kwsAnalyticsInitialized) return;
  window.__kwsAnalyticsInitialized = true;

  initGa4(getGaMeasurementId());
  initClarity(getClarityProjectId());
}

/**
 * Tracks approved non-PII events to GA4 without ever forwarding personal details.
 */
export function trackEvent(
  name: string,
  params?: Record<string, unknown>,
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }

  const safeParams = sanitizeAnalyticsParams(params);
  window.gtag('event', name, safeParams);
}

/**
 * Smooth-scrolls to the #interest section and records CTA click intent.
 */
export function scrollToInterest(ctaSource: string): void {
  trackEvent('cta_click', { cta_location: ctaSource, target: 'interest' });

  if (typeof document === 'undefined') {
    return;
  }

  const target = document.getElementById('interest');
  if (target) {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }
}
