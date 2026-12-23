import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Search, X } from 'lucide-react';
import { KITS } from '../data/catalog';
import { BRAND } from '../data/brand';

export const FreeToolsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [activeKit, setActiveKit] = useState<string>('all');

  const totalCount = useMemo(
    () => KITS.reduce((acc, kit) => acc + kit.items.length, 0),
    []
  );

  const filteredKits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return KITS.filter((kit) => activeKit === 'all' || kit.id === activeKit)
      .map((kit) => {
        if (!q) return kit;
        const matchedItems = kit.items.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.subCategory.toLowerCase().includes(q) ||
            item.lawRef.toLowerCase().includes(q) ||
            kit.name.toLowerCase().includes(q)
        );
        return { ...kit, items: matchedItems };
      })
      .filter((kit) => kit.items.length > 0);
  }, [search, activeKit]);

  const matchedToolCount = useMemo(
    () => filteredKits.reduce((acc, k) => acc + k.items.length, 0),
    [filteredKits]
  );

  return (
    <div>
      {/* Hero */}
      <div className="border-b border-slate-200 bg-gradient-to-b from-indigo-50 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Free forever · By {BRAND.name} ({BRAND.domain})
            </p>
            <a
              href={BRAND.signPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-semibold text-indigo-900 hover:bg-indigo-50"
            >
              DSC Sign Portal
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Free document formats and tools for CAs &amp; Businesses
          </h1>
          <p className="mt-3 max-w-3xl text-lg text-slate-600">
            Every document explained: why it is needed, when to use it, what you need, a sample of
            the output and the law behind it. Fill a simple form and download PDF and editable Word.
          </p>

          {/* Search & Kit Filter Bar */}
          <div className="mt-7 space-y-3">
            <div className="relative max-w-xl">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Filter across ${totalCount} tools (e.g., Partnership, DIR-2, RERA, FEMA, Merge PDF)...`}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveKit('all')}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  activeKit === 'all'
                    ? 'bg-indigo-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                All ({totalCount})
              </button>
              {KITS.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setActiveKit(k.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    activeKit === k.id
                      ? 'bg-indigo-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {k.name} ({k.items.length})
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Directory Sections */}
      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {search && (
          <p className="mt-6 text-xs font-medium text-slate-500">
            Showing {matchedToolCount} matching tool{matchedToolCount === 1 ? '' : 's'}
          </p>
        )}

        {filteredKits.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-base font-semibold text-slate-900">No tools matched “{search}”</p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your filter or searching by form number (DIR-2, SH-1, SA 210, STK-2).
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setActiveKit('all');
              }}
              className="mt-4 rounded-lg bg-indigo-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Reset filters
            </button>
          </div>
        ) : (
          filteredKits.map((kit) => (
            <section
              key={kit.id}
              className="mt-10 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                  <Link className="hover:text-indigo-800" to={kit.href}>
                    {kit.name}
                  </Link>
                </h2>
                <div className="flex items-center gap-2">
                  {kit.id === 'pdf-toolkit' ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      {kit.items.length} tools · Live in Browser
                    </span>
                  ) : (
                    <span className="text-sm font-medium text-slate-500">
                      {kit.items.length} documents
                    </span>
                  )}
                </div>
              </div>
              <p className="mt-1.5 max-w-3xl text-slate-600">{kit.description}</p>

              <ul className="mt-5 grid gap-x-6 gap-y-2.5 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
                {kit.items.map((item) => (
                  <li key={item.slug}>
                    <Link
                      className="text-sm font-medium text-indigo-800 hover:underline"
                      to={item.href}
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
};
