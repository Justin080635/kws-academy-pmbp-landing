import { createSign } from 'node:crypto';
import {
  type InterestSubmissionPayload,
  type Step1ValidationErrors,
  isHoneypotTriggered,
  sanitizeSpreadsheetCell,
  validateStep1,
} from '../../src/utils/validation.js';

export interface ServiceAccountCredentials {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

export interface NormalizedInterestSubmission {
  submissionId: string;
  submittedAt: string;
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
  utm_term: string;
  landingPageUrl: string;
  pageUrl: string;
  referrer: string;
}

export type ParseSubmissionResult =
  | { kind: 'honeypot' }
  | { kind: 'invalid'; message: string; fieldErrors?: Step1ValidationErrors }
  | { kind: 'valid'; data: NormalizedInterestSubmission };

export const SHEET_HEADERS = [
  'Submitted At',
  'Submission ID',
  'Full Name',
  'WhatsApp Phone Number',
  'Email Address',
  'Location',
  'Professional Status',
  'Area of Interest',
  'Goals',
  'Readiness',
  'UTM Source',
  'UTM Medium',
  'UTM Campaign',
  'UTM Content',
  'UTM Term',
  'Landing Page URL',
  'Current Page URL',
  'Referrer',
] as const;

export const DEDUPE_WINDOW_MS = 5 * 60 * 1000;

let cachedToken: { token: string; expiresAtMs: number; clientEmail: string } | null =
  null;

function toSafeString(value: unknown, maxLength = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function validateAndNormalizeSubmission(
  rawBody: unknown,
  now: Date = new Date(),
): ParseSubmissionResult {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return { kind: 'invalid', message: 'Invalid submission payload.' };
  }

  const body = rawBody as Partial<InterestSubmissionPayload> & {
    website?: unknown;
  };

  const honeypotValue =
    typeof body.honeypot === 'string'
      ? body.honeypot
      : typeof body.website === 'string'
        ? body.website
        : '';

  if (isHoneypotTriggered(honeypotValue)) {
    return { kind: 'honeypot' };
  }

  const fullName = toSafeString(body.fullName, 160);
  const whatsapp = toSafeString(body.whatsapp, 40);
  const email = toSafeString(body.email, 254);

  const fieldErrors = validateStep1({ fullName, whatsapp, email });
  const firstError =
    fieldErrors.fullName || fieldErrors.whatsapp || fieldErrors.email;

  if (firstError) {
    return { kind: 'invalid', message: firstError, fieldErrors };
  }

  const goals = Array.isArray(body.goals)
    ? body.goals
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim().slice(0, 240))
        .filter(Boolean)
        .slice(0, 20)
    : [];

  return {
    kind: 'valid',
    data: {
      submissionId: toSafeString(body.submissionId, 80),
      submittedAt: now.toISOString(),
      fullName,
      whatsapp,
      email,
      location: toSafeString(body.location, 120),
      status: toSafeString(body.status, 180),
      area: toSafeString(body.area, 180),
      goals,
      readiness: toSafeString(body.readiness, 240),
      utm_source: toSafeString(body.utm_source, 160),
      utm_medium: toSafeString(body.utm_medium, 160),
      utm_campaign: toSafeString(body.utm_campaign, 160),
      utm_content: toSafeString(body.utm_content, 160),
      utm_term: toSafeString(body.utm_term, 160),
      landingPageUrl: toSafeString(body.landingPageUrl, 1000),
      pageUrl: toSafeString(body.pageUrl, 1000),
      referrer: toSafeString(body.referrer, 1000),
    },
  };
}

export function buildSheetRow(record: NormalizedInterestSubmission): string[] {
  return [
    sanitizeSpreadsheetCell(record.submittedAt, 64),
    sanitizeSpreadsheetCell(record.submissionId, 80),
    sanitizeSpreadsheetCell(record.fullName, 160),
    sanitizeSpreadsheetCell(record.whatsapp, 40),
    sanitizeSpreadsheetCell(record.email, 254),
    sanitizeSpreadsheetCell(record.location, 120),
    sanitizeSpreadsheetCell(record.status, 180),
    sanitizeSpreadsheetCell(record.area, 180),
    sanitizeSpreadsheetCell(record.goals.join('; '), 1500),
    sanitizeSpreadsheetCell(record.readiness, 240),
    sanitizeSpreadsheetCell(record.utm_source, 160),
    sanitizeSpreadsheetCell(record.utm_medium, 160),
    sanitizeSpreadsheetCell(record.utm_campaign, 160),
    sanitizeSpreadsheetCell(record.utm_content, 160),
    sanitizeSpreadsheetCell(record.utm_term, 160),
    sanitizeSpreadsheetCell(record.landingPageUrl, 1000),
    sanitizeSpreadsheetCell(record.pageUrl, 1000),
    sanitizeSpreadsheetCell(record.referrer, 1000),
  ];
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildContactFingerprint(email: string, whatsapp: string): string {
  return `${email.trim().toLowerCase()}|${normalizePhoneDigits(whatsapp)}`;
}

export function findDuplicateInRows(
  rows: string[][],
  candidate: Pick<
    NormalizedInterestSubmission,
    'submissionId' | 'email' | 'whatsapp' | 'submittedAt'
  >,
  nowMs: number = Date.parse(candidate.submittedAt) || Date.now(),
): boolean {
  const candidateContact = buildContactFingerprint(
    candidate.email,
    candidate.whatsapp,
  );
  const recentRows = rows.slice(-100);

  for (const row of recentRows) {
    const rowSubmittedAt = (row[0] ?? '').replace(/^'/, '').trim();
    const rowSubmissionId = (row[1] ?? '').replace(/^'/, '').trim();
    const rowWhatsapp = (row[3] ?? '').replace(/^'/, '').trim();
    const rowEmail = (row[4] ?? '').replace(/^'/, '').trim();

    if (
      candidate.submissionId &&
      rowSubmissionId &&
      rowSubmissionId === candidate.submissionId
    ) {
      return true;
    }

    if (rowEmail && rowWhatsapp) {
      const rowContact = buildContactFingerprint(rowEmail, rowWhatsapp);
      if (rowContact === candidateContact) {
        const rowTimeMs = Date.parse(rowSubmittedAt);
        if (
          Number.isFinite(rowTimeMs) &&
          Math.abs(nowMs - rowTimeMs) <= DEDUPE_WINDOW_MS
        ) {
          return true;
        }
      }
    }
  }

  return false;
}

export function parseServiceAccountCredentials(
  rawJson: string,
): ServiceAccountCredentials {
  const parsed = JSON.parse(rawJson) as Partial<ServiceAccountCredentials>;
  if (
    !parsed ||
    typeof parsed.client_email !== 'string' ||
    typeof parsed.private_key !== 'string' ||
    !parsed.client_email.trim() ||
    !parsed.private_key.trim()
  ) {
    throw new Error('Invalid Google service account credentials format.');
  }

  return {
    client_email: parsed.client_email.trim(),
    private_key: parsed.private_key.replace(/\\n/g, '\n'),
    token_uri: parsed.token_uri?.trim() || 'https://oauth2.googleapis.com/token',
  };
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export function createServiceAccountJwt(
  creds: ServiceAccountCredentials,
  nowSec: number = Math.floor(Date.now() / 1000),
): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: creds.client_email,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: creds.token_uri || 'https://oauth2.googleapis.com/token',
      iat: nowSec,
      exp: nowSec + 3600,
    }),
  );

  const unsigned = `${header}.${claimSet}`;
  const signer = createSign('RSA-SHA256');
  signer.update(unsigned);
  signer.end();
  const signature = signer.sign(creds.private_key);
  return `${unsigned}.${base64UrlEncode(signature)}`;
}

async function getGoogleAccessToken(
  creds: ServiceAccountCredentials,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const nowMs = Date.now();
  if (
    cachedToken &&
    cachedToken.clientEmail === creds.client_email &&
    cachedToken.expiresAtMs - 60_000 > nowMs
  ) {
    return cachedToken.token;
  }

  const assertion = createServiceAccountJwt(creds);
  const tokenUrl = creds.token_uri || 'https://oauth2.googleapis.com/token';

  const tokenRes = await fetchImpl(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
  });

  if (!tokenRes.ok) {
    throw new Error(`Google OAuth token exchange failed (${tokenRes.status}).`);
  }

  const tokenJson = (await tokenRes.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!tokenJson.access_token) {
    throw new Error('Google OAuth response omitted access_token.');
  }

  const expiresInSec =
    typeof tokenJson.expires_in === 'number' ? tokenJson.expires_in : 3600;
  cachedToken = {
    token: tokenJson.access_token,
    expiresAtMs: nowMs + expiresInSec * 1000,
    clientEmail: creds.client_email,
  };

  return cachedToken.token;
}

export function sanitizeSheetTabName(tabName: string): string {
  const cleaned = tabName.trim() || 'Sheet1';
  // Quote sheet tab names safely for Google Sheets A1 notation
  const escaped = cleaned.replace(/'/g, "''");
  return `'${escaped}'`;
}

export async function appendInterestToGoogleSheet(
  record: NormalizedInterestSubmission,
  options: {
    spreadsheetId: string;
    credentials: ServiceAccountCredentials;
    sheetTab?: string;
    fetchImpl?: typeof fetch;
  },
): Promise<{ ok: true; duplicate?: boolean }> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const accessToken = await getGoogleAccessToken(options.credentials, fetchImpl);
  const quotedTab = sanitizeSheetTabName(options.sheetTab || 'Sheet1');
  const baseUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(options.spreadsheetId)}`;

  // 1. Check header presence and recent rows for duplicate protection
  const readRange = encodeURIComponent(`${quotedTab}!A1:E`);
  const readRes = await fetchImpl(`${baseUrl}/values/${readRange}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!readRes.ok) {
    throw new Error(`Google Sheets read failed (${readRes.status}).`);
  }

  const readJson = (await readRes.json()) as { values?: string[][] };
  const existingRows = Array.isArray(readJson.values) ? readJson.values : [];

  if (existingRows.length === 0) {
    const headerRange = encodeURIComponent(`${quotedTab}!A1:R1`);
    const headerRes = await fetchImpl(
      `${baseUrl}/values/${headerRange}?valueInputOption=RAW`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: `${quotedTab}!A1:R1`,
          majorDimension: 'ROWS',
          values: [[...SHEET_HEADERS]],
        }),
      },
    );

    if (!headerRes.ok) {
      throw new Error(`Google Sheets header init failed (${headerRes.status}).`);
    }
  } else if (findDuplicateInRows(existingRows, record)) {
    return { ok: true, duplicate: true };
  }

  // 2. Append sanitized row using valueInputOption=RAW
  const appendRange = encodeURIComponent(`${quotedTab}!A:R`);
  const row = buildSheetRow(record);
  const appendRes = await fetchImpl(
    `${baseUrl}/values/${appendRange}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: `${quotedTab}!A:R`,
        majorDimension: 'ROWS',
        values: [row],
      }),
    },
  );

  if (!appendRes.ok) {
    throw new Error(`Google Sheets append failed (${appendRes.status}).`);
  }

  return { ok: true };
}
