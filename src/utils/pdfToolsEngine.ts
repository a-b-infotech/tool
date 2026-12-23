import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { jsPDF } from 'jspdf';
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

export function downloadBytes(bytes: Uint8Array | BlobPart, filename: string, mime = 'application/pdf') {
  const blob = bytes instanceof Blob ? bytes : new Blob([bytes as BlobPart], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function renderPdfPagesToDataUrls(
  fileBuffer: ArrayBuffer,
  scale = 1.2,
  password?: string
): Promise<{ dataUrl: string; width: number; height: number; pageNumber: number }[]> {
  const loadingTask = pdfjsLib.getDocument({ data: fileBuffer.slice(0), password });
  const pdf = await loadingTask.promise;
  const results: { dataUrl: string; width: number; height: number; pageNumber: number }[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d')!;
    await page.render({ canvasContext: ctx, viewport }).promise;
    results.push({
      dataUrl: canvas.toDataURL('image/jpeg', 0.88),
      width: canvas.width,
      height: canvas.height,
      pageNumber: i,
    });
  }
  return results;
}

export async function extractPdfTextPages(
  fileBuffer: ArrayBuffer,
  password?: string
): Promise<{ pageNumber: number; text: string; lines: string[]; rows: string[][] }[]> {
  const loadingTask = pdfjsLib.getDocument({ data: fileBuffer.slice(0), password });
  const pdf = await loadingTask.promise;
  const pages: { pageNumber: number; text: string; lines: string[]; rows: string[][] }[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const tc = await page.getTextContent();
    type Item = { str: string; x: number; y: number };
    const items: Item[] = [];
    for (const raw of tc.items as Array<{ str?: string; transform?: number[] }>) {
      if (!raw.str || !raw.str.trim()) continue;
      const tr = raw.transform || [1, 0, 0, 1, 0, 0];
      items.push({ str: raw.str, x: tr[4], y: Math.round(tr[5] / 4) * 4 });
    }
    // Sort top-to-bottom (descending Y in PDF coords), then left-to-right
    items.sort((a, b) => (b.y !== a.y ? b.y - a.y : a.x - b.x));

    const rowMap = new Map<number, Item[]>();
    for (const it of items) {
      const existingY = Array.from(rowMap.keys()).find((ky) => Math.abs(ky - it.y) <= 5);
      const key = existingY ?? it.y;
      const arr = rowMap.get(key) || [];
      arr.push(it);
      rowMap.set(key, arr);
    }

    const sortedYs = Array.from(rowMap.keys()).sort((a, b) => b - a);
    const rows: string[][] = [];
    const lines: string[] = [];
    for (const yKey of sortedYs) {
      const rowItems = rowMap.get(yKey)!.sort((a, b) => a.x - b.x);
      rows.push(rowItems.map((r) => r.str.trim()));
      lines.push(rowItems.map((r) => r.str.trim()).join(' '));
    }

    pages.push({
      pageNumber: i,
      text: lines.join('\n'),
      lines,
      rows,
    });
  }
  return pages;
}

export async function mergePdfs(files: File[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const copied = await out.copyPages(src, src.getPageIndices());
    copied.forEach((p) => out.addPage(p));
  }
  return out.save();
}

export function parsePageRange(expr: string, totalPages: number): number[] {
  const clean = expr.trim().toLowerCase();
  if (!clean || clean === 'all') {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const indices: number[] = [];
  for (const part of clean.split(',')) {
    const seg = part.trim();
    if (!seg) continue;
    if (seg.includes('-')) {
      const [aRaw, bRaw] = seg.split('-');
      const a = Math.max(1, parseInt(aRaw, 10) || 1);
      const b = Math.min(totalPages, parseInt(bRaw, 10) || totalPages);
      for (let p = Math.min(a, b); p <= Math.max(a, b); p++) {
        indices.push(p - 1);
      }
    } else {
      const p = parseInt(seg, 10);
      if (p >= 1 && p <= totalPages) indices.push(p - 1);
    }
  }
  return Array.from(new Set(indices));
}

export async function splitPdf(file: File, rangeExpr: string): Promise<Uint8Array> {
  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const indices = parsePageRange(rangeExpr, src.getPageCount());
  if (!indices.length) throw new Error('No valid pages matched the specified range.');
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, indices);
  copied.forEach((p) => out.addPage(p));
  return out.save();
}

export async function organisePdfPages(
  file: File,
  plan: { pageIndex: number; rotateDeg: number }[]
): Promise<Uint8Array> {
  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  for (const item of plan) {
    const [copied] = await out.copyPages(src, [item.pageIndex]);
    if (item.rotateDeg) {
      const cur = copied.getRotation().angle;
      copied.setRotation(degrees((cur + item.rotateDeg) % 360));
    }
    out.addPage(copied);
  }
  return out.save();
}

export async function imagesToPdf(files: File[], pageMode: 'a4' | 'fit'): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (const file of files) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = dataUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d')!.drawImage(img, 0, 0);
    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const base64 = jpegDataUrl.split(',')[1];
    const bin = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const embedded = await out.embedJpg(bin);

    if (pageMode === 'fit') {
      const page = out.addPage([embedded.width, embedded.height]);
      page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
    } else {
      const a4W = 595.28;
      const a4H = 841.89;
      const margin = 28;
      const page = out.addPage([a4W, a4H]);
      const scale = Math.min((a4W - margin * 2) / embedded.width, (a4H - margin * 2) / embedded.height);
      const w = embedded.width * scale;
      const h = embedded.height * scale;
      page.drawImage(embedded, { x: (a4W - w) / 2, y: (a4H - h) / 2, width: w, height: h });
    }
  }
  return out.save();
}

export async function compressPdf(file: File, quality: number, scale: number): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: buf });
  const srcPdf = await loadingTask.promise;
  const out = await PDFDocument.create();

  for (let i = 1; i <= srcPdf.numPages; i++) {
    const page = await srcPdf.getPage(i);
    const origViewport = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d')!;
    await page.render({ canvasContext: ctx, viewport }).promise;
    const jpegUrl = canvas.toDataURL('image/jpeg', quality);
    const base64 = jpegUrl.split(',')[1];
    const bin = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const embedded = await out.embedJpg(bin);
    const outPage = out.addPage([origViewport.width, origViewport.height]);
    outPage.drawImage(embedded, {
      x: 0,
      y: 0,
      width: origViewport.width,
      height: origViewport.height,
    });
  }
  return out.save();
}

export async function protectPdfWithPassword(
  file: File,
  userPassword: string,
  ownerPassword: string
): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  const pages = await renderPdfPagesToDataUrls(buf, 1.5);
  const first = pages[0];
  const pdf = new jsPDF({
    unit: 'pt',
    format: first ? [first.width / 1.5, first.height / 1.5] : 'a4',
    encryption: {
      userPassword,
      ownerPassword: ownerPassword || userPassword,
      userPermissions: ['print'],
    },
  });

  pages.forEach((p, idx) => {
    const w = p.width / 1.5;
    const h = p.height / 1.5;
    if (idx > 0) pdf.addPage([w, h], w > h ? 'landscape' : 'portrait');
    pdf.addImage(p.dataUrl, 'JPEG', 0, 0, w, h);
  });

  return new Uint8Array(pdf.output('arraybuffer'));
}

export async function unlockPdf(file: File, password?: string): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  if (!password) {
    try {
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      return doc.save();
    } catch {
      // Fall through to pdf.js render
    }
  }
  const pages = await renderPdfPagesToDataUrls(buf, 1.6, password);
  const out = await PDFDocument.create();
  for (const p of pages) {
    const base64 = p.dataUrl.split(',')[1];
    const bin = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const embedded = await out.embedJpg(bin);
    const w = p.width / 1.6;
    const h = p.height / 1.6;
    const page = out.addPage([w, h]);
    page.drawImage(embedded, { x: 0, y: 0, width: w, height: h });
  }
  return out.save();
}

export async function addPageNumbers(
  file: File,
  position: 'bottom-center' | 'bottom-right' | 'top-right',
  format: 'Page X of Y' | 'X / Y' | 'X',
  fontSize: number
): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const total = pages.length;

  pages.forEach((page, i) => {
    const { width, height } = page.getSize();
    const num = i + 1;
    const label =
      format === 'Page X of Y' ? `Page ${num} of ${total}` : format === 'X / Y' ? `${num} / ${total}` : `${num}`;
    const textWidth = font.widthOfTextAtSize(label, fontSize);
    const x =
      position === 'bottom-center' ? (width - textWidth) / 2 : width - textWidth - 32;
    const y = position === 'top-right' ? height - 28 : 22;
    page.drawText(label, { x, y, size: fontSize, font, color: rgb(0.2, 0.25, 0.35) });
  });
  return doc.save();
}

export async function addWatermark(
  file: File,
  text: string,
  opacity: number,
  fontSize: number,
  colorHex: string
): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const r = parseInt(colorHex.slice(1, 3), 16) / 255 || 0.2;
  const g = parseInt(colorHex.slice(3, 5), 16) / 255 || 0.2;
  const b = parseInt(colorHex.slice(5, 7), 16) / 255 || 0.5;

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const tw = font.widthOfTextAtSize(text, fontSize);
    page.drawText(text, {
      x: width / 2 - tw / 2.6,
      y: height / 2 - fontSize / 2,
      size: fontSize,
      font,
      color: rgb(r, g, b),
      opacity,
      rotate: degrees(35),
    });
  }
  return doc.save();
}

export async function signPdf(
  file: File,
  signaturePngDataUrl: string,
  pageNumber: number,
  placement: 'bottom-right' | 'bottom-left' | 'center'
): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  const base64 = signaturePngDataUrl.split(',')[1];
  const bin = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const sigImg = await doc.embedPng(bin);
  const pages = doc.getPages();
  const target = pages[Math.min(Math.max(0, pageNumber - 1), pages.length - 1)];
  const { width, height } = target.getSize();
  const sigW = 150;
  const sigH = (sigImg.height / sigImg.width) * sigW;
  const x =
    placement === 'bottom-right' ? width - sigW - 44 : placement === 'bottom-left' ? 44 : (width - sigW) / 2;
  const y = placement === 'center' ? (height - sigH) / 2 : 52;
  target.drawImage(sigImg, { x, y, width: sigW, height: sigH });
  return doc.save();
}

export async function inspectAcroFields(
  file: File
): Promise<{ name: string; type: string; value: string }[]> {
  const buf = await file.arrayBuffer();
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  const form = doc.getForm();
  return form.getFields().map((f) => {
    const name = f.getName();
    let value = '';
    let type = 'text';
    try {
      const anyField = f as unknown as { getText?: () => string; isChecked?: () => boolean };
      if (typeof anyField.getText === 'function') {
        value = anyField.getText() || '';
        type = 'text';
      } else if (typeof anyField.isChecked === 'function') {
        value = anyField.isChecked() ? 'true' : 'false';
        type = 'checkbox';
      }
    } catch {
      // ignore
    }
    return { name, type, value };
  });
}

export async function fillPdfFormOrOverlay(
  file: File,
  fieldValues: Record<string, string>,
  overlays: { page: number; x: number; y: number; text: string }[]
): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  const form = doc.getForm();
  for (const f of form.getFields()) {
    const name = f.getName();
    if (!(name in fieldValues)) continue;
    const anyField = f as unknown as {
      setText?: (v: string) => void;
      check?: () => void;
      uncheck?: () => void;
    };
    if (typeof anyField.setText === 'function') {
      anyField.setText(fieldValues[name]);
    } else if (typeof anyField.check === 'function') {
      if (fieldValues[name] === 'true') anyField.check();
      else anyField.uncheck?.();
    }
  }
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  for (const ov of overlays) {
    if (!ov.text.trim()) continue;
    const target = pages[Math.min(Math.max(0, ov.page - 1), pages.length - 1)];
    target.drawText(ov.text, { x: ov.x, y: ov.y, size: 11, font, color: rgb(0.1, 0.1, 0.15) });
  }
  return doc.save();
}

export async function redactPdfRegions(
  file: File,
  boxes: { page: number; xRatio: number; yRatio: number; wRatio: number; hRatio: number }[]
): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  const rendered = await renderPdfPagesToDataUrls(buf, 1.8);
  const out = await PDFDocument.create();

  for (const p of rendered) {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = p.dataUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = p.width;
    canvas.height = p.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    ctx.fillStyle = '#000000';
    for (const b of boxes.filter((bx) => bx.page === p.pageNumber)) {
      ctx.fillRect(
        b.xRatio * p.width,
        b.yRatio * p.height,
        b.wRatio * p.width,
        b.hRatio * p.height
      );
    }
    const jpegUrl = canvas.toDataURL('image/jpeg', 0.92);
    const base64 = jpegUrl.split(',')[1];
    const bin = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const embedded = await out.embedJpg(bin);
    const page = out.addPage([p.width / 1.8, p.height / 1.8]);
    page.drawImage(embedded, { x: 0, y: 0, width: p.width / 1.8, height: p.height / 1.8 });
  }
  return out.save();
}

export async function convertPdfToDocx(file: File): Promise<Blob> {
  const buf = await file.arrayBuffer();
  const pages = await extractPdfTextPages(buf);
  const children: Paragraph[] = [];
  pages.forEach((p, idx) => {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        spacing: { before: idx === 0 ? 0 : 240, after: 100 },
        children: [new TextRun({ text: `Page ${p.pageNumber}`, bold: true })],
      })
    );
    if (!p.lines.length) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: '[No embedded text found on this page — scanned image]', italics: true })],
        })
      );
    } else {
      for (const ln of p.lines) {
        children.push(new Paragraph({ spacing: { after: 80 }, children: [new TextRun(ln)] }));
      }
    }
  });
  const doc = new Document({ sections: [{ children }] });
  return Packer.toBlob(doc);
}

export async function convertPdfToCsv(file: File): Promise<{ csv: string; previewRows: string[][] }> {
  const buf = await file.arrayBuffer();
  const pages = await extractPdfTextPages(buf);
  const allRows: string[][] = [];
  for (const p of pages) {
    for (const r of p.rows) {
      allRows.push(r);
    }
  }
  const csv = allRows
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
    .join('\r\n');
  return { csv, previewRows: allRows.slice(0, 60) };
}

export async function compareTwoPdfs(
  fileA: File,
  fileB: File
): Promise<{ same: string[]; onlyA: string[]; onlyB: string[]; textA: string; textB: string }> {
  const [pagesA, pagesB] = await Promise.all([
    fileA.arrayBuffer().then((b) => extractPdfTextPages(b)),
    fileB.arrayBuffer().then((b) => extractPdfTextPages(b)),
  ]);
  const linesA = pagesA.flatMap((p) => p.lines);
  const linesB = pagesB.flatMap((p) => p.lines);
  const setA = new Set(linesA);
  const setB = new Set(linesB);
  const same = linesA.filter((l) => setB.has(l));
  const onlyA = linesA.filter((l) => !setB.has(l));
  const onlyB = linesB.filter((l) => !setA.has(l));
  return {
    same,
    onlyA,
    onlyB,
    textA: linesA.join('\n'),
    textB: linesB.join('\n'),
  };
}
