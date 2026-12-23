import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  Database,
  Download,
  Eye,
  EyeOff,
  FileJson,
  FileSpreadsheet,
  Lock,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { BRAND } from '../data/brand';
import { KITS } from '../data/catalog';
import {
  exportAccountBackupCsv,
  exportAccountBackupJson,
  getSheetEndpoint,
  isCloudSheetConfigured,
  loginDemoAccount,
  loginUser,
  registerUser,
  setSheetEndpointOverride,
  type UserAccount,
} from '../utils/auth';
import { loadFirmProfile } from '../utils/firmProfile';
import type { FirmProfile } from '../types/tools';

interface AuthProps {
  onAuthSuccess: (user: UserAccount, firm: FirmProfile) => void;
}

function downloadTextFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const LoginPage: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const cloudReady = isCloudSheetConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await loginUser(email, password);
      onAuthSuccess(res.user, loadFirmProfile());
      navigate('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemo = () => {
    const user = loginDemoAccount();
    onAuthSuccess(user, loadFirmProfile());
    navigate('/free-tools');
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              cloudReady
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            {cloudReady ? 'Google Sheets Database Connected' : `${BRAND.name} · Local Browser Mode`}
          </span>
          <h1 className="mt-3 font-display text-2xl font-semibold text-slate-900">
            Log in to your account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Unlock Firm Profile &amp; auto-fill your signup details across all 189 tools.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.in"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Password
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-10 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {busy ? 'Authenticating...' : 'Log in'}
          </button>
        </form>

        <div className="mt-4">
          <button
            type="button"
            onClick={handleDemo}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Quick Demo Sign-in ({BRAND.name})
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don’t have an account?{' '}
          <Link to="/signup" className="font-semibold text-indigo-900 hover:underline">
            Sign up free
          </Link>
        </p>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          SHA-256 hashed credentials · Never stored in plain text
        </div>
      </div>
    </div>
  );
};

export const SignUpPage: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('Proprietor / Partner');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [firmName, setFirmName] = useState('');
  const [frn, setFrn] = useState('');
  const [membershipOrRegNo, setMembershipOrRegNo] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const cloudReady = isCloudSheetConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPw) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreed) {
      setError('Please accept the Terms & Disclaimer to continue.');
      return;
    }
    setBusy(true);
    try {
      const res = await registerUser({
        fullName,
        designation,
        email,
        password,
        phone,
        firmName,
        frn,
        membershipOrRegNo,
        city,
        address,
      });
      onAuthSuccess(res.user, loadFirmProfile());
      navigate('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col justify-center px-4 py-10 sm:py-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              cloudReady
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            {cloudReady ? 'Synced with Google Sheets Excel DB' : 'Free forever · Local Browser DB'}
          </span>
          <h1 className="mt-3 font-display text-2xl font-semibold text-slate-900">
            Create your free {BRAND.name} account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Enter your firm &amp; signatory details once — every certificate, deed, and resolution
            form auto-fills with these details after login.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Full Name / Signatory *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Designation
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="Proprietor / Partner / Director"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.in"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Mobile / WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 70167 97720"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Company / Firm Name *
              </label>
              <input
                type="text"
                required
                value={firmName}
                onChange={(e) => setFirmName(e.target.value)}
                placeholder="A B Infotech"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                FRN / GSTIN
              </label>
              <input
                type="text"
                value={frn}
                onChange={(e) => setFrn(e.target.value)}
                placeholder="FRN or GSTIN"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Membership / Reg. ID
              </label>
              <input
                type="text"
                value={membershipOrRegNo}
                onChange={(e) => setMembershipOrRegNo(e.target.value)}
                placeholder="ICAI Mem. / DIN"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                City / Place
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Junagadh"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Office Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Shop / Office No., Building, Street, City – PIN"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Confirm Password *
              </label>
              <input
                type="password"
                required
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Repeat password"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-900"
            />
            <span>
              I understand that document templates are drafts for professional convenience under the{' '}
              <Link to="/disclaimer" className="font-semibold text-indigo-900 hover:underline">
                Disclaimer
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="font-semibold text-indigo-900 hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {busy ? 'Creating Account...' : 'Create free account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-900 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

interface AccountPageProps {
  user: UserAccount | null;
  firmProfile: FirmProfile;
  onOpenFirmProfile: () => void;
  onLogout: () => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  user,
  firmProfile,
  onOpenFirmProfile,
  onLogout,
}) => {
  const navigate = useNavigate();
  const [sheetUrl, setSheetUrl] = useState(() => getSheetEndpoint());
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSaveEndpoint = (e: React.FormEvent) => {
    e.preventDefault();
    setSheetEndpointOverride(sheetUrl);
    setSavedNotice(
      sheetUrl.trim()
        ? 'Google Apps Script Web App URL saved in this browser for testing.'
        : 'Cleared custom Web App URL (using build default / local mode).'
    );
    setTimeout(() => setSavedNotice(null), 3500);
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold text-slate-900">Not logged in</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in or create a free account to access Firm Profile, auto-fill signup details in all
          forms, or export Excel/JSON backups.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            to="/login"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800"
          >
            Log in
          </Link>
          <Link
            to="/signup"
            className="rounded-xl bg-indigo-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Sign up free
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isCloudSheetConfigured()
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {isCloudSheetConfigured() ? 'Synced with Google Sheets DB' : 'Local Browser Session'}
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-slate-900">
            Welcome, {user.fullName}
          </h1>
          <p className="text-sm text-slate-600">
            {user.email} {user.firmName ? `· ${user.firmName}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenFirmProfile}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
          >
            <Building2 className="h-4 w-4" />
            Edit Firm Profile
          </button>
          <button
            type="button"
            onClick={() => {
              onLogout();
              navigate('/free-tools');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Saved Auto-Fill Firm Profile
          </h2>
          <dl className="mt-3 space-y-2 text-xs text-slate-600">
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">Company / Firm:</dt>
              <dd className="text-right">{firmProfile.firmName}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">Signatory:</dt>
              <dd className="text-right">{firmProfile.memberName}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">Designation:</dt>
              <dd className="text-right">{firmProfile.designation}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">FRN / GSTIN:</dt>
              <dd className="text-right">{firmProfile.frn || '—'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">Membership / Reg. ID:</dt>
              <dd className="text-right">{firmProfile.membershipNo || '—'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">Phone:</dt>
              <dd className="text-right">{firmProfile.phone}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">Email:</dt>
              <dd className="text-right">{firmProfile.email}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">City:</dt>
              <dd className="text-right">{firmProfile.city}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">Address:</dt>
              <dd className="text-right">{firmProfile.address}</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  exportAccountBackupCsv(user, firmProfile),
                  'ab-infotech-users-export.csv',
                  'text/csv'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Export Excel (.csv)
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  exportAccountBackupJson(user, firmProfile),
                  'ab-infotech-profile-backup.json',
                  'application/json'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <FileJson className="h-3.5 w-3.5" />
              Export JSON
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">Quick Launch</h2>
          <div className="mt-3 space-y-2">
            {KITS.map((k) => (
              <Link
                key={k.id}
                to={k.href}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-semibold text-indigo-900 hover:bg-indigo-50"
              >
                <span>{k.name}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Google Sheets Web App Connector */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <Database className="h-5 w-5 text-indigo-900" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            Google Sheets “Excel” Database Connection
          </h2>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          Deploy <code>google-apps-script/Code.gs</code> as a Web App on your Google Sheet and paste
          its <code>/exec</code> URL below (or set <code>VITE_GSHEET_WEBAPP_URL</code> in GitHub
          Actions / <code>src/data/brand.ts</code> for all visitors).
        </p>

        <form onSubmit={handleSaveEndpoint} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            value={sheetUrl}
            onChange={(e) => setSheetUrl(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
          >
            <Download className="h-3.5 w-3.5" />
            Save Sheet URL
          </button>
        </form>

        {savedNotice && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <Check className="h-3.5 w-3.5" />
            {savedNotice}
          </p>
        )}
      </div>
    </div>
  );
};
