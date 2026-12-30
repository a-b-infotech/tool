import React from 'react';
import { ExternalLink, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { ALL_TOOLS } from '../data/catalog';
import { BRAND } from '../data/brand';

export const AboutPage: React.FC = () => (
  <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
    <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
      About {BRAND.name}
    </p>
    <h1 className="mt-1 font-display text-3xl font-semibold text-slate-900">
      {BRAND.name} — Free Tools, Digital Signatures &amp; E-Governance Solutions
    </h1>
    <div className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-8">
      <p>
        <strong>{BRAND.name}</strong> (
        <a
          href={BRAND.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-indigo-900 hover:underline"
        >
          {BRAND.domain}
        </a>
        ) based in Junagadh, Gujarat provides Digital Signature Certificates (Class 3 DSC &amp;
        DGFT), USB crypto tokens (Hyp2003, mToken), e-Tender &amp; GeM portal assistance, business
        registrations (Udyam/MSME, IEC, FSSAI, GST), and web/software utilities.
      </p>
      <p>
        This free tools suite brings together {ALL_TOOLS.length} tools: automated statutory,
        nProcure &amp; DSC authorization document formats (Partnership Deeds, Company Incorporation
        Kits, Audit Engagement Letters, 50 Board Resolutions, 100 CA Certificates, 23 DSC
        Authorize Letter formats, and 3 nProcure formats) alongside 17 privacy-first PDF utilities
        in one fast browser workspace.
      </p>

      <div className="grid gap-4 pt-2 sm:grid-cols-2">
        {BRAND.services.map((s) => (
          <div key={s.title} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h2 className="font-display text-sm font-semibold text-slate-900">{s.title}</h2>
            <p className="mt-1 text-xs text-slate-600">{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-xs text-slate-700 space-y-1.5">
        <p className="font-semibold text-indigo-950">Contact {BRAND.name}</p>
        <p className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-900" />
          <span>{BRAND.address}</span>
        </p>
        <p className="flex items-center gap-2">
          <Phone className="h-3.5 w-3.5 shrink-0 text-indigo-900" />
          <span>{BRAND.phones.join(' / ')}</span>
        </p>
        <p className="flex items-center gap-2">
          <Mail className="h-3.5 w-3.5 shrink-0 text-indigo-900" />
          <span>{BRAND.emails.join(' · ')}</span>
        </p>
        <p className="pt-1 flex flex-wrap gap-4">
          <a
            href={BRAND.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-indigo-900 hover:underline"
          >
            {BRAND.domain} <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={BRAND.signPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-indigo-900 hover:underline"
          >
            sign.a-b-infotech.in/Token <ExternalLink className="h-3 w-3" />
          </a>
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-semibold">Zero Server Storage</p>
          <p className="mt-0.5 text-xs">
            Client names, PANs, CINs, financial figures, and PDF files stay strictly on your own
            device inside browser memory.
          </p>
        </div>
      </div>
    </div>
  </div>
);

export const DisclaimerPage: React.FC = () => (
  <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
    <h1 className="font-display text-3xl font-semibold text-slate-900">Disclaimer</h1>
    <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-8">
      <p>
        <strong>1. Drafts only:</strong> All documents, deeds, board resolutions, and certificates
        are draft formats provided for professional convenience by {BRAND.name}. Every output must
        be reviewed and adapted by the practitioner to the specific facts, State stamp duty rules,
        and laws in force before use.
      </p>
      <p>
        <strong>2. Not legal or professional advice:</strong> These tools do not constitute legal,
        tax, or professional advice. The signing professional remains solely responsible for
        compliance with the ICAI Code of Ethics, UDIN guidelines, and statutory filings.
      </p>
      <p>
        <strong>3. Client data privacy:</strong> All processing happens inside your web browser.
        Nothing entered into the tools is uploaded to or stored on external servers.
      </p>
    </div>
  </div>
);

export const PrivacyPage: React.FC = () => (
  <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
    <h1 className="font-display text-3xl font-semibold text-slate-900">Privacy Policy</h1>
    <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-8">
      <p>
        Your client data and uploaded PDF files never leave your browser. All Word (.docx), PDF
        generation, merging, splitting, compression, redaction, signing, and comparison happen
        locally using client-side JavaScript.
      </p>
      <p>
        Your optional Firm Profile (Firm Name, FRN, CA Name, Membership No., and Address) is stored
        exclusively in your browser’s <code>localStorage</code> and can be reset at any time.
      </p>
    </div>
  </div>
);
