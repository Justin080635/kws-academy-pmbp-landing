import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  DEDUPE_WINDOW_MS,
  appendInterestToGoogleSheet,
  buildContactFingerprint,
  parseServiceAccountCredentials,
  validateAndNormalizeSubmission,
} from './_lib/sheets.js';

const MAX_BODY_BYTES = 32 * 1024;
const recentSubmissionCache = new Map<string, number>();

function pruneRecentCache(nowMs: number): void {
  for (const [key, timestamp] of recentSubmissionCache.entries()) {
    if (nowMs - timestamp > DEDUPE_WINDOW_MS) {
      recentSubmissionCache.delete(key);
    }
  }
}

function sendJson(
  res: ServerResponse,
  statusCode: number,
  body: Record<string, unknown>,
  extraHeaders: Record<string, string> = {},
): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  res.end(JSON.stringify(body));
}

async function readJsonBody(
  req: IncomingMessage & { body?: unknown },
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; error: string }> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
        return { ok: false, status: 413, error: 'Submission payload is too large.' };
      }
      try {
        return { ok: true, data: JSON.parse(req.body) };
      } catch {
        return { ok: false, status: 400, error: 'Invalid JSON request body.' };
      }
    }
    return { ok: true, data: req.body };
  }

  return await new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk: Buffer | string) => {
      if (settled) return;
      const buf = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk;
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        resolve({
          ok: false,
          status: 413,
          error: 'Submission payload is too large.',
        });
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({ ok: false, status: 400, error: 'Empty request body.' });
        return;
      }
      try {
        resolve({ ok: true, data: JSON.parse(raw) });
      } catch {
        resolve({ ok: false, status: 400, error: 'Invalid JSON request body.' });
      }
    });

    req.on('error', () => {
      if (settled) return;
      settled = true;
      resolve({ ok: false, status: 400, error: 'Unable to read request body.' });
    });
  });
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(
      res,
      405,
      { ok: false, error: 'Method not allowed.' },
      { Allow: 'POST' },
    );
    return;
  }

  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) {
    sendJson(res, parsedBody.status, { ok: false, error: parsedBody.error });
    return;
  }

  const validation = validateAndNormalizeSubmission(parsedBody.data);
  if (validation.kind === 'honeypot') {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (validation.kind === 'invalid') {
    sendJson(res, 400, {
      ok: false,
      error: validation.message,
      ...(validation.fieldErrors ? { fieldErrors: validation.fieldErrors } : {}),
    });
    return;
  }

  const record = validation.data;
  const nowMs = Date.now();
  pruneRecentCache(nowMs);

  const contactKey = `contact:${buildContactFingerprint(record.email, record.whatsapp)}`;
  const idKey = record.submissionId ? `id:${record.submissionId}` : '';

  if ((idKey && recentSubmissionCache.has(idKey)) || recentSubmissionCache.has(contactKey)) {
    sendJson(res, 200, { ok: true, duplicate: true });
    return;
  }

  const rawServiceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  const spreadsheetId = process.env.GOOGLE_SHEET_ID?.trim();
  const sheetTab = process.env.GOOGLE_SHEET_TAB?.trim() || 'Sheet1';

  if (!rawServiceAccountJson || !spreadsheetId) {
    console.error('[api/interest] Google Sheets environment variables are missing.');
    sendJson(res, 500, {
      ok: false,
      error: 'Submission service is temporarily unavailable.',
    });
    return;
  }

  try {
    const credentials = parseServiceAccountCredentials(rawServiceAccountJson);
    const result = await appendInterestToGoogleSheet(record, {
      spreadsheetId,
      credentials,
      sheetTab,
    });

    recentSubmissionCache.set(contactKey, nowMs);
    if (idKey) {
      recentSubmissionCache.set(idKey, nowMs);
    }

    sendJson(res, 200, {
      ok: true,
      ...(result.duplicate ? { duplicate: true } : {}),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/interest] Failed to record submission:', message);
    sendJson(res, 502, {
      ok: false,
      error: 'We could not submit your response right now. Please try again.',
    });
  }
}
