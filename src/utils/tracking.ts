/**
 * Placeholder no-op event tracker.
 * Connect your preferred tracking callback here later without modifying UI components.
 */
export function trackEvent(
  _name: string,
  _params?: Record<string, unknown>,
): void {
  // Intentionally a no-op placeholder.
}

/**
 * Smooth-scrolls to the #interest section and records CTA click intent.
 */
export function scrollToInterest(ctaSource: string): void {
  trackEvent('cta_click', { cta: ctaSource, target: 'interest' });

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
