import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { jsPDF } from 'jspdf';
import type { GeneratedDocument, TableCellValue } from '../types/tools';

function cellText(cell: TableCellValue): string {
  return typeof cell === 'string' ? cell : cell.text;
}

function normalizeCell(cell: TableCellValue): {
  text: string;
  colSpan?: number;
  bold?: boolean;
  align?: 'left' | 'center' | 'right';
} {
  return typeof cell === 'string' ? { text: cell } : cell;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugToFilename(name: string, ext: 'docx' | 'pdf'): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${clean || 'document'}.${ext}`;
}

export function documentToPlainText(doc: GeneratedDocument): string {
  const lines: string[] = [];
  if (doc.brandBar) {
    lines.push(`${doc.brandBar.leftLabel}   |   ${doc.brandBar.rightLabel}`);
  }
  if (doc.letterhead) {
    lines.push(doc.letterhead.firmName);
    if (doc.letterhead.subtitle) lines.push(doc.letterhead.subtitle);
    lines.push(doc.letterhead.address);
    if (doc.letterhead.email) lines.push(`Email: ${doc.letterhead.email}`);
    lines.push('='.repeat(60));
  }
  if (doc.title) lines.push(doc.title.toUpperCase());
  if (doc.subtitle) lines.push(doc.subtitle);
  if (doc.refNo) lines.push(doc.refNo);
  if (doc.dateLine) lines.push(doc.dateLine);
  if (doc.addresseeLines?.length) {
    lines.push('');
    lines.push(...doc.addresseeLines);
  }
  if (doc.subject) {
    lines.push('');
    lines.push(`Subject: ${doc.subject}`);
  }
  lines.push('');

  for (const block of doc.paragraphs) {
    if (block.type === 'heading') {
      lines.push('');
      lines.push(block.text.toUpperCase());
    } else if (block.type === 'paragraph') {
      lines.push(block.text);
      lines.push('');
    } else if (block.type === 'resolved') {
      lines.push(`${block.prefix} ${block.text}`);
      lines.push('');
    } else if (block.type === 'banner') {
      lines.push(block.text);
      lines.push('');
    } else if (block.type === 'quote') {
      lines.push(`"${block.text}"`);
      lines.push('');
    } else if (block.type === 'bullet') {
      for (const item of block.items) {
        lines.push(`  • ${item}`);
      }
      lines.push('');
    } else if (block.type === 'table') {
      if (block.bannerTitle) lines.push(block.bannerTitle.toUpperCase());
      if (block.subBanner) lines.push(block.subBanner);
      if (!block.hideColHeaders) {
        lines.push(block.headers.join(' | '));
      }
      lines.push('-'.repeat(60));
      for (const row of block.rows) {
        lines.push(row.map((c) => cellText(c).replace(/\n+/g, ', ')).join(' | '));
      }
      lines.push('');
    }
  }

  lines.push('');
  if (doc.signatureBlock.place) lines.push(`Place: ${doc.signatureBlock.place}`);
  if (doc.signatureBlock.date) lines.push(`Date: ${doc.signatureBlock.date}`);
  if (doc.signatureBlock.udin) lines.push(`UDIN: ${doc.signatureBlock.udin}`);
  lines.push('');
  if (doc.signatureBlock.rightTitle) lines.push(doc.signatureBlock.rightTitle);
  lines.push(...doc.signatureBlock.rightLines);
  if (doc.signatureBlock.leftLines?.length) {
    lines.push('');
    if (doc.signatureBlock.leftTitle) lines.push(doc.signatureBlock.leftTitle);
    lines.push(...doc.signatureBlock.leftLines);
  }
  return lines.join('\n');
}

export async function exportToDocx(doc: GeneratedDocument, filename: string): Promise<void> {
  const children: Array<Paragraph | Table> = [];

  const sp = Boolean(doc.singlePage);
  const bodySize = sp ? 18 : 21;
  const tableSize = sp ? 16 : 19;

  if (doc.brandBar) {
    children.push(
      new Paragraph({
        spacing: { after: sp ? 60 : 120 },
        border: {
          bottom: { color: 'cbd5e1', space: 4, style: BorderStyle.SINGLE, size: 6 },
        },
        children: [
          new TextRun({
            text: `${doc.brandBar.leftLabel}          |          ${doc.brandBar.rightLabel}`,
            bold: true,
            size: sp ? 19 : 22,
            color: '0369a1',
            font: 'Georgia',
          }),
        ],
      })
    );
  }
  if (doc.letterhead) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: sp ? 20 : 40 },
        children: [
          new TextRun({
            text: doc.letterhead.firmName,
            bold: true,
            size: sp ? 24 : 28,
            font: 'Georgia',
          }),
        ],
      })
    );
    if (doc.letterhead.subtitle) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: sp ? 20 : 40 },
          children: [
            new TextRun({
              text: doc.letterhead.subtitle,
              size: sp ? 17 : 20,
              font: 'Georgia',
            }),
          ],
        })
      );
    }
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: sp ? 40 : 80 },
        border: {
          bottom: { color: '312e81', space: sp ? 4 : 6, style: BorderStyle.SINGLE, size: 12 },
        },
        children: [
          new TextRun({
            text: [doc.letterhead.address, doc.letterhead.email ? `Email: ${doc.letterhead.email}` : '']
              .filter(Boolean)
              .join('  |  '),
            size: sp ? 16 : 18,
            color: '475569',
            font: 'Georgia',
          }),
        ],
      })
    );
  }

  if (doc.title) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: sp ? 100 : 200, after: sp ? 40 : 80 },
        children: [
          new TextRun({
            text: doc.title,
            bold: true,
            size: sp ? 22 : 26,
            font: 'Georgia',
          }),
        ],
      })
    );
  }

  if (doc.subtitle) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: sp ? 80 : 160 },
        children: [
          new TextRun({
            text: doc.subtitle,
            italics: true,
            size: sp ? 17 : 20,
            color: '475569',
            font: 'Georgia',
          }),
        ],
      })
    );
  }

  if (doc.refNo || doc.dateLine) {
    children.push(
      new Paragraph({
        spacing: { after: sp ? 60 : 120 },
        children: [
          new TextRun({
            text: [doc.refNo, doc.dateLine].filter(Boolean).join('     '),
            size: sp ? 18 : 20,
            font: 'Georgia',
          }),
        ],
      })
    );
  }

  if (doc.addresseeLines?.length) {
    doc.addresseeLines.forEach((line, idx) => {
      children.push(
        new Paragraph({
          spacing: { after: idx === doc.addresseeLines!.length - 1 ? (sp ? 80 : 160) : (sp ? 15 : 40) },
          children: [new TextRun({ text: line, size: bodySize, font: 'Georgia' })],
        })
      );
    });
  }

  if (doc.subject) {
    children.push(
      new Paragraph({
        spacing: { before: sp ? 40 : 80, after: sp ? 90 : 180 },
        children: [
          new TextRun({ text: 'Subject: ', bold: true, size: bodySize, font: 'Georgia' }),
          new TextRun({ text: doc.subject, bold: true, underline: {}, size: bodySize, font: 'Georgia' }),
        ],
      })
    );
  }

  for (const block of doc.paragraphs) {
    if (block.type === 'heading') {
      children.push(
        new Paragraph({
          spacing: { before: sp ? 90 : 200, after: sp ? 40 : 80 },
          children: [new TextRun({ text: block.text, bold: true, size: sp ? 19 : 22, font: 'Georgia' })],
        })
      );
    } else if (block.type === 'paragraph') {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: sp ? 70 : 140, line: sp ? 230 : 276 },
          children: [new TextRun({ text: block.text, size: bodySize, font: 'Georgia' })],
        })
      );
    } else if (block.type === 'resolved') {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: sp ? 80 : 160, line: sp ? 230 : 276 },
          children: [
            new TextRun({ text: `${block.prefix} `, bold: true, size: bodySize, font: 'Georgia' }),
            new TextRun({ text: block.text, size: bodySize, font: 'Georgia' }),
          ],
        })
      );
    } else if (block.type === 'banner') {
      children.push(
        new Paragraph({
          shading: { fill: block.tone === 'info' ? 'eef2ff' : 'fef08a' },
          spacing: { before: sp ? 40 : 80, after: sp ? 60 : 120, line: sp ? 220 : 264 },
          children: [
            new TextRun({
              text: block.text,
              bold: true,
              size: sp ? 18 : 20,
              font: 'Georgia',
            }),
          ],
        })
      );
    } else if (block.type === 'quote') {
      children.push(
        new Paragraph({
          indent: { left: sp ? 240 : 480, right: sp ? 180 : 360 },
          spacing: { after: sp ? 70 : 140, line: sp ? 220 : 264 },
          children: [new TextRun({ text: block.text, italics: true, size: sp ? 17 : 20, font: 'Georgia' })],
        })
      );
    } else if (block.type === 'bullet') {
      for (const item of block.items) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: sp ? 40 : 80, line: sp ? 220 : 264 },
            children: [new TextRun({ text: item, size: bodySize, font: 'Georgia' })],
          })
        );
      }
    } else if (block.type === 'table') {
      const colCount = Math.max(1, block.headers.length);
      const weights =
        block.colWeights && block.colWeights.length === colCount
          ? block.colWeights
          : Array<number>(colCount).fill(1);
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      const tableRows: TableRow[] = [];

      if (block.bannerTitle) {
        tableRows.push(
          new TableRow({
            tableHeader: true,
            children: [
              new TableCell({
                columnSpan: colCount,
                shading: { fill: 'e2e8f0' },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: sp ? 30 : 60, after: sp ? 30 : 60 },
                    children: [
                      new TextRun({
                        text: block.bannerTitle,
                        bold: true,
                        size: tableSize,
                        color: '1e1b4b',
                        font: 'Georgia',
                      }),
                    ],
                  }),
                ],
              }),
            ],
          })
        );
      }

      if (block.subBanner) {
        tableRows.push(
          new TableRow({
            children: [
              new TableCell({
                columnSpan: colCount,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 20, after: 20 },
                    children: [
                      new TextRun({
                        text: block.subBanner,
                        bold: true,
                        italics: true,
                        size: Math.max(14, tableSize - 1),
                        color: 'dc2626',
                        font: 'Georgia',
                      }),
                    ],
                  }),
                ],
              }),
            ],
          })
        );
      }

      if (!block.hideColHeaders) {
        tableRows.push(
          new TableRow({
            tableHeader: true,
            children: block.headers.map(
              (h, hi) =>
                new TableCell({
                  width: { size: (weights[hi] / totalWeight) * 100, type: WidthType.PERCENTAGE },
                  shading: { fill: 'eef2ff' },
                  children: [
                    new Paragraph({
                      spacing: { before: sp ? 30 : 60, after: sp ? 30 : 60 },
                      children: [new TextRun({ text: h, bold: true, size: tableSize, font: 'Georgia' })],
                    }),
                  ],
                })
            ),
          })
        );
      }

      for (const row of block.rows) {
        let colCursor = 0;
        tableRows.push(
          new TableRow({
            children: row.map((rawCell, ci) => {
              const cell = normalizeCell(rawCell);
              const span = Math.max(1, cell.colSpan || 1);
              let spanW = 0;
              for (let s = 0; s < span; s++) {
                spanW += weights[colCursor + s] ?? 1;
              }
              colCursor += span;
              const isBold = cell.bold ?? Boolean(block.boldFirstCol && ci === 0);
              const textLines = String(cell.text || '').split('\n');
              return new TableCell({
                columnSpan: span > 1 ? span : undefined,
                width: { size: (spanW / totalWeight) * 100, type: WidthType.PERCENTAGE },
                shading: isBold ? { fill: 'f8fafc' } : undefined,
                children: textLines.map(
                  (ln, li) =>
                    new Paragraph({
                      alignment:
                        cell.align === 'center'
                          ? AlignmentType.CENTER
                          : cell.align === 'right'
                          ? AlignmentType.RIGHT
                          : AlignmentType.LEFT,
                      spacing: {
                        before: li === 0 ? (sp ? 25 : 50) : 10,
                        after: li === textLines.length - 1 ? (sp ? 25 : 50) : 10,
                      },
                      children: [new TextRun({ text: ln, bold: isBold, size: tableSize, font: 'Georgia' })],
                    })
                ),
              });
            }),
          })
        );
      }

      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: tableRows,
        })
      );
      children.push(new Paragraph({ spacing: { after: sp ? 60 : 120 }, children: [] }));
    }
  }

  const hasSignatureBlock =
    Boolean(doc.signatureBlock.leftLines?.length) ||
    Boolean(doc.signatureBlock.rightLines?.length) ||
    Boolean(doc.signatureBlock.leftTitle) ||
    Boolean(doc.signatureBlock.rightTitle) ||
    Boolean(doc.signatureBlock.place) ||
    Boolean(doc.signatureBlock.date) ||
    Boolean(doc.signatureBlock.udin);

  // Signature block
  if (!hasSignatureBlock) {
    // No signature section for email / info sheets
  } else if (doc.signatureBlock.leftLines?.length || doc.signatureBlock.leftTitle) {
    const noBorder = { style: BorderStyle.NONE, size: 0, color: 'ffffff' };
    const cellBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
    const makeSigParas = (title: string | undefined, lines: string[], alignRight: boolean) => {
      const out: Paragraph[] = [];
      if (title) {
        out.push(
          new Paragraph({
            alignment: alignRight ? AlignmentType.RIGHT : AlignmentType.LEFT,
            spacing: { after: sp ? 40 : 60 },
            children: [new TextRun({ text: title, bold: true, size: tableSize, font: 'Georgia' })],
          })
        );
      }
      lines.forEach((ln, idx) => {
        out.push(
          new Paragraph({
            alignment: alignRight ? AlignmentType.RIGHT : AlignmentType.LEFT,
            spacing: { before: idx === 0 ? (sp ? 180 : 240) : 25, after: 25 },
            children: [new TextRun({ text: ln, bold: idx === 0, size: tableSize, font: 'Georgia' })],
          })
        );
      });
      return out;
    };
    children.push(new Paragraph({ spacing: { before: sp ? 80 : 180 }, children: [] }));
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: cellBorders,
                children: makeSigParas(doc.signatureBlock.leftTitle, doc.signatureBlock.leftLines || [], false),
              }),
              new TableCell({
                borders: cellBorders,
                children: makeSigParas(doc.signatureBlock.rightTitle, doc.signatureBlock.rightLines, true),
              }),
            ],
          }),
        ],
      })
    );
  } else {
    children.push(new Paragraph({ spacing: { before: sp ? 120 : 240 }, children: [] }));
    if (doc.signatureBlock.rightTitle) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({ text: doc.signatureBlock.rightTitle, bold: true, size: 21, font: 'Georgia' }),
          ],
        })
      );
    }
    doc.signatureBlock.rightLines.forEach((line, i) => {
      children.push(
        new Paragraph({
          spacing: { before: i === 1 ? 260 : 40, after: 40 },
          children: [new TextRun({ text: line, bold: i === 0, size: 20, font: 'Georgia' })],
        })
      );
    });

    if (doc.signatureBlock.udin || doc.signatureBlock.place || doc.signatureBlock.date) {
      children.push(
        new Paragraph({
          spacing: { before: 120 },
          children: [
            new TextRun({
              text: [
                doc.signatureBlock.place ? `Place: ${doc.signatureBlock.place}` : '',
                doc.signatureBlock.date ? `Date: ${doc.signatureBlock.date}` : '',
                doc.signatureBlock.udin ? `UDIN: ${doc.signatureBlock.udin}` : '',
              ]
                .filter(Boolean)
                .join('   |   '),
              bold: true,
              size: 19,
              font: 'Georgia',
            }),
          ],
        })
      );
    }
  }

  const pageMargin = sp ? 720 : 1080;
  const wordDoc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: pageMargin, right: pageMargin, bottom: pageMargin, left: pageMargin },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(wordDoc);
  triggerDownload(blob, filename);
}

export function exportToPdf(doc: GeneratedDocument, filename: string): void {
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const sp = Boolean(doc.singlePage);
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = sp ? 36 : 54;
  const maxWidth = pageWidth - margin * 2;
  let y = sp ? 38 : 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      pdf.addPage();
      y = sp ? 38 : 56;
    }
  };

  const writeWrapped = (
    text: string,
    fontSize: number,
    style: 'normal' | 'bold' | 'italic' = 'normal',
    align: 'left' | 'center' = 'left',
    extraAfter = 8
  ) => {
    pdf.setFont('times', style);
    pdf.setFontSize(fontSize);
    const lines = pdf.splitTextToSize(text, maxWidth) as string[];
    const lineHeight = fontSize * (sp ? 1.2 : 1.38);
    for (const line of lines) {
      ensureSpace(lineHeight);
      if (align === 'center') {
        pdf.text(line, pageWidth / 2, y, { align: 'center' });
      } else {
        pdf.text(line, margin, y);
      }
      y += lineHeight;
    }
    y += sp ? Math.min(extraAfter, 4) : extraAfter;
  };

  if (doc.brandBar) {
    pdf.setFont('times', 'bold');
    pdf.setFontSize(sp ? 10 : 11);
    pdf.setTextColor(3, 105, 161);
    pdf.text(doc.brandBar.leftLabel, margin, y);
    pdf.setTextColor(71, 85, 105);
    pdf.text(doc.brandBar.rightLabel, pageWidth - margin, y, { align: 'right' });
    y += 6;
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.6);
    pdf.line(margin, y, pageWidth - margin, y);
    y += sp ? 12 : 16;
    pdf.setTextColor(15, 23, 42);
  }
  if (doc.letterhead) {
    pdf.setTextColor(30, 27, 75);
    writeWrapped(doc.letterhead.firmName, sp ? 12 : 14, 'bold', 'center', 2);
    pdf.setTextColor(51, 65, 85);
    if (doc.letterhead.subtitle) {
      writeWrapped(doc.letterhead.subtitle, sp ? 9 : 10, 'normal', 'center', 2);
    }
    writeWrapped(
      [doc.letterhead.address, doc.letterhead.email ? `Email: ${doc.letterhead.email}` : '']
        .filter(Boolean)
        .join(' | '),
      sp ? 8.5 : 9,
      'normal',
      'center',
      sp ? 4 : 8
    );
    pdf.setDrawColor(49, 46, 129);
    pdf.setLineWidth(1);
    pdf.line(margin, y - 2, pageWidth - margin, y - 2);
    y += sp ? 9 : 14;
    pdf.setTextColor(15, 23, 42);
  }

  if (doc.title) writeWrapped(doc.title, sp ? 11.5 : 13, 'bold', 'center', 3);
  if (doc.subtitle) writeWrapped(doc.subtitle, sp ? 9 : 10, 'italic', 'center', sp ? 5 : 10);
  if (doc.refNo || doc.dateLine) {
    writeWrapped([doc.refNo, doc.dateLine].filter(Boolean).join('    '), sp ? 9 : 10, 'normal', 'left', sp ? 4 : 8);
  }
  if (doc.addresseeLines?.length) {
    for (const line of doc.addresseeLines) {
      writeWrapped(line, sp ? 9.5 : 10.5, 'normal', 'left', 1);
    }
    y += sp ? 4 : 8;
  }
  if (doc.subject) {
    writeWrapped(`Subject: ${doc.subject}`, sp ? 9.5 : 10.5, 'bold', 'left', sp ? 5 : 10);
  }

  for (const block of doc.paragraphs) {
    if (block.type === 'heading') {
      y += sp ? 2 : 4;
      writeWrapped(block.text, sp ? 10 : 11, 'bold', 'left', sp ? 2 : 4);
    } else if (block.type === 'paragraph') {
      writeWrapped(block.text, sp ? 9.5 : 10.5, 'normal', 'left', sp ? 4 : 8);
    } else if (block.type === 'resolved') {
      writeWrapped(`${block.prefix} ${block.text}`, sp ? 9.5 : 10.5, 'normal', 'left', sp ? 4 : 8);
    } else if (block.type === 'banner') {
      pdf.setFont('times', 'bold');
      pdf.setFontSize(sp ? 9 : 10);
      const bLines = pdf.splitTextToSize(block.text, maxWidth - 12) as string[];
      const bLead = sp ? 11.5 : 13;
      const bH = bLines.length * bLead + 10;
      ensureSpace(bH);
      if (block.tone === 'info') {
        pdf.setFillColor(238, 242, 255);
      } else {
        pdf.setFillColor(254, 240, 138);
      }
      pdf.rect(margin, y - 9, maxWidth, bH, 'F');
      pdf.setDrawColor(148, 163, 184);
      pdf.rect(margin, y - 9, maxWidth, bH);
      pdf.setTextColor(15, 23, 42);
      bLines.forEach((ln, li) => {
        pdf.text(ln, margin + 6, y + li * bLead + 2);
      });
      y += bH + 4;
    } else if (block.type === 'quote') {
      writeWrapped(`"${block.text}"`, sp ? 8.8 : 10, 'italic', 'left', sp ? 4 : 8);
    } else if (block.type === 'bullet') {
      for (const item of block.items) {
        writeWrapped(`•  ${item}`, sp ? 9.5 : 10.5, 'normal', 'left', sp ? 2 : 3);
      }
      y += sp ? 2 : 5;
    } else if (block.type === 'table') {
      const colCount = Math.max(1, block.headers.length);
      const weights =
        block.colWeights && block.colWeights.length === colCount
          ? block.colWeights
          : Array<number>(colCount).fill(1);
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      const colWidths = weights.map((w) => (w / totalWeight) * maxWidth);
      const colXs: number[] = [];
      let accX = margin;
      for (const w of colWidths) {
        colXs.push(accX);
        accX += w;
      }

      const tFont = sp ? 8 : 9.2;
      const tLead = sp ? 10 : 12.5;

      const drawFullWidthRow = (
        text: string,
        fillRgb: [number, number, number] | null,
        textRgb: [number, number, number],
        style: 'bold' | 'bolditalic'
      ) => {
        pdf.setFont('times', style === 'bolditalic' ? 'bolditalic' : 'bold');
        pdf.setFontSize(tFont);
        const wLines = pdf.splitTextToSize(text, maxWidth - 10) as string[];
        const rowH = wLines.length * tLead + (sp ? 6 : 8);
        ensureSpace(rowH);
        const yTop = y - (sp ? 8 : 10);
        if (fillRgb) {
          pdf.setFillColor(fillRgb[0], fillRgb[1], fillRgb[2]);
          pdf.rect(margin, yTop, maxWidth, rowH, 'F');
        }
        pdf.setDrawColor(148, 163, 184);
        pdf.rect(margin, yTop, maxWidth, rowH);
        pdf.setTextColor(textRgb[0], textRgb[1], textRgb[2]);
        wLines.forEach((ln, li) => {
          pdf.text(ln, pageWidth / 2, y + li * tLead, { align: 'center' });
        });
        pdf.setTextColor(15, 23, 42);
        y += rowH;
      };

      const drawCellRow = (
        cells: Array<{ text: string; colSpan?: number; bold?: boolean; align?: 'left' | 'center' | 'right' }>,
        isHeaderRow: boolean
      ) => {
        const computed = cells.map((cell, ci) => {
          const span = Math.max(1, cell.colSpan || 1);
          let colIdx = 0;
          for (let k = 0; k < ci; k++) {
            colIdx += Math.max(1, cells[k].colSpan || 1);
          }
          let cellW = 0;
          for (let s = 0; s < span; s++) {
            cellW += colWidths[colIdx + s] ?? colWidths[colWidths.length - 1];
          }
          const cellX = colXs[colIdx] ?? margin;
          const isBold = isHeaderRow || (cell.bold ?? (block.boldFirstCol && ci === 0));
          pdf.setFont('times', isBold ? 'bold' : 'normal');
          pdf.setFontSize(tFont);
          const rawParts = String(cell.text || '-').split('\n');
          const linesOut: string[] = [];
          for (const part of rawParts) {
            const wrapped = pdf.splitTextToSize(part || ' ', Math.max(20, cellW - 8)) as string[];
            linesOut.push(...wrapped);
          }
          return { cell, cellX, cellW, isBold, linesOut };
        });

        const maxLines = Math.max(1, ...computed.map((c) => c.linesOut.length));
        const rowH = maxLines * tLead + (sp ? 6 : 9);
        ensureSpace(rowH);
        const yTop = y - (sp ? 8 : 10);

        for (const c of computed) {
          if (isHeaderRow) {
            pdf.setFillColor(238, 242, 255);
            pdf.rect(c.cellX, yTop, c.cellW, rowH, 'F');
          } else if (c.isBold) {
            pdf.setFillColor(248, 250, 252);
            pdf.rect(c.cellX, yTop, c.cellW, rowH, 'F');
          }
          pdf.setDrawColor(148, 163, 184);
          pdf.rect(c.cellX, yTop, c.cellW, rowH);
          pdf.setFont('times', c.isBold ? 'bold' : 'normal');
          pdf.setFontSize(tFont);
          c.linesOut.forEach((ln, li) => {
            if (c.cell.align === 'center') {
              pdf.text(ln, c.cellX + c.cellW / 2, y + li * tLead, { align: 'center' });
            } else {
              pdf.text(ln, c.cellX + 4, y + li * tLead);
            }
          });
        }
        y += rowH;
      };

      y += sp ? 4 : 8;
      if (block.bannerTitle) {
        drawFullWidthRow(block.bannerTitle, [226, 232, 240], [30, 27, 75], 'bold');
      }
      if (block.subBanner) {
        drawFullWidthRow(block.subBanner, null, [220, 38, 38], 'bolditalic');
      }
      if (!block.hideColHeaders) {
        drawCellRow(
          block.headers.map((h) => ({ text: h, bold: true })),
          true
        );
      }
      for (const r of block.rows) {
        drawCellRow(r.map(normalizeCell), false);
      }
      y += sp ? 5 : 10;
    }
  }

  const hasSignatureBlock =
    Boolean(doc.signatureBlock.leftLines?.length) ||
    Boolean(doc.signatureBlock.rightLines?.length) ||
    Boolean(doc.signatureBlock.leftTitle) ||
    Boolean(doc.signatureBlock.rightTitle) ||
    Boolean(doc.signatureBlock.place) ||
    Boolean(doc.signatureBlock.date) ||
    Boolean(doc.signatureBlock.udin);

  if (!hasSignatureBlock) {
    pdf.save(filename);
    return;
  }

  ensureSpace(sp ? 75 : 90);
  y += sp ? 10 : 14;

  if (doc.signatureBlock.leftLines?.length || doc.signatureBlock.leftTitle) {
    const colW = maxWidth / 2 - 8;
    const leftX = margin;
    const rightX = margin + maxWidth / 2 + 8;
    const sigStartY = y;
    const drawSide = (
      x: number,
      title: string | undefined,
      lines: string[]
    ): number => {
      let sy = sigStartY;
      const sigFont = sp ? 9 : 10;
      const sigLead = sp ? 11.5 : 13.5;
      if (title) {
        pdf.setFont('times', 'bold');
        pdf.setFontSize(sigFont);
        for (const tLine of pdf.splitTextToSize(title, colW) as string[]) {
          pdf.text(tLine, x, sy);
          sy += sigLead;
        }
        sy += sp ? 16 : 22;
      }
      lines.forEach((ln, idx) => {
        pdf.setFont('times', idx === 0 ? 'bold' : 'normal');
        pdf.setFontSize(sigFont);
        for (const wLine of pdf.splitTextToSize(ln, colW) as string[]) {
          pdf.text(wLine, x, sy);
          sy += sigLead;
        }
      });
      return sy;
    };
    const ly = drawSide(leftX, doc.signatureBlock.leftTitle, doc.signatureBlock.leftLines || []);
    const ry = drawSide(rightX, doc.signatureBlock.rightTitle, doc.signatureBlock.rightLines);
    y = Math.max(ly, ry) + 4;
  } else {
    if (doc.signatureBlock.rightTitle) {
      writeWrapped(doc.signatureBlock.rightTitle, sp ? 9.5 : 10.5, 'bold', 'left', 4);
    }
    doc.signatureBlock.rightLines.forEach((line, idx) => {
      if (idx === 1) y += sp ? 14 : 20;
      writeWrapped(line, sp ? 9 : 10, idx === 0 ? 'bold' : 'normal', 'left', 2);
    });
    if (doc.signatureBlock.place || doc.signatureBlock.date || doc.signatureBlock.udin) {
      y += 6;
      writeWrapped(
        [
          doc.signatureBlock.place ? `Place: ${doc.signatureBlock.place}` : '',
          doc.signatureBlock.date ? `Date: ${doc.signatureBlock.date}` : '',
          doc.signatureBlock.udin ? `UDIN: ${doc.signatureBlock.udin}` : '',
        ]
          .filter(Boolean)
          .join('   |   '),
        9.5,
        'bold',
        'left',
        8
      );
    }
  }

  pdf.save(filename);
}
