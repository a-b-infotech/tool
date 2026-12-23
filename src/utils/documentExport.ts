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
import type { GeneratedDocument } from '../types/tools';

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
    } else if (block.type === 'quote') {
      lines.push(`"${block.text}"`);
      lines.push('');
    } else if (block.type === 'bullet') {
      for (const item of block.items) {
        lines.push(`  • ${item}`);
      }
      lines.push('');
    } else if (block.type === 'table') {
      lines.push(block.headers.join(' | '));
      lines.push('-'.repeat(60));
      for (const row of block.rows) {
        lines.push(row.join(' | '));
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

  if (doc.letterhead) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: doc.letterhead.firmName,
            bold: true,
            size: 28,
            font: 'Georgia',
          }),
        ],
      })
    );
    if (doc.letterhead.subtitle) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: doc.letterhead.subtitle,
              size: 20,
              font: 'Georgia',
            }),
          ],
        })
      );
    }
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        border: {
          bottom: { color: '312e81', space: 6, style: BorderStyle.SINGLE, size: 12 },
        },
        children: [
          new TextRun({
            text: [doc.letterhead.address, doc.letterhead.email ? `Email: ${doc.letterhead.email}` : '']
              .filter(Boolean)
              .join('  |  '),
            size: 18,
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
        spacing: { before: 200, after: 80 },
        children: [
          new TextRun({
            text: doc.title,
            bold: true,
            size: 26,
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
        spacing: { after: 160 },
        children: [
          new TextRun({
            text: doc.subtitle,
            italics: true,
            size: 20,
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
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: [doc.refNo, doc.dateLine].filter(Boolean).join('     '),
            size: 20,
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
          spacing: { after: idx === doc.addresseeLines!.length - 1 ? 160 : 40 },
          children: [new TextRun({ text: line, size: 21, font: 'Georgia' })],
        })
      );
    });
  }

  if (doc.subject) {
    children.push(
      new Paragraph({
        spacing: { before: 80, after: 180 },
        children: [
          new TextRun({ text: 'Subject: ', bold: true, size: 21, font: 'Georgia' }),
          new TextRun({ text: doc.subject, bold: true, underline: {}, size: 21, font: 'Georgia' }),
        ],
      })
    );
  }

  for (const block of doc.paragraphs) {
    if (block.type === 'heading') {
      children.push(
        new Paragraph({
          spacing: { before: 200, after: 80 },
          children: [new TextRun({ text: block.text, bold: true, size: 22, font: 'Georgia' })],
        })
      );
    } else if (block.type === 'paragraph') {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 140, line: 276 },
          children: [new TextRun({ text: block.text, size: 21, font: 'Georgia' })],
        })
      );
    } else if (block.type === 'resolved') {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 160, line: 276 },
          children: [
            new TextRun({ text: `${block.prefix} `, bold: true, size: 21, font: 'Georgia' }),
            new TextRun({ text: block.text, size: 21, font: 'Georgia' }),
          ],
        })
      );
    } else if (block.type === 'quote') {
      children.push(
        new Paragraph({
          indent: { left: 480, right: 360 },
          spacing: { after: 140, line: 264 },
          children: [new TextRun({ text: block.text, italics: true, size: 20, font: 'Georgia' })],
        })
      );
    } else if (block.type === 'bullet') {
      for (const item of block.items) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 80, line: 264 },
            children: [new TextRun({ text: item, size: 21, font: 'Georgia' })],
          })
        );
      }
    } else if (block.type === 'table') {
      const rows: TableRow[] = [
        new TableRow({
          tableHeader: true,
          children: block.headers.map(
            (h) =>
              new TableCell({
                shading: { fill: 'eef2ff' },
                children: [
                  new Paragraph({
                    spacing: { before: 60, after: 60 },
                    children: [new TextRun({ text: h, bold: true, size: 19, font: 'Georgia' })],
                  }),
                ],
              })
          ),
        }),
        ...block.rows.map(
          (row) =>
            new TableRow({
              children: row.map(
                (cell) =>
                  new TableCell({
                    children: [
                      new Paragraph({
                        spacing: { before: 50, after: 50 },
                        children: [new TextRun({ text: cell, size: 19, font: 'Georgia' })],
                      }),
                    ],
                  })
              ),
            })
        ),
      ];
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows,
        })
      );
      children.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
    }
  }

  // Signature block
  children.push(new Paragraph({ spacing: { before: 240 }, children: [] }));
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

  if (doc.signatureBlock.leftLines?.length) {
    children.push(new Paragraph({ spacing: { before: 200 }, children: [] }));
    if (doc.signatureBlock.leftTitle) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({ text: doc.signatureBlock.leftTitle, bold: true, size: 20, font: 'Georgia' }),
          ],
        })
      );
    }
    for (const line of doc.signatureBlock.leftLines) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [new TextRun({ text: line, size: 20, font: 'Georgia' })],
        })
      );
    }
  }

  const wordDoc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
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
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 54;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      pdf.addPage();
      y = 56;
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
    const lineHeight = fontSize * 1.38;
    for (const line of lines) {
      ensureSpace(lineHeight);
      if (align === 'center') {
        pdf.text(line, pageWidth / 2, y, { align: 'center' });
      } else {
        pdf.text(line, margin, y);
      }
      y += lineHeight;
    }
    y += extraAfter;
  };

  if (doc.letterhead) {
    pdf.setTextColor(30, 27, 75);
    writeWrapped(doc.letterhead.firmName, 14, 'bold', 'center', 2);
    pdf.setTextColor(51, 65, 85);
    if (doc.letterhead.subtitle) {
      writeWrapped(doc.letterhead.subtitle, 10, 'normal', 'center', 2);
    }
    writeWrapped(
      [doc.letterhead.address, doc.letterhead.email ? `Email: ${doc.letterhead.email}` : '']
        .filter(Boolean)
        .join(' | '),
      9,
      'normal',
      'center',
      8
    );
    pdf.setDrawColor(49, 46, 129);
    pdf.setLineWidth(1);
    pdf.line(margin, y - 2, pageWidth - margin, y - 2);
    y += 14;
    pdf.setTextColor(15, 23, 42);
  }

  if (doc.title) writeWrapped(doc.title, 13, 'bold', 'center', 4);
  if (doc.subtitle) writeWrapped(doc.subtitle, 10, 'italic', 'center', 10);
  if (doc.refNo || doc.dateLine) {
    writeWrapped([doc.refNo, doc.dateLine].filter(Boolean).join('    '), 10, 'normal', 'left', 8);
  }
  if (doc.addresseeLines?.length) {
    for (const line of doc.addresseeLines) {
      writeWrapped(line, 10.5, 'normal', 'left', 1);
    }
    y += 8;
  }
  if (doc.subject) {
    writeWrapped(`Subject: ${doc.subject}`, 10.5, 'bold', 'left', 10);
  }

  for (const block of doc.paragraphs) {
    if (block.type === 'heading') {
      y += 4;
      writeWrapped(block.text, 11, 'bold', 'left', 4);
    } else if (block.type === 'paragraph') {
      writeWrapped(block.text, 10.5, 'normal', 'left', 8);
    } else if (block.type === 'resolved') {
      writeWrapped(`${block.prefix} ${block.text}`, 10.5, 'normal', 'left', 8);
    } else if (block.type === 'quote') {
      writeWrapped(`"${block.text}"`, 10, 'italic', 'left', 8);
    } else if (block.type === 'bullet') {
      for (const item of block.items) {
        writeWrapped(`•  ${item}`, 10.5, 'normal', 'left', 3);
      }
      y += 5;
    } else if (block.type === 'table') {
      const colCount = Math.max(1, block.headers.length);
      const colW = maxWidth / colCount;
      const drawRow = (cells: string[], isHeader: boolean) => {
        pdf.setFont('times', isHeader ? 'bold' : 'normal');
        pdf.setFontSize(9.5);
        const wrapped = cells.map((c) => pdf.splitTextToSize(c || '-', colW - 10) as string[]);
        const maxLines = Math.max(...wrapped.map((w) => w.length));
        const rowH = maxLines * 13 + 10;
        ensureSpace(rowH);
        if (isHeader) {
          pdf.setFillColor(238, 242, 255);
          pdf.rect(margin, y - 10, maxWidth, rowH, 'F');
        }
        pdf.setDrawColor(203, 213, 225);
        pdf.rect(margin, y - 10, maxWidth, rowH);
        wrapped.forEach((lines, ci) => {
          lines.forEach((ln, li) => {
            pdf.text(ln, margin + ci * colW + 5, y + li * 13 + 2);
          });
        });
        y += rowH;
      };
      y += 8;
      drawRow(block.headers, true);
      for (const r of block.rows) drawRow(r, false);
      y += 12;
    }
  }

  ensureSpace(90);
  y += 14;
  if (doc.signatureBlock.rightTitle) {
    writeWrapped(doc.signatureBlock.rightTitle, 10.5, 'bold', 'left', 4);
  }
  doc.signatureBlock.rightLines.forEach((line, idx) => {
    if (idx === 1) y += 20;
    writeWrapped(line, 10, idx === 0 ? 'bold' : 'normal', 'left', 2);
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
  if (doc.signatureBlock.leftLines?.length) {
    y += 8;
    if (doc.signatureBlock.leftTitle) {
      writeWrapped(doc.signatureBlock.leftTitle, 10, 'bold', 'left', 3);
    }
    for (const line of doc.signatureBlock.leftLines) {
      writeWrapped(line, 10, 'normal', 'left', 2);
    }
  }

  pdf.save(filename);
}
