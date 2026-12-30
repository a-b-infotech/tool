import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Clock,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Shield,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { ALL_TOOLS } from '../data/catalog';
import { BRAND } from '../data/brand';
import { KITS } from '../data/catalog';
import {
  isAdminUser,
  loginUser,
  registerUser,
  userToFirmProfile,
  type ActiveSession,
  type UserAccount,
} from '../utils/auth';
import type { FirmProfile } from '../types/tools';

interface AuthProps {
  onAuthSuccess: (session: ActiveSession, firm: FirmProfile) => void;
}

export const LoginPage: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');
  const sessionInactive =
    searchParams.get('reason') === 'inactive' || searchParams.get('reason') === 'expired';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setBusy(true);
    try {
      const session = await loginUser(email, password);
      onAuthSuccess(session, userToFirmProfile(session.user));
      if (redirectTarget) {
        navigate(redirectTarget);
      } else if (isAdminUser(session.user)) {
        navigate('/admin');
      } else {
        navigate('/free-tools');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            {BRAND.name} · Member &amp; Admin Portal
          </span>
          <h1 className="mt-3 font-display text-2xl font-semibold text-slate-900">
            Log in to your account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Use your registered email &amp; password to access all {ALL_TOOLS.length} tools and Firm Profile.
          </p>
        </div>

        {sessionInactive && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>You were logged out due to 5 minutes of inactivity. Please log in again.</span>
          </div>
        )}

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
            {busy ? 'Verifying...' : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don’t have an account?{' '}
          <Link
            to={
              redirectTarget
                ? `/signup?redirect=${encodeURIComponent(redirectTarget)}`
                : '/signup'
            }
            className="font-semibold text-indigo-900 hover:underline"
          >
            Sign up free
          </Link>
        </p>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Auto-logout after 5 minutes of inactivity · No local account storage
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
  const [gstin, setGstin] = useState('');
  const [membershipNo, setMembershipNo] = useState('');
  const [membershipOrRegNo, setMembershipOrRegNo] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/free-tools';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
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
      const session = await registerUser({
        fullName,
        designation,
        email,
        password,
        phone,
        firmName,
        frn,
        gstin,
        membershipNo,
        membershipOrRegNo,
        city,
        address,
      });
      onAuthSuccess(session, userToFirmProfile(session.user));
      navigate(redirectTarget);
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
          <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            Free forever · Member Registration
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
                Designation *
              </label>
              <input
                type="text"
                required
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
                placeholder="10-digit Mobile No."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Company / Firm Name *
              </label>
              <input
                type="text"
                required
                value={firmName}
                onChange={(e) => setFirmName(e.target.value)}
                placeholder="Company / Firm Name"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                FRN (Firm Reg. No.)
              </label>
              <input
                type="text"
                value={frn}
                onChange={(e) => setFrn(e.target.value)}
                placeholder="Enter FRN"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                GSTIN
              </label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="Enter GSTIN"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Membership No.
              </label>
              <input
                type="text"
                value={membershipNo}
                onChange={(e) => setMembershipNo(e.target.value)}
                placeholder="ICAI Membership No."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Reg. ID
              </label>
              <input
                type="text"
                value={membershipOrRegNo}
                onChange={(e) => setMembershipOrRegNo(e.target.value)}
                placeholder="Reg. ID / DIN"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                City / Place *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter City"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Office Address *
              </label>
              <input
                type="text"
                required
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
              <div className="relative mt-1">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full rounded-xl border border-slate-300 py-2 pl-3 pr-10 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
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
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Confirm Password *
              </label>
              <input
                type={showPw ? 'text' : 'password'}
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
          <Link
            to={
              searchParams.get('redirect')
                ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
                : '/login'
            }
            className="font-semibold text-indigo-900 hover:underline"
          >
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
  remainingSeconds: number;
  onOpenFirmProfile: () => void;
  onLogout: () => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  user,
  firmProfile,
  remainingSeconds,
  onOpenFirmProfile,
  onLogout,
}) => {
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold text-slate-900">Not logged in</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in or create a free account to access Firm Profile, auto-fill signup details in all
          forms, and use all {ALL_TOOLS.length} tools.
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
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              {isAdminUser(user) ? 'Administrator' : 'Active Member'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              <Clock className="h-3 w-3" />
              Auto-logout in {Math.floor(remainingSeconds / 60)}:
              {String(remainingSeconds % 60).padStart(2, '0')} if inactive
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-semibold text-slate-900">
            Welcome, {user.fullName}
          </h1>
          <p className="text-sm text-slate-600">
            {user.email} {user.firmName ? `· ${user.firmName}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdminUser(user) && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
            >
              <Shield className="h-4 w-4" />
              Admin Panel
            </Link>
          )}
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
              navigate('/login');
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
              <dt className="font-semibold text-slate-700">FRN:</dt>
              <dd className="text-right">{firmProfile.frn || '—'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">GSTIN:</dt>
              <dd className="text-right">{firmProfile.gstin || '—'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">Membership No.:</dt>
              <dd className="text-right">{firmProfile.membershipNo || '—'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-semibold text-slate-700">Reg. ID:</dt>
              <dd className="text-right">{firmProfile.registrationId || '—'}</dd>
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
    </div>
  );
};
