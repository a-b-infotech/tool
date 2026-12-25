import { BRAND } from '../data/brand';
import type { FirmProfile } from '../types/tools';
import { DEFAULT_FIRM_PROFILE } from './firmProfile';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  firmName: string;
  frn?: string;
  gstin?: string;
  membershipNo?: string;
  membershipOrRegNo: string;
  city?: string;
  address?: string;
  designation?: string;
  createdAt: string;
  lastLoginAt?: string;
  role: 'admin' | 'user';
  password?: string;
}

export interface ActiveSession {
  user: UserAccount;
  sessionToken: string;
}

export const INACTIVITY_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes of inactivity triggers logout

const TOKEN_STORAGE_KEY = 'ab_infotech_session_token_v1';
const ACTIVITY_STORAGE_KEY = 'ab_infotech_last_activity_v1';

// In-memory user/firm state; only opaque sessionToken + timestamp kept in sessionStorage for refresh
let memorySession: ActiveSession | null = null;

export function clearLegacyLocalStorage(): void {
  try {
    localStorage.clear();
  } catch {
    // ignore
  }
}

export function getStoredSessionToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredLastActivity(): number {
  try {
    const raw = sessionStorage.getItem(ACTIVITY_STORAGE_KEY);
    return raw ? Number(raw) : Date.now();
  } catch {
    return Date.now();
  }
}

export function setStoredLastActivity(ts: number): void {
  try {
    sessionStorage.setItem(ACTIVITY_STORAGE_KEY, String(ts));
  } catch {
    // ignore
  }
}

function saveSessionTokenOnly(token: string) {
  try {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    sessionStorage.setItem(ACTIVITY_STORAGE_KEY, String(Date.now()));
  } catch {
    // ignore
  }
}

function clearSessionTokenStorage() {
  try {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(ACTIVITY_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function getSheetEndpoint(): string {
  return BRAND.gsheetWebAppUrl || '';
}

export function isCloudSheetConfigured(): boolean {
  return Boolean(getSheetEndpoint());
}

export function isAdminUser(user: UserAccount | null): boolean {
  return Boolean(
    user && user.role === 'admin' && user.email.toLowerCase() === 'abinfodsc@gmail.com'
  );
}

export function userToFirmProfile(user: UserAccount | null): FirmProfile {
  if (!user) return DEFAULT_FIRM_PROFILE;
  return {
    firmName: user.firmName || DEFAULT_FIRM_PROFILE.firmName,
    frn: user.frn || '',
    gstin: user.gstin || '',
    memberName: user.fullName || DEFAULT_FIRM_PROFILE.memberName,
    membershipNo: user.membershipNo || '',
    registrationId: user.membershipOrRegNo || '',
    designation: user.designation || DEFAULT_FIRM_PROFILE.designation,
    address: user.address || '',
    city: user.city || '',
    email: user.email || '',
    phone: user.phone || '',
  };
}

const CLIENT_TRANSPORT_KEY = 'ABInfotech@2026Client';

async function sha256Bytes(input: string): Promise<Uint8Array> {
  const encoded = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return new Uint8Array(digest);
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function toWebSafeBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromWebSafeBase64(b64: string): Uint8Array {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const std = b64.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const bin = atob(std);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

async function encryptTransportPassword(plain: string): Promise<string> {
  if (!plain) return '';
  if (typeof crypto === 'undefined' || !crypto.subtle) return plain;
  const ivSeed =
    typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}:${Math.random()}`;
  const ivHex = bytesToHex(await sha256Bytes(ivSeed)).slice(0, 24);
  const plainBytes = new TextEncoder().encode(plain);
  const cipher = new Uint8Array(plainBytes.length);
  for (let i = 0; i < plainBytes.length; i++) {
    const blockIdx = Math.floor(i / 32);
    const offset = i % 32;
    const block = await sha256Bytes(`${CLIENT_TRANSPORT_KEY}:STREAM:${ivHex}:${blockIdx}`);
    cipher[i] = plainBytes[i] ^ block[offset];
  }
  const cipherB64 = toWebSafeBase64(cipher);
  const macHex = bytesToHex(
    await sha256Bytes(`${CLIENT_TRANSPORT_KEY}:MAC:${ivHex}:${cipherB64}`)
  ).slice(0, 16);
  return `tenc1.${ivHex}.${cipherB64}.${macHex}`;
}

async function decryptTransportPassword(val: string): Promise<string> {
  const raw = String(val || '').trim();
  if (!raw || !raw.startsWith('tenc1.')) return raw;
  if (typeof crypto === 'undefined' || !crypto.subtle) return '';
  const parts = raw.slice('tenc1.'.length).split('.');
  if (parts.length !== 3) return '';
  const [ivHex, cipherB64, macHex] = parts;
  const expectedMac = bytesToHex(
    await sha256Bytes(`${CLIENT_TRANSPORT_KEY}:MAC:${ivHex}:${cipherB64}`)
  ).slice(0, 16);
  if (macHex !== expectedMac) return '';
  const cipher = fromWebSafeBase64(cipherB64);
  const plain = new Uint8Array(cipher.length);
  for (let i = 0; i < cipher.length; i++) {
    const blockIdx = Math.floor(i / 32);
    const offset = i % 32;
    const block = await sha256Bytes(`${CLIENT_TRANSPORT_KEY}:STREAM:${ivHex}:${blockIdx}`);
    plain[i] = cipher[i] ^ block[offset];
  }
  return new TextDecoder().decode(plain);
}

const CLIENT_WRITE_ACTIONS = new Set([
  'signup',
  'updateProfile',
  'saveDscLetter',
  'adminInsertUser',
  'adminUpdateUser',
  'adminDeleteUser',
  'adminInsertDscLetter',
  'adminUpdateDscLetter',
  'adminDeleteDscLetter',
]);

let writeQueuePromise: Promise<unknown> = Promise.resolve();

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableSheetMessage(msg: string): boolean {
  const low = msg.toLowerCase();
  return (
    low.includes('failed to fetch') ||
    low.includes('networkerror') ||
    low.includes('load failed') ||
    low.includes('obtain lock') ||
    low.includes('lock timeout') ||
    low.includes('service invoked too many times') ||
    low.includes('exceeded maximum execution time') ||
    low.includes('server error (http 429)') ||
    low.includes('server error (http 500)') ||
    low.includes('server error (http 502)') ||
    low.includes('server error (http 503)') ||
    low.includes('server error (http 504)') ||
    low.includes('unexpected response from google sheet endpoint')
  );
}

async function fetchSheetOnce<T>(endpoint: string, payload: Record<string, unknown>): Promise<T> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? window.setTimeout(() => controller.abort(), 25000) : null;
  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      ...(controller ? { signal: controller.signal } : {}),
    });
  } finally {
    if (timeoutId !== null) window.clearTimeout(timeoutId);
  }

  if (!res.ok) {
    throw new Error(`Authentication server error (HTTP ${res.status}).`);
  }
  const text = await res.text();
  let json: { ok: boolean; error?: string; code?: string } & T;
  try {
    json = JSON.parse(text) as { ok: boolean; error?: string; code?: string } & T;
  } catch {
    throw new Error('Unexpected response from Google Sheet endpoint.');
  }
  if (!json.ok) {
    const rawMsg = json.error || 'Authentication request failed.';
    const isOldScriptMismatch =
      (payload.action === 'login' && rawMsg === 'Email and password are required.' && Boolean(payload.encryptedPassword)) ||
      (payload.action === 'signup' && rawMsg === 'Password is required.' && Boolean(payload.encryptedPassword));
    const msg = isOldScriptMismatch
      ? 'Google Apps Script needs New version deployment: copy google-apps-script/Code.gs into Extensions -> Apps Script and click Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy.'
      : rawMsg;
    const err = new Error(msg) as Error & { code?: string };
    err.code = json.code;
    throw err;
  }
  return json;
}

async function executeSheetWithRetry<T>(endpoint: string, payload: Record<string, unknown>): Promise<T> {
  const maxAttempts = 3;
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fetchSheetOnce<T>(endpoint, payload);
    } catch (err) {
      lastErr = err;
      const e = err as Error & { code?: string; name?: string };
      if (e.code === 'SESSION_EXPIRED') throw err;
      const msg = e?.message || '';
      const retryable =
        err instanceof TypeError || e?.name === 'AbortError' || isRetryableSheetMessage(msg);
      if (!retryable || attempt === maxAttempts) {
        if (e?.name === 'AbortError') {
          throw new Error('Google Sheet request timed out. Please try again in a moment.');
        }
        throw err;
      }
      const jitter = Math.floor(Math.random() * 350);
      await sleepMs(attempt * 800 + jitter);
    }
  }
  throw lastErr;
}

async function callSheetApi<T>(payload: Record<string, unknown>): Promise<T> {
  const endpoint = getSheetEndpoint();
  if (!endpoint) {
    throw new Error('Google Sheet backend is not configured.');
  }
  const action = String(payload.action || '');
  if (CLIENT_WRITE_ACTIONS.has(action)) {
    const queued = writeQueuePromise.then(
      () => executeSheetWithRetry<T>(endpoint, payload),
      () => executeSheetWithRetry<T>(endpoint, payload)
    );
    writeQueuePromise = queued.catch(() => undefined);
    return queued;
  }
  return executeSheetWithRetry<T>(endpoint, payload);
}

export function getActiveSession(): ActiveSession | null {
  return memorySession;
}

export function getCurrentUser(): UserAccount | null {
  return memorySession?.user || null;
}

export async function registerUser(input: {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  firmName: string;
  frn: string;
  gstin: string;
  membershipNo: string;
  membershipOrRegNo: string;
  designation: string;
  city: string;
  address: string;
}): Promise<ActiveSession> {
  const email = input.email.trim().toLowerCase();
  if (!input.fullName.trim()) throw new Error('Please enter your full name.');
  if (!email || !email.includes('@')) throw new Error('Please enter a valid email address.');
  if (input.password.length < 6) throw new Error('Password must be at least 6 characters.');

  const encryptedPassword = await encryptTransportPassword(input.password);

  const resp = await callSheetApi<{
    user: UserAccount;
    sessionToken?: string;
  }>({
    action: 'signup',
    fullName: input.fullName.trim(),
    email,
    phone: input.phone.trim(),
    firmName: input.firmName.trim() || input.fullName.trim(),
    frn: input.frn.trim(),
    gstin: input.gstin.trim(),
    membershipNo: input.membershipNo.trim(),
    membershipOrRegNo: input.membershipOrRegNo.trim(),
    city: input.city.trim(),
    address: input.address.trim(),
    designation: input.designation.trim() || 'Proprietor / Partner',
    encryptedPassword,
  });

  const token = resp.sessionToken || `mem_${Date.now()}`;
  const session: ActiveSession = {
    user: resp.user,
    sessionToken: token,
  };
  memorySession = session;
  saveSessionTokenOnly(token);
  return session;
}

export async function loginUser(emailRaw: string, password: string): Promise<ActiveSession> {
  const email = emailRaw.trim().toLowerCase();
  if (!email || !password) throw new Error('Please enter both email and password.');

  const encryptedPassword = await encryptTransportPassword(password);

  const resp = await callSheetApi<{
    user: UserAccount;
    sessionToken?: string;
  }>({
    action: 'login',
    email,
    encryptedPassword,
  });

  const token = resp.sessionToken || `mem_${Date.now()}`;
  const session: ActiveSession = {
    user: resp.user,
    sessionToken: token,
  };
  memorySession = session;
  saveSessionTokenOnly(token);
  return session;
}

export async function restoreSessionFromSheet(): Promise<ActiveSession | null> {
  const token = getStoredSessionToken();
  if (!token) return null;
  const lastAct = getStoredLastActivity();
  if (Date.now() - lastAct >= INACTIVITY_TIMEOUT_MS) {
    clearSessionTokenStorage();
    return null;
  }
  try {
    const resp = await callSheetApi<{ user: UserAccount }>({
      action: 'getProfile',
      sessionToken: token,
    });
    const session: ActiveSession = {
      user: resp.user,
      sessionToken: token,
    };
    memorySession = session;
    setStoredLastActivity(Date.now());
    return session;
  } catch {
    clearSessionTokenStorage();
    memorySession = null;
    return null;
  }
}

export async function syncFirmProfileToSheet(profile: FirmProfile): Promise<UserAccount | null> {
  const cur = getActiveSession();
  if (!cur) return null;
  const resp = await callSheetApi<{ user: UserAccount }>({
    action: 'updateProfile',
    email: cur.user.email,
    sessionToken: cur.sessionToken,
    firmName: profile.firmName,
    frn: profile.frn,
    gstin: profile.gstin,
    memberName: profile.memberName,
    membershipNo: profile.membershipNo,
    registrationId: profile.registrationId,
    designation: profile.designation,
    address: profile.address,
    city: profile.city,
    phone: profile.phone,
  });
  memorySession = { ...cur, user: resp.user };
  return resp.user;
}

export async function logoutUser(): Promise<void> {
  const token = memorySession?.sessionToken || getStoredSessionToken();
  memorySession = null;
  clearSessionTokenStorage();
  clearLegacyLocalStorage();
  if (token && isCloudSheetConfigured()) {
    try {
      await callSheetApi({ action: 'logout', sessionToken: token });
    } catch {
      // ignore network failure on logout
    }
  }
}

// ==================== ADMIN API ====================
export async function adminListUsers(): Promise<UserAccount[]> {
  const cur = getActiveSession();
  if (!cur || !isAdminUser(cur.user)) throw new Error('Admin access required.');
  const resp = await callSheetApi<{ users: UserAccount[] }>({
    action: 'adminListUsers',
    sessionToken: cur.sessionToken,
  });
  return Promise.all(
    resp.users.map(async (u) => ({
      ...u,
      password: u.password ? await decryptTransportPassword(u.password) : '',
    }))
  );
}

export async function adminInsertUser(input: {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  firmName: string;
  frn: string;
  gstin: string;
  membershipNo: string;
  membershipOrRegNo: string;
  city: string;
  address: string;
  designation: string;
}): Promise<UserAccount> {
  const cur = getActiveSession();
  if (!cur || !isAdminUser(cur.user)) throw new Error('Admin access required.');
  const { password, ...rest } = input;
  const encryptedPassword = await encryptTransportPassword(password);
  const resp = await callSheetApi<{ user: UserAccount }>({
    action: 'adminInsertUser',
    sessionToken: cur.sessionToken,
    ...rest,
    encryptedPassword,
  });
  return {
    ...resp.user,
    password: resp.user.password ? await decryptTransportPassword(resp.user.password) : '',
  };
}

export async function adminUpdateUser(input: {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  firmName: string;
  frn: string;
  gstin: string;
  membershipNo: string;
  membershipOrRegNo: string;
  city: string;
  address: string;
  designation: string;
  role?: 'admin' | 'user';
  createdAt?: string;
  lastLoginAt?: string;
  newPassword?: string;
}): Promise<UserAccount> {
  const cur = getActiveSession();
  if (!cur || !isAdminUser(cur.user)) throw new Error('Admin access required.');
  const { newPassword, ...rest } = input;
  const encryptedNewPassword = newPassword
    ? await encryptTransportPassword(newPassword)
    : undefined;
  const resp = await callSheetApi<{ user: UserAccount }>({
    action: 'adminUpdateUser',
    sessionToken: cur.sessionToken,
    ...rest,
    ...(encryptedNewPassword ? { encryptedNewPassword } : {}),
  });
  return {
    ...resp.user,
    password: resp.user.password ? await decryptTransportPassword(resp.user.password) : '',
  };
}

export async function adminDeleteUser(id: string): Promise<void> {
  const cur = getActiveSession();
  if (!cur || !isAdminUser(cur.user)) throw new Error('Admin access required.');
  await callSheetApi({
    action: 'adminDeleteUser',
    sessionToken: cur.sessionToken,
    id,
  });
}

// ==================== DSC LETTERS GOOGLE SHEET API ====================
export interface DscLetterSubmissionRecord {
  submissionId: string;
  submittedAt: string;
  toolSlug: string;
  toolName: string;
  triggerAction: string;
  accountUserEmail: string;
  accountUserName: string;
  firmOrOrgName: string;
  applicantName: string;
  applicantPhone: string;
  applicantEmail: string;
  applicantPanOrId: string;
  authorizingPerson: string;
  partner2Details: string;
  gstinFrn: string;
  place: string;
  documentDate: string;
  address: string;
  allFieldsSummary: string;
  allFieldsJson: string;
}

export async function saveDscLetterToSheet(input: {
  submissionId: string;
  toolSlug: string;
  toolName: string;
  triggerAction: string;
  values: Record<string, string>;
  fieldLabels: Record<string, string>;
}): Promise<{ submissionId: string; submittedAt: string; sheetName?: string }> {
  const curUser = getCurrentUser();
  const resp = await callSheetApi<{
    submissionId: string;
    submittedAt: string;
    sheetName?: string;
  }>({
    action: 'saveDscLetter',
    submissionId: input.submissionId,
    toolSlug: input.toolSlug,
    toolName: input.toolName,
    triggerAction: input.triggerAction,
    accountUserEmail: curUser?.email || 'Guest',
    accountUserName: curUser?.fullName || 'Guest',
    values: input.values,
    fieldLabels: input.fieldLabels,
  });
  return resp;
}

export async function adminListDscLetters(): Promise<DscLetterSubmissionRecord[]> {
  const cur = getActiveSession();
  if (!cur || !isAdminUser(cur.user)) throw new Error('Admin access required.');
  const resp = await callSheetApi<{ records: DscLetterSubmissionRecord[] }>({
    action: 'adminListDscLetters',
    sessionToken: cur.sessionToken,
  });
  return resp.records || [];
}

export async function adminDeleteDscLetter(submissionId: string): Promise<void> {
  const cur = getActiveSession();
  if (!cur || !isAdminUser(cur.user)) throw new Error('Admin access required.');
  await callSheetApi({
    action: 'adminDeleteDscLetter',
    sessionToken: cur.sessionToken,
    submissionId,
  });
}

export async function adminInsertDscLetter(
  input: Omit<DscLetterSubmissionRecord, 'submissionId' | 'submittedAt'>
): Promise<DscLetterSubmissionRecord> {
  const cur = getActiveSession();
  if (!cur || !isAdminUser(cur.user)) throw new Error('Admin access required.');
  const resp = await callSheetApi<{ record: DscLetterSubmissionRecord }>({
    action: 'adminInsertDscLetter',
    sessionToken: cur.sessionToken,
    ...input,
  });
  return resp.record;
}

export async function adminUpdateDscLetter(
  input: DscLetterSubmissionRecord
): Promise<DscLetterSubmissionRecord> {
  const cur = getActiveSession();
  if (!cur || !isAdminUser(cur.user)) throw new Error('Admin access required.');
  const resp = await callSheetApi<{ record: DscLetterSubmissionRecord }>({
    action: 'adminUpdateDscLetter',
    sessionToken: cur.sessionToken,
    ...input,
  });
  return resp.record;
}
