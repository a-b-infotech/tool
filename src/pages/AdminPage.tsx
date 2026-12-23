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
  adminDeleteUser,
  adminInsertUser,
  adminListUsers,
  adminUpdateUser,
  isAdminUser,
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
  membershipOrRegNo: string;
  city: string;
  address: string;
  designation: string;
  role: 'admin' | 'user';
  createdAt: string;
  lastLoginAt: string;
  salt: string;
  passwordHash: string;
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
  membershipOrRegNo: '',
  city: '',
  address: '',
  designation: 'Proprietor / Partner',
  role: 'user',
  createdAt: '',
  lastLoginAt: '',
  salt: '',
  passwordHash: '',
  oldPassword: '',
  password: '',
};

export const AdminPage: React.FC<AdminPageProps> = ({ user, onSessionExpired }) => {
  const [rows, setRows] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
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

  useEffect(() => {
    void fetchRows();
  }, [fetchRows]);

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
      membershipOrRegNo: row.membershipOrRegNo || '',
      city: row.city || '',
      address: row.address || '',
      designation: row.designation || '',
      role: row.role,
      createdAt: row.createdAt || '',
      lastLoginAt: row.lastLoginAt || '',
      salt: row.salt || '',
      passwordHash: row.passwordHash || '',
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
        await adminInsertUser({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
          phone: form.phone,
          firmName: form.firmName,
          frn: form.frn,
          membershipOrRegNo: form.membershipOrRegNo,
          city: form.city,
          address: form.address,
          designation: form.designation,
        });
      } else if (modalMode === 'edit') {
        const trimmedPass = form.password.trim();
        if (trimmedPass && trimmedPass !== form.oldPassword && trimmedPass.length < 6) {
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
          membershipOrRegNo: form.membershipOrRegNo,
          city: form.city,
          address: form.address,
          designation: form.designation,
          role: form.role,
          createdAt: form.createdAt,
          lastLoginAt: form.lastLoginAt,
          salt: form.salt,
          passwordHash: form.passwordHash,
          newPassword:
            trimmedPass && (trimmedPass !== form.oldPassword || !form.oldPassword)
              ? trimmedPass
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

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'CreatedAt',
      'FullName',
      'Email',
      'Phone',
      'FirmName',
      'FRN',
      'RegNo',
      'City',
      'Address',
      'Designation',
      'Salt',
      'PasswordHash',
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
        r.membershipOrRegNo || '',
        r.city || '',
        r.address || '',
        r.designation || '',
        r.salt || '',
        r.passwordHash || '',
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
            Users &amp; Firm Records (abinfotooldata)
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
            Export Excel (.csv)
          </button>
          <button
            type="button"
            onClick={openInsert}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
          >
            <Plus className="h-4 w-4" />
            Insert New User
          </button>
        </div>
      </div>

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
                <th className="px-4 py-3">Email &amp; Phone</th>
                <th className="px-4 py-3">Firm / FRN / Reg ID</th>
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
                        {row.frn ? `FRN/GSTIN: ${row.frn}` : 'FRN: —'}
                        {row.membershipOrRegNo ? ` · ID: ${row.membershipOrRegNo}` : ''}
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
                <div>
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
                  <label className="block text-xs font-semibold text-slate-700">FRN / GSTIN</label>
                  <input
                    type="text"
                    value={form.frn}
                    onChange={(e) => setForm({ ...form, frn: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Membership / Reg. ID
                  </label>
                  <input
                    type="text"
                    value={form.membershipOrRegNo}
                    onChange={(e) => setForm({ ...form, membershipOrRegNo: e.target.value })}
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
                <div className="sm:col-span-2">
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
                        Created At (Timestamp)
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
                        Last Login At (Timestamp)
                      </label>
                      <input
                        type="text"
                        value={form.lastLoginAt}
                        onChange={(e) => setForm({ ...form, lastLoginAt: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Salt</label>
                      <input
                        type="text"
                        value={form.salt}
                        onChange={(e) => setForm({ ...form, salt: e.target.value })}
                        placeholder="Returned after deploying latest Code.gs"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        PasswordHash
                      </label>
                      <input
                        type="text"
                        value={form.passwordHash}
                        onChange={(e) => setForm({ ...form, passwordHash: e.target.value })}
                        placeholder="SHA-256 hash stored in Sheet"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                      />
                    </div>
                  </>
                )}
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      {modalMode === 'insert'
                        ? 'Password (min. 6 chars) *'
                        : 'Old / Current Password (Editable)'}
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
                  {modalMode === 'edit' && (
                    <div className="mt-1.5 rounded-lg border border-indigo-100 bg-indigo-50/60 px-3 py-2 text-xs">
                      <span className="font-semibold text-indigo-950">Saved Old Password: </span>
                      {form.oldPassword ? (
                        <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-indigo-900 ring-1 ring-indigo-200">
                          {form.oldPassword}
                        </code>
                      ) : (
                        <span className="text-slate-600">
                          Not recorded yet (legacy hashed user or updated Apps Script not deployed yet) — enter a password below and save to store &amp; display it.
                        </span>
                      )}
                    </div>
                  )}
                  <div className="relative mt-1.5">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required={modalMode === 'insert'}
                      minLength={modalMode === 'insert' ? 6 : undefined}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder={
                        modalMode === 'insert'
                          ? 'Enter initial password'
                          : 'Shows old password or enter new password (min. 6 chars)'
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
    </div>
  );
};
