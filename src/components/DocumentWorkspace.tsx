import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronRight,
  CloudUpload,
  Copy,
  Download,
  FileText,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { resolveToolEngine } from '../data/documentEngine';
import type { FirmProfile, KitDefinition, ToolItem } from '../types/tools';
import { isCloudSheetConfigured, saveDscLetterToSheet } from '../utils/auth';
import {
  documentToPlainText,
  exportToDocx,
  exportToPdf,
  slugToFilename,
} from '../utils/documentExport';
import { DocumentPreview } from './DocumentPreview';

function newDscSubmissionId(): string {
  return `dsc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

interface DocumentWorkspaceProps {
  kit: KitDefinition;
  tool: ToolItem;
  firmProfile: FirmProfile;
  isLoggedIn: boolean;
}

export const DocumentWorkspace: React.FC<DocumentWorkspaceProps> = ({
  kit,
  tool,
  firmProfile,
  isLoggedIn,
}) => {
  const engine = useMemo(() => resolveToolEngine(tool, firmProfile), [tool, firmProfile]);

  const buildDefaults = () => {
    const map: Record<string, string> = {};
    for (const f of engine.fields) map[f.key] = f.defaultValue;
    return map;
  };

  const isDscLetter = kit.id === 'dsc-authorize-kit';
  const [values, setValues] = useState<Record<string, string>>(buildDefaults);
  const [submissionId, setSubmissionId] = useState<string>(newDscSubmissionId);
  const [copied, setCopied] = useState(false);
  const [exportingWord, setExportingWord] = useState(false);
  const [sheetStatus, setSheetStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [sheetMessage, setSheetMessage] = useState<string>('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const initialDefaultsRef = useRef<Record<string, string>>(buildDefaults());
  const lastSavedDigestRef = useRef<string>('');
  const submissionIdRef = useRef<string>(submissionId);
  submissionIdRef.current = submissionId;

  useEffect(() => {
    const freshDefaults = buildDefaults();
    initialDefaultsRef.current = freshDefaults;
    lastSavedDigestRef.current = '';
    setValues(freshDefaults);
    setSubmissionId(newDscSubmissionId());
    setSheetStatus('idle');
    setSheetMessage('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool.slug, firmProfile, isLoggedIn]);

  const fieldLabelsMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const f of engine.fields) map[f.key] = f.label;
    return map;
  }, [engine.fields]);

  const hasUserEditedDsc = useMemo(() => {
    if (!isDscLetter) return false;
    const init = initialDefaultsRef.current;
    return engine.fields.some((f) => {
      const curVal = String(values[f.key] ?? '').trim();
      const baseVal = String(init[f.key] ?? '').trim();
      return curVal !== baseVal;
    });
  }, [isDscLetter, engine.fields, values]);

  const syncDscToSheet = useCallback(
    async (triggerAction: string, currentValues: Record<string, string>) => {
      if (!isDscLetter || !isCloudSheetConfigured()) return;
      const digest = JSON.stringify(currentValues);
      if (triggerAction === 'Auto Save' && digest === lastSavedDigestRef.current) {
        return;
      }
      setSheetStatus('saving');
      setSheetMessage('Saving to DSC_Letters sheet...');
      try {
        await saveDscLetterToSheet({
          submissionId: submissionIdRef.current,
          toolSlug: tool.slug,
          toolName: tool.name,
          triggerAction,
          values: currentValues,
          fieldLabels: fieldLabelsMap,
        });
        lastSavedDigestRef.current = digest;
        setSheetStatus('saved');
        setSheetMessage('Saved to Google Sheet (DSC_Letters)');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to save to Sheet';
        setSheetStatus('error');
        setSheetMessage(
          msg === 'Unsupported action.'
            ? 'Deploy New version of Code.gs in Apps Script to enable DSC_Letters saving.'
            : msg
        );
      }
    },
    [isDscLetter, tool.slug, tool.name, fieldLabelsMap]
  );

  // Auto-save to DSC_Letters tab after user pauses typing (~2 seconds)
  useEffect(() => {
    if (!isDscLetter || !hasUserEditedDsc || !isCloudSheetConfigured()) return;
    const digest = JSON.stringify(values);
    if (digest === lastSavedDigestRef.current) return;
    const timer = window.setTimeout(() => {
      void syncDscToSheet('Auto Save', values);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [isDscLetter, hasUserEditedDsc, values, syncDscToSheet]);

  const handleReset = () => {
    const freshDefaults = buildDefaults();
    initialDefaultsRef.current = freshDefaults;
    lastSavedDigestRef.current = '';
    setValues(freshDefaults);
    setSubmissionId(newDscSubmissionId());
    setSheetStatus('idle');
    setSheetMessage('');
  };

  const applySavedFirm = (includeEntity = false) => {
    setValues((prev) => ({
      ...prev,
      ...(prev.firmName !== undefined ? { firmName: firmProfile.firmName } : {}),
      ...(prev.frn !== undefined ? { frn: firmProfile.frn || firmProfile.gstin } : {}),
      ...(prev.gstin !== undefined ? { gstin: firmProfile.gstin } : {}),
      ...(prev.memberName !== undefined ? { memberName: firmProfile.memberName } : {}),
      ...(prev.membershipNo !== undefined ? { membershipNo: firmProfile.membershipNo || firmProfile.registrationId } : {}),
      ...(prev.designation !== undefined ? { designation: firmProfile.designation } : {}),
      ...(prev.firmAddress !== undefined ? { firmAddress: firmProfile.address } : {}),
      ...(prev.firmEmail !== undefined ? { firmEmail: firmProfile.email } : {}),
      ...(prev.firmPhone !== undefined ? { firmPhone: firmProfile.phone } : {}),
      ...(prev.place !== undefined ? { place: firmProfile.city } : {}),
      ...(prev.executionPlace !== undefined ? { executionPlace: firmProfile.city } : {}),
      ...(prev.signingDirector !== undefined
        ? { signingDirector: `${firmProfile.memberName} (${firmProfile.designation})` }
        : {}),
      ...(includeEntity && prev.entityName !== undefined ? { entityName: firmProfile.firmName } : {}),
      ...(includeEntity && prev.companyName !== undefined ? { companyName: firmProfile.firmName } : {}),
      ...(includeEntity && prev.firmEntityName !== undefined
        ? { firmEntityName: firmProfile.firmName }
        : {}),
      ...(includeEntity && prev.panOrCin !== undefined ? { panOrCin: firmProfile.frn } : {}),
      ...(includeEntity && prev.entityAddress !== undefined
        ? { entityAddress: firmProfile.address }
        : {}),
      ...(includeEntity && prev.companyAddress !== undefined
        ? { companyAddress: firmProfile.address }
        : {}),
      ...(includeEntity && prev.regOffice !== undefined ? { regOffice: firmProfile.address } : {}),
    }));
  };

  const generatedDoc = useMemo(() => engine.render(values), [engine, values]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(documentToPlainText(generatedDoc));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    if (isDscLetter) void syncDscToSheet('Copy Text', values);
  };

  const handlePrint = () => {
    if (isDscLetter) void syncDscToSheet('Print', values);
    window.print();
  };

  const handleDownloadWord = async () => {
    setExportingWord(true);
    try {
      if (isDscLetter) void syncDscToSheet('Download Word', values);
      await exportToDocx(generatedDoc, slugToFilename(tool.name, 'docx'));
    } finally {
      setExportingWord(false);
    }
  };

  const handleDownloadPdf = () => {
    if (isDscLetter) void syncDscToSheet('Download PDF', values);
    exportToPdf(generatedDoc, slugToFilename(tool.name, 'pdf'));
  };

  const clientFields = engine.fields.filter((f) => f.section === 'client');
  const specificFields = engine.fields.filter((f) => f.section === 'specific' || !f.section);
  const firmFields = engine.fields.filter((f) => f.section === 'firm');

  const renderFieldGroup = (title: string, list: typeof engine.fields) => {
    if (!list.length) return null;
    return (
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900">{title}</h3>
        <div className="space-y-3">
          {list.map((f) => (
            <div key={f.key}>
              <label className="block text-xs font-semibold text-slate-700">{f.label}</label>
              {f.type === 'textarea' ? (
                <textarea
                  rows={3}
                  value={values[f.key] ?? ''}
                  placeholder={f.placeholder}
                  onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              ) : f.type === 'select' && f.options ? (
                <select
                  value={values[f.key] ?? ''}
                  onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                >
                  {f.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={values[f.key] ?? ''}
                  placeholder={f.placeholder}
                  onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              )}
              {f.help && <p className="mt-1 text-[11px] text-slate-500">{f.help}</p>}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Hero Banner */}
      <div className="no-print border-b border-slate-200 bg-gradient-to-b from-indigo-50 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
            <Link to="/" className="hover:text-indigo-800">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/free-tools" className="hover:text-indigo-800">
              Free tools
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to={kit.href} className="hover:text-indigo-800">
              {kit.name}
            </Link>
          </nav>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-900">
              {tool.category}
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              Free for CAs
            </span>
            {tool.filingInfo && (
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                {tool.filingInfo}
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {tool.name}
          </h1>
          <p className="mt-2 max-w-3xl text-base text-slate-600">{tool.summary}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-emerald-600" />
              PDF and editable Word (.docx)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-emerald-600" />
              Live preview as you type
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-emerald-600" />
              {isDscLetter
                ? 'Filled DSC data auto-saves to Google Sheet (DSC_Letters)'
                : 'Your client’s data is not stored'}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium text-indigo-900">
            {[
              ['workspace', 'Generator'],
              ['why', 'Why'],
              ['when', 'When to use'],
              ['need', 'What you need'],
              ['how', 'How to prepare'],
              ['law', 'Law & references'],
              ['faqs', 'FAQs'],
            ].map(([secId, label]) => (
              <button
                key={secId}
                type="button"
                onClick={() =>
                  document.getElementById(secId)?.scrollIntoView({ behavior: 'smooth' })
                }
                className="hover:underline"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Split Workspace */}
      <section id="workspace" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Form Column */}
          <div className="no-print space-y-4 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-indigo-950">Fill details below</p>
                <p className="text-[11px] text-slate-600">Preview updates instantaneously on the right.</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {isLoggedIn ? (
                  <>
                    <button
                      type="button"
                      onClick={() => applySavedFirm(false)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-900 shadow-sm ring-1 ring-indigo-200 hover:bg-indigo-50"
                      title="Fill firm & signatory fields from your signup profile"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                      Use Firm Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => applySavedFirm(true)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
                      title="Also fill Client / Entity fields from your signup profile"
                    >
                      + Client Details
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-900 shadow-sm ring-1 ring-indigo-200 hover:bg-indigo-50"
                  >
                    Log in for Firm Profile
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
                  title={isDscLetter ? 'Clear form & start a new DSC entry' : 'Reset to sample data'}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isDscLetter && <span>New</span>}
                </button>
              </div>
            </div>

            {isDscLetter && isCloudSheetConfigured() && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <CloudUpload
                    className={`h-4 w-4 ${
                      sheetStatus === 'saved'
                        ? 'text-emerald-600'
                        : sheetStatus === 'saving'
                        ? 'animate-pulse text-indigo-700'
                        : sheetStatus === 'error'
                        ? 'text-rose-600'
                        : 'text-slate-400'
                    }`}
                  />
                  <span
                    className={
                      sheetStatus === 'error'
                        ? 'font-medium text-rose-700'
                        : sheetStatus === 'saved'
                        ? 'font-medium text-emerald-700'
                        : 'text-slate-600'
                    }
                  >
                    {sheetMessage || 'Any filled DSC data auto-saves to DSC_Letters sheet'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void syncDscToSheet('Save to Sheet', values)}
                  disabled={sheetStatus === 'saving'}
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-900 hover:bg-indigo-100 disabled:opacity-60"
                >
                  {sheetStatus === 'saving' ? 'Saving...' : 'Save to Sheet'}
                </button>
              </div>
            )}

            {renderFieldGroup('Client / Entity Details', clientFields)}
            {renderFieldGroup('Document Particulars', specificFields)}
            {renderFieldGroup('Firm / Signatory & Execution', firmFields)}
          </div>

          {/* Right Live Preview Column */}
          <div className="lg:col-span-7">
            <div className="no-print sticky top-20 z-20 mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <FileText className="h-4 w-4 text-indigo-900" />
                Live Output Preview
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy text'}
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={handleDownloadWord}
                  disabled={exportingWord}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" />
                  {exportingWord ? 'Building...' : 'Download Word (.docx)'}
                </button>
              </div>
            </div>

            <DocumentPreview doc={generatedDoc} />
          </div>
        </div>
      </section>

      {/* Explanatory Guide & Legal Context */}
      <section className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
          <div id="why">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Why {tool.name} is needed
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{engine.guide.why}</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div id="when" className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <h3 className="font-display text-base font-semibold text-slate-900">When to use it</h3>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-sm text-slate-600">
                {engine.guide.when.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div id="need" className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <h3 className="font-display text-base font-semibold text-slate-900">
                What you need to fill it in
              </h3>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-sm text-slate-600">
                {engine.guide.whatYouNeed.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div id="how">
            <h3 className="font-display text-lg font-semibold text-slate-900">How to prepare</h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
              {engine.guide.howToPrepare.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div id="law" className="rounded-xl border border-amber-200 bg-amber-50/60 p-5">
            <h3 className="font-display text-base font-semibold text-amber-950">
              Law &amp; Statutory References
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900">
              {engine.guide.lawReferences.map((ref, i) => (
                <li key={i}>{ref}</li>
              ))}
            </ul>
          </div>

          {engine.guide.faqs.length > 0 && (
            <div id="faqs">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Frequently Asked Questions
              </h3>
              <div className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200">
                {engine.guide.faqs.map((faq, idx) => (
                  <div key={idx} className="p-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                      className="flex w-full items-center justify-between text-left text-sm font-semibold text-slate-900"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-slate-500 transition ${
                          openFaq === idx ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openFaq === idx && (
                      <p className="mt-2 text-sm text-slate-600">{faq.a}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
