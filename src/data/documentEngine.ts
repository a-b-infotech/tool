import type { DocumentGuide, FieldDef, FirmProfile, GeneratedDocument, ToolItem } from '../types/tools';
import { KIT_TEMPLATES } from './kitTemplates';
import { getBoardResolutionConfig } from './boardResolutionTemplates';
import { getCaCertificateConfig } from './caCertificateTemplates';
import { DSC_AUTHORIZE_TEMPLATES } from './dscAuthorizeTemplates';

export interface ResolvedToolEngine {
  fields: FieldDef[];
  guide: DocumentGuide;
  render: (values: Record<string, string>) => GeneratedDocument;
}

export function resolveToolEngine(tool: ToolItem, firm: FirmProfile): ResolvedToolEngine {
  if (tool.kitId === 'board-resolutions') {
    const cfg = getBoardResolutionConfig(tool);
    return {
      fields: cfg.fields(firm),
      guide: cfg.guide,
      render: cfg.render,
    };
  }

  if (tool.kitId === 'ca-certificates') {
    const cfg = getCaCertificateConfig(tool);
    return {
      fields: cfg.fields(firm),
      guide: cfg.guide,
      render: cfg.render,
    };
  }

  if (tool.kitId === 'dsc-authorize-kit') {
    const cfg = DSC_AUTHORIZE_TEMPLATES[tool.id];
    if (cfg) {
      return {
        fields: cfg.fields(firm),
        guide: cfg.guide,
        render: cfg.render,
      };
    }
  }

  const tpl = KIT_TEMPLATES[tool.id];
  if (tpl) {
    return {
      fields: tpl.fields(firm),
      guide: tpl.guide,
      render: (values) => tpl.render(values, firm),
    };
  }

  // Fallback safe engine
  return {
    fields: [
      { key: 'entityName', label: 'Client / Entity Name', defaultValue: 'Lakshmi Textiles Private Limited', section: 'client' },
      { key: 'details', label: 'Document Particulars', type: 'textarea', defaultValue: `Standard particulars for ${tool.name}`, section: 'specific' },
      { key: 'docDate', label: 'Date', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: tool.summary,
      when: [`Whenever ${tool.name} is required in professional practice.`],
      whatYouNeed: ['Entity name, particulars, and signatory details.'],
      howToPrepare: ['Fill in the form, review the live preview, and export as PDF or Word (.docx).'],
      lawReferences: [tool.lawRef],
      faqs: [],
    },
    render: (v) => ({
      title: tool.name.toUpperCase(),
      dateLine: `Date: ${v.docDate}`,
      paragraphs: [
        { type: 'paragraph', text: `Prepared for ${v.entityName}.` },
        { type: 'paragraph', text: v.details },
      ],
      signatureBlock: {
        rightTitle: 'Authorised Signatory',
        rightLines: [firm.memberName],
        date: v.docDate,
      },
    }),
  };
}
