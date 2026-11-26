import type { UtmParams } from './validation';

export interface AttributionData extends UtmParams {
  landingPageUrl: string;
  referrer: string;
}

const STORAGE_KEY = 'kws_pmbp_attribution_v1';

let memoryFallback: AttributionData | null = null;

export function extractUtmParams(search: string): UtmParams {
  const params = new URLSearchParams(search);
  return {
    utm_source: params.get('utm_source')?.trim() ?? '',
    utm_medium: params.get('utm_medium')?.trim() ?? '',
    utm_campaign: params.get('utm_campaign')?.trim() ?? '',
    utm_content: params.get('utm_content')?.trim() ?? '',
    utm_term: params.get('utm_term')?.trim() ?? '',
  };
}

function hasAnyUtm(utm: UtmParams): boolean {
  return Boolean(
    utm.utm_source ||
      utm.utm_medium ||
      utm.utm_campaign ||
      utm.utm_content ||
      utm.utm_term,
  );
}

function readStoredAttribution(storage?: Storage | null): AttributionData | null {
  if (storage) {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AttributionData>;
        return {
          utm_source: typeof parsed.utm_source === 'string' ? parsed.utm_source : '',
          utm_medium: typeof parsed.utm_medium === 'string' ? parsed.utm_medium : '',
          utm_campaign: typeof parsed.utm_campaign === 'string' ? parsed.utm_campaign : '',
          utm_content: typeof parsed.utm_content === 'string' ? parsed.utm_content : '',
          utm_term: typeof parsed.utm_term === 'string' ? parsed.utm_term : '',
          landingPageUrl:
            typeof parsed.landingPageUrl === 'string' ? parsed.landingPageUrl : '',
          referrer: typeof parsed.referrer === 'string' ? parsed.referrer : '',
        };
      }
    } catch {
      // Ignore storage read errors and fall back to memory
    }
  }
  return memoryFallback;
}

function writeStoredAttribution(
  data: AttributionData,
  storage?: Storage | null,
): void {
  memoryFallback = data;
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }
}

export function captureAttribution(
  context: {
    search?: string;
    pageUrl?: string;
    referrer?: string;
    storage?: Storage | null;
  } = {},
): AttributionData {
  const search =
    context.search ??
    (typeof window !== 'undefined' ? window.location.search : '');
  const pageUrl =
    context.pageUrl ??
    (typeof window !== 'undefined' ? window.location.href : '');
  const referrer =
    context.referrer ??
    (typeof document !== 'undefined' ? document.referrer : '');
  const storage =
    context.storage !== undefined
      ? context.storage
      : typeof window !== 'undefined'
        ? window.sessionStorage
        : null;

  const currentUtm = extractUtmParams(search);
  const existing = readStoredAttribution(storage);

  if (!existing) {
    const initial: AttributionData = {
      ...currentUtm,
      landingPageUrl: pageUrl,
      referrer,
    };
    writeStoredAttribution(initial, storage);
    return initial;
  }

  const next: AttributionData = {
    utm_source: hasAnyUtm(currentUtm) ? currentUtm.utm_source : existing.utm_source,
    utm_medium: hasAnyUtm(currentUtm) ? currentUtm.utm_medium : existing.utm_medium,
    utm_campaign: hasAnyUtm(currentUtm)
      ? currentUtm.utm_campaign
      : existing.utm_campaign,
    utm_content: hasAnyUtm(currentUtm)
      ? currentUtm.utm_content
      : existing.utm_content,
    utm_term: hasAnyUtm(currentUtm) ? currentUtm.utm_term : existing.utm_term,
    landingPageUrl: existing.landingPageUrl || pageUrl,
    referrer: existing.referrer || referrer,
  };

  writeStoredAttribution(next, storage);
  return next;
}

export function getStoredAttribution(
  storage?: Storage | null,
): AttributionData | null {
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.sessionStorage
        : null;
  return readStoredAttribution(targetStorage);
}

export function resetAttributionCacheForTests(): void {
  memoryFallback = null;
}
