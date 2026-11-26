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
  utm_term: string;
}

export interface InterestSubmissionPayload {
  submissionId?: string;
  fullName: string;
  whatsapp: string;
  email: string;
  location: string;
  status: string;
  area: string;
  goals: string[];
  readiness: string;
  honeypot?: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  landingPageUrl: string;
  referrer: string;
  pageUrl: string;
  submittedAt: string;
}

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

export function validateStep1(
  values: Pick<InterestFormValues, 'fullName' | 'whatsapp' | 'email'>,
): Step1ValidationErrors {
  const errors: Step1ValidationErrors = {};
  const fullNameError = validateFullName(values.fullName);
  const whatsappError = validateWhatsApp(values.whatsapp);
  const emailError = validateEmail(values.email);

  if (fullNameError) errors.fullName = fullNameError;
  if (whatsappError) errors.whatsapp = whatsappError;
  if (emailError) errors.email = emailError;

  return errors;
}

export function isHoneypotTriggered(honeypotValue: string): boolean {
  return honeypotValue.trim().length > 0;
}

/**
 * Neutralizes leading characters (=, +, -, @, tab, CR) to protect spreadsheet
 * exports against formula injection while stripping unsafe control bytes.
 */
export function sanitizeSpreadsheetCell(value: unknown, maxLength = 500): string {
  const raw = typeof value === 'string' ? value : String(value ?? '');
  const cleaned = raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);

  if (!cleaned) return '';
  if (/^[=+\-@\t\r]/.test(cleaned)) {
    return `'${cleaned}`;
  }
  return cleaned;
}
