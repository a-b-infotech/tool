import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ExternalLink, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { BRAND } from '../data/brand';

export const WhatsNewPage: React.FC = () => {
  const releases = [
    {
      date: '24 Dec 2026',
      tag: 'PDF Toolkit',
      title: '17 Browser-Side PDF Tools Live',
      desc: 'Merge, Split, Organise Pages, Images to PDF, Unlock, Protect, Compress, Page Numbers, Watermark, Sign, PDF to JPG, Fill Forms, Redact, OCR Text Extract, PDF to Excel (CSV), PDF to Word (.docx), and Compare PDFs — processed 100% locally in your browser.',
      href: '/free-tools/pdf-toolkit',
    },
    {
      date: '17 Dec 2026',
      tag: 'Letters & Certificates',
      title: '100 CA Certificates Kit (ICAI Guidance Note)',
      desc: 'Complete suite of 100 CA certificates across Visa/Individual Net Worth, Bank/CMA/DSCR, Subsidies/GFR 12-A, GST/Customs, NCLT/STK-2, FEMA/NBFC/SEBI/IRDAI, RERA 70% withdrawal, FCRA/NGO, and Insurance claims — with UDIN block.',
      href: '/free-tools/ca-certificates',
    },
    {
      date: '10 Dec 2026',
      tag: 'Company Law',
      title: '50 Board Resolutions Kit',
      desc: '50 frequent Certified True Copy (CTC) Board Resolutions covering Banking, Borrowing, Directors & KMP, Authorisations, Registered Office, Share Capital, Accounts, Audit, Dividend, and CSR.',
      href: '/free-tools/board-resolutions',
    },
    {
      date: '03 Dec 2026',
      tag: 'Audit & Incorporation',
      title: 'Audit Engagement Kit & Company Incorporation Kit',
      desc: 'SA 210 Engagement Letter, SA 580 Management Representation Letter, Clause (8) Communication, DIR-2, MBP-1, DIR-8, MOA Clause III(a), First Board Meeting Minutes, and SH-1 Share Certificate.',
      href: '/free-tools/incorporation-kit',
    },
    {
      date: '26 Nov 2026',
      tag: 'Partnership Firms',
      title: 'Partnership Firm Kit (7 Documents)',
      desc: 'Partnership Deed, Reconstitution Deed, Supplementary Deed, Dissolution Deed, Minor Admission u/s 30, Partners’ Authority Letter, and Owner’s NOC for Premises.',
      href: '/free-tools/partnership-kit',
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
        {BRAND.name} · Release Log
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold text-slate-900">What’s new</h1>
      <p className="mt-2 text-slate-600">
        All 6 toolkits and 189 CA &amp; compliance tools are available immediately in your browser.
      </p>

      <div className="mt-8 space-y-5">
        {releases.map((r) => (
          <div key={r.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                {r.date}
              </span>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-900">
                {r.tag}
              </span>
            </div>
            <h2 className="mt-2 font-display text-xl font-semibold text-slate-900">{r.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{r.desc}</p>
            <Link
              to={r.href}
              className="mt-4 inline-block text-sm font-semibold text-indigo-900 hover:underline"
            >
              Open toolkit →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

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
        This free tools suite brings together 172 automated statutory document formats (Partnership
        Deeds, Company Incorporation Kits, Audit Engagement Letters, 50 Board Resolutions, and 100
        CA Certificates) alongside 17 privacy-first PDF utilities in one fast browser workspace.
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
