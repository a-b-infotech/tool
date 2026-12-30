import type { DocumentGuide, FieldDef, FirmProfile, GeneratedDocument, ToolItem } from '../types/tools';

export interface NprocureTemplateConfig {
  fields: (firm: FirmProfile) => FieldDef[];
  guide: DocumentGuide;
  render: (v: Record<string, string>) => GeneratedDocument;
}

const b = (val: string | undefined, line = '________________________'): string => {
  const t = String(val || '').trim();
  return t || line;
};

const NPROCURE_DEFAULT_GUIDE: DocumentGuide = {
  why: '(n)Procure (powered by (n)Code Solutions) requires structured User Information tables and Department Workflow forms for Password/DSC Reset requests, Change DSC & GST Number updates, and new Department / Office / User onboarding.',
  when: [
    'When your existing Digital Signature Certificate (DSC) on Tender.nprocure.com needs a password or DSC reset due to renewal, expiry, token change, or wrong email ID.',
    'When updating both Signing & Encryption DSC serial numbers and adding GSTIN on an existing nProcure bidder account.',
    'When a Government Department / Office / Division creates its nProcure workflow, office profile, and user rights (Tender Creating, Publishing/Approving, or Opening).',
  ],
  whatYouNeed: [
    'nProcure User Name / Login ID and registered Email ID (requests must be sent from or CC your registered email).',
    'Company / Firm / Trust Name, Proprietor / Signatory Name, Full Address, Contact Number, PAN, and GSTIN.',
    'Both Signing and Encryption DSC Serial Numbers from Windows Certificate Manager (inetcpl.cpl -> Content -> Certificates -> Personal -> Details -> Serial Number).',
  ],
  howToPrepare: [
    'Fill in the required user, company, GST, and DSC Serial Number fields on the left — preview updates live on the right.',
    'Use Copy text to paste the formatted table directly into your email to nProcure support from your registered email ID, or download PDF / Word (.docx).',
    'To locate both DSC Serial Numbers on Windows: press Search -> run inetcpl.cpl -> Content tab -> Certificates -> Personal -> double-click Signing & Encryption certificates -> Details -> Serial Number.',
  ],
  lawReferences: [
    '(n)Procure e-Procurement Portal Guidelines — (n)Code Solutions (A Division of GNFC Ltd.)',
    'Information Technology Act, 2000 — Class 3 Signing + Encryption Digital Signature Mapping',
    'GSTIN & PAN Bidder KYC Verification Requirements on Gujarat e-Procurement (Tender.nprocure.com)',
  ],
  faqs: [
    {
      q: 'Where do I find both Signing and Encryption DSC Serial Numbers?',
      a: 'Below Search on Windows, type inetcpl.cpl and press Enter to open Internet Properties -> Content -> Certificates -> Personal. Double-click each certificate (Signing and Encryption), open the Details tab, and copy the Serial Number.',
    },
    {
      q: 'From which email ID should I send the Password/DSC reset request?',
      a: 'Always email nProcure support from your registered Email ID linked to your nProcure account, or keep the registered Email ID in CC so the helpdesk can verify ownership.',
    },
    {
      q: 'What are Rights 1, 2, 3 in the Work Flow of Department form?',
      a: '1 = Tender Creating, 2 = Tender Publishing / Approving, and 3 = Only Tender Opening. If non-approving rights are assigned, state the User ID of the higher approving authority.',
    },
  ],
};

export const NPROCURE_TEMPLATES: Record<string, NprocureTemplateConfig> = {
  // 1. Password / DSC Reset Email Request Format (Screenshot 1)
  'nprocure-password-dsc-reset': {
    fields: () => [
      { key: 'userLoginId', label: 'User Name / Login ID', placeholder: 'Enter nProcure User Name / Login ID', defaultValue: '', section: 'client' },
      { key: 'websiteName', label: 'nProcure Website Name', placeholder: 'Tender.nprocure.com', defaultValue: 'Tender.nprocure.com', section: 'client' },
      {
        key: 'reason',
        label: 'Reason for Reset',
        type: 'textarea',
        placeholder: 'e.g., Reset DSC because old DSC had wrong email ID / not working properly / renewed DSC token',
        defaultValue: 'Reset DSC because old DSC is not working properly / needs update',
        section: 'specific',
      },
      { key: 'firmName', label: 'Your Company / Trust / Firm Name', placeholder: 'Enter Company / Trust / Firm Name', defaultValue: '', section: 'client' },
      {
        key: 'proprietorLabel',
        label: 'Signatory Row Label',
        type: 'select',
        options: ['Proprietor Name', 'Partner Name', 'Director Name', 'Authorized Person Name'],
        defaultValue: 'Proprietor Name',
        section: 'specific',
      },
      { key: 'applicantName', label: 'Proprietor / Authorized Person Name', placeholder: 'Enter full name as per PAN / DSC', defaultValue: '', section: 'client' },
      { key: 'firmAddress', label: 'Address', type: 'textarea', placeholder: 'Enter complete address with city & PIN code', defaultValue: '', section: 'client' },
      { key: 'applicantMobile', label: 'Contact No.', placeholder: '10-digit registered mobile number', defaultValue: '', section: 'specific' },
      { key: 'applicantEmail', label: 'Email ID', placeholder: 'Enter registered email ID', defaultValue: '', section: 'specific' },
      { key: 'applicantPan', label: 'PAN No.', placeholder: '10-character PAN (e.g., ABCDE1234F)', defaultValue: '', section: 'specific' },
      { key: 'gstin', label: 'GST No.', placeholder: '15-character GSTIN (if applicable)', defaultValue: '', section: 'specific' },
      { key: 'dscSignSr', label: 'Signing DSC Serial No.', placeholder: 'Hex serial no. of Signing DSC (from inetcpl.cpl)', defaultValue: '', section: 'specific' },
      { key: 'dscEncrSr', label: 'Encryption DSC Serial No.', placeholder: 'Hex serial no. of Encryption DSC (from inetcpl.cpl)', defaultValue: '', section: 'specific' },
    ],
    guide: NPROCURE_DEFAULT_GUIDE,
    render: (v) => {
      const panGst = [String(v.applicantPan || '').trim(), String(v.gstin || '').trim()]
        .filter(Boolean)
        .join(', ');
      const serialText = `${b(v.dscSignSr, 'Signing Serial No.')}\n\n${b(v.dscEncrSr, 'Encryption Serial No.')}`;
      return {
        title: '',
        singlePage: true,
        paragraphs: [
          { type: 'paragraph', text: 'Dear Sir/Madam,' },
          {
            type: 'banner',
            tone: 'warning',
            text: 'Please provide User account details for Password/DSC reset. Be sure to Email us from your registered Email for assistance or include it in CC.',
          },
          {
            type: 'table',
            bannerTitle: 'User Information',
            hideColHeaders: true,
            boldFirstCol: true,
            colWeights: [34, 66],
            headers: ['Field', 'Details'],
            rows: [
              ['User Name/Login Id', b(v.userLoginId)],
              ['nProcure Website Name', b(v.websiteName, 'Tender.nprocure.com')],
              ['Reason for reset', b(v.reason)],
              ['Your Company Name', b(v.firmName)],
              [b(v.proprietorLabel, 'Proprietor Name'), b(v.applicantName)],
              ['Address', b(v.firmAddress)],
              ['Contact No.', b(v.applicantMobile)],
              ['Email Id', b(v.applicantEmail)],
              ['PAN and GST No.', panGst || '________________________'],
              ['DSC Serial no. Both Signing and Encryption', serialText],
            ],
          },
          {
            type: 'paragraph',
            text: 'On the left side, below the Search option, type inetcpl.cpl and press Enter. This will open the Internet Properties window. Navigate to the Content tab, then click on Certificates. Under the Personal tab, check if your DSC (Digital Signature) is listed. Double-click on one of the DSCs, go to the Details tab, and locate the Serial Number. Please provide the serial numbers for both the Signing and Encryption DSCs for further assistance.',
          },
          {
            type: 'resolved',
            prefix: 'Path:',
            text: 'Content -> Certificates -> Personal -> Details -> Serial Number',
          },
        ],
        signatureBlock: {
          rightLines: [],
        },
      };
    },
  },

  // 2. Work Flow of Department Form (Screenshot 2)
  'nprocure-department-workflow': {
    fields: () => [
      { key: 'deptName', label: 'Department Name', placeholder: 'Enter Department Name', defaultValue: '', section: 'client' },
      { key: 'deptSite', label: 'Department Site / Portal URL', placeholder: 'e.g., https://tender.nprocure.com', defaultValue: '', section: 'client' },
      { key: 'deptShortName', label: 'Department Short Name', placeholder: 'Enter Short Name / Abbreviation', defaultValue: '', section: 'client' },
      { key: 'deptEmail', label: 'Department Email', placeholder: 'department@example.gov.in', defaultValue: '', section: 'client' },
      { key: 'deptLogo', label: 'Department Logo (File / Status)', placeholder: 'e.g., Attached separately / Logo file name', defaultValue: '', section: 'client' },

      { key: 'officeName', label: 'Office / Division / Circle Name', placeholder: 'Enter Office / Division / Circle Name', defaultValue: '', section: 'specific' },
      { key: 'officeAddress', label: 'Full Address of Office', type: 'textarea', placeholder: 'Enter full postal address of Office / Division / Circle', defaultValue: '', section: 'specific' },
      { key: 'officePinCode', label: 'Pin Code', placeholder: '6-digit PIN Code', defaultValue: '', section: 'specific' },
      { key: 'officeEmail', label: 'Office Email', placeholder: 'office@example.gov.in', defaultValue: '', section: 'specific' },
      { key: 'officePhone', label: 'Office Phone / Mobile No.', placeholder: 'Enter phone / mobile number', defaultValue: '', section: 'specific' },
      { key: 'tanNumber', label: 'TAN Number', placeholder: '10-char TAN (if applicable)', defaultValue: '', section: 'specific' },
      { key: 'gstin', label: 'GST Number', placeholder: '15-char GSTIN (if applicable)', defaultValue: '', section: 'specific' },

      { key: 'user1Office', label: 'User 1 — Office', placeholder: 'Office / Division name', defaultValue: '', section: 'firm' },
      { key: 'applicantName', label: 'User 1 — Name', placeholder: 'Officer full name', defaultValue: '', section: 'firm' },
      { key: 'user1Designation', label: 'User 1 — Designation', placeholder: 'Officer designation', defaultValue: '', section: 'firm' },
      { key: 'user1Address', label: 'User 1 — Address', placeholder: 'Office / correspondence address', defaultValue: '', section: 'firm' },
      { key: 'applicantEmail', label: 'User 1 — Email', placeholder: 'officer@example.gov.in', defaultValue: '', section: 'firm' },
      { key: 'user1Rights', label: 'User 1 — Rights [1,2,3]', placeholder: '1,2,3', defaultValue: '1,2,3', section: 'firm' },
      { key: 'user1NextApprover', label: 'User 1 — Next Approver', placeholder: 'NA or Higher Authority User ID', defaultValue: 'NA', section: 'firm' },
      { key: 'user1Remarks', label: 'User 1 — Remarks', placeholder: 'REF OLD RUNNING ID :- ...', defaultValue: 'REF OLD RUNNING ID :- ', section: 'firm' },

      { key: 'user2Name', label: 'User 2 — Name (Optional Row 2)', placeholder: 'Leave blank if only 1 user', defaultValue: '', section: 'firm' },
      { key: 'user2Office', label: 'User 2 — Office (Optional)', placeholder: 'Office name', defaultValue: '', section: 'firm' },
      { key: 'user2Designation', label: 'User 2 — Designation (Optional)', placeholder: 'Designation', defaultValue: '', section: 'firm' },
      { key: 'user2Address', label: 'User 2 — Address (Optional)', placeholder: 'Address', defaultValue: '', section: 'firm' },
      { key: 'user2Email', label: 'User 2 — Email (Optional)', placeholder: 'Email ID', defaultValue: '', section: 'firm' },
      { key: 'user2Rights', label: 'User 2 — Rights [1,2,3] (Optional)', placeholder: '1,2,3', defaultValue: '', section: 'firm' },
      { key: 'user2NextApprover', label: 'User 2 — Next Approver (Optional)', placeholder: 'NA / Higher Authority ID', defaultValue: '', section: 'firm' },
      { key: 'user2Remarks', label: 'User 2 — Remarks (Optional)', placeholder: 'Remarks / Old running ID', defaultValue: '', section: 'firm' },

      { key: 'docDate', label: 'Date', placeholder: 'DD/MM/YYYY', defaultValue: '', section: 'firm' },
    ],
    guide: NPROCURE_DEFAULT_GUIDE,
    render: (v) => {
      const userRows: Array<string[]> = [
        [
          '1',
          b(v.user1Office, ''),
          b(v.applicantName, ''),
          b(v.user1Designation, ''),
          b(v.user1Address, ''),
          b(v.applicantEmail, ''),
          b(v.user1Rights, '1,2,3'),
          b(v.user1NextApprover, 'NA'),
          b(v.user1Remarks, 'REF OLD RUNNING ID :- '),
        ],
      ];
      const hasUser2 = [
        v.user2Name,
        v.user2Office,
        v.user2Designation,
        v.user2Email,
        v.user2Address,
      ].some((x) => Boolean(String(x || '').trim()));
      if (hasUser2) {
        userRows.push([
          '2',
          b(v.user2Office, ''),
          b(v.user2Name, ''),
          b(v.user2Designation, ''),
          b(v.user2Address, ''),
          b(v.user2Email, ''),
          b(v.user2Rights, ''),
          b(v.user2NextApprover, ''),
          b(v.user2Remarks, ''),
        ]);
      }

      return {
        brandBar: {
          leftLabel: '(n)Procure',
          rightLabel: '(n)Code Solutions',
        },
        title: 'WORK FLOW OF DEPARTMENT',
        singlePage: true,
        paragraphs: [
          {
            type: 'table',
            bannerTitle: 'DEPARTMENT CREATION',
            hideColHeaders: true,
            boldFirstCol: true,
            colWeights: [26, 74],
            headers: ['Field', 'Value'],
            rows: [
              ['Department Name', b(v.deptName, '')],
              ['Department site', b(v.deptSite, '')],
              ['Short Name', b(v.deptShortName, '')],
              ['Email', b(v.deptEmail, '')],
              ['Logo', b(v.deptLogo, '')],
            ],
          },
          {
            type: 'table',
            bannerTitle: 'OFFICE/ DIVISION/ CIRCLE CREATION',
            hideColHeaders: true,
            colWeights: [24, 34, 18, 24],
            headers: ['Label1', 'Val1', 'Label2', 'Val2'],
            rows: [
              [{ text: 'Name', bold: true }, { text: b(v.officeName, ''), colSpan: 3 }],
              [{ text: 'Full Address of Office', bold: true }, { text: b(v.officeAddress, ''), colSpan: 3 }],
              [{ text: 'Pin Code', bold: true }, { text: b(v.officePinCode, ''), colSpan: 3 }],
              [{ text: 'Email', bold: true }, { text: b(v.officeEmail, ''), colSpan: 3 }],
              [{ text: 'Phone/Mobile No.', bold: true }, { text: b(v.officePhone, ''), colSpan: 3 }],
              [
                { text: 'TAN Number', bold: true },
                b(v.tanNumber, ''),
                { text: 'GST Number', bold: true },
                b(v.gstin, ''),
              ],
            ],
          },
          {
            type: 'table',
            bannerTitle: 'USER CREATION',
            subBanner: 'state user ID of higher authority in case of non approving rights',
            colWeights: [6, 11, 12, 11, 15, 14, 9, 10, 12],
            headers: [
              'Sr. No.',
              'Office',
              'Name',
              'Designation',
              'Address',
              'Email',
              'Rights [1,2,3]',
              'Next Approver',
              'Remarks',
            ],
            rows: userRows,
          },
          {
            type: 'resolved',
            prefix: 'RIGHT:',
            text: '1. Tender Creating   |   2. Tender Publishing/Approving   |   3. Only Tender Opening',
          },
          {
            type: 'quote',
            text: '***If any user is existing user of other Department/Division. Please provide user name and department name in Remarks Column.',
          },
        ],
        signatureBlock: {
          leftTitle: `Date: ${b(v.docDate, '________________________')}`,
          leftLines: [],
          rightTitle: 'Signature:- ________________________',
          rightLines: ['Authorized Signatory with Department / Office Seal'],
        },
      };
    },
  },

  // 3. Change DSC & Add GST Number — User Information Sheet (Screenshot 3)
  'nprocure-change-dsc-gst-update': {
    fields: () => [
      { key: 'userLoginId', label: 'User / Login ID', placeholder: 'Enter nProcure User / Login ID', defaultValue: '', section: 'client' },
      {
        key: 'reason',
        label: 'Reason',
        placeholder: 'Change DSC And Add GST Number',
        defaultValue: 'Change DSC And Add GST Number',
        section: 'client',
      },
      { key: 'applicantName', label: 'DSC Proprietor / Holder Name', placeholder: 'Enter DSC Proprietor / Authorized Signatory Name', defaultValue: '', section: 'client' },
      { key: 'firmName', label: 'Company / Trust / Firm Name', placeholder: 'Enter Company / Firm / Trust Name', defaultValue: '', section: 'client' },
      { key: 'applicantMobile', label: 'Ph. No. (Primary Phone)', placeholder: '10-digit phone number', defaultValue: '', section: 'specific' },
      { key: 'altMobile', label: 'Mb. No (Mobile Number)', placeholder: '10-digit mobile number (defaults to Ph. No. if blank)', defaultValue: '', section: 'specific' },
      { key: 'firmAddress', label: 'Address', type: 'textarea', placeholder: 'Enter complete address with city & PIN', defaultValue: '', section: 'client' },
      { key: 'applicantEmail', label: 'Email ID', placeholder: 'Enter email address', defaultValue: '', section: 'specific' },
      { key: 'applicantPan', label: 'PAN No.', placeholder: '10-character PAN number', defaultValue: '', section: 'specific' },
      { key: 'gstin', label: 'GST No.', placeholder: '15-character GSTIN number', defaultValue: '', section: 'specific' },
      { key: 'oldDscDate', label: 'OLD DSC Expiry / Date', placeholder: 'DD-MM-YYYY', defaultValue: '', section: 'specific' },
      { key: 'newDscDate', label: 'NEW DSC Expiry / Date', placeholder: 'DD-MM-YYYY', defaultValue: '', section: 'specific' },
      { key: 'dscSignSr', label: 'DSC SIGN SR (Signing Serial No.)', placeholder: 'Enter Signing Certificate Serial Number', defaultValue: '', section: 'specific' },
      { key: 'dscEncrSr', label: 'DSC ENCR SR (Encryption Serial No.)', placeholder: 'Enter Encryption Certificate Serial Number', defaultValue: '', section: 'specific' },
    ],
    guide: NPROCURE_DEFAULT_GUIDE,
    render: (v) => {
      const mobileDisplay = String(v.altMobile || v.applicantMobile || '').trim();
      const serialLines = `${b(v.dscSignSr, 'Signing Serial No.')}\n\n${b(v.dscEncrSr, 'Encryption Serial No.')}`;
      return {
        title: '',
        singlePage: true,
        paragraphs: [
          {
            type: 'table',
            bannerTitle: 'User Information',
            hideColHeaders: true,
            colWeights: [20, 30, 18, 32],
            headers: ['Label1', 'Value1', 'Label2', 'Value2'],
            rows: [
              [
                { text: 'User/Login ID :', bold: true },
                { text: b(v.userLoginId), colSpan: 3, bold: true },
              ],
              [
                { text: 'Reason :', bold: true },
                { text: b(v.reason, 'Change DSC And Add GST Number'), colSpan: 3 },
              ],
              [
                { text: 'DSC Proprietor Name', bold: true },
                b(v.applicantName),
                { text: 'Company Name', bold: true },
                b(v.firmName),
              ],
              [
                { text: 'Ph. No.', bold: true },
                b(v.applicantMobile),
                { text: 'Address', bold: true },
                b(v.firmAddress),
              ],
              [
                { text: 'Email', bold: true },
                b(v.applicantEmail),
                { text: 'Mb. No', bold: true },
                mobileDisplay || '________________________',
              ],
              [
                { text: 'PAN No.', bold: true },
                b(v.applicantPan),
                { text: 'GST No.', bold: true },
                b(v.gstin),
              ],
              [
                { text: 'DSC Date', bold: true },
                `OLD ${b(v.oldDscDate, 'DD-MM-YYYY')}`,
                { text: `NEW ${b(v.newDscDate, 'DD-MM-YYYY')}`, colSpan: 2 },
              ],
              [
                { text: 'DSC SIGN SR\n\nDSC ENCR SR', bold: true },
                { text: serialLines, colSpan: 3 },
              ],
            ],
          },
        ],
        signatureBlock: {
          rightLines: [],
        },
      };
    },
  },
};

export interface NprocureCatalogItemSpec {
  id: string;
  name: string;
  subCategory: string;
  lawRef: string;
  filingInfo: string;
  summary: string;
}

export const NPROCURE_KIT_ITEM_SPECS: NprocureCatalogItemSpec[] = [
  {
    id: 'nprocure-password-dsc-reset',
    name: 'nProcure – Password / DSC Reset Email Request Format',
    subCategory: 'DSC & Password Reset',
    lawRef: '(n)Procure Helpdesk · Registered Email Verification',
    filingInfo: 'Includes inetcpl.cpl Serial No. Guide',
    summary:
      'Ready-to-email nProcure User Information request table for Password/DSC Reset with PAN, GSTIN, Signing & Encryption DSC Serial Numbers, and Windows inetcpl.cpl instructions.',
  },
  {
    id: 'nprocure-department-workflow',
    name: 'nProcure – Work Flow of Department (Department, Office & User Creation)',
    subCategory: 'Department & User Onboarding',
    lawRef: '(n)Procure / (n)Code Solutions Workflow Form',
    filingInfo: 'Rights 1 (Create), 2 (Approve/Publish), 3 (Open)',
    summary:
      'Official (n)Procure / (n)Code Solutions Work Flow of Department form covering Department Creation, Office/Division/Circle Creation (TAN & GST), and User Creation with Rights [1,2,3].',
  },
  {
    id: 'nprocure-change-dsc-gst-update',
    name: 'nProcure – Change DSC & Add GST Number (User Information Sheet)',
    subCategory: 'DSC & GST Profile Update',
    lawRef: 'Tender.nprocure.com · DSC & GSTIN Update',
    filingInfo: 'OLD/NEW DSC Date + SIGN & ENCR Serial No.',
    summary:
      'Structured 4-column User Information table for changing DSC (Signing & Encryption serial numbers + Old/New dates) and adding GST Number on nProcure.',
  },
];

export function buildNprocureCatalogItems(): ToolItem[] {
  return NPROCURE_KIT_ITEM_SPECS.map((spec) => ({
    id: spec.id,
    slug: `nprocure-kit/${spec.id}`,
    kitId: 'nprocure-kit',
    href: `/free-tools/nprocure-kit/${spec.id}`,
    name: spec.name,
    category: 'nProcure Forms & Formats',
    subCategory: spec.subCategory,
    lawRef: spec.lawRef,
    filingInfo: spec.filingInfo,
    summary: spec.summary,
    isPdfTool: false,
  }));
}
