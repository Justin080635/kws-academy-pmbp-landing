import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_FORM_VALUES,
  buildSubmissionPayload,
  buildWhatsAppUrl,
  extractUtmParams,
  isHoneypotTriggered,
  submitInterest,
  validateEmail,
  validateFullName,
  validateStep1,
  validateWhatsApp,
} from './form';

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

test('extractUtmParams reads UTM parameters from query string', () => {
  const utm = extractUtmParams(
    '?utm_source=instagram&utm_medium=social&utm_campaign=jan2027&utm_content=reel_1',
  );
  assert.deepEqual(utm, {
    utm_source: 'instagram',
    utm_medium: 'social',
    utm_campaign: 'jan2027',
    utm_content: 'reel_1',
  });
});

test('isHoneypotTriggered detects non-empty bot input', () => {
  assert.equal(isHoneypotTriggered(''), false);
  assert.equal(isHoneypotTriggered('   '), false);
  assert.equal(isHoneypotTriggered('https://spam.example'), true);
});

test('buildSubmissionPayload includes all fields, UTMs, metadata, and ISO timestamp', () => {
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
      search: '?utm_source=linkedin&utm_campaign=pmbp',
      referrer: 'https://linkedin.com',
      pageUrl: 'https://kws.example/#interest',
      now,
    },
  );

  assert.deepEqual(payload, {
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
    referrer: 'https://linkedin.com',
    pageUrl: 'https://kws.example/#interest',
    submittedAt: '2026-11-26T08:00:00.000Z',
  });
});

test('buildWhatsAppUrl encodes prefilled message and preserves placeholder number', () => {
  const url = buildWhatsAppUrl('234XXXXXXXXXX', 'Hello KWS Academy');
  assert.equal(url, 'https://wa.me/234XXXXXXXXXX?text=Hello%20KWS%20Academy');
});

test('submitInterest resolves with { ok: true } after waiting ~1s', async () => {
  const start = Date.now();
  const payload = buildSubmissionPayload(INITIAL_FORM_VALUES);
  const res = await submitInterest(payload);
  const elapsed = Date.now() - start;
  assert.deepEqual(res, { ok: true });
  assert.ok(elapsed >= 900, `Expected >= 900ms delay, got ${elapsed}ms`);
});
