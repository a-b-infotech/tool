import React from 'react';
import type { GeneratedDocument } from '../types/tools';

interface DocumentPreviewProps {
  doc: GeneratedDocument;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ doc }) => {
  return (
    <div className="print-document mx-auto w-full rounded-xl border border-slate-200 bg-white p-6 font-serif text-[13.5px] leading-relaxed text-slate-900 shadow-sm sm:p-10">
      {doc.letterhead && (
        <div className="mb-6 border-b-2 border-indigo-900 pb-3 text-center">
          <p className="text-lg font-bold tracking-wide text-indigo-950">{doc.letterhead.firmName}</p>
          {doc.letterhead.subtitle && (
            <p className="text-xs font-medium text-slate-700">{doc.letterhead.subtitle}</p>
          )}
          <p className="mt-1 text-xs text-slate-600">
            {doc.letterhead.address}
            {doc.letterhead.email ? `  |  Email: ${doc.letterhead.email}` : ''}
          </p>
        </div>
      )}

      {doc.title && (
        <h2 className="text-center text-base font-bold uppercase tracking-wide text-slate-950">
          {doc.title}
        </h2>
      )}
      {doc.subtitle && (
        <p className="mt-1 text-center text-xs italic text-slate-600">{doc.subtitle}</p>
      )}

      {(doc.refNo || doc.dateLine) && (
        <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs font-medium text-slate-700">
          <span>{doc.refNo || ''}</span>
          <span>{doc.dateLine || ''}</span>
        </div>
      )}

      {doc.addresseeLines && doc.addresseeLines.length > 0 && (
        <div className="mt-4 space-y-0.5 text-[13px]">
          {doc.addresseeLines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )}

      {doc.subject && (
        <p className="mt-4 font-bold text-slate-950">
          Subject: <span className="underline decoration-slate-400 underline-offset-2">{doc.subject}</span>
        </p>
      )}

      <div className="mt-5 space-y-3.5 text-justify">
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
            return (
              <div key={idx} className="my-3 overflow-x-auto">
                <table className="w-full border-collapse border border-slate-300 text-left text-xs">
                  <thead>
                    <tr className="bg-indigo-50/80 text-slate-900">
                      {block.headers.map((h, hi) => (
                        <th key={hi} className="border border-slate-300 px-3 py-2 font-bold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, ri) => (
                      <tr key={ri} className="even:bg-slate-50/50">
                        {row.map((cell, ci) => (
                          <td key={ci} className="border border-slate-300 px-3 py-1.5">
                            {cell}
                          </td>
                        ))}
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

      <div className="mt-8 grid gap-6 border-t border-slate-200 pt-5 sm:grid-cols-2">
        <div className="space-y-1 text-xs">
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
          {doc.signatureBlock.leftTitle && (
            <p className="pt-3 font-bold text-slate-900">{doc.signatureBlock.leftTitle}</p>
          )}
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
          <div className="h-8" />
          {doc.signatureBlock.rightLines.map((line, i) => (
            <p key={i} className={i === 0 ? 'font-bold text-slate-900' : 'text-slate-700'}>
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};
