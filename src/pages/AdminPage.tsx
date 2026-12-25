import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import {
  adminDeleteDscLetter,
  adminDeleteUser,
  adminInsertDscLetter,
  adminInsertUser,
  adminListDscLetters,
  adminListUsers,
  adminUpdateDscLetter,
  adminUpdateUser,
  isAdminUser,
  type DscLetterSubmissionRecord,
  type UserAccount,
} from '../utils/auth';

interface AdminPageProps {
  user: UserAccount | null;
  onSessionExpired: () => void;
}

interface UserFormState {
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
  role: 'admin' | 'user';
  createdAt: string;
  lastLoginAt: string;
  oldPassword: string;
  password: string;
}

const EMPTY_FORM: UserFormState = {
  id: '',
  fullName: '',
  email: '',
  phone: '',
  firmName: '',
  frn: '',
  gstin: '',
  membershipNo: '',
  membershipOrRegNo: '',
  city: '',
  address: '',
  designation: 'Proprietor / Partner',
  role: 'user',
  createdAt: '',
  lastLoginAt: '',
  oldPassword: '',
  password: '',
};

const EMPTY_DSC_FORM: DscLetterSubmissionRecord = {
  submissionId: '',
  submittedAt: '',
  toolSlug: 'dsc-authorize-kit/dsc-letter-pad',
  toolName: 'Universal DSC Authorization Letter Builder',
  triggerAction: 'Admin Entry',
  accountUserEmail: 'Admin',
  accountUserName: 'Admin',
  firmOrOrgName: '',
  applicantName: '',
  applicantPhone: '',
  applicantEmail: '',
  applicantPanOrId: '',
  authorizingPerson: '',
  partner2Details: '',
  gstinFrn: '',
  place: '',
  documentDate: '',
  address: '',
  allFieldsSummary: '',
  allFieldsJson: '{}',
};

export const AdminPage: React.FC<AdminPageProps> = ({ user, onSessionExpired }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'dsc'>('users');
  const [rows, setRows] = useState<UserAccount[]>([]);
  const [dscRows, setDscRows] = useState<DscLetterSubmissionRecord[]>([]);
  const [selectedDsc, setSelectedDsc] = useState<DscLetterSubmissionRecord | null>(null);
  const [dscModalMode, setDscModalMode] = useState<'insert' | 'edit' | null>(null);
  const [dscForm, setDscForm] = useState<DscLetterSubmissionRecord>(EMPTY_DSC_FORM);
  const [dscSaving, setDscSaving] = useState(false);
  const [dscModalError, setDscModalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dscLoading, setDscLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dscError, setDscError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [dscSearch, setDscSearch] = useState('');
  const [modalMode, setModalMode] = useState<'insert' | 'edit' | null>(null);
  const [form, setForm] = useState<UserFormState>(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const allowed = isAdminUser(user);

  const fetchRows = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    setError(null);
    try {
      const list = await adminListUsers();
      setRows(list);
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === 'SESSION_EXPIRED') {
        onSessionExpired();
        return;
      }
      setError(e.message || 'Failed to load data from Google Sheet.');
    } finally {
      setLoading(false);
    }
  }, [allowed, onSessionExpired]);

  const fetchDscRows = useCallback(async () => {
    if (!allowed) return;
    setDscLoading(true);
    setDscError(null);
    try {
      const list = await adminListDscLetters();
      setDscRows(list);
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === 'SESSION_EXPIRED') {
        onSessionExpired();
        return;
      }
      const msg = e.message || 'Failed to load DSC Letters from Google Sheet.';
      setDscError(
        msg === 'Unsupported action.'
          ? 'Please deploy a New version of google-apps-script/Code.gs in Google Apps Script to enable the DSC_Letters sheet tab.'
          : msg
      );
    } finally {
      setDscLoading(false);
    }
  }, [allowed, onSessionExpired]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await fetchRows();
      if (!cancelled) {
        await fetchDscRows();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchRows, fetchDscRows]);

  const filteredDsc = useMemo(() => {
    const q = dscSearch.trim().toLowerCase();
    if (!q) return dscRows;
    return dscRows.filter(
      (r) =>
        r.toolName.toLowerCase().includes(q) ||
        r.firmOrOrgName.toLowerCase().includes(q) ||
        r.applicantName.toLowerCase().includes(q) ||
        r.applicantPhone.toLowerCase().includes(q) ||
        r.applicantEmail.toLowerCase().includes(q) ||
        r.applicantPanOrId.toLowerCase().includes(q) ||
        r.partner2Details.toLowerCase().includes(q) ||
        r.accountUserEmail.toLowerCase().includes(q) ||
        r.allFieldsSummary.toLowerCase().includes(q)
    );
  }, [dscRows, dscSearch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.fullName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.firmName.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        (r.city || '').toLowerCase().includes(q) ||
        (r.frn || '').toLowerCase().includes(q) ||
        (r.gstin || '').toLowerCase().includes(q) ||
        (r.membershipNo || '').toLowerCase().includes(q) ||
        (r.membershipOrRegNo || '').toLowerCase().includes(q)
    );
  }, [rows, search]);

  const openInsert = () => {
    setForm(EMPTY_FORM);
    setShowPassword(true);
    setModalError(null);
    setModalMode('insert');
  };

  const openEdit = (row: UserAccount) => {
    setForm({
      id: row.id,
      fullName: row.fullName,
      email: row.email,
      phone: row.phone,
      firmName: row.firmName,
      frn: row.frn || '',
      gstin: row.gstin || '',
      membershipNo: row.membershipNo || '',
      membershipOrRegNo: row.membershipOrRegNo || '',
      city: row.city || '',
      address: row.address || '',
      designation: row.designation || '',
      role: row.role,
      createdAt: row.createdAt || '',
      lastLoginAt: row.lastLoginAt || '',
      oldPassword: row.password || '',
      password: row.password || '',
    });
    setShowPassword(true);
    setModalError(null);
    setModalMode('edit');
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#';
    let pw = '';
    for (let i = 0; i < 10; i++) {
      pw += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setForm((prev) => ({ ...prev, password: pw }));
    setShowPassword(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setSaving(true);
    try {
      if (modalMode === 'insert') {
        if (!form.password || form.password.length < 6) {
          setModalError('Password must be at least 6 characters.');
          setSaving(false);
          return;
        }
        await adminInsertUser({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
          phone: form.phone,
          firmName: form.firmName,
          frn: form.frn,
          gstin: form.gstin,
          membershipNo: form.membershipNo,
          membershipOrRegNo: form.membershipOrRegNo,
          city: form.city,
          address: form.address,
          designation: form.designation,
        });
      } else if (modalMode === 'edit') {
        const rawPass = form.password;
        if (rawPass && rawPass !== form.oldPassword && rawPass.length < 6) {
          setModalError('New password must be at least 6 characters (or leave blank to keep current).');
          setSaving(false);
          return;
        }
        await adminUpdateUser({
          id: form.id,
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          firmName: form.firmName,
          frn: form.frn,
          gstin: form.gstin,
          membershipNo: form.membershipNo,
          membershipOrRegNo: form.membershipOrRegNo,
          city: form.city,
          address: form.address,
          designation: form.designation,
          role: form.role,
          createdAt: form.createdAt,
          lastLoginAt: form.lastLoginAt,
          newPassword:
            rawPass && (rawPass !== form.oldPassword || !form.oldPassword)
              ? rawPass
              : undefined,
        });
      }
      setModalMode(null);
      await fetchRows();
    } catch (err) {
      const e2 = err as Error & { code?: string };
      if (e2.code === 'SESSION_EXPIRED') {
        onSessionExpired();
        return;
      }
      setModalError(e2.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: UserAccount) => {
    if (row.email.toLowerCase() === 'abinfodsc@gmail.com') return;
    if (!window.confirm(`Delete user "${row.fullName}" (${row.email}) from Google Sheet?`)) {
      return;
    }
    setError(null);
    try {
      await adminDeleteUser(row.id);
      await fetchRows();
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === 'SESSION_EXPIRED') {
        onSessionExpired();
        return;
      }
      setError(e.message || 'Delete failed.');
    }
  };

  const openDscInsert = () => {
    setDscForm(EMPTY_DSC_FORM);
    setDscModalError(null);
    setDscModalMode('insert');
  };

  const openDscEdit = (row: DscLetterSubmissionRecord) => {
    setDscForm({ ...row });
    setDscModalError(null);
    setDscModalMode('edit');
  };

  const handleSaveDscModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setDscModalError(null);
    setDscSaving(true);
    try {
      if (dscModalMode === 'insert') {
        const { submissionId: _id, submittedAt: _at, ...rest } = dscForm;
        await adminInsertDscLetter(rest);
      } else if (dscModalMode === 'edit') {
        await adminUpdateDscLetter(dscForm);
      }
      setDscModalMode(null);
      await fetchDscRows();
    } catch (err) {
      const e2 = err as Error & { code?: string };
      if (e2.code === 'SESSION_EXPIRED') {
        onSessionExpired();
        return;
      }
      setDscModalError(e2.message || 'Save failed.');
    } finally {
      setDscSaving(false);
    }
  };

  const handleDeleteDsc = async (row: DscLetterSubmissionRecord) => {
    if (!window.confirm(`Delete DSC submission "${row.submissionId}" (${row.firmOrOrgName || row.applicantName || row.toolName}) from Google Sheet?`)) {
      return;
    }
    setDscError(null);
    try {
      await adminDeleteDscLetter(row.submissionId);
      await fetchDscRows();
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === 'SESSION_EXPIRED') {
        onSessionExpired();
        return;
      }
      setDscError(e.message || 'Delete failed.');
    }
  };

  const handleExportDscCsv = () => {
    const headers = [
      'SubmissionID',
      'SubmittedAt',
      'ToolSlug',
      'ToolName',
      'TriggerAction',
      'AccountUserEmail',
      'AccountUserName',
      'FirmOrOrgName',
      'ApplicantName',
      'ApplicantPhone',
      'ApplicantEmail',
      'ApplicantPANOrID',
      'AuthorizingPerson',
      'Partner2Details',
      'GSTIN_FRN',
      'Place',
      'DocumentDate',
      'Address',
      'AllFieldsSummary',
      'AllFieldsJSON',
    ];
    const csv = [
      headers,
      ...dscRows.map((r) => [
        r.submissionId,
        r.submittedAt,
        r.toolSlug,
        r.toolName,
        r.triggerAction,
        r.accountUserEmail,
        r.accountUserName,
        r.firmOrOrgName,
        r.applicantName,
        r.applicantPhone,
        r.applicantEmail,
        r.applicantPanOrId,
        r.authorizingPerson,
        r.partner2Details,
        r.gstinFrn,
        r.place,
        r.documentDate,
        r.address,
        r.allFieldsSummary,
        r.allFieldsJson,
      ]),
    ]
      .map((line) => line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'abinfotooldata-dsc-letters.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'CreatedAt',
      'FullName',
      'Email',
      'Phone',
      'FirmName',
      'FRN',
      'GSTIN',
      'MembershipNo',
      'RegID',
      'City',
      'Address',
      'Designation',
      'LastLoginAt',
      'Role',
      'Password',
    ];
    const csv = [
      headers,
      ...rows.map((r) => [
        r.id,
        r.createdAt,
        r.fullName,
        r.email,
        r.phone,
        r.firmName,
        r.frn || '',
        r.gstin || '',
        r.membershipNo || '',
        r.membershipOrRegNo || '',
        r.city || '',
        r.address || '',
        r.designation || '',
        r.lastLoginAt || '',
        r.role,
        r.password || '',
      ]),
    ]
      .map((line) => line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'abinfotooldata-users.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (!allowed) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-semibold text-slate-900">
          Admin Access Required
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Please log in with the administrator account (<code>abinfodsc@gmail.com</code>) to manage
          user records.
        </p>
        <Link
          to="/login?redirect=/admin"
          className="mt-5 inline-flex rounded-xl bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-900">
            <Shield className="h-3.5 w-3.5" />
            Admin Panel · Live Google Sheet Data
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-slate-900 sm:text-3xl">
            {activeTab === 'users'
              ? 'Users & Firm Records (abinfotooldata)'
              : 'DSC Letter Submissions (DSC_Letters Sheet)'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {activeTab === 'users' ? (
            <>
              <button
                type="button"
                onClick={() => void fetchRows()}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Export Users (.csv)
              </button>
              <button
                type="button"
                onClick={openInsert}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
              >
                <Plus className="h-4 w-4" />
                Insert New User
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => void fetchDscRows()}
                disabled={dscLoading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${dscLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={handleExportDscCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Export DSC Letters (.csv)
              </button>
              <button
                type="button"
                onClick={openDscInsert}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
              >
                <Plus className="h-4 w-4" />
                Insert DSC Record
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sheet Tabs */}
      <div className="mt-5 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'users'
              ? 'bg-indigo-900 text-white shadow-sm'
              : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          Users Sheet ({rows.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('dsc')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'dsc'
              ? 'bg-indigo-900 text-white shadow-sm'
              : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          DSC Letters Sheet ({dscRows.length})
        </button>
      </div>

      {activeTab === 'dsc' ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Total DSC Submissions</p>
              <p className="mt-1 font-display text-2xl font-semibold text-slate-900">{dscRows.length}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Guest / Logged-in</p>
              <p className="mt-1 font-display text-sm font-semibold text-indigo-900">
                {dscRows.filter((r) => r.accountUserEmail === 'Guest').length} Guest ·{' '}
                {dscRows.filter((r) => r.accountUserEmail !== 'Guest').length} Member
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500">Search DSC Submissions</label>
              <div className="relative mt-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={dscSearch}
                  onChange={(e) => setDscSearch(e.target.value)}
                  placeholder="Search by letter type, firm, applicant, phone, PAN, Partner 2..."
                  className="w-full rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-indigo-700 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {dscError && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {dscError}
            </div>
          )}

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Date &amp; Action</th>
                    <th className="px-4 py-3">DSC Letter Format</th>
                    <th className="px-4 py-3">Organization &amp; Applicant</th>
                    <th className="px-4 py-3">Partner 2 / Auth Signatory</th>
                    <th className="px-4 py-3">Submitted By</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dscLoading && dscRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                        Loading DSC Letters from Google Sheet...
                      </td>
                    </tr>
                  ) : filteredDsc.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                        No DSC letter submissions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    filteredDsc.map((row) => (
                      <tr key={row.submissionId} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 align-top text-slate-600">
                          <p className="font-medium text-slate-900">
                            {row.submittedAt ? new Date(row.submittedAt).toLocaleString() : '—'}
                          </p>
                          <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-800">
                            {row.triggerAction || 'Saved'}
                          </span>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <p className="font-semibold text-slate-900">{row.toolName || row.toolSlug}</p>
                          <p className="font-mono text-[10px] text-slate-400">{row.submissionId}</p>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <p className="font-semibold text-slate-900">{row.firmOrOrgName || '—'}</p>
                          <p className="text-slate-700">
                            {row.applicantName || '—'} {row.applicantPanOrId ? `· ${row.applicantPanOrId}` : ''}
                          </p>
                          <p className="text-slate-500">
                            {row.applicantPhone || '—'} {row.applicantEmail ? `· ${row.applicantEmail}` : ''}
                          </p>
                        </td>
                        <td className="max-w-xs px-4 py-3 align-top">
                          <p className="text-slate-800">{row.authorizingPerson || '—'}</p>
                          {row.partner2Details && (
                            <p className="mt-0.5 truncate text-slate-500" title={row.partner2Details}>
                              P2: {row.partner2Details}
                            </p>
                          )}
                          {row.place && <p className="text-slate-400">Place: {row.place}</p>}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <p className="font-medium text-slate-800">{row.accountUserName || 'Guest'}</p>
                          <p className="text-slate-500">{row.accountUserEmail || 'Guest'}</p>
                        </td>
                        <td className="px-4 py-3 align-top text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedDsc(row)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Eye className="h-3 w-3" />
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => openDscEdit(row)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-900 hover:bg-indigo-50"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteDsc(row)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3 w-3" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {selectedDsc && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
              <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      {selectedDsc.toolName || selectedDsc.toolSlug}
                    </h2>
                    <p className="text-xs text-slate-500">
                      ID: {selectedDsc.submissionId} · Saved:{' '}
                      {selectedDsc.submittedAt ? new Date(selectedDsc.submittedAt).toLocaleString() : '—'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedDsc(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="space-y-3 p-6 text-xs">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="font-semibold text-slate-600">Firm / Org</p>
                      <p className="mt-0.5 text-slate-900">{selectedDsc.firmOrOrgName || '—'}</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="font-semibold text-slate-600">Applicant &amp; PAN/ID</p>
                      <p className="mt-0.5 text-slate-900">
                        {selectedDsc.applicantName || '—'} ({selectedDsc.applicantPanOrId || '—'})
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="font-semibold text-slate-600">Phone &amp; Email</p>
                      <p className="mt-0.5 text-slate-900">
                        {selectedDsc.applicantPhone || '—'} · {selectedDsc.applicantEmail || '—'}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="font-semibold text-slate-600">Authorizing / Partner 2</p>
                      <p className="mt-0.5 text-slate-900">{selectedDsc.authorizingPerson || '—'}</p>
                      {selectedDsc.partner2Details && (
                        <p className="mt-1 text-slate-700">{selectedDsc.partner2Details}</p>
                      )}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3">
                    <p className="font-semibold text-slate-700">All Filled Fields</p>
                    <p className="mt-1 whitespace-pre-wrap leading-relaxed text-slate-700">
                      {selectedDsc.allFieldsSummary || '—'}
                    </p>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const row = selectedDsc;
                        setSelectedDsc(null);
                        openDscEdit(row);
                      }}
                      className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
                    >
                      Edit Record
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDsc(null)}
                      className="rounded-lg bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Insert / Edit DSC Letter Modal */}
          {dscModalMode && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
              <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    {dscModalMode === 'insert'
                      ? 'Insert New DSC Letter Record'
                      : 'Edit DSC Letter Record (DSC_Letters)'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setDscModalMode(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveDscModal} className="space-y-4 p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {dscModalMode === 'edit' && (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">SubmissionID</label>
                          <input
                            type="text"
                            disabled
                            value={dscForm.submissionId}
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">SubmittedAt</label>
                          <input
                            type="text"
                            value={dscForm.submittedAt}
                            onChange={(e) => setDscForm({ ...dscForm, submittedAt: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                          />
                        </div>
                      </>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Tool / Letter Name</label>
                      <input
                        type="text"
                        required
                        value={dscForm.toolName}
                        onChange={(e) => setDscForm({ ...dscForm, toolName: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Trigger Action</label>
                      <input
                        type="text"
                        value={dscForm.triggerAction}
                        onChange={(e) => setDscForm({ ...dscForm, triggerAction: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Organization / Firm Name</label>
                      <input
                        type="text"
                        value={dscForm.firmOrOrgName}
                        onChange={(e) => setDscForm({ ...dscForm, firmOrOrgName: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Applicant Name</label>
                      <input
                        type="text"
                        value={dscForm.applicantName}
                        onChange={(e) => setDscForm({ ...dscForm, applicantName: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Applicant Mobile / Phone</label>
                      <input
                        type="text"
                        value={dscForm.applicantPhone}
                        onChange={(e) => setDscForm({ ...dscForm, applicantPhone: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Applicant Email</label>
                      <input
                        type="text"
                        value={dscForm.applicantEmail}
                        onChange={(e) => setDscForm({ ...dscForm, applicantEmail: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Applicant PAN / ID No.</label>
                      <input
                        type="text"
                        value={dscForm.applicantPanOrId}
                        onChange={(e) => setDscForm({ ...dscForm, applicantPanOrId: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Authorizing Signatory</label>
                      <input
                        type="text"
                        value={dscForm.authorizingPerson}
                        onChange={(e) => setDscForm({ ...dscForm, authorizingPerson: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700">Another Partner (Partner 2 Details)</label>
                      <input
                        type="text"
                        value={dscForm.partner2Details}
                        onChange={(e) => setDscForm({ ...dscForm, partner2Details: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">GSTIN / FRN</label>
                      <input
                        type="text"
                        value={dscForm.gstinFrn}
                        onChange={(e) => setDscForm({ ...dscForm, gstinFrn: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Place &amp; Date</label>
                      <div className="mt-1 grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Place"
                          value={dscForm.place}
                          onChange={(e) => setDscForm({ ...dscForm, place: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Doc Date"
                          value={dscForm.documentDate}
                          onChange={(e) => setDscForm({ ...dscForm, documentDate: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Submitted By (Name)</label>
                      <input
                        type="text"
                        value={dscForm.accountUserName}
                        onChange={(e) => setDscForm({ ...dscForm, accountUserName: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Submitted By (Email)</label>
                      <input
                        type="text"
                        value={dscForm.accountUserEmail}
                        onChange={(e) => setDscForm({ ...dscForm, accountUserEmail: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700">Office Address</label>
                      <input
                        type="text"
                        value={dscForm.address}
                        onChange={(e) => setDscForm({ ...dscForm, address: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700">All Fields Summary</label>
                      <textarea
                        rows={3}
                        value={dscForm.allFieldsSummary}
                        onChange={(e) => setDscForm({ ...dscForm, allFieldsSummary: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  {dscModalError && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                      {dscModalError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <div>
                      {dscModalMode === 'edit' && (
                        <button
                          type="button"
                          disabled={dscSaving}
                          onClick={async () => {
                            const target = dscRows.find((r) => r.submissionId === dscForm.submissionId);
                            if (!target) return;
                            setDscModalMode(null);
                            await handleDeleteDsc(target);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete Record
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDscModalMode(null)}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={dscSaving}
                        className="rounded-lg bg-indigo-900 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
                      >
                        {dscSaving
                          ? 'Saving to Sheet...'
                          : dscModalMode === 'insert'
                          ? 'Insert DSC Record'
                          : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      ) : (
        <>

      {/* Summary & Search */}
      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Records</p>
          <p className="mt-1 font-display text-2xl font-semibold text-slate-900">{rows.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Registered Users</p>
          <p className="mt-1 font-display text-2xl font-semibold text-indigo-900">
            {rows.filter((r) => r.role !== 'admin').length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:col-span-2">
          <label className="block text-xs font-medium text-slate-500">Search Users</label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, firm, phone, FRN, or city..."
              className="w-full rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-indigo-700 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Data Table */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3">Name &amp; Role</th>
                <th className="px-4 py-3">Email, Phone &amp; Password</th>
                <th className="px-4 py-3">Firm, FRN, GSTIN &amp; IDs</th>
                <th className="px-4 py-3">City &amp; Address</th>
                <th className="px-4 py-3">Last Login</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                    Loading live data from Google Sheet...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                    No matching user records found.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 align-top">
                      <p className="font-semibold text-slate-900">{row.fullName}</p>
                      <p className="text-[11px] text-slate-500">{row.designation || '—'}</p>
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          row.role === 'admin'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-indigo-50 text-indigo-800'
                        }`}
                      >
                        {row.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="font-medium text-slate-800">{row.email}</p>
                      <p className="text-slate-500">{row.phone || '—'}</p>
                      {row.password && (
                        <p className="mt-0.5 text-[11px] font-mono text-indigo-800">
                          PW: {row.password}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="font-medium text-slate-800">{row.firmName || '—'}</p>
                      <p className="text-slate-500">
                        FRN: {row.frn || '—'} · GSTIN: {row.gstin || '—'}
                      </p>
                      <p className="text-slate-500">
                        Mem No: {row.membershipNo || '—'} · Reg ID: {row.membershipOrRegNo || '—'}
                      </p>
                    </td>
                    <td className="max-w-xs px-4 py-3 align-top">
                      <p className="font-medium text-slate-800">{row.city || '—'}</p>
                      <p className="truncate text-slate-500" title={row.address}>
                        {row.address || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-top text-slate-500">
                      {row.lastLoginAt ? new Date(row.lastLoginAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-900 hover:bg-indigo-50"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                        {row.email.toLowerCase() !== 'abinfodsc@gmail.com' && (
                          <button
                            type="button"
                            onClick={() => void handleDelete(row)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insert / Edit Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {modalMode === 'insert' ? 'Insert New User into Sheet' : 'Edit User Record'}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {modalMode === 'edit' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Record ID</label>
                      <input
                        type="text"
                        disabled
                        value={form.id}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Account Role</label>
                      <select
                        disabled={form.email.toLowerCase() === 'abinfodsc@gmail.com'}
                        value={form.role}
                        onChange={(e) =>
                          setForm({ ...form, role: e.target.value as 'admin' | 'user' })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </div>
                  </>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Designation</label>
                  <input
                    type="text"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Email *</label>
                  <input
                    type="email"
                    required
                    disabled={
                      modalMode === 'edit' && form.email.toLowerCase() === 'abinfodsc@gmail.com'
                    }
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Company / Firm Name
                  </label>
                  <input
                    type="text"
                    value={form.firmName}
                    onChange={(e) => setForm({ ...form, firmName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">FRN</label>
                  <input
                    type="text"
                    value={form.frn}
                    onChange={(e) => setForm({ ...form, frn: e.target.value })}
                    placeholder="Firm Registration No."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">GSTIN</label>
                  <input
                    type="text"
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                    placeholder="24AABFA0000A1Z5"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Membership No.
                  </label>
                  <input
                    type="text"
                    value={form.membershipNo}
                    onChange={(e) => setForm({ ...form, membershipNo: e.target.value })}
                    placeholder="ICAI / Professional Membership No."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Reg. ID</label>
                  <input
                    type="text"
                    value={form.membershipOrRegNo}
                    onChange={(e) => setForm({ ...form, membershipOrRegNo: e.target.value })}
                    placeholder="Registration / DIN / Certificate ID"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                {modalMode === 'edit' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Created At
                      </label>
                      <input
                        type="text"
                        value={form.createdAt}
                        onChange={(e) => setForm({ ...form, createdAt: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Last Login At
                      </label>
                      <input
                        type="text"
                        value={form.lastLoginAt}
                        onChange={(e) => setForm({ ...form, lastLoginAt: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                      />
                    </div>
                  </>
                )}
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      {modalMode === 'insert' ? 'Password (min. 6 chars) *' : 'Password'}
                    </label>
                    <button
                      type="button"
                      onClick={generatePassword}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-800 hover:underline"
                    >
                      <KeyRound className="h-3 w-3" />
                      Generate password
                    </button>
                  </div>
                  <div className="relative mt-1">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required={modalMode === 'insert'}
                      minLength={modalMode === 'insert' ? 6 : undefined}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder={
                        modalMode === 'insert'
                          ? 'Enter password'
                          : 'Enter password (min. 6 chars)'
                      }
                      className="w-full rounded-lg border border-slate-300 py-2 pl-3 pr-10 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {modalMode === 'edit' && !form.oldPassword && (
                    <p className="mt-1 text-[11px] text-amber-700">
                      No saved password returned from Sheet yet — deploy updated Code.gs (New version) or save a password here once.
                    </p>
                  )}
                </div>
              </div>

              {modalError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  {modalError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                <div>
                  {modalMode === 'edit' && form.email.toLowerCase() !== 'abinfodsc@gmail.com' && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={async () => {
                        const target = rows.find((r) => r.id === form.id);
                        if (!target) return;
                        setModalMode(null);
                        await handleDelete(target);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete User
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setModalMode(null)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-indigo-900 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
                  >
                    {saving ? 'Saving to Sheet...' : modalMode === 'insert' ? 'Insert User' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
