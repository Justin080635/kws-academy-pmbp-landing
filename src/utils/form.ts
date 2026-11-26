export interface InterestFormValues {
  fullName: string;
  whatsapp: string;
  email: string;
  location: string;
  status: string;
  area: string;
  goals: string[];
  readiness: string;
  honeypot: string;
}

export interface Step1ValidationErrors {
  fullName?: string;
  whatsapp?: string;
  email?: string;
}

export interface UtmParams {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
}

export interface InterestSubmissionPayload {
  fullName: string;
  whatsapp: string;
  email: string;
  location: string;
  status: string;
  area: string;
  goals: string[];
  readiness: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  referrer: string;
  pageUrl: string;
  submittedAt: string;
}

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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WHATSAPP_CHARS_PATTERN = /^[+\s\d]+$/;

export function validateFullName(value: string): string | undefined {
  const trimmed = value.trim();
  if (trimmed.length < 2) {
    return 'Please enter at least 2 characters for your full name.';
  }
  return undefined;
}

export function validateWhatsApp(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter your WhatsApp phone number.';
  }
  if (!WHATSAPP_CHARS_PATTERN.test(trimmed)) {
    return 'WhatsApp phone number may only include digits, spaces, and +.';
  }
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    return 'Please enter a valid WhatsApp number with 10 to 15 digits.';
  }
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed || !EMAIL_PATTERN.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return undefined;
}

export function validateStep1(values: Pick<InterestFormValues, 'fullName' | 'whatsapp' | 'email'>): Step1ValidationErrors {
  const errors: Step1ValidationErrors = {};
  const fullNameError = validateFullName(values.fullName);
  const whatsappError = validateWhatsApp(values.whatsapp);
  const emailError = validateEmail(values.email);

  if (fullNameError) errors.fullName = fullNameError;
  if (whatsappError) errors.whatsapp = whatsappError;
  if (emailError) errors.email = emailError;

  return errors;
}

export function extractUtmParams(search: string): UtmParams {
  const params = new URLSearchParams(search);
  return {
    utm_source: params.get('utm_source') ?? '',
    utm_medium: params.get('utm_medium') ?? '',
    utm_campaign: params.get('utm_campaign') ?? '',
    utm_content: params.get('utm_content') ?? '',
  };
}

export function isHoneypotTriggered(honeypotValue: string): boolean {
  return honeypotValue.trim().length > 0;
}

export function buildSubmissionPayload(
  values: InterestFormValues,
  context: {
    search?: string;
    referrer?: string;
    pageUrl?: string;
    now?: Date;
  } = {},
): InterestSubmissionPayload {
  const utm = extractUtmParams(context.search ?? '');
  return {
    fullName: values.fullName.trim(),
    whatsapp: values.whatsapp.trim(),
    email: values.email.trim(),
    location: values.location,
    status: values.status,
    area: values.area,
    goals: [...values.goals],
    readiness: values.readiness,
    utm_source: utm.utm_source,
    utm_medium: utm.utm_medium,
    utm_campaign: utm.utm_campaign,
    utm_content: utm.utm_content,
    referrer: context.referrer ?? '',
    pageUrl: context.pageUrl ?? '',
    submittedAt: (context.now ?? new Date()).toISOString(),
  };
}

export function buildWhatsAppUrl(number: string, message: string): string {
  const cleanedNumber = number.replace(/[^0-9A-Za-z]/g, '');
  return `https://wa.me/${cleanedNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Placeholder submission function.
 * Waits 1 second and resolves successfully; replace with your real endpoint later.
 */
export async function submitInterest(
  _payload: InterestSubmissionPayload,
): Promise<{ ok: true }> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return { ok: true };
}
