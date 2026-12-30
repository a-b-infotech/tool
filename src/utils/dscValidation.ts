import type { FieldDef } from '../types/tools';

const DUMMY_WORDS = new Set([
  'test',
  'testing',
  'tester',
  'admin',
  'administrator',
  'demo',
  'dummy',
  'sample',
  'fake',
  'bogus',
  'spam',
  'trash',
  'trial',
  'temp',
  'tmp',
  'user',
  'guest',
  'root',
  'name',
  'company',
  'firm',
  'organization',
  'org',
  'client',
  'applicant',
  'none',
  'null',
  'nil',
  'na',
  'unknown',
  'check',
  'hello',
  'hi',
  'ok',
  'xyz',
  'abc',
  'abcd',
  'abcde',
  'abcdef',
  'asdf',
  'qwer',
  'qwerty',
  'zxcv',
  'hjkl',
  'foo',
  'bar',
  'baz',
  'xxx',
  'yyy',
  'zzz',
]);

const GENERIC_FILLER_WORDS = new Set([
  'pvt',
  'ltd',
  'llp',
  'inc',
  'co',
  'traders',
  'enterprises',
  'enterprise',
  'solutions',
  'services',
  'india',
  'gujarat',
  'mr',
  'ms',
  'mrs',
  'shri',
]);

const KEYBOARD_MASH_SUBSTRINGS = [
  'asdf',
  'sdfg',
  'dfgh',
  'fghj',
  'ghjk',
  'hjkl',
  'qwer',
  'zxcv',
  'xcvb',
  'cvbn',
  'vbnm',
  'lkjh',
  'jhgf',
  'hgfd',
  'gfds',
  'fdsa',
  'mnbv',
  'nbvc',
  'poiu',
  'oiuy',
  'iuyt',
  'qazwsx',
  'wsxedc',
];

const DUMMY_PHONES = new Set([
  '0000000000',
  '1111111111',
  '2222222222',
  '3333333333',
  '4444444444',
  '5555555555',
  '6666666666',
  '7777777777',
  '8888888888',
  '9999999999',
  '1234567890',
  '0123456789',
  '9876543210',
  '1234512345',
  '9999988888',
  '1231231234',
]);

const DUMMY_EMAIL_DOMAINS = new Set([
  'test.com',
  'example.com',
  'example.org',
  'dummy.com',
  'fake.com',
  'mailinator.com',
  'yopmail.com',
  'tempmail.com',
]);

const CODE_OR_ID_KEYS = new Set([
  'applicantPan',
  'govtIdNumber',
  'employeeId',
  'empCode',
  'orgIdNumber',
  'authorizingIdNo',
  'idDetails',
  'frn',
  'gstin',
  'applicationId',
  'serialNo',
  'docDate',
  'meetingDate',
  'revocationDateTime',
  'websiteRef',
  'userLoginId',
  'tanNumber',
  'officePinCode',
  'dscSignSr',
  'dscEncrSr',
  'oldDscDate',
  'newDscDate',
  'user1Rights',
  'user1NextApprover',
  'user2Rights',
  'user2NextApprover',
]);

const PHONE_KEYS = new Set(['firmPhone', 'applicantMobile', 'officeTel', 'partner2Phone', 'officePhone', 'altMobile']);
const EMAIL_KEYS = new Set(['firmEmail', 'applicantEmail', 'partner2Email', 'deptEmail', 'officeEmail', 'user2Email']);
const DATE_ONLY_KEYS = new Set(['docDate', 'meetingDate', 'revocationDateTime', 'oldDscDate', 'newDscDate']);
const ALLOWED_CONSONANT_ABBREVS = new Set(['bldg', 'mgmt', 'ctrl', 'sqft', 'sqmt']);

function isAsciiGibberishWord(rawWord: string): boolean {
  const word = rawWord.replace(/[^a-zA-Z]/g, '');
  if (!word) return false;
  const lower = word.toLowerCase();

  // Single repeated letter across a 2+ letter token (e.g. aa, aaaa, xxxx)
  if (lower.length >= 2 && /^([a-z])\1+$/.test(lower)) return true;

  // 4+ consecutive identical letters inside a word (e.g. helloooo, aaaab)
  if (/([a-z])\1{3,}/.test(lower)) return true;

  // Repeated 1-3 char syllable loop (e.g. dfdf, asasas, fdsfds, abcabc)
  if (lower.length >= 6 && /^([a-z]{1,3})\1{2,}$/.test(lower)) return true;
  if (lower.length >= 6 && /^([a-z]{2,4})\1+$/.test(lower) && !['bonbon', 'tartar', 'berber'].includes(lower)) {
    return true;
  }

  // Known keyboard row mash sequences
  for (const seq of KEYBOARD_MASH_SUBSTRINGS) {
    if (lower.includes(seq)) return true;
  }

  // 6+ consecutive consonants (e.g. dfdsfdsfsda, sdfghj)
  if (/[bcdfghjklmnpqrstvwxyz]{6,}/.test(lower)) return true;

  // Lowercase/mixed-case word of 4+ chars with zero vowels (allow ALL-CAPS acronyms like HDFC, GNFC, GSRTC)
  const isAllCaps = word === word.toUpperCase() && word !== lower;
  const vowelMatches = lower.match(/[aeiouy]/g);
  const vowelCount = vowelMatches ? vowelMatches.length : 0;

  if (lower.length >= 4 && vowelCount === 0 && !isAllCaps && !ALLOWED_CONSONANT_ABBREVS.has(lower)) {
    return true;
  }

  // Long word (8+ letters) with <= 1 vowel (e.g. dfdsfdsfsda -> 1 vowel in 11 chars)
  if (lower.length >= 8 && !isAllCaps && vowelCount / lower.length < 0.14) {
    return true;
  }

  return false;
}

export function isDummyTextValue(raw: string): boolean {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return false;

  // Single character entries or all-punctuation/underscore placeholders
  const alnumOnly = trimmed.replace(/[^a-zA-Z0-9\u0A80-\u0AFF\u0900-\u097F]/g, '');
  if (alnumOnly.length <= 1) return true;

  // Entire value is repeated same character (e.g. "aaaa", "----", "11111")
  if (/^(.)\1{1,}$/.test(alnumOnly.toLowerCase())) return true;

  // Plain sequential / placeholder numbers like 1234, 12345, 123456
  if (/^(0123456789|123456789|12345678|1234567|123456|12345|1234|123)$/.test(alnumOnly)) {
    return true;
  }

  const normalized = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9\u0A80-\u0AFF\u0900-\u097F\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (DUMMY_WORDS.has(normalized)) return true;

  const words = normalized.split(' ').filter(Boolean);
  if (words.length > 0) {
    // Reject if every word is a dummy word or generic corporate filler (e.g. "test pvt ltd", "admin user", "demo firm")
    const hasDummyWord = words.some((w) => DUMMY_WORDS.has(w));
    const allDummyOrFiller = words.every(
      (w) => DUMMY_WORDS.has(w) || GENERIC_FILLER_WORDS.has(w) || /^\d{1,3}$/.test(w)
    );
    if (hasDummyWord && allDummyOrFiller) return true;
  }

  // Check original whitespace/punctuation tokens for gibberish (e.g. "dfdsfdsfsda", "asdasd")
  const rawTokens = trimmed.split(/[\s,;|/.-]+/).filter(Boolean);
  if (rawTokens.some((tok) => isAsciiGibberishWord(tok))) {
    return true;
  }

  return false;
}

export function isDummyPhoneValue(raw: string): boolean {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return false;
  if (digits.length < 6) return true;
  if (/^(\d)\1+$/.test(digits)) return true;
  const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
  if (DUMMY_PHONES.has(digits) || DUMMY_PHONES.has(last10)) return true;
  return false;
}

export function isDummyEmailValue(raw: string): boolean {
  const email = String(raw || '').trim().toLowerCase();
  if (!email) return false;
  const atIdx = email.indexOf('@');
  if (atIdx <= 0) return true;
  const local = email.slice(0, atIdx);
  const domain = email.slice(atIdx + 1);
  if (!domain || !domain.includes('.')) return true;
  if (DUMMY_EMAIL_DOMAINS.has(domain)) return true;
  const cleanLocal = local.replace(/[^a-z0-9]/g, '');
  if (DUMMY_WORDS.has(cleanLocal)) return true;
  if (cleanLocal.length >= 3 && /^([a-z0-9])\1+$/.test(cleanLocal)) return true;
  if (isAsciiGibberishWord(local)) return true;
  return false;
}

export function isDummyIdOrCodeValue(raw: string): boolean {
  const val = String(raw || '').trim();
  if (!val) return false;
  const clean = val.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  if (clean.length <= 2) return true;
  if (/^(.)\1+$/.test(clean)) return true;
  if (DUMMY_WORDS.has(clean)) return true;
  for (const seq of KEYBOARD_MASH_SUBSTRINGS) {
    if (clean.includes(seq)) return true;
  }
  return false;
}

/**
 * Returns true when a DSC Letter form submission should NOT be saved to the database
 * (e.g. blank/unchanged form, single-char junk, or dummy/gibberish entries like admin, test, aaaa, dfdsfdsfsda).
 */
export function isDummyDscSubmission(
  values: Record<string, string>,
  baselineDefaults: Record<string, string>,
  fields?: FieldDef[]
): boolean {
  const keys = fields ? fields.map((f) => f.key) : Object.keys(values);
  const editedEntries: Array<[string, string]> = [];

  for (const key of keys) {
    const cur = String(values[key] ?? '').trim();
    const base = String(baselineDefaults[key] ?? '').trim();
    if (cur && cur !== base) {
      editedEntries.push([key, cur]);
    }
  }

  // No meaningful edits made by the user
  if (editedEntries.length === 0) return true;

  let validFieldCount = 0;

  for (const [key, val] of editedEntries) {
    // Dropdown selections don't count as dummy and don't count as user-entered details alone
    const fieldMeta = fields?.find((f) => f.key === key);
    if (fieldMeta?.type === 'select') {
      continue;
    }

    if (PHONE_KEYS.has(key)) {
      if (isDummyPhoneValue(val)) return true;
      validFieldCount++;
      continue;
    }

    if (EMAIL_KEYS.has(key)) {
      if (isDummyEmailValue(val)) return true;
      validFieldCount++;
      continue;
    }

    if (CODE_OR_ID_KEYS.has(key)) {
      if (isDummyIdOrCodeValue(val)) return true;
      if (!DATE_ONLY_KEYS.has(key)) validFieldCount++;
      continue;
    }

    if (isDummyTextValue(val)) {
      return true;
    }
    validFieldCount++;
  }

  return validFieldCount === 0;
}
