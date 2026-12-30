import React from 'react';
import type { GeneratedDocument, TableCellValue } from '../types/tools';

interface DocumentPreviewProps {
  doc: GeneratedDocument;
}

function normalizeCell(cell: TableCellValue): {
  text: string;
  colSpan?: number;
  bold?: boolean;
  align?: 'left' | 'center' | 'right';
} {
  if (typeof cell === 'string') return { text: cell };
  return cell;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ doc }) => {
  const sp = Boolean(doc.singlePage);
  return (
    <div
      className={`print-document mx-auto w-full rounded-xl border border-slate-200 bg-white font-serif text-slate-900 shadow-sm ${
        sp ? 'p-5 text-[12px] leading-snug sm:p-6' : 'p-6 text-[13.5px] leading-relaxed sm:p-10'
      }`}
    >
      {doc.brandBar && (
        <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 text-sky-700">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-sky-700 text-[10px] font-bold text-white">
              n
            </span>
            {doc.brandBar.leftLabel}
          </span>
          <span className="text-slate-600">{doc.brandBar.rightLabel}</span>
        </div>
      )}

      {doc.letterhead && (
        <div className={`${sp ? 'mb-3 pb-2' : 'mb-6 pb-3'} border-b-2 border-indigo-900 text-center`}>
          <p className={`${sp ? 'text-base' : 'text-lg'} font-bold tracking-wide text-indigo-950`}>
            {doc.letterhead.firmName}
          </p>
          {doc.letterhead.subtitle && (
            <p className="text-xs font-medium text-slate-700">{doc.letterhead.subtitle}</p>
          )}
          <p className="mt-0.5 text-[11px] text-slate-600">
            {doc.letterhead.address}
            {doc.letterhead.email ? `  |  Email: ${doc.letterhead.email}` : ''}
          </p>
        </div>
      )}

      {doc.title && (
        <h2 className={`text-center ${sp ? 'text-sm' : 'text-base'} font-bold uppercase tracking-wide text-slate-950`}>
          {doc.title}
        </h2>
      )}
      {doc.subtitle && (
        <p className="mt-0.5 text-center text-[11px] italic text-slate-600">{doc.subtitle}</p>
      )}

      {(doc.refNo || doc.dateLine) && (
        <div className={`${sp ? 'mt-2' : 'mt-4'} flex flex-wrap justify-between gap-2 text-xs font-medium text-slate-700`}>
          <span>{doc.refNo || ''}</span>
          <span>{doc.dateLine || ''}</span>
        </div>
      )}

      {doc.addresseeLines && doc.addresseeLines.length > 0 && (
        <div className={`${sp ? 'mt-2 space-y-0 text-[12px]' : 'mt-4 space-y-0.5 text-[13px]'}`}>
          {doc.addresseeLines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )}

      {doc.subject && (
        <p className={`${sp ? 'mt-2' : 'mt-4'} font-bold text-slate-950`}>
          Subject: <span className="underline decoration-slate-400 underline-offset-2">{doc.subject}</span>
        </p>
      )}

      <div className={`${sp ? 'mt-2.5 space-y-2' : 'mt-5 space-y-3.5'} text-justify`}>
        {doc.paragraphs.map((block, idx) => {
          if (block.type === 'heading') {
            return (
              <h3 key={idx} className="pt-2 text-[13.5px] font-bold text-slate-950">
                {block.text}
              </h3>
            );
          }
          if (block.type === 'paragraph') {
            return <p key={idx}>{block.text}</p>;
          }
          if (block.type === 'resolved') {
            return (
              <p key={idx} className="rounded-lg bg-slate-50/80 p-3 border-l-2 border-indigo-900">
                <span className="font-bold">{block.prefix} </span>
                {block.text}
              </p>
            );
          }
          if (block.type === 'banner') {
            return (
              <div
                key={idx}
                className={`rounded border px-3 py-2 text-xs font-medium ${
                  block.tone === 'info'
                    ? 'border-indigo-200 bg-indigo-50 text-indigo-950'
                    : 'border-amber-300 bg-yellow-200/80 text-slate-950'
                }`}
              >
                {block.text}
              </div>
            );
          }
          if (block.type === 'quote') {
            return (
              <blockquote
                key={idx}
                className="border-l-2 border-amber-500 pl-3 text-xs italic text-slate-600"
              >
                {block.text}
              </blockquote>
            );
          }
          if (block.type === 'bullet') {
            return (
              <ul key={idx} className="list-disc space-y-1.5 pl-5">
                {block.items.map((item, bi) => (
                  <li key={bi}>{item}</li>
                ))}
              </ul>
            );
          }
          if (block.type === 'table') {
            const colCount = Math.max(1, block.headers.length);
            const totalW = block.colWeights?.reduce((a, b) => a + b, 0) || colCount;
            return (
              <div key={idx} className={`${sp ? 'my-1.5' : 'my-3'} overflow-x-auto`}>
                <table className="w-full border-collapse border border-slate-400 text-left text-[11px]">
                  {block.colWeights && block.colWeights.length === colCount && (
                    <colgroup>
                      {block.colWeights.map((w, wi) => (
                        <col key={wi} style={{ width: `${((w / totalW) * 100).toFixed(2)}%` }} />
                      ))}
                    </colgroup>
                  )}
                  {(block.bannerTitle || block.subBanner || !block.hideColHeaders) && (
                    <thead>
                      {block.bannerTitle && (
                        <tr className="bg-slate-200/90 text-slate-950">
                          <th
                            colSpan={colCount}
                            className={`border border-slate-400 ${sp ? 'px-2 py-1' : 'px-3 py-1.5'} text-center font-bold uppercase tracking-wide text-indigo-950`}
                          >
                            {block.bannerTitle}
                          </th>
                        </tr>
                      )}
                      {block.subBanner && (
                        <tr className="bg-white">
                          <td
                            colSpan={colCount}
                            className="border border-slate-400 px-2 py-1 text-center text-[10.5px] font-semibold italic text-red-600"
                          >
                            {block.subBanner}
                          </td>
                        </tr>
                      )}
                      {!block.hideColHeaders && (
                        <tr className="bg-indigo-50/80 text-slate-900">
                          {block.headers.map((h, hi) => (
                            <th
                              key={hi}
                              className={`border border-slate-400 ${sp ? 'px-2 py-1' : 'px-3 py-2'} font-bold`}
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      )}
                    </thead>
                  )}
                  <tbody>
                    {block.rows.map((row, ri) => (
                      <tr key={ri} className="even:bg-slate-50/40">
                        {row.map((rawCell, ci) => {
                          const cell = normalizeCell(rawCell);
                          const isBold = cell.bold ?? (block.boldFirstCol && ci === 0);
                          return (
                            <td
                              key={ci}
                              colSpan={cell.colSpan}
                              className={`border border-slate-400 align-top whitespace-pre-line ${
                                sp ? 'px-2 py-1' : 'px-3 py-1.5'
                              } ${isBold ? 'bg-slate-50 font-semibold text-slate-900' : ''} ${
                                cell.align === 'center'
                                  ? 'text-center'
                                  : cell.align === 'right'
                                  ? 'text-right'
                                  : 'text-left'
                              }`}
                            >
                              {cell.text}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          return null;
        })}
      </div>

      {(Boolean(doc.signatureBlock.leftLines?.length) ||
        Boolean(doc.signatureBlock.rightLines?.length) ||
        Boolean(doc.signatureBlock.leftTitle) ||
        Boolean(doc.signatureBlock.rightTitle) ||
        Boolean(doc.signatureBlock.place) ||
        Boolean(doc.signatureBlock.date) ||
        Boolean(doc.signatureBlock.udin)) && (
        <div className={`${sp ? 'mt-4 pt-3' : 'mt-8 pt-5'} grid gap-6 border-t border-slate-200 sm:grid-cols-2`}>
          <div className="space-y-1 text-xs">
            {!doc.signatureBlock.leftLines?.length && (
              <>
                {doc.signatureBlock.place && (
                  <p>
                    <span className="font-semibold">Place:</span> {doc.signatureBlock.place}
                  </p>
                )}
                {doc.signatureBlock.date && (
                  <p>
                    <span className="font-semibold">Date:</span> {doc.signatureBlock.date}
                  </p>
                )}
                {doc.signatureBlock.udin && (
                  <p className="font-semibold text-indigo-950">UDIN: {doc.signatureBlock.udin}</p>
                )}
              </>
            )}
            {doc.signatureBlock.leftTitle && (
              <p className={`${doc.signatureBlock.leftLines?.length ? '' : 'pt-3 '}font-bold text-slate-900`}>
                {doc.signatureBlock.leftTitle}
              </p>
            )}
            {doc.signatureBlock.leftLines?.length ? <div className={sp ? 'h-5' : 'h-8'} /> : null}
            {doc.signatureBlock.leftLines?.map((line, i) => (
              <p key={i} className="text-slate-700">
                {line}
              </p>
            ))}
          </div>

          <div className="space-y-1 text-xs sm:text-right">
            {doc.signatureBlock.rightTitle && (
              <p className="font-bold text-slate-950">{doc.signatureBlock.rightTitle}</p>
            )}
            {doc.signatureBlock.rightLines.length > 0 && <div className={sp ? 'h-5' : 'h-8'} />}
            {doc.signatureBlock.rightLines.map((line, i) => (
              <p key={i} className={i === 0 ? 'font-bold text-slate-900' : 'text-slate-700'}>
                {line}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
