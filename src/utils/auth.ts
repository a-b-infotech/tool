import { BRAND } from '../data/brand';
import type { FirmProfile } from '../types/tools';
import { loadFirmProfile, saveFirmProfile } from './firmProfile';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  firmName: string;
  membershipOrRegNo: string;
  city?: string;
  address?: string;
  designation?: string;
  createdAt: string;
}

interface StoredUser extends UserAccount {
  passwordHash: string;
}

const USERS_KEY = 'ab_infotech_users_v2';
const SESSION_KEY = 'ab_infotech_session_v2';
const ENDPOINT_OVERRIDE_KEY = 'ab_infotech_gsheet_url_v1';

export function getSheetEndpoint(): string {
  try {
    const override = localStorage.getItem(ENDPOINT_OVERRIDE_KEY)?.trim();
    if (override) return override;
  } catch {
    // ignore
  }
  return BRAND.gsheetWebAppUrl || '';
}

export function setSheetEndpointOverride(url: string): void {
  try {
    const clean = url.trim();
    if (clean) localStorage.setItem(ENDPOINT_OVERRIDE_KEY, clean);
    else localStorage.removeItem(ENDPOINT_OVERRIDE_KEY);
  } catch {
    // ignore
  }
}

export function isCloudSheetConfigured(): boolean {
  return Boolean(getSheetEndpoint());
}

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(`ab-infotech-v1:${text}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash if Web Crypto unavailable on non-HTTPS localhost IP
  let hash = 2166136261;
  for (let i = 0; i < data.length; i++) {
    hash ^= data[i];
    hash = Math.imul(hash, 16777619);
  }
  return `fnv_${(hash >>> 0).toString(16)}`;
}

async function callSheetApi<T>(payload: Record<string, unknown>): Promise<T> {
  const endpoint = getSheetEndpoint();
  if (!endpoint) throw new Error('Google Sheet Web App URL is not configured.');
  // Use text/plain to avoid CORS preflight OPTIONS on Google Apps Script Web Apps
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Google Sheet server returned HTTP ${res.status}.`);
  }
  const json = (await res.json()) as { ok: boolean; error?: string } & T;
  if (!json.ok) {
    throw new Error(json.error || 'Google Sheet authentication request failed.');
  }
  return json;
}

function readLocalUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getCurrentUser(): UserAccount | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserAccount) : null;
  } catch {
    return null;
  }
}

function syncSessionAndFirm(user: UserAccount) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  const cur = loadFirmProfile();
  saveFirmProfile({
    ...cur,
    firmName: user.firmName || cur.firmName,
    memberName: user.fullName || cur.memberName,
    email: user.email || cur.email,
    phone: user.phone || cur.phone,
    membershipNo: user.membershipOrRegNo || cur.membershipNo,
    city: user.city || cur.city,
    address: user.address || cur.address,
    designation: user.designation || cur.designation,
  });
}

export async function registerUser(input: {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  firmName: string;
  membershipOrRegNo: string;
}): Promise<{ user: UserAccount; mode: 'google-sheet' | 'local' }> {
  const email = input.email.trim().toLowerCase();
  if (!input.fullName.trim()) throw new Error('Please enter your full name.');
  if (!email || !email.includes('@')) throw new Error('Please enter a valid email address.');
  if (input.password.length < 6) throw new Error('Password must be at least 6 characters.');

  const passwordHash = await sha256Hex(input.password);
  const currentFirm = loadFirmProfile();

  if (isCloudSheetConfigured()) {
    const resp = await callSheetApi<{ user: UserAccount }>({
      action: 'signup',
      fullName: input.fullName.trim(),
      email,
      passwordHash,
      phone: input.phone.trim(),
      firmName: input.firmName.trim() || input.fullName.trim(),
      membershipOrRegNo: input.membershipOrRegNo.trim(),
      city: currentFirm.city,
      address: currentFirm.address,
      designation: currentFirm.designation,
    });
    syncSessionAndFirm(resp.user);
    return { user: resp.user, mode: 'google-sheet' };
  }

  // Local browser fallback
  const users = readLocalUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error('An account with this email already exists on this browser. Please log in.');
  }

  const created: StoredUser = {
    id: `usr_${Date.now()}`,
    fullName: input.fullName.trim(),
    email,
    phone: input.phone.trim(),
    firmName: input.firmName.trim() || input.fullName.trim(),
    membershipOrRegNo: input.membershipOrRegNo.trim(),
    city: currentFirm.city,
    address: currentFirm.address,
    designation: currentFirm.designation,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  writeLocalUsers([...users, created]);
  const { passwordHash: _h, ...pub } = created;
  syncSessionAndFirm(pub);
  return { user: pub, mode: 'local' };
}

export async function loginUser(
  emailRaw: string,
  password: string
): Promise<{ user: UserAccount; mode: 'google-sheet' | 'local' }> {
  const email = emailRaw.trim().toLowerCase();
  if (!email || !password) throw new Error('Please enter both email and password.');
  const passwordHash = await sha256Hex(password);

  if (isCloudSheetConfigured()) {
    const resp = await callSheetApi<{ user: UserAccount }>({
      action: 'login',
      email,
      passwordHash,
    });
    syncSessionAndFirm(resp.user);
    return { user: resp.user, mode: 'google-sheet' };
  }

  const users = readLocalUsers();
  const found = users.find((u) => u.email.toLowerCase() === email);
  if (!found || found.passwordHash !== passwordHash) {
    throw new Error('Invalid email or password.');
  }
  const { passwordHash: _h, ...pub } = found;
  syncSessionAndFirm(pub);
  return { user: pub, mode: 'local' };
}

export async function syncFirmProfileToSheet(
  user: UserAccount | null,
  profile: FirmProfile
): Promise<void> {
  if (!user || !isCloudSheetConfigured()) return;
  try {
    const resp = await callSheetApi<{ user: UserAccount }>({
      action: 'updateProfile',
      email: user.email,
      firmName: profile.firmName,
      memberName: profile.memberName,
      membershipNo: profile.membershipNo,
      designation: profile.designation,
      address: profile.address,
      city: profile.city,
      phone: profile.phone,
    });
    localStorage.setItem(SESSION_KEY, JSON.stringify(resp.user));
  } catch {
    // Keep local save even if offline
  }
}

export function loginDemoAccount(): UserAccount {
  const demo: UserAccount = {
    id: 'usr_demo',
    fullName: 'Abhishek Sheth',
    email: 'abinfodsc@gmail.com',
    phone: '+91 94281 87869',
    firmName: 'A B Infotech',
    membershipOrRegNo: '24AABFA0000A1Z5',
    city: 'Junagadh',
    address: BRAND.address,
    designation: 'Proprietor / Authorised Signatory',
    createdAt: new Date().toISOString(),
  };
  syncSessionAndFirm(demo);
  return demo;
}

export function logoutUser(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function exportAccountBackupJson(user: UserAccount | null, firm: FirmProfile): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      source: 'A B Infotech Tools (a-b-infotech.in)',
      user,
      firmProfile: firm,
      localRegisteredUsers: readLocalUsers().map(({ passwordHash: _h, ...u }) => u),
    },
    null,
    2
  );
}

export function exportAccountBackupCsv(user: UserAccount | null, firm: FirmProfile): string {
  const headers = [
    'ID',
    'FullName',
    'Email',
    'Phone',
    'FirmName',
    'RegNo',
    'Designation',
    'City',
    'Address',
    'CreatedAt',
  ];
  const rows: string[][] = [];
  const local = readLocalUsers();
  if (local.length > 0) {
    for (const u of local) {
      rows.push([
        u.id,
        u.fullName,
        u.email,
        u.phone,
        u.firmName,
        u.membershipOrRegNo,
        u.designation || firm.designation,
        u.city || firm.city,
        u.address || firm.address,
        u.createdAt,
      ]);
    }
  } else {
    rows.push([
      user?.id || 'local_profile',
      user?.fullName || firm.memberName,
      user?.email || firm.email,
      user?.phone || firm.phone,
      user?.firmName || firm.firmName,
      user?.membershipOrRegNo || firm.membershipNo,
      firm.designation,
      firm.city,
      firm.address,
      user?.createdAt || new Date().toISOString(),
    ]);
  }

  return [headers, ...rows]
    .map((r) => r.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
    .join('\r\n');
}
