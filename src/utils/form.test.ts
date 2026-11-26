import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_FORM_VALUES,
  buildSubmissionPayload,
  buildWhatsAppUrl,
  createSubmissionId,
  extractUtmParams,
  isHoneypotTriggered,
  submitInterest,
  validateEmail,
  validateFullName,
  validateStep1,
  validateWhatsApp,
} from './form';
import {
  captureAttribution,
  getStoredAttribution,
  resetAttributionCacheForTests,
} from './attribution';
import { sanitizeAnalyticsParams } from './tracking';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

test('validateFullName requires at least 2 trimmed characters', () => {
  assert.ok(validateFullName(''));
  assert.ok(validateFullName(' A '));
  assert.equal(validateFullName('Ab'), undefined);
  assert.equal(validateFullName('Adaeze Okafor'), undefined);
});

test('validateWhatsApp accepts +, spaces, and 10-15 digits only', () => {
  assert.ok(validateWhatsApp(''));
  assert.ok(validateWhatsApp('12345'));
  assert.ok(validateWhatsApp('+234-801-234-5678'));
  assert.ok(validateWhatsApp('1234567890123456'));
  assert.equal(validateWhatsApp('08012345678'), undefined);
  assert.equal(validateWhatsApp('+234 801 234 5678'), undefined);
});

test('validateEmail checks standard email format', () => {
  assert.ok(validateEmail(''));
  assert.ok(validateEmail('not-an-email'));
  assert.ok(validateEmail('name@domain'));
  assert.equal(validateEmail('adaeze@example.com'), undefined);
});

test('validateStep1 returns ordered field errors for invalid inputs', () => {
  const errs = validateStep1({ fullName: '', whatsapp: '123', email: 'bad' });
  assert.deepEqual(Object.keys(errs), ['fullName', 'whatsapp', 'email']);

  const valid = validateStep1({
    fullName: 'Adaeze Okafor',
    whatsapp: '+234 801 234 5678',
    email: 'adaeze@example.com',
  });
  assert.deepEqual(valid, {});
});

test('extractUtmParams reads all 5 UTM parameters including utm_term', () => {
  const utm = extractUtmParams(
    '?utm_source=instagram&utm_medium=social&utm_campaign=jan2027&utm_content=reel_1&utm_term=brand_strategy',
  );
  assert.deepEqual(utm, {
    utm_source: 'instagram',
    utm_medium: 'social',
    utm_campaign: 'jan2027',
    utm_content: 'reel_1',
    utm_term: 'brand_strategy',
  });
});

test('captureAttribution persists initial UTMs, landingPageUrl, and referrer across hash/page updates', () => {
  resetAttributionCacheForTests();
  const storage = createMemoryStorage();

  const first = captureAttribution({
    search: '?utm_source=instagram&utm_medium=cpc&utm_campaign=pmbp_q1&utm_content=video&utm_term=marketing',
    pageUrl: 'https://academy.kws.example/?utm_source=instagram&utm_medium=cpc&utm_campaign=pmbp_q1&utm_content=video&utm_term=marketing',
    referrer: 'https://l.instagram.com/',
    storage,
  });

  const second = captureAttribution({
    search: '',
    pageUrl: 'https://academy.kws.example/#interest',
    referrer: '',
    storage,
  });

  assert.deepEqual(second, first);
  assert.deepEqual(getStoredAttribution(storage), first);
  assert.equal(
    second.landingPageUrl,
    'https://academy.kws.example/?utm_source=instagram&utm_medium=cpc&utm_campaign=pmbp_q1&utm_content=video&utm_term=marketing',
  );
  assert.equal(second.referrer, 'https://l.instagram.com/');
  assert.equal(second.utm_term, 'marketing');
});

test('isHoneypotTriggered detects non-empty bot input', () => {
  assert.equal(isHoneypotTriggered(''), false);
  assert.equal(isHoneypotTriggered('   '), false);
  assert.equal(isHoneypotTriggered('https://spam.example'), true);
});

test('buildSubmissionPayload includes all fields, UTMs, attribution metadata, and ISO timestamp', () => {
  const now = new Date('2026-11-26T08:00:00.000Z');
  const payload = buildSubmissionPayload(
    {
      ...INITIAL_FORM_VALUES,
      fullName: '  Chinedu Eze  ',
      whatsapp: ' +234 809 111 2233 ',
      email: ' chinedu@example.com ',
      location: 'Lagos',
      status: 'Employed professional',
      area: 'Brand Strategy and Management',
      goals: ['Develop stronger marketing and brand strategy capabilities.'],
      readiness: 'I am ready to invest and would like to discuss enrolment.',
      honeypot: '',
    },
    {
      submissionId: 'sub-123',
      search: '?utm_source=linkedin&utm_campaign=pmbp&utm_term=cohort',
      referrer: 'https://linkedin.com',
      pageUrl: 'https://kws.example/#interest',
      landingPageUrl: 'https://kws.example/?utm_source=linkedin&utm_campaign=pmbp&utm_term=cohort',
      now,
    },
  );

  assert.deepEqual(payload, {
    submissionId: 'sub-123',
    fullName: 'Chinedu Eze',
    whatsapp: '+234 809 111 2233',
    email: 'chinedu@example.com',
    location: 'Lagos',
    status: 'Employed professional',
    area: 'Brand Strategy and Management',
    goals: ['Develop stronger marketing and brand strategy capabilities.'],
    readiness: 'I am ready to invest and would like to discuss enrolment.',
    utm_source: 'linkedin',
    utm_medium: '',
    utm_campaign: 'pmbp',
    utm_content: '',
    utm_term: 'cohort',
    landingPageUrl: 'https://kws.example/?utm_source=linkedin&utm_campaign=pmbp&utm_term=cohort',
    referrer: 'https://linkedin.com',
    pageUrl: 'https://kws.example/#interest',
    submittedAt: '2026-11-26T08:00:00.000Z',
  });
});

test('createSubmissionId returns non-empty unique identifiers', () => {
  const a = createSubmissionId();
  const b = createSubmissionId();
  assert.ok(a.length >= 8);
  assert.notEqual(a, b);
});

test('buildWhatsAppUrl encodes prefilled message and formats official WhatsApp number', () => {
  const message =
    "Hello, I'm interested in the KWS Academy Professional Marketing & Brand Communications Programme (PMBP), January 2027 cohort. Please share more information.";
  const url = buildWhatsAppUrl('+234 904 125 1642', message);
  assert.equal(
    url,
    `https://wa.me/2349041251642?text=${encodeURIComponent(message)}`,
  );
});

test('submitInterest posts JSON to /api/interest and resolves on { ok: true }', async () => {
  const payload = buildSubmissionPayload(INITIAL_FORM_VALUES, {
    submissionId: 'sub-ok',
  });
  let capturedUrl = '';
  let capturedInit: RequestInit | undefined;

  const mockFetch: typeof fetch = async (input, init) => {
    capturedUrl = String(input);
    capturedInit = init;
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  const res = await submitInterest(payload, mockFetch);
  assert.equal(capturedUrl, '/api/interest');
  assert.equal(capturedInit?.method, 'POST');
  assert.deepEqual(res, { ok: true });
});

test('submitInterest throws when /api/interest returns error status or { ok: false }', async () => {
  const payload = buildSubmissionPayload(INITIAL_FORM_VALUES);
  const failingFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({ ok: false, error: 'Google Sheets unavailable' }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      },
    );

  await assert.rejects(
    () => submitInterest(payload, failingFetch),
    /Google Sheets unavailable/,
  );
});

test('sanitizeAnalyticsParams strips PII keys and email/phone values', () => {
  const clean = sanitizeAnalyticsParams({
    programme: 'PMBP',
    location_bucket: 'Lagos',
    goals_count: 2,
    fullName: 'Adaeze Okafor',
    email: 'adaeze@example.com',
    whatsapp: '+234 801 234 5678',
    notes: 'Reach me at adaeze@example.com',
    callback: '08012345678',
  });

  assert.deepEqual(clean, {
    programme: 'PMBP',
    location_bucket: 'Lagos',
    goals_count: 2,
  });
});
