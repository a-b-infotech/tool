export type KitId =
  | 'partnership-kit'
  | 'incorporation-kit'
  | 'audit-engagement-kit'
  | 'board-resolutions'
  | 'ca-certificates'
  | 'dsc-authorize-kit'
  | 'pdf-toolkit';

export interface ToolItem {
  id: string;
  slug: string;
  kitId: KitId;
  href: string;
  name: string;
  category: string;
  subCategory: string;
  lawRef: string;
  filingInfo?: string;
  summary: string;
  isPdfTool?: boolean;
}

export interface KitDefinition {
  id: KitId;
  href: string;
  name: string;
  categoryLabel: string;
  badge: string;
  statusLabel: string;
  description: string;
  items: ToolItem[];
}

export interface FirmProfile {
  firmName: string;
  frn: string;
  gstin: string;
  memberName: string;
  membershipNo: string;
  registrationId: string;
  designation: string;
  address: string;
  city: string;
  email: string;
  phone: string;
}

export interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'date' | 'textarea' | 'select' | 'number';
  placeholder?: string;
  options?: string[];
  defaultValue: string;
  section?: 'client' | 'specific' | 'firm';
  help?: string;
}

export interface DocumentGuide {
  why: string;
  when: string[];
  whatYouNeed: string[];
  howToPrepare: string[];
  lawReferences: string[];
  faqs: { q: string; a: string }[];
}

export interface GeneratedDocument {
  title: string;
  subtitle?: string;
  singlePage?: boolean;
  letterhead?: {
    firmName: string;
    subtitle?: string;
    address: string;
    email?: string;
  };
  metaLine?: string;
  refNo?: string;
  dateLine?: string;
  addresseeLines?: string[];
  subject?: string;
  paragraphs: Array<
    | { type: 'heading'; text: string }
    | { type: 'paragraph'; text: string }
    | { type: 'resolved'; prefix: string; text: string }
    | { type: 'bullet'; items: string[] }
    | { type: 'table'; headers: string[]; rows: string[][] }
    | { type: 'quote'; text: string }
  >;
  signatureBlock: {
    leftTitle?: string;
    leftLines?: string[];
    rightTitle?: string;
    rightLines: string[];
    udin?: string;
    place?: string;
    date?: string;
  };
  disclaimerNote?: string;
}
