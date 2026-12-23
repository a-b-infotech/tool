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
  membershipOrRegNo: string;
  city?: string;
  address?: string;
  designation?: string;
  createdAt: string;
  lastLoginAt?: string;
  role: 'admin' | 'user';
}

export interface ActiveSession {
  user: UserAccount;
  sessionToken: string;
  expiresAt: number;
}

export const SESSION_DURATION_MS = 60 * 60 * 1000; // 1 hour automatic logout

// Strictly in-memory session (NO localStorage / NO sessionStorage user data)
let memorySession: ActiveSession | null = null;

export function clearLegacyBrowserStorage(): void {
  try {
    localStorage.clear();
    sessionStorage.clear();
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
    memberName: user.fullName || DEFAULT_FIRM_PROFILE.memberName,
    membershipNo: user.membershipOrRegNo || '',
    designation: user.designation || DEFAULT_FIRM_PROFILE.designation,
    address: user.address || '',
    city: user.city || '',
    email: user.email || '',
    phone: user.phone || '',
  };
}

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(`ab-infotech-v1:${text}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 2166136261;
  for (let i = 0; i < data.length; i++) {
    hash ^= data[i];
    hash = Math.imul(hash, 16777619);
  }
  return `fnv_${(hash >>> 0).toString(16)}`;
}

async function callSheetApi<T>(payload: Record<string, unknown>): Promise<T> {
  const endpoint = getSheetEndpoint();
  if (!endpoint) {
    throw new Error('Google Sheet backend is not configured.');
  }
  const res = await fetch(endpoint, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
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
    const err = new Error(json.error || 'Authentication request failed.') as Error & {
      code?: string;
    };
    err.code = json.code;
    throw err;
  }
  return json;
}

export function getActiveSession(): ActiveSession | null {
  if (!memorySession) return null;
  if (Date.now() >= memorySession.expiresAt) {
    memorySession = null;
    return null;
  }
  return memorySession;
}

export function getCurrentUser(): UserAccount | null {
  return getActiveSession()?.user || null;
}

export function getSessionRemainingMs(): number {
  const s = getActiveSession();
  if (!s) return 0;
  return Math.max(0, s.expiresAt - Date.now());
}

export async function registerUser(input: {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  firmName: string;
  frn: string;
  membershipOrRegNo: string;
  designation: string;
  city: string;
  address: string;
}): Promise<ActiveSession> {
  const email = input.email.trim().toLowerCase();
  if (!input.fullName.trim()) throw new Error('Please enter your full name.');
  if (!email || !email.includes('@')) throw new Error('Please enter a valid email address.');
  if (input.password.length < 6) throw new Error('Password must be at least 6 characters.');

  const passwordHash = await sha256Hex(input.password);

  const resp = await callSheetApi<{
    user: UserAccount;
    sessionToken?: string;
    expiresAt?: number;
  }>({
    action: 'signup',
    fullName: input.fullName.trim(),
    email,
    phone: input.phone.trim(),
    firmName: input.firmName.trim() || input.fullName.trim(),
    frn: input.frn.trim(),
    membershipOrRegNo: input.membershipOrRegNo.trim(),
    city: input.city.trim(),
    address: input.address.trim(),
    designation: input.designation.trim() || 'Proprietor / Partner',
    passwordHash,
  });

  const session: ActiveSession = {
    user: resp.user,
    sessionToken: resp.sessionToken || `mem_${Date.now()}`,
    expiresAt: resp.expiresAt || Date.now() + SESSION_DURATION_MS,
  };
  memorySession = session;
  return session;
}

export async function loginUser(emailRaw: string, password: string): Promise<ActiveSession> {
  const email = emailRaw.trim().toLowerCase();
  if (!email || !password) throw new Error('Please enter both email and password.');
  const passwordHash = await sha256Hex(password);

  const resp = await callSheetApi<{
    user: UserAccount;
    sessionToken?: string;
    expiresAt?: number;
  }>({
    action: 'login',
    email,
    passwordHash,
  });

  const session: ActiveSession = {
    user: resp.user,
    sessionToken: resp.sessionToken || `mem_${Date.now()}`,
    expiresAt: resp.expiresAt || Date.now() + SESSION_DURATION_MS,
  };
  memorySession = session;
  return session;
}

export async function refreshUserFromSheet(): Promise<ActiveSession> {
  const cur = getActiveSession();
  if (!cur) throw new Error('Session expired.');
  const resp = await callSheetApi<{ user: UserAccount; expiresAt?: number }>({
    action: 'getProfile',
    email: cur.user.email,
    sessionToken: cur.sessionToken,
  });
  memorySession = {
    user: resp.user,
    sessionToken: cur.sessionToken,
    expiresAt: resp.expiresAt || cur.expiresAt,
  };
  return memorySession;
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
    memberName: profile.memberName,
    membershipNo: profile.membershipNo,
    designation: profile.designation,
    address: profile.address,
    city: profile.city,
    phone: profile.phone,
  });
  memorySession = { ...cur, user: resp.user };
  return resp.user;
}

export async function logoutUser(): Promise<void> {
  const token = memorySession?.sessionToken;
  memorySession = null;
  clearLegacyBrowserStorage();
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
  return resp.users;
}

export async function adminInsertUser(input: {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  firmName: string;
  frn: string;
  membershipOrRegNo: string;
  city: string;
  address: string;
  designation: string;
}): Promise<UserAccount> {
  const cur = getActiveSession();
  if (!cur || !isAdminUser(cur.user)) throw new Error('Admin access required.');
  const resp = await callSheetApi<{ user: UserAccount }>({
    action: 'adminInsertUser',
    sessionToken: cur.sessionToken,
    ...input,
  });
  return resp.user;
}

export async function adminUpdateUser(input: {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  firmName: string;
  frn: string;
  membershipOrRegNo: string;
  city: string;
  address: string;
  designation: string;
  newPassword?: string;
}): Promise<UserAccount> {
  const cur = getActiveSession();
  if (!cur || !isAdminUser(cur.user)) throw new Error('Admin access required.');
  const resp = await callSheetApi<{ user: UserAccount }>({
    action: 'adminUpdateUser',
    sessionToken: cur.sessionToken,
    ...input,
  });
  return resp.user;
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
