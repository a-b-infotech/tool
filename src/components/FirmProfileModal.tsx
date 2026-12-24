import React, { useEffect, useState } from 'react';
import { Building2, RotateCcw, Save, X } from 'lucide-react';
import type { FirmProfile } from '../types/tools';
import { DEFAULT_FIRM_PROFILE } from '../utils/firmProfile';

interface FirmProfileModalProps {
  open: boolean;
  profile: FirmProfile;
  onClose: () => void;
  onSave: (next: FirmProfile) => void;
}

export const FirmProfileModal: React.FC<FirmProfileModalProps> = ({
  open,
  profile,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<FirmProfile>(profile);

  useEffect(() => {
    setForm(profile);
  }, [profile, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  const handleReset = () => {
    setForm(DEFAULT_FIRM_PROFILE);
    onSave(DEFAULT_FIRM_PROFILE);
  };

  const fields: { key: keyof FirmProfile; label: string; placeholder?: string }[] = [
    { key: 'firmName', label: 'Company / Firm / Practice Name', placeholder: 'Enter Company / Firm Name' },
    { key: 'frn', label: 'FRN (Firm Reg. No.)', placeholder: 'Enter FRN' },
    { key: 'gstin', label: 'GSTIN', placeholder: 'Enter 15-digit GSTIN' },
    { key: 'memberName', label: 'Authorised Signatory / CA Name', placeholder: 'Enter Full Name' },
    { key: 'membershipNo', label: 'ICAI / Membership No.', placeholder: 'Enter Membership No.' },
    { key: 'registrationId', label: 'Reg. ID / DIN', placeholder: 'Enter Reg. ID / DIN' },
    { key: 'designation', label: 'Designation', placeholder: 'Proprietor / Partner / Director' },
    { key: 'city', label: 'City / Place', placeholder: 'Enter City' },
    { key: 'email', label: 'Official Email', placeholder: 'email@example.com' },
    { key: 'phone', label: 'Phone / WhatsApp', placeholder: '10-digit Mobile No.' },
    { key: 'address', label: 'Office Address', placeholder: 'Enter full office address' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-900">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Firm &amp; Signatory Profile
              </h2>
              <p className="text-xs text-slate-500">
                Saved locally in your browser to auto-fill all certificates, deeds, and letters.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.key} className={f.key === 'address' ? 'sm:col-span-2' : ''}>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {f.label}
                </label>
                <input
                  type="text"
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset defaults
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-900 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                <Save className="h-4 w-4" />
                Save Profile
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
