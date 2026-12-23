import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { findKitById, findToolByPath } from '../data/catalog';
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
        Browse all 189 free tools
      </Link>
    </div>
  );
};
