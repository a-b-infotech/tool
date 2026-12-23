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
}

const SESSION_KEY = 'ab_infotech_session_v3';

export function getSheetEndpoint(): string {
  return BRAND.gsheetWebAppUrl || '';
}

export function isCloudSheetConfigured(): boolean {
  return Boolean(getSheetEndpoint());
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
    throw new Error(
      'Database service is not configured yet. Please deploy Code.gs on abinfotooldata and set its /exec URL.'
    );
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
  let json: { ok: boolean; error?: string } & T;
  try {
    json = JSON.parse(text) as { ok: boolean; error?: string } & T;
  } catch {
    throw new Error('Unexpected response from database endpoint.');
  }
  if (!json.ok) {
    throw new Error(json.error || 'Authentication request failed.');
  }
  return json;
}

export function getCurrentUser(): UserAccount | null {
  try {
    // Store only current session in sessionStorage; source of truth is always Google Sheet
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserAccount) : null;
  } catch {
    return null;
  }
}

function saveSessionUser(user: UserAccount) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    // ignore
  }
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
}): Promise<UserAccount> {
  const email = input.email.trim().toLowerCase();
  if (!input.fullName.trim()) throw new Error('Please enter your full name.');
  if (!email || !email.includes('@')) throw new Error('Please enter a valid email address.');
  if (input.password.length < 6) throw new Error('Password must be at least 6 characters.');

  const passwordHash = await sha256Hex(input.password);

  const resp = await callSheetApi<{ user: UserAccount }>({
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

  saveSessionUser(resp.user);
  return resp.user;
}

export async function loginUser(emailRaw: string, password: string): Promise<UserAccount> {
  const email = emailRaw.trim().toLowerCase();
  if (!email || !password) throw new Error('Please enter both email and password.');
  const passwordHash = await sha256Hex(password);

  const resp = await callSheetApi<{ user: UserAccount }>({
    action: 'login',
    email,
    passwordHash,
  });

  saveSessionUser(resp.user);
  return resp.user;
}

export async function refreshUserFromSheet(email: string): Promise<UserAccount> {
  const resp = await callSheetApi<{ user: UserAccount }>({
    action: 'getProfile',
    email: email.trim().toLowerCase(),
  });
  saveSessionUser(resp.user);
  return resp.user;
}

export async function syncFirmProfileToSheet(
  user: UserAccount | null,
  profile: FirmProfile
): Promise<UserAccount | null> {
  if (!user) return null;
  const resp = await callSheetApi<{ user: UserAccount }>({
    action: 'updateProfile',
    email: user.email,
    firmName: profile.firmName,
    frn: profile.frn,
    memberName: profile.memberName,
    membershipNo: profile.membershipNo,
    designation: profile.designation,
    address: profile.address,
    city: profile.city,
    phone: profile.phone,
  });
  saveSessionUser(resp.user);
  return resp.user;
}

export function logoutUser(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    // Clean up any legacy local storage keys
    localStorage.removeItem('ab_infotech_users_v1');
    localStorage.removeItem('ab_infotech_users_v2');
    localStorage.removeItem('ab_infotech_session_v1');
    localStorage.removeItem('ab_infotech_session_v2');
    localStorage.removeItem('ab_infotech_tools_firm_profile_v1');
    localStorage.removeItem('ab_infotech_tools_firm_profile_v2');
    localStorage.removeItem('ab_infotech_gsheet_url_v1');
  } catch {
    // ignore
  }
}
