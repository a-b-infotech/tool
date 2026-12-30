import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  Clock,
  ExternalLink,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  Shield,
  ShieldCheck,
  UserCircle2,
  UserPlus,
  X,
} from 'lucide-react';
import { ALL_TOOLS } from '../data/catalog';
import { BRAND } from '../data/brand';
import type { FirmProfile } from '../types/tools';
import { isAdminUser, type UserAccount } from '../utils/auth';
import { BrandLogo } from './BrandLogo';
import { FirmProfileModal } from './FirmProfileModal';

interface LayoutProps {
  children: React.ReactNode;
  firmProfile: FirmProfile;
  onUpdateFirmProfile: (next: FirmProfile) => void;
  user: UserAccount | null;
  remainingSeconds: number;
  onLogout: () => void;
  profileModalOpen: boolean;
  setProfileModalOpen: (v: boolean) => void;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  firmProfile,
  onUpdateFirmProfile,
  user,
  remainingSeconds,
  onLogout,
  profileModalOpen,
  setProfileModalOpen,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_TOOLS.slice(0, 12);
    return ALL_TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.subCategory.toLowerCase().includes(q) ||
        t.lawRef.toLowerCase().includes(q)
    ).slice(0, 18);
  }, [query]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-indigo-900 px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Link to="/" aria-label={`${BRAND.name} Tools home`}>
            <BrandLogo />
          </Link>

          <nav aria-label="Main" className="flex items-center gap-1 text-sm">
            <div className="hidden items-center gap-0.5 lg:flex">
              <NavLink
                to="/free-tools"
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-2 font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                Tools
              </NavLink>
              <NavLink
                to="/free-tools/dsc-authorize-kit"
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-2 font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                DSC Letter
              </NavLink>
              <NavLink
                to="/free-tools/nprocure-kit"
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-2 font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                Nprocure
              </NavLink>
              <Link
                to="/#services"
                className="rounded-lg px-2.5 py-2 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                DSC &amp; Services
              </Link>
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-2 font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                About
              </NavLink>
              <a
                href={BRAND.signPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-indigo-900"
              >
                DSC Sign
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 lg:ml-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-indigo-300 hover:bg-white hover:text-slate-900"
                title="Quick search (Ctrl+K)"
              >
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <span className="hidden xl:inline">Search</span>
              </button>

              {user && isAdminUser(user) && (
                <Link
                  to="/admin"
                  className="hidden items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-200 sm:inline-flex"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}

              {user && (
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  title="Configure your Firm & Signatory Profile for auto-fill"
                >
                  <Building2 className="h-3.5 w-3.5 text-indigo-900" />
                  <span className="hidden sm:inline">Firm Profile</span>
                </button>
              )}

              {user ? (
                <div className="hidden items-center gap-1.5 sm:flex">
                  <Link
                    to="/account"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
                    title={`Auto-logout in ${Math.floor(remainingSeconds / 60)}:${String(remainingSeconds % 60).padStart(2, '0')} if inactive`}
                  >
                    <UserCircle2 className="h-3.5 w-3.5" />
                    <span className="max-w-[100px] truncate">{user.fullName}</span>
                    <span className="inline-flex items-center gap-0.5 rounded bg-white px-1 py-0.5 text-[10px] font-medium text-slate-500">
                      <Clock className="h-2.5 w-2.5" />
                      {Math.floor(remainingSeconds / 60)}:
                      {String(remainingSeconds % 60).padStart(2, '0')}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      navigate('/login');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    title="Log out"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Logout</span>
                  </button>
                </div>
              ) : (
                <div className="hidden items-center gap-1.5 sm:flex">
                  <Link
                    to="/login"
                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    className="rounded-lg bg-indigo-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800"
                  >
                    Sign up free
                  </Link>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-label="Toggle menu"
              className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </nav>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1 text-sm">
              <Link
                to="/free-tools"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 font-medium text-slate-800 hover:bg-indigo-50"
              >
                All Free Tools ({ALL_TOOLS.length})
              </Link>
              <Link
                to="/free-tools/dsc-authorize-kit"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 font-medium text-slate-800 hover:bg-indigo-50"
              >
                DSC Authorize Letter (23)
              </Link>
              <Link
                to="/free-tools/nprocure-kit"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 font-medium text-slate-800 hover:bg-indigo-50"
              >
                Nprocure (3)
              </Link>
              <Link
                to="/free-tools/pdf-toolkit"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 font-medium text-slate-800 hover:bg-indigo-50"
              >
                PDF Toolkit (17)
              </Link>
              {user && isAdminUser(user) && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-amber-50 px-3 py-2 font-semibold text-amber-900"
                >
                  Admin Panel
                </Link>
              )}
              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 font-medium text-slate-800 hover:bg-indigo-50"
              >
                About {BRAND.name}
              </Link>
              <a
                href={BRAND.signPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-indigo-900 hover:bg-indigo-50"
              >
                DSC Sign Portal
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <div className="mt-2 flex gap-2 border-t border-slate-100 pt-2">
                {user ? (
                  <>
                    <Link
                      to="/account"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 rounded-lg bg-indigo-50 px-3 py-2 text-center text-xs font-semibold text-indigo-900"
                    >
                      {user.fullName} ({Math.floor(remainingSeconds / 60)}:
                      {String(remainingSeconds % 60).padStart(2, '0')})
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        onLogout();
                        setMobileOpen(false);
                        navigate('/login');
                      }}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      Log in
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-indigo-900 px-3 py-2 text-xs font-semibold text-white"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Sign up free
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandLogo compact />
              <p className="mt-3 text-sm text-slate-600">
                A free CA &amp; compliance tools portal by{' '}
                <a
                  href={BRAND.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-indigo-900 hover:underline"
                >
                  {BRAND.name} ({BRAND.domain})
                </a>{' '}
                — specialists in Digital Signature Certificates (DSC), GeM &amp; e-Tender support,
                Udyam/IEC/FSSAI/GST registrations, and software solutions.
              </p>
              <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-900" />
                  <span>{BRAND.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-indigo-900" />
                  <span>
                    <a href="tel:+917016797720" className="hover:text-indigo-900">
                      +91 70167 97720
                    </a>{' '}
                    /{' '}
                    <a href="tel:+919428187869" className="hover:text-indigo-900">
                      +91 94281 87869
                    </a>
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-indigo-900" />
                  <span>
                    <a href="mailto:abinfodsc@gmail.com" className="hover:text-indigo-900">
                      abinfodsc@gmail.com
                    </a>{' '}
                    ·{' '}
                    <a href="mailto:shethabhi11@gmail.com" className="hover:text-indigo-900">
                      shethabhi11@gmail.com
                    </a>
                  </span>
                </p>
              </div>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                100% browser-side document &amp; PDF processing
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 text-sm md:col-span-7 md:grid-cols-3">
              <div className="space-y-2">
                <p className="font-semibold text-slate-900">Toolkits</p>
                <ul className="space-y-1.5 text-slate-600">
                  <li>
                    <Link to="/free-tools" className="hover:text-indigo-800">
                      All Free Tools ({ALL_TOOLS.length})
                    </Link>
                  </li>
                  <li>
                    <Link to="/free-tools/dsc-authorize-kit" className="hover:text-indigo-800">
                      DSC Authorize Letter Kit
                    </Link>
                  </li>
                  <li>
                    <Link to="/free-tools/nprocure-kit" className="hover:text-indigo-800">
                      Nprocure
                    </Link>
                  </li>
                  <li>
                    <Link to="/free-tools/partnership-kit" className="hover:text-indigo-800">
                      Partnership Firm Kit
                    </Link>
                  </li>
                  <li>
                    <Link to="/free-tools/incorporation-kit" className="hover:text-indigo-800">
                      Incorporation Kit
                    </Link>
                  </li>
                  <li>
                    <Link to="/free-tools/board-resolutions" className="hover:text-indigo-800">
                      Board Resolutions Kit
                    </Link>
                  </li>
                  <li>
                    <Link to="/free-tools/ca-certificates" className="hover:text-indigo-800">
                      CA Certificates Kit
                    </Link>
                  </li>
                  <li>
                    <Link to="/free-tools/pdf-toolkit" className="hover:text-indigo-800">
                      PDF Toolkit
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-slate-900">{BRAND.name}</p>
                <ul className="space-y-1.5 text-slate-600">
                  <li>
                    <a
                      href={BRAND.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-indigo-800"
                    >
                      Main Website
                    </a>
                  </li>
                  <li>
                    <a
                      href={BRAND.signPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-indigo-800"
                    >
                      DSC Sign Portal (Token)
                    </a>
                  </li>
                  <li>
                    <Link to="/about" className="hover:text-indigo-800">
                      About &amp; Services
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-slate-900">Account &amp; Legal</p>
                <ul className="space-y-1.5 text-slate-600">
                  <li>
                    <Link to="/login" className="hover:text-indigo-800">
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" className="hover:text-indigo-800">
                      Sign up free
                    </Link>
                  </li>
                  <li>
                    <Link to="/disclaimer" className="hover:text-indigo-800">
                      Disclaimer
                    </Link>
                  </li>
                  <li>
                    <Link to="/privacy" className="hover:text-indigo-800">
                      Privacy Policy
                    </Link>
                  </li>
                  <li className="pt-1 text-xs text-slate-500">{BRAND.hours}</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6 text-xs text-slate-500">
            © {new Date().getFullYear()} {BRAND.name} ({BRAND.domain}). Disclaimer: The tools
            provide draft formats for professional convenience. Every output must be reviewed and
            adapted by the practitioner to the facts of each case before use.
          </div>
        </div>
      </footer>

      <FirmProfileModal
        open={profileModalOpen}
        profile={firmProfile}
        onClose={() => setProfileModalOpen(false)}
        onSave={onUpdateFirmProfile}
      />

      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-4 pt-16 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search any of ${ALL_TOOLS.length} tools (e.g., Nprocure, DSC Letter, DIR-2, SA 210, RERA, Merge PDF)...`}
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100"
              >
                ESC
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {searchResults.length === 0 ? (
                <div className="px-6 py-10 text-center text-sm text-slate-500">
                  No tools matched “{query}”. Try another keyword like GST, DIR-2, Bank, or PDF.
                </div>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery('');
                      navigate(item.href);
                    }}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-indigo-50/70"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.category} · {item.subCategory}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      Open →
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
