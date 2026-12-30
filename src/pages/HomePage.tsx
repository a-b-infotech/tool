import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  FileCheck2,
  KeyRound,
  Lock,
  Mail,
  Phone,
  Sparkles,
} from 'lucide-react';
import { ALL_TOOLS, KITS } from '../data/catalog';
import { BRAND } from '../data/brand';

const FAQS = [
  {
    q: 'Is it really free?',
    a: `Yes. Every document format, board resolution, CA certificate, and browser PDF utility on ${BRAND.name} Tools is completely free with no paid tiers or hidden limits.`,
  },
  {
    q: 'Who can use the portal?',
    a: 'The portal is built for Chartered Accountants, CS/CMA professionals, tax consultants, e-tender bidders, and businesses handling statutory drafting and compliance.',
  },
  {
    q: "Is my clients' data safe?",
    a: 'All documents and PDF operations are generated directly inside your browser. Details you type and PDFs you select are never uploaded to or stored on any server.',
  },
  {
    q: 'Can I edit the documents?',
    a: 'Yes. Every drafting tool exports both a print-ready PDF and an editable Microsoft Word (.docx) file so you can adapt clauses to your specific engagement.',
  },
  {
    q: 'Need Class 3 DSC, GeM, or e-Tender support?',
    a: `Reach out to ${BRAND.name} (${BRAND.domain}) on ${BRAND.phones.join(' / ')} or visit ${BRAND.websiteUrl} for Class 3 DSC tokens, GeM registration, Udyam/MSME, IEC, and GST services.`,
  },
];

export const HomePage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-indigo-50 via-white to-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800">
              <Sparkles className="h-3.5 w-3.5" />
              {BRAND.name} · {ALL_TOOLS.length} Free CA, DSC &amp; PDF Tools
            </span>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Free document formats, DSC letters, CA certificates &amp; PDF tools by {BRAND.name}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">
              Automated partnership deeds, company incorporation kits, audit engagement letters, 50
              board resolutions, 100 ICAI-aligned CA certificates, 23 DSC authorization letters,
              nProcure request formats, and 17 client-side PDF tools. Fill a simple form, preview
              live as you type, and download PDF or editable Word.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/free-tools"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
              >
                Explore all {ALL_TOOLS.length} free tools
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/free-tools/dsc-authorize-kit"
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-sm font-semibold text-indigo-900 transition hover:bg-indigo-100"
              >
                DSC Letter (23)
              </Link>
              <Link
                to="/free-tools/nprocure-kit"
                className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-5 py-3 text-sm font-semibold text-sky-900 transition hover:bg-sky-100"
              >
                Nprocure (3)
              </Link>
              <Link
                to="/free-tools/pdf-toolkit"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                Open PDF Toolkit (17)
              </Link>
              <a
                href={BRAND.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
              >
                {BRAND.domain}
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600" />
                Editable Word (.docx) &amp; PDF
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-emerald-600" />
                Zero server upload for client data
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileCheck2 className="h-4 w-4 text-emerald-600" />
                DSC Letters &amp; PDF Tools Open to All · Member Login for CA &amp; Audit
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Kits Grid */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Complete Practice Suite
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              {KITS.length} Toolkits covering {ALL_TOOLS.length} everyday documents &amp; utilities
            </h2>
          </div>
          <Link to="/free-tools" className="text-sm font-semibold text-indigo-900 hover:underline">
            View full directory →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {KITS.map((kit) => (
            <div
              key={kit.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">{kit.categoryLabel}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      kit.id === 'pdf-toolkit'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-indigo-50 text-indigo-900'
                    }`}
                  >
                    {kit.badge}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-slate-900">
                  {kit.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{kit.description}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <Link
                  to={kit.href}
                  className="text-sm font-semibold text-indigo-900 hover:text-indigo-700"
                >
                  Open kit →
                </Link>
                <span className="text-xs font-medium text-emerald-700">● {kit.statusLabel}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* A B Infotech Services */}
      <section id="services" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                Powered by {BRAND.name} · {BRAND.city}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Digital Signatures, E-Tendering &amp; Business Registrations
              </h2>
            </div>
            <a
              href={BRAND.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-900 hover:underline"
            >
              Visit {BRAND.domain}
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BRAND.services.map((srv) => (
              <div
                key={srv.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
              >
                <KeyRound className="h-5 w-5 text-indigo-900" />
                <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
                  {srv.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{srv.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-indigo-950 p-6 text-white sm:px-8">
            <div>
              <p className="font-display text-lg font-semibold">
                Need a Class 3 DSC, GeM Registration, or Custom Software?
              </p>
              <p className="mt-1 text-xs text-indigo-200">
                {BRAND.address} · {BRAND.hours}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <a
                href="tel:+917016797720"
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-slate-950 hover:bg-amber-400"
              >
                <Phone className="h-3.5 w-3.5" />
                +91 70167 97720
              </a>
              <a
                href="mailto:abinfodsc@gmail.com"
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/50 bg-indigo-900/60 px-4 py-2 text-white hover:bg-indigo-900"
              >
                <Mail className="h-3.5 w-3.5" />
                abinfodsc@gmail.com
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Simple Workflow
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            How it works
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '1',
                title: 'Pick a format or PDF tool',
                body: `Browse all ${ALL_TOOLS.length} tools across Partnership, Incorporation, Audit, Board Resolutions, CA Certificates, DSC Authorize Letters, or the PDF Toolkit.`,
              },
              {
                step: '2',
                title: 'Fill details with live preview',
                body: 'Enter client particulars once (or auto-fill your saved Firm Profile). Watch the formatted document build live as you type.',
              },
              {
                step: '3',
                title: 'Download Word (.docx) & PDF',
                body: 'Export clean, print-ready PDF or editable Microsoft Word documents in one click — with zero server storage.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-slate-200 bg-white p-6">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-900 font-display text-sm font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Questions
          </h2>
          <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {FAQS.map((f, idx) => (
              <div key={idx} className="p-5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-base font-semibold text-slate-900"
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && <p className="mt-2.5 text-sm text-slate-600">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
