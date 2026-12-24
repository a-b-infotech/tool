import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Lock, Search } from 'lucide-react';
import { toolRequiresLogin } from '../data/catalog';
import type { KitDefinition } from '../types/tools';

interface KitDetailPageProps {
  kit: KitDefinition;
}

export const KitDetailPage: React.FC<KitDetailPageProps> = ({ kit }) => {
  const [search, setSearch] = useState('');
  const [subCat, setSubCat] = useState('All');

  const subCategories = useMemo(() => {
    const unique = Array.from(new Set(kit.items.map((i) => i.subCategory)));
    return ['All', ...unique];
  }, [kit]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return kit.items.filter((item) => {
      const matchCat = subCat === 'All' || item.subCategory === subCat;
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.lawRef.toLowerCase().includes(q) ||
        item.subCategory.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [kit, search, subCat]);

  return (
    <div>
      <div className="border-b border-slate-200 bg-gradient-to-b from-indigo-50 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Link to="/" className="hover:text-indigo-800">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/free-tools" className="hover:text-indigo-800">
              Free tools
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-slate-900">{kit.name}</span>
          </nav>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-900">
              {kit.categoryLabel}
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              {kit.badge}
            </span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {kit.name}
          </h1>
          <p className="mt-3 max-w-3xl text-lg text-slate-600">{kit.description}</p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search within ${kit.name}...`}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            {subCategories.length > 2 && (
              <div className="flex flex-wrap gap-1.5">
                {subCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSubCat(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      subCat === cat
                        ? 'bg-indigo-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const needsLogin = toolRequiresLogin(item);
            return (
              <Link
                key={item.slug}
                to={item.href}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                      {item.subCategory}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        needsLogin
                          ? 'bg-indigo-50 text-indigo-900'
                          : 'bg-emerald-50 text-emerald-800'
                      }`}
                    >
                      {needsLogin && <Lock className="h-2.5 w-2.5" />}
                      {needsLogin ? 'Login (CA)' : 'Open Access'}
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-display text-base font-semibold text-slate-900 group-hover:text-indigo-900">
                    {item.name}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.summary}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-indigo-900">
                  <span>{item.isPdfTool ? 'Launch PDF Tool' : 'Draft & Export'}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};
