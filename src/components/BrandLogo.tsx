import React from 'react';
import { BRAND } from '../data/brand';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <span className="inline-flex shrink-0 items-center gap-2.5">
      <svg
        viewBox="0 0 36 36"
        className={compact ? 'h-7 w-7' : 'h-8 w-8 sm:h-9 sm:w-9'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="abLogoGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="9" fill="url(#abLogoGrad)" />
        <rect x="3" y="3" width="30" height="30" rx="7" fill="none" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="1.2" />
        {/* Stylized AB monogram */}
        <path
          d="M8.5 24.5L13.2 11.5h2.2l4.7 13h-2.4l-1-3h-4.8l-1 3H8.5zm4.1-5h3.4l-1.7-5.1-1.7 5.1z"
          fill="#ffffff"
        />
        <path
          d="M21 11.5h4.3c2.2 0 3.7 1.1 3.7 3 0 1.3-.7 2.2-1.8 2.6 1.4.4 2.2 1.4 2.2 2.9 0 2.1-1.6 3.5-4.1 3.5H21v-12zm2.2 4.9h1.9c1.1 0 1.8-.5 1.8-1.4s-.7-1.4-1.8-1.4h-1.9v2.8zm0 5.1h2.1c1.2 0 2-.6 2-1.6 0-1-.8-1.6-2-1.6h-2.1v3.2z"
          fill="#f59e0b"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`whitespace-nowrap font-display font-bold tracking-tight text-slate-900 ${
            compact ? 'text-sm' : 'text-base sm:text-lg'
          }`}
        >
          {BRAND.name} <span className="font-semibold text-amber-600">Tools</span>
        </span>
        {!compact && (
          <span className="mt-0.5 text-[10px] font-medium tracking-wide text-slate-500">
            {BRAND.domain}
          </span>
        )}
      </span>
    </span>
  );
};
