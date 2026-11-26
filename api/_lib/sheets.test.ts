import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  SHEET_HEADERS,
  appendInterestToGoogleSheet,
  buildSheetRow,
  findDuplicateInRows,
  validateAndNormalizeSubmission,
} from './sheets';
import { sanitizeSpreadsheetCell } from '../../src/utils/validation';
import handler from '../interest';

test('validateAndNormalizeSubmission accepts valid payload, normalizes fields, and sets server timestamp', () => {
  const now = new Date('2026-11-26T10:15:30.000Z');
  const result = validateAndNormalizeSubmission(
    {
      submissionId: 'sub-001',
      fullName: '  Adaeze Okafor  ',
      whatsapp: ' +234 801 234 5678 ',
      email: ' adaeze@example.com ',
      location: 'Lagos',
      status: 'Employed professional',
      area: 'Marketing',
      goals: ['Build strategic leadership', ''],
      readiness: 'Ready now',
      utm_source: 'instagram',
      utm_medium: 'cpc',
      utm_campaign: 'cohort_1',
      utm_content: 'ad_a',
      utm_term: 'brand_comms',
      landingPageUrl: 'https://kws.example/?utm_source=instagram',
      pageUrl: 'https://kws.example/#interest',
      referrer: 'https://instagram.com',
    },
    now,
  );

  assert.equal(result.kind, 'valid');
  if (result.kind === 'valid') {
    assert.equal(result.data.submittedAt, '2026-11-26T10:15:30.000Z');
    assert.equal(result.data.fullName, 'Adaeze Okafor');
    assert.equal(result.data.email, 'adaeze@example.com');
    assert.deepEqual(result.data.goals, ['Build strategic leadership']);
    assert.equal(result.data.utm_term, 'brand_comms');
  }
});

test('validateAndNormalizeSubmission detects honeypot and rejects invalid Step 1 inputs', () => {
  const botResult = validateAndNormalizeSubmission({
    fullName: 'Bot User',
    whatsapp: '+234 801 234 5678',
    email: 'bot@example.com',
    honeypot: 'https://spam.example',
  });
  assert.equal(botResult.kind, 'honeypot');

  const invalidResult = validateAndNormalizeSubmission({
    fullName: 'A',
    whatsapp: '123',
    email: 'not-email',
  });
  assert.equal(invalidResult.kind, 'invalid');
});

test('sanitizeSpreadsheetCell neutralizes formula-injection prefixes and strips control characters', () => {
  assert.equal(sanitizeSpreadsheetCell('=CMD("calc")'), '\'=CMD("calc")');
  assert.equal(sanitizeSpreadsheetCell('+1234567890'), "'+1234567890");
  assert.equal(sanitizeSpreadsheetCell('-1+1'), "'-1+1");
  assert.equal(sanitizeSpreadsheetCell('@SUM(A1:A5)'), "'@SUM(A1:A5)");
  assert.equal(sanitizeSpreadsheetCell('Adaeze\u0000 Okafor'), 'Adaeze Okafor');
});

test('buildSheetRow emits 18 columns matching SHEET_HEADERS and sanitizes cells', () => {
  const row = buildSheetRow({
    submissionId: 'sub-99',
    submittedAt: '2026-11-26T10:15:30.000Z',
    fullName: '=EvilName',
    whatsapp: '+234 801 234 5678',
    email: 'adaeze@example.com',
    location: 'Lagos',
    status: 'Freelancer',
    area: 'Brand Strategy',
    goals: ['Goal A', 'Goal B'],
    readiness: 'Ready',
    utm_source: 'ig',
    utm_medium: 'cpc',
    utm_campaign: 'jan27',
    utm_content: 'ad1',
    utm_term: 'marketing',
    landingPageUrl: 'https://kws.example/?utm_source=ig',
    pageUrl: 'https://kws.example/#interest',
    referrer: 'https://instagram.com',
  });

  assert.equal(row.length, SHEET_HEADERS.length);
  assert.equal(row[2], "'=EvilName");
  assert.equal(row[3], "'+234 801 234 5678");
  assert.equal(row[8], 'Goal A; Goal B');
  assert.equal(row[14], 'marketing');
});

test('findDuplicateInRows catches matching submissionId or same contact within 5-minute window', () => {
  const existingRows = [
    [...SHEET_HEADERS],
    [
      '2026-11-26T10:12:00.000Z',
      'sub-100',
      'Adaeze Okafor',
      "'+234 801 234 5678",
      'adaeze@example.com',
    ],
  ];

  // Matching submissionId
  assert.equal(
    findDuplicateInRows(existingRows, {
      submissionId: 'sub-100',
      email: 'other@example.com',
      whatsapp: '08099999999',
      submittedAt: '2026-11-26T12:00:00.000Z',
    }),
    true,
  );

  // Matching email + phone digits within 5 minutes
  assert.equal(
    findDuplicateInRows(existingRows, {
      submissionId: 'sub-101',
      email: 'ADAEZE@example.com',
      whatsapp: '2348012345678',
      submittedAt: '2026-11-26T10:14:30.000Z',
    }),
    true,
  );

  // Matching contact outside 5-minute window is allowed
  assert.equal(
    findDuplicateInRows(existingRows, {
      submissionId: 'sub-102',
      email: 'adaeze@example.com',
      whatsapp: '+234 801 234 5678',
      submittedAt: '2026-11-26T10:25:00.000Z',
    }),
    false,
  );
});

test('appendInterestToGoogleSheet exchanges JWT, writes headers on empty sheet, and appends RAW row', async () => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();

  const requests: Array<{ url: string; method: string; body?: unknown }> = [];

  const mockFetch: typeof fetch = async (input, init) => {
    const url = String(input);
    const method = init?.method ?? 'GET';
    const body = typeof init?.body === 'string' ? init.body : undefined;
    requests.push({ url, method, body });

    if (url === 'https://oauth2.googleapis.com/token') {
      return new Response(
        JSON.stringify({ access_token: 'mock-token', expires_in: 3600 }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (method === 'GET' && url.includes('/values/')) {
      return new Response(JSON.stringify({}), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (method === 'PUT' && url.includes('valueInputOption=RAW')) {
      return new Response(JSON.stringify({ updatedRows: 1 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (method === 'POST' && url.includes(':append?valueInputOption=RAW')) {
      return new Response(JSON.stringify({ updates: { updatedRows: 1 } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response('Unexpected request', { status: 500 });
  };

  const result = await appendInterestToGoogleSheet(
    {
      submissionId: 'sub-200',
      submittedAt: '2026-11-26T10:30:00.000Z',
      fullName: 'Chinedu Eze',
      whatsapp: '+234 809 111 2233',
      email: 'chinedu@example.com',
      location: 'Lagos',
      status: 'Employed professional',
      area: 'Marketing',
      goals: ['Leadership'],
      readiness: 'Ready',
      utm_source: 'ig',
      utm_medium: 'cpc',
      utm_campaign: 'jan27',
      utm_content: 'ad1',
      utm_term: 'pmbp',
      landingPageUrl: 'https://kws.example/',
      pageUrl: 'https://kws.example/#interest',
      referrer: '',
    },
    {
      spreadsheetId: 'sheet-xyz',
      sheetTab: 'Sheet1',
      credentials: {
        client_email: 'svc-test@kws-pmbp.iam.gserviceaccount.com',
        private_key: pem,
      },
      fetchImpl: mockFetch,
    },
  );

  assert.deepEqual(result, { ok: true });
  assert.equal(requests.length, 4);
  assert.equal(requests[0].url, 'https://oauth2.googleapis.com/token');
  assert.equal(requests[1].method, 'GET');
  assert.equal(requests[2].method, 'PUT');
  assert.equal(requests[3].method, 'POST');
  assert.ok(String(requests[3].body).includes('chinedu@example.com'));
});

function createMockHttpPair(
  method: string,
  body?: unknown,
): {
  req: IncomingMessage & { body?: unknown };
  res: ServerResponse;
  getResult: () => { statusCode: number; json: Record<string, unknown> };
} {
  const req = new EventEmitter() as IncomingMessage & { body?: unknown };
  req.method = method;
  req.body = body;
  req.destroy = () => req;

  const headers: Record<string, string> = {};
  let rawBody = '';
  const res = {
    statusCode: 200,
    setHeader(name: string, value: string) {
      headers[name.toLowerCase()] = value;
    },
    end(chunk?: string) {
      rawBody = chunk ?? '';
    },
  } as unknown as ServerResponse;

  return {
    req,
    res,
    getResult: () => ({
      statusCode: res.statusCode,
      json: rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {},
    }),
  };
}

test('/api/interest rejects non-POST, silently accepts honeypot, and validates invalid input', async () => {
  const getPair = createMockHttpPair('GET');
  await handler(getPair.req, getPair.res);
  assert.equal(getPair.getResult().statusCode, 405);

  const botPair = createMockHttpPair('POST', {
    fullName: 'Bot',
    whatsapp: '+234 801 234 5678',
    email: 'bot@example.com',
    honeypot: 'http://spam.example',
  });
  await handler(botPair.req, botPair.res);
  assert.equal(botPair.getResult().statusCode, 200);
  assert.deepEqual(botPair.getResult().json, { ok: true });

  const invalidPair = createMockHttpPair('POST', {
    fullName: 'A',
    whatsapp: '12',
    email: 'bad',
  });
  await handler(invalidPair.req, invalidPair.res);
  assert.equal(invalidPair.getResult().statusCode, 400);
  assert.equal(invalidPair.getResult().json.ok, false);
});
