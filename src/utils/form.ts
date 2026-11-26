import {
  captureAttribution,
  extractUtmParams,
  getStoredAttribution,
} from './attribution';
import {
  type InterestFormValues,
  type InterestSubmissionPayload,
  type Step1ValidationErrors,
  type UtmParams,
  isHoneypotTriggered,
  validateEmail,
  validateFullName,
  validateStep1,
  validateWhatsApp,
} from './validation';

export {
  type InterestFormValues,
  type InterestSubmissionPayload,
  type Step1ValidationErrors,
  type UtmParams,
  extractUtmParams,
  isHoneypotTriggered,
  validateEmail,
  validateFullName,
  validateStep1,
  validateWhatsApp,
};

export const INITIAL_FORM_VALUES: InterestFormValues = {
  fullName: '',
  whatsapp: '',
  email: '',
  location: '',
  status: '',
  area: '',
  goals: [],
  readiness: '',
  honeypot: '',
};

export function createSubmissionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `pmbp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function buildSubmissionPayload(
  values: InterestFormValues,
  context: {
    search?: string;
    referrer?: string;
    pageUrl?: string;
    landingPageUrl?: string;
    submissionId?: string;
    useStoredAttribution?: boolean;
    now?: Date;
  } = {},
): InterestSubmissionPayload {
  const stored = context.useStoredAttribution ? getStoredAttribution() : null;
  const attribution =
    stored ??
    (context.useStoredAttribution
      ? captureAttribution({
          search: context.search,
          pageUrl: context.pageUrl,
          referrer: context.referrer,
        })
      : {
          ...extractUtmParams(context.search ?? ''),
          landingPageUrl: context.landingPageUrl ?? context.pageUrl ?? '',
          referrer: context.referrer ?? '',
        });

  const currentUtm = extractUtmParams(context.search ?? '');

  return {
    ...(context.submissionId ? { submissionId: context.submissionId } : {}),
    fullName: values.fullName.trim(),
    whatsapp: values.whatsapp.trim(),
    email: values.email.trim(),
    location: values.location,
    status: values.status,
    area: values.area,
    goals: [...values.goals],
    readiness: values.readiness,
    utm_source: attribution.utm_source || currentUtm.utm_source,
    utm_medium: attribution.utm_medium || currentUtm.utm_medium,
    utm_campaign: attribution.utm_campaign || currentUtm.utm_campaign,
    utm_content: attribution.utm_content || currentUtm.utm_content,
    utm_term: attribution.utm_term || currentUtm.utm_term,
    landingPageUrl:
      attribution.landingPageUrl || context.landingPageUrl || context.pageUrl || '',
    referrer: attribution.referrer || context.referrer || '',
    pageUrl: context.pageUrl ?? '',
    submittedAt: (context.now ?? new Date()).toISOString(),
  };
}

export function buildWhatsAppUrl(number: string, message: string): string {
  const cleanedNumber = number.replace(/[^0-9A-Za-z]/g, '');
  return `https://wa.me/${cleanedNumber}?text=${encodeURIComponent(message)}`;
}

export interface SubmitInterestResponse {
  ok: true;
  duplicate?: boolean;
}

/**
 * Submits validated PMBP interest data to the server-side /api/interest endpoint.
 */
export async function submitInterest(
  payload: InterestSubmissionPayload,
  fetchImpl: typeof fetch = fetch,
): Promise<SubmitInterestResponse> {
  const response = await fetchImpl('/api/interest', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  let parsed: { ok?: boolean; duplicate?: boolean; error?: string } | null = null;
  try {
    parsed = (await response.json()) as {
      ok?: boolean;
      duplicate?: boolean;
      error?: string;
    };
  } catch {
    parsed = null;
  }

  if (!response.ok || !parsed?.ok) {
    throw new Error(
      parsed?.error || 'Unable to record your interest submission right now.',
    );
  }

  return {
    ok: true,
    ...(parsed.duplicate ? { duplicate: true } : {}),
  };
}
