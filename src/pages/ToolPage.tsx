import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronRight, Lock, LogIn, UserPlus } from 'lucide-react';
import { ALL_TOOLS, findKitById, findToolByPath, toolRequiresLogin } from '../data/catalog';
import type { FirmProfile } from '../types/tools';
import { KitDetailPage } from './KitDetailPage';
import { DocumentWorkspace } from '../components/DocumentWorkspace';
import { PdfToolWorkspace } from '../components/PdfToolWorkspace';

interface ToolPageProps {
  firmProfile: FirmProfile;
  isLoggedIn: boolean;
}

export const ToolPage: React.FC<ToolPageProps> = ({ firmProfile, isLoggedIn }) => {
  const params = useParams();
  const splat = (params['*'] || '').replace(/^\/+|\/+$/g, '');

  const kitMatch = findKitById(splat);
  if (kitMatch) {
    return <KitDetailPage kit={kitMatch} />;
  }

  const toolMatch = findToolByPath(splat);
  if (toolMatch) {
    if (!isLoggedIn && toolRequiresLogin(toolMatch.tool)) {
      const redirect = encodeURIComponent(toolMatch.tool.href);
      return (
        <div>
          <div className="border-b border-slate-200 bg-gradient-to-b from-indigo-50 to-slate-50">
            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
              <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
                <Link to="/" className="hover:text-indigo-800">
                  Home
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <Link to="/free-tools" className="hover:text-indigo-800">
                  Free tools
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <Link to={toolMatch.kit.href} className="hover:text-indigo-800">
                  {toolMatch.kit.name}
                </Link>
              </nav>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-900">
                  {toolMatch.tool.category}
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  Member Login Required (CA Details)
                </span>
              </div>

              <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                {toolMatch.tool.name}
              </h1>
              <p className="mt-2 max-w-3xl text-base text-slate-600">{toolMatch.tool.summary}</p>
            </div>
          </div>

          <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-10">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-900">
                <Lock className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold text-slate-900">
                Log in to use this CA &amp; Audit tool
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                This tool requires CA Firm, FRN, ICAI Membership No. &amp; statutory details. Sign
                in or create a free account to unlock CA Certificates &amp; Audit tools and
                auto-fill your Firm Profile (all DSC Letters, PDF tools &amp; general formats are
                open without login).
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to={`/login?redirect=${redirect}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
                >
                  <LogIn className="h-4 w-4" />
                  Log in
                </Link>
                <Link
                  to={`/signup?redirect=${redirect}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <UserPlus className="h-4 w-4" />
                  Create free account
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 border-t border-slate-100 pt-5 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  PDF &amp; editable Word (.docx)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  Auto-fills signup Firm Profile
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  100% browser-side privacy
                </span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (toolMatch.tool.isPdfTool) {
      return <PdfToolWorkspace kit={toolMatch.kit} tool={toolMatch.tool} />;
    }
    return (
      <DocumentWorkspace
        kit={toolMatch.kit}
        tool={toolMatch.tool}
        firmProfile={firmProfile}
        isLoggedIn={isLoggedIn}
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Tool not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The requested document or tool path could not be found.
      </p>
      <Link
        to="/free-tools"
        className="mt-5 inline-flex rounded-xl bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white"
      >
        Browse all {ALL_TOOLS.length} free tools
      </Link>
    </div>
  );
};
