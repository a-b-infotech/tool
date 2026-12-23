import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Download,
  FilePlus2,
  Lock,
  RotateCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type { KitDefinition, ToolItem } from '../types/tools';
import {
  addPageNumbers,
  addWatermark,
  compareTwoPdfs,
  compressPdf,
  convertPdfToCsv,
  convertPdfToDocx,
  downloadBytes,
  extractPdfTextPages,
  fillPdfFormOrOverlay,
  formatBytes,
  imagesToPdf,
  inspectAcroFields,
  mergePdfs,
  organisePdfPages,
  protectPdfWithPassword,
  redactPdfRegions,
  renderPdfPagesToDataUrls,
  signPdf,
  splitPdf,
  unlockPdf,
} from '../utils/pdfToolsEngine';

interface PdfToolWorkspaceProps {
  kit: KitDefinition;
  tool: ToolItem;
}

export const PdfToolWorkspace: React.FC<PdfToolWorkspaceProps> = ({ kit, tool }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [secondFile, setSecondFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Tool-specific states
  const [rangeExpr, setRangeExpr] = useState('1-2');
  const [totalPages, setTotalPages] = useState(0);
  const [orgPages, setOrgPages] = useState<
    { pageIndex: number; rotateDeg: number; dataUrl: string }[]
  >([]);
  const [imageFit, setImageFit] = useState<'a4' | 'fit'>('a4');
  const [password, setPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [compressQuality, setCompressQuality] = useState<'high' | 'medium' | 'low'>('medium');
  const [numPosition, setNumPosition] = useState<'bottom-center' | 'bottom-right' | 'top-right'>(
    'bottom-center'
  );
  const [numFormat, setNumFormat] = useState<'Page X of Y' | 'X / Y' | 'X'>('Page X of Y');
  const [numFontSize, setNumFontSize] = useState(10);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL — DRAFT');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.28);
  const [watermarkSize, setWatermarkSize] = useState(38);
  const [watermarkColor, setWatermarkColor] = useState('#312e81');

  // Sign PDF
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [sigPage, setSigPage] = useState(1);
  const [sigPlacement, setSigPlacement] = useState<'bottom-right' | 'bottom-left' | 'center'>(
    'bottom-right'
  );

  // PDF to JPG
  const [jpgPages, setJpgPages] = useState<
    { dataUrl: string; pageNumber: number; width: number; height: number }[]
  >([]);

  // Fill PDF forms
  const [acroFields, setAcroFields] = useState<{ name: string; type: string; value: string }[]>([]);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [overlayText, setOverlayText] = useState('');
  const [overlayPage, setOverlayPage] = useState(1);
  const [overlayX, setOverlayX] = useState(72);
  const [overlayY, setOverlayY] = useState(700);

  // Redact PDF
  const [redactPreview, setRedactPreview] = useState<{ dataUrl: string; pageNumber: number }[]>([]);
  const [redactBoxes, setRedactBoxes] = useState<
    { page: number; xRatio: number; yRatio: number; wRatio: number; hRatio: number }[]
  >([]);
  const [activeRedactPage, setActiveRedactPage] = useState(1);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);

  // Text / Excel / Compare outputs
  const [extractedText, setExtractedText] = useState('');
  const [csvOutput, setCsvOutput] = useState<{ csv: string; previewRows: string[][] } | null>(null);
  const [compareResult, setCompareResult] = useState<{
    same: string[];
    onlyA: string[];
    onlyB: string[];
  } | null>(null);

  useEffect(() => {
    setFiles([]);
    setSecondFile(null);
    setError(null);
    setStatusMsg(null);
    setOrgPages([]);
    setJpgPages([]);
    setAcroFields([]);
    setRedactPreview([]);
    setRedactBoxes([]);
    setExtractedText('');
    setCsvOutput(null);
    setCompareResult(null);
  }, [tool.id]);

  // Clear / init signature pad
  useEffect(() => {
    if (tool.id === 'sign-pdf' && sigCanvasRef.current) {
      const ctx = sigCanvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, sigCanvasRef.current.width, sigCanvasRef.current.height);
        ctx.strokeStyle = '#1e1b4b';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
      }
    }
  }, [tool.id]);

  const handleFilesSelected = async (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    setError(null);
    setStatusMsg(null);
    const list = Array.from(incoming);

    if (tool.id === 'merge-pdf' || tool.id === 'images-to-pdf') {
      setFiles((prev) => [...prev, ...list]);
      return;
    }

    const first = list[0];
    setFiles([first]);

    try {
      if (tool.id === 'organise-pages') {
        setBusy(true);
        const buf = await first.arrayBuffer();
        const pages = await renderPdfPagesToDataUrls(buf, 0.55);
        setOrgPages(
          pages.map((p, i) => ({ pageIndex: i, rotateDeg: 0, dataUrl: p.dataUrl }))
        );
      } else if (tool.id === 'split-pdf' || tool.id === 'sign-pdf') {
        const buf = await first.arrayBuffer();
        const pages = await renderPdfPagesToDataUrls(buf, 0.3);
        setTotalPages(pages.length);
        setRangeExpr(pages.length > 1 ? `1-${Math.min(2, pages.length)}` : '1');
      } else if (tool.id === 'fill-pdf-form') {
        const fields = await inspectAcroFields(first);
        setAcroFields(fields);
        const init: Record<string, string> = {};
        fields.forEach((f) => (init[f.name] = f.value));
        setFieldValues(init);
      } else if (tool.id === 'redact-pdf') {
        setBusy(true);
        const buf = await first.arrayBuffer();
        const pages = await renderPdfPagesToDataUrls(buf, 1.1);
        setRedactPreview(pages.map((p) => ({ dataUrl: p.dataUrl, pageNumber: p.pageNumber })));
        setActiveRedactPage(1);
        setRedactBoxes([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to read PDF file.');
    } finally {
      setBusy(false);
    }
  };

  const runAction = async () => {
    setError(null);
    setStatusMsg(null);
    setBusy(true);
    try {
      if (tool.id === 'merge-pdf') {
        if (files.length < 2) throw new Error('Please add at least 2 PDF files to merge.');
        const out = await mergePdfs(files);
        downloadBytes(out, 'merged-document.pdf');
        setStatusMsg(`Merged ${files.length} PDF files (${formatBytes(out.byteLength)}).`);
      } else if (tool.id === 'split-pdf') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        const out = await splitPdf(files[0], rangeExpr);
        downloadBytes(out, `split-${files[0].name}`);
        setStatusMsg(`Extracted pages (${rangeExpr}) into new PDF (${formatBytes(out.byteLength)}).`);
      } else if (tool.id === 'organise-pages') {
        if (!files[0] || orgPages.length === 0) throw new Error('Upload a PDF first.');
        const out = await organisePdfPages(
          files[0],
          orgPages.map((p) => ({ pageIndex: p.pageIndex, rotateDeg: p.rotateDeg }))
        );
        downloadBytes(out, `organised-${files[0].name}`);
        setStatusMsg(`Exported ${orgPages.length} organised pages.`);
      } else if (tool.id === 'images-to-pdf') {
        if (!files.length) throw new Error('Please select one or more images (JPG/PNG/WebP).');
        const out = await imagesToPdf(files, imageFit);
        downloadBytes(out, 'images-combined.pdf');
        setStatusMsg(`Created PDF from ${files.length} image(s) (${formatBytes(out.byteLength)}).`);
      } else if (tool.id === 'unlock-pdf') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        const out = await unlockPdf(files[0], password || undefined);
        downloadBytes(out, `unlocked-${files[0].name}`);
        setStatusMsg('PDF unlocked / restrictions removed and downloaded.');
      } else if (tool.id === 'protect-pdf') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        if (!password) throw new Error('Please enter a password to encrypt the PDF.');
        const out = await protectPdfWithPassword(files[0], password, ownerPassword || password);
        downloadBytes(out, `protected-${files[0].name}`);
        setStatusMsg('Password-protected PDF generated and downloaded.');
      } else if (tool.id === 'compress-pdf') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        const cfg =
          compressQuality === 'high'
            ? { quality: 0.45, scale: 1.0 }
            : compressQuality === 'medium'
              ? { quality: 0.68, scale: 1.25 }
              : { quality: 0.85, scale: 1.5 };
        const out = await compressPdf(files[0], cfg.quality, cfg.scale);
        downloadBytes(out, `compressed-${files[0].name}`);
        const orig = files[0].size;
        const pct = Math.max(0, Math.round(((orig - out.byteLength) / orig) * 100));
        setStatusMsg(
          `Compressed from ${formatBytes(orig)} to ${formatBytes(out.byteLength)} (${pct}% reduction).`
        );
      } else if (tool.id === 'add-page-numbers') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        const out = await addPageNumbers(files[0], numPosition, numFormat, numFontSize);
        downloadBytes(out, `numbered-${files[0].name}`);
        setStatusMsg('Page numbers added and PDF downloaded.');
      } else if (tool.id === 'watermark-pdf') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        const out = await addWatermark(
          files[0],
          watermarkText,
          watermarkOpacity,
          watermarkSize,
          watermarkColor
        );
        downloadBytes(out, `watermarked-${files[0].name}`);
        setStatusMsg('Watermark applied and PDF downloaded.');
      } else if (tool.id === 'sign-pdf') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        if (!sigCanvasRef.current) throw new Error('Signature pad not ready.');
        const sigDataUrl = sigCanvasRef.current.toDataURL('image/png');
        const out = await signPdf(files[0], sigDataUrl, sigPage, sigPlacement);
        downloadBytes(out, `signed-${files[0].name}`);
        setStatusMsg(`Signature placed on page ${sigPage} and downloaded.`);
      } else if (tool.id === 'pdf-to-jpg') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        const buf = await files[0].arrayBuffer();
        const pages = await renderPdfPagesToDataUrls(buf, 1.8);
        setJpgPages(pages);
        setStatusMsg(`Rendered ${pages.length} page(s) to JPG images below.`);
      } else if (tool.id === 'fill-pdf-form') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        const overlays = overlayText.trim()
          ? [{ page: overlayPage, x: overlayX, y: overlayY, text: overlayText }]
          : [];
        const out = await fillPdfFormOrOverlay(files[0], fieldValues, overlays);
        downloadBytes(out, `filled-${files[0].name}`);
        setStatusMsg('Filled PDF saved and downloaded.');
      } else if (tool.id === 'redact-pdf') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        if (!redactBoxes.length) throw new Error('Draw at least one redaction box on the page preview.');
        const out = await redactPdfRegions(files[0], redactBoxes);
        downloadBytes(out, `redacted-${files[0].name}`);
        setStatusMsg(`Permanently redacted ${redactBoxes.length} region(s) and flattened PDF.`);
      } else if (tool.id === 'ocr-pdf') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        const buf = await files[0].arrayBuffer();
        const pages = await extractPdfTextPages(buf);
        const text = pages
          .map(
            (p) =>
              `--- Page ${p.pageNumber} ---\n${
                p.text || '[No embedded text layer found on this page]'
              }`
          )
          .join('\n\n');
        setExtractedText(text);
        setStatusMsg(`Processed ${pages.length} page(s) locally in browser.`);
      } else if (tool.id === 'pdf-to-word') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        const blob = await convertPdfToDocx(files[0]);
        downloadBytes(blob, files[0].name.replace(/\.pdf$/i, '') + '.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        setStatusMsg('Converted PDF text to editable Word (.docx) document.');
      } else if (tool.id === 'pdf-to-excel') {
        if (!files[0]) throw new Error('Please select a PDF file.');
        const res = await convertPdfToCsv(files[0]);
        setCsvOutput(res);
        setStatusMsg(`Extracted ${res.previewRows.length} table rows. Ready to download CSV/Excel.`);
      } else if (tool.id === 'compare-pdf') {
        if (!files[0] || !secondFile) throw new Error('Please upload both PDF A and PDF B.');
        const diff = await compareTwoPdfs(files[0], secondFile);
        setCompareResult({ same: diff.same, onlyA: diff.onlyA, onlyB: diff.onlyB });
        setStatusMsg('Comparison completed locally.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Processing failed.');
    } finally {
      setBusy(false);
    }
  };

  const acceptAttr = tool.id === 'images-to-pdf' ? 'image/png,image/jpeg,image/webp' : 'application/pdf';
  const multipleAttr = tool.id === 'merge-pdf' || tool.id === 'images-to-pdf';

  const activeRedactItem = redactPreview.find((p) => p.pageNumber === activeRedactPage);

  return (
    <div>
      {/* Hero */}
      <div className="border-b border-slate-200 bg-gradient-to-b from-indigo-50 to-slate-50">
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
              PDF Toolkit
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% Browser-Side · Zero Uploads
            </span>
          </div>

          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {tool.name}
          </h1>
          <p className="mt-2 max-w-3xl text-base text-slate-600">{tool.summary}</p>
        </div>
      </div>

      {/* Main Tool Card */}
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {/* File Dropzone */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/70 ${
                tool.id === 'compare-pdf' ? '' : 'sm:col-span-2'
              }`}
            >
              <Upload className="h-8 w-8 text-indigo-900" />
              <span className="mt-2 text-sm font-semibold text-slate-900">
                {tool.id === 'compare-pdf'
                  ? 'Select Original PDF (Document A)'
                  : multipleAttr
                    ? 'Select or drop multiple files'
                    : 'Select or drop your PDF file'}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Processed strictly inside your browser memory
              </span>
              <input
                type="file"
                accept={acceptAttr}
                multiple={multipleAttr}
                className="hidden"
                onChange={(e) => handleFilesSelected(e.target.files)}
              />
            </label>

            {tool.id === 'compare-pdf' && (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-amber-200 bg-amber-50/40 p-6 text-center transition hover:border-amber-400">
                <FilePlus2 className="h-8 w-8 text-amber-700" />
                <span className="mt-2 text-sm font-semibold text-slate-900">
                  Select Revised PDF (Document B)
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {secondFile ? secondFile.name : 'Choose second PDF to compare'}
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => setSecondFile(e.target.files?.[0] || null)}
                />
              </label>
            )}
          </div>

          {/* Uploaded files list */}
          {files.length > 0 && (
            <div className="mt-5 space-y-2">
              {files.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                >
                  <div className="truncate font-medium text-slate-800">
                    {idx + 1}. {f.name}{' '}
                    <span className="text-xs text-slate-500">({formatBytes(f.size)})</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {multipleAttr && idx > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...files];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          setFiles(next);
                        }}
                        className="rounded p-1 text-slate-500 hover:bg-white"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                    )}
                    {multipleAttr && idx < files.length - 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...files];
                          [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                          setFiles(next);
                        }}
                        className="rounded p-1 text-slate-500 hover:bg-white"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                      className="rounded p-1 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tool-Specific Controls */}
          <div className="mt-6 space-y-4">
            {tool.id === 'split-pdf' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700">
                  Pages to Extract {totalPages ? `(Total pages: ${totalPages})` : ''}
                </label>
                <input
                  type="text"
                  value={rangeExpr}
                  onChange={(e) => setRangeExpr(e.target.value)}
                  placeholder="e.g. 1-3, 5 or all"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            )}

            {tool.id === 'organise-pages' && orgPages.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-3 md:grid-cols-4">
                {orgPages.map((pg, idx) => (
                  <div
                    key={`${pg.pageIndex}-${idx}`}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center"
                  >
                    <img
                      src={pg.dataUrl}
                      alt={`Page ${pg.pageIndex + 1}`}
                      style={{ transform: `rotate(${pg.rotateDeg}deg)` }}
                      className="mx-auto h-40 rounded border border-slate-200 bg-white object-contain transition"
                    />
                    <p className="mt-2 text-xs font-semibold text-slate-700">
                      Orig. Page {pg.pageIndex + 1}
                    </p>
                    <div className="mt-2 flex justify-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setOrgPages((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, rotateDeg: (item.rotateDeg + 90) % 360 } : item
                            )
                          )
                        }
                        className="rounded border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                        title="Rotate 90°"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...orgPages];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            setOrgPages(next);
                          }}
                          className="rounded border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                          title="Move earlier"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setOrgPages(orgPages.filter((_, i) => i !== idx))}
                        className="rounded border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Delete page"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tool.id === 'images-to-pdf' && (
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setImageFit('a4')}
                  className={`rounded-lg border px-4 py-2 text-xs font-semibold ${
                    imageFit === 'a4'
                      ? 'border-indigo-900 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  A4 Portrait Fit (Recommended)
                </button>
                <button
                  type="button"
                  onClick={() => setImageFit('fit')}
                  className={`rounded-lg border px-4 py-2 text-xs font-semibold ${
                    imageFit === 'fit'
                      ? 'border-indigo-900 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  Original Image Dimensions
                </button>
              </div>
            )}

            {(tool.id === 'unlock-pdf' || tool.id === 'protect-pdf') && (
              <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {tool.id === 'protect-pdf' ? 'User Open Password' : 'PDF Password (if required)'}
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                {tool.id === 'protect-pdf' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Owner / Permissions Password (Optional)
                    </label>
                    <input
                      type="password"
                      value={ownerPassword}
                      onChange={(e) => setOwnerPassword(e.target.value)}
                      placeholder="Same as user password if blank"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                )}
              </div>
            )}

            {tool.id === 'compress-pdf' && (
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { id: 'high', title: 'Maximum Compression', desc: 'Smallest file size for portals' },
                  { id: 'medium', title: 'Balanced (Recommended)', desc: 'Clear text & compact size' },
                  { id: 'low', title: 'High Clarity', desc: 'Light compression, crisp scans' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCompressQuality(opt.id as 'high' | 'medium' | 'low')}
                    className={`rounded-xl border p-3 text-left ${
                      compressQuality === opt.id
                        ? 'border-indigo-900 bg-indigo-50/70'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900">{opt.title}</p>
                    <p className="text-xs text-slate-500">{opt.desc}</p>
                  </button>
                ))}
              </div>
            )}

            {tool.id === 'add-page-numbers' && (
              <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Position</label>
                  <select
                    value={numPosition}
                    onChange={(e) =>
                      setNumPosition(e.target.value as 'bottom-center' | 'bottom-right' | 'top-right')
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="bottom-center">Bottom Center</option>
                    <option value="bottom-right">Bottom Right</option>
                    <option value="top-right">Top Right</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Format</label>
                  <select
                    value={numFormat}
                    onChange={(e) => setNumFormat(e.target.value as 'Page X of Y' | 'X / Y' | 'X')}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Page X of Y">Page X of Y</option>
                    <option value="X / Y">X / Y</option>
                    <option value="X">1, 2, 3...</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Font Size</label>
                  <input
                    type="number"
                    min={8}
                    max={18}
                    value={numFontSize}
                    onChange={(e) => setNumFontSize(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            {tool.id === 'watermark-pdf' && (
              <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Watermark Text</label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Opacity ({Math.round(watermarkOpacity * 100)}%)
                  </label>
                  <input
                    type="range"
                    min={0.1}
                    max={0.8}
                    step={0.05}
                    value={watermarkOpacity}
                    onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                    className="mt-2 w-full"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-700">Size (pt)</label>
                    <input
                      type="number"
                      min={16}
                      max={72}
                      value={watermarkSize}
                      onChange={(e) => setWatermarkSize(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Color</label>
                    <input
                      type="color"
                      value={watermarkColor}
                      onChange={(e) => setWatermarkColor(e.target.value)}
                      className="mt-1 h-9 w-12 cursor-pointer rounded border border-slate-300 bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {tool.id === 'sign-pdf' && (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Draw your signature below
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const c = sigCanvasRef.current;
                      if (c) c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
                    }}
                    className="text-xs font-semibold text-indigo-800 hover:underline"
                  >
                    Clear pad
                  </button>
                </div>
                <canvas
                  ref={sigCanvasRef}
                  width={480}
                  height={150}
                  className="w-full max-w-md cursor-crosshair rounded-lg border border-slate-300 bg-white touch-none"
                  onPointerDown={(e) => {
                    const c = sigCanvasRef.current;
                    if (!c) return;
                    const rect = c.getBoundingClientRect();
                    const ctx = c.getContext('2d')!;
                    ctx.beginPath();
                    ctx.moveTo(
                      ((e.clientX - rect.left) / rect.width) * c.width,
                      ((e.clientY - rect.top) / rect.height) * c.height
                    );
                    setDrawing(true);
                  }}
                  onPointerMove={(e) => {
                    if (!drawing || !sigCanvasRef.current) return;
                    const c = sigCanvasRef.current;
                    const rect = c.getBoundingClientRect();
                    const ctx = c.getContext('2d')!;
                    ctx.lineTo(
                      ((e.clientX - rect.left) / rect.width) * c.width,
                      ((e.clientY - rect.top) / rect.height) * c.height
                    );
                    ctx.stroke();
                  }}
                  onPointerUp={() => setDrawing(false)}
                  onPointerLeave={() => setDrawing(false)}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Target Page {totalPages ? `(1–${totalPages})` : ''}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={totalPages || 999}
                      value={sigPage}
                      onChange={(e) => setSigPage(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Placement</label>
                    <select
                      value={sigPlacement}
                      onChange={(e) =>
                        setSigPlacement(
                          e.target.value as 'bottom-right' | 'bottom-left' | 'center'
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="bottom-right">Bottom Right</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="center">Center</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {tool.id === 'fill-pdf-form' && (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                {acroFields.length > 0 ? (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-900">
                      Detected PDF Form Fields ({acroFields.length})
                    </p>
                    {acroFields.map((f) => (
                      <div key={f.name}>
                        <label className="block text-xs font-medium text-slate-700">{f.name}</label>
                        {f.type === 'checkbox' ? (
                          <input
                            type="checkbox"
                            checked={fieldValues[f.name] === 'true'}
                            onChange={(e) =>
                              setFieldValues((p) => ({
                                ...p,
                                [f.name]: e.target.checked ? 'true' : 'false',
                              }))
                            }
                            className="mt-1 h-4 w-4"
                          />
                        ) : (
                          <input
                            type="text"
                            value={fieldValues[f.name] ?? ''}
                            onChange={(e) =>
                              setFieldValues((p) => ({ ...p, [f.name]: e.target.value }))
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-600">
                    Upload a PDF to detect fillable AcroForm fields, or stamp custom text at coordinates below:
                  </p>
                )}
                <div className="grid gap-3 border-t border-slate-200 pt-3 sm:grid-cols-4">
                  <input
                    type="text"
                    value={overlayText}
                    onChange={(e) => setOverlayText(e.target.value)}
                    placeholder="Optional text stamp..."
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:col-span-2"
                  />
                  <input
                    type="number"
                    value={overlayPage}
                    min={1}
                    onChange={(e) => setOverlayPage(Number(e.target.value))}
                    placeholder="Page"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                  <div className="flex gap-1">
                    <input
                      type="number"
                      value={overlayX}
                      onChange={(e) => setOverlayX(Number(e.target.value))}
                      placeholder="X"
                      className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
                    />
                    <input
                      type="number"
                      value={overlayY}
                      onChange={(e) => setOverlayY(Number(e.target.value))}
                      placeholder="Y"
                      className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {tool.id === 'redact-pdf' && activeRedactItem && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Click and drag on page to mark black redaction boxes
                    </span>
                    <select
                      value={activeRedactPage}
                      onChange={(e) => setActiveRedactPage(Number(e.target.value))}
                      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                    >
                      {redactPreview.map((p) => (
                        <option key={p.pageNumber} value={p.pageNumber}>
                          Page {p.pageNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRedactBoxes([])}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Clear {redactBoxes.length} box(es)
                  </button>
                </div>

                <div
                  className="relative mx-auto inline-block max-w-full cursor-crosshair select-none overflow-hidden rounded border border-slate-300 bg-white"
                  onPointerDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setDragStart({
                      x: (e.clientX - rect.left) / rect.width,
                      y: (e.clientY - rect.top) / rect.height,
                    });
                  }}
                  onPointerUp={(e) => {
                    if (!dragStart) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const endX = (e.clientX - rect.left) / rect.width;
                    const endY = (e.clientY - rect.top) / rect.height;
                    const w = Math.abs(endX - dragStart.x);
                    const h = Math.abs(endY - dragStart.y);
                    if (w > 0.01 && h > 0.01) {
                      setRedactBoxes((prev) => [
                        ...prev,
                        {
                          page: activeRedactPage,
                          xRatio: Math.min(dragStart.x, endX),
                          yRatio: Math.min(dragStart.y, endY),
                          wRatio: w,
                          hRatio: h,
                        },
                      ]);
                    }
                    setDragStart(null);
                  }}
                >
                  <img
                    src={activeRedactItem.dataUrl}
                    alt={`Page ${activeRedactPage}`}
                    draggable={false}
                    className="block max-h-[520px] w-auto"
                  />
                  {redactBoxes
                    .filter((b) => b.page === activeRedactPage)
                    .map((b, i) => (
                      <div
                        key={i}
                        className="absolute bg-black/90"
                        style={{
                          left: `${b.xRatio * 100}%`,
                          top: `${b.yRatio * 100}%`,
                          width: `${b.wRatio * 100}%`,
                          height: `${b.hRatio * 100}%`,
                        }}
                      />
                    ))}
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}
          {statusMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <Check className="h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Action CTA */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5 text-emerald-600" />
              Files remain local in browser memory
            </span>
            <button
              type="button"
              onClick={runAction}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800 disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              {busy ? 'Processing...' : `Run ${tool.name}`}
            </button>
          </div>

          {/* Result Previews */}
          {jpgPages.length > 0 && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {jpgPages.map((pg) => (
                <div key={pg.pageNumber} className="rounded-xl border border-slate-200 p-3">
                  <img
                    src={pg.dataUrl}
                    alt={`Page ${pg.pageNumber}`}
                    className="h-48 w-full rounded bg-slate-50 object-contain"
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      Page {pg.pageNumber}
                    </span>
                    <a
                      href={pg.dataUrl}
                      download={`page-${pg.pageNumber}.jpg`}
                      className="text-xs font-semibold text-indigo-800 hover:underline"
                    >
                      Download JPG
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {extractedText && (
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                  Extracted Text
                </p>
                <button
                  type="button"
                  onClick={() => downloadBytes(new TextEncoder().encode(extractedText), 'extracted-text.txt', 'text/plain')}
                  className="text-xs font-semibold text-indigo-800 hover:underline"
                >
                  Download .txt
                </button>
              </div>
              <textarea
                readOnly
                rows={12}
                value={extractedText}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800"
              />
            </div>
          )}

          {csvOutput && (
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                  Table Preview ({csvOutput.previewRows.length} rows)
                </p>
                <button
                  type="button"
                  onClick={() =>
                    downloadBytes(new TextEncoder().encode(csvOutput.csv), 'extracted-tables.csv', 'text/csv')
                  }
                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
                >
                  Download CSV for Excel
                </button>
              </div>
              <div className="max-h-80 overflow-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-xs">
                  <tbody>
                    {csvOutput.previewRows.map((row, ri) => (
                      <tr key={ri} className="border-b border-slate-100 even:bg-slate-50">
                        {row.map((c, ci) => (
                          <td key={ci} className="px-3 py-1.5 text-slate-700">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {compareResult && (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wide text-rose-900">
                  Only in Document A ({compareResult.onlyA.length} lines)
                </h4>
                <div className="mt-2 max-h-64 space-y-1 overflow-y-auto font-mono text-xs text-rose-950">
                  {compareResult.onlyA.length ? (
                    compareResult.onlyA.map((l, i) => <div key={i}>− {l}</div>)
                  ) : (
                    <p className="text-slate-500">No unique lines.</p>
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wide text-emerald-900">
                  Only in Document B ({compareResult.onlyB.length} lines)
                </h4>
                <div className="mt-2 max-h-64 space-y-1 overflow-y-auto font-mono text-xs text-emerald-950">
                  {compareResult.onlyB.length ? (
                    compareResult.onlyB.map((l, i) => <div key={i}>+ {l}</div>)
                  ) : (
                    <p className="text-slate-500">No unique lines.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
