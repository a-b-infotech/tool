import type { DocumentGuide, FieldDef, FirmProfile, GeneratedDocument, ToolItem } from '../types/tools';

export interface DscTemplateConfig {
  fields: (firm: FirmProfile) => FieldDef[];
  guide: DocumentGuide;
  render: (v: Record<string, string>) => GeneratedDocument;
}

const b = (val: string | undefined, line = '________________________'): string => {
  const t = String(val || '').trim();
  return t || line;
};

const letterHeadFields = (firm: FirmProfile): FieldDef[] => [
  {
    key: 'includeLetterhead',
    label: 'Letterhead Mode',
    type: 'select',
    options: ['Yes (Print Organization Letterhead)', 'No (Use Pre-Printed Letterhead)'],
    defaultValue: 'Yes (Print Organization Letterhead)',
    section: 'firm',
    help: 'Choose Yes to print an Organization Letterhead header on Word/PDF, or No when printing on pre-printed stationery.',
  },
  { key: 'firmName', label: 'Organization / Firm Name', placeholder: 'Enter Organization / Firm Name', defaultValue: firm.firmName || '', section: 'firm' },
  { key: 'frn', label: 'FRN (Firm Reg. No.)', placeholder: 'Enter FRN (if applicable)', defaultValue: firm.frn || '', section: 'firm' },
  { key: 'gstin', label: 'GSTIN', placeholder: 'Enter GSTIN (if applicable)', defaultValue: firm.gstin || '', section: 'firm' },
  { key: 'firmAddress', label: 'Registered / Office Address', placeholder: 'Enter complete office address with PIN code', defaultValue: firm.address || '', section: 'firm' },
  { key: 'firmEmail', label: 'Official Email', placeholder: 'Enter official email ID', defaultValue: firm.email || '', section: 'firm' },
  { key: 'firmPhone', label: 'Official Phone / Mobile', placeholder: 'Enter mobile / telephone number', defaultValue: firm.phone || '', section: 'firm' },
  { key: 'memberName', label: 'Authorizing Signatory Name', placeholder: 'Enter authorizing person full name', defaultValue: firm.memberName || '', section: 'firm' },
  { key: 'designation', label: 'Authorizing Signatory Designation', placeholder: 'Proprietor / Partner / Director / HoD', defaultValue: firm.designation || '', section: 'firm' },
  { key: 'place', label: 'Place', placeholder: 'Enter city / place', defaultValue: firm.city || '', section: 'firm' },
  { key: 'docDate', label: 'Date', placeholder: 'DD/MM/YYYY', defaultValue: '', section: 'firm' },
];

function buildLetterhead(v: Record<string, string>): GeneratedDocument['letterhead'] | undefined {
  if (v.includeLetterhead === 'No (Use Pre-Printed Letterhead)') return undefined;
  const subParts = [
    v.frn ? `FRN: ${v.frn}` : '',
    v.gstin ? `GSTIN: ${v.gstin}` : '',
  ].filter(Boolean);
  const firm = (v.firmName || '').trim();
  const addr = (v.firmAddress || '').trim();
  const mail = (v.firmEmail || '').trim();
  const tel = (v.firmPhone || '').trim();
  return {
    firmName: firm ? firm.toUpperCase() : 'ORGANIZATION / FIRM LETTERHEAD',
    subtitle: subParts.length ? subParts.join('  |  ') : undefined,
    address: addr || 'Office Address: __________________________________________________',
    email: [mail || 'Email: ______________________', tel ? `Tel: ${tel}` : 'Tel: ______________'].join('  |  '),
  };
}

const DEFAULT_GUIDE: DocumentGuide = {
  why: 'Certifying Authorities (CAs) under the Information Technology Act, 2000 and Controller of Certifying Authorities (CCA) Identity Verification Guidelines mandate a signed Authorization Letter, Identity Proof Letter, Board Resolution, or Revocation Form printed on the Organization Letterhead with seal and stamp before issuing or revoking an Organization, Government, Bank, or Document Signer DSC.',
  when: [
    'When an authorized employee, partner, director, proprietor, bank officer, or government official applies for a Class 3 Organizational / DGFT / Document Signer DSC.',
    'When nominating an Authorized Signatory to approve eKYC & DSC requests on behalf of an organization or department.',
    'When revoking an existing Digital Signature Certificate due to key compromise, transfer, or change in details.',
  ],
  whatYouNeed: [
    'Organization / Department letterhead details (Name, Office Address, Email, Phone, FRN, GSTIN).',
    'Applicant full name, PAN number, designation, Employee ID, active mobile number, and email ID.',
    'Authorizing person name, designation, organization identity number, and self-attested ID card.',
  ],
  howToPrepare: [
    'Choose whether to print the Organization Letterhead header or print onto pre-printed official stationery.',
    'Fill in the applicant, CA addressee, and authorizing signatory particulars — preview updates live on the right.',
    'Download as PDF or editable Word (.docx), affix blue-ink signature and official organization rubber seal/stamp, and attach self-attested ID copies.',
  ],
  lawReferences: [
    'Information Technology Act, 2000 (Sections 35–42 — Certifying Authorities & Digital Signature Certificates)',
    'CCA Identity Verification Guidelines (eKYC & Organization / Government / Bank DSC Enrolment)',
    'Respective CA Certification Practice Statement (CPS) — (n)Code Solutions, Speed Sign, VSign (Verasys), XtraTrust & ProDigiSign',
  ],
  faqs: [
    {
      q: 'Should this authorization letter be printed on organization letterhead?',
      a: 'Yes. CCA guidelines require organization, corporate, bank, and government DSC letters to be printed on official letterhead with a blue-ink signature and round/office rubber seal. You can generate the Organization Letterhead right here or switch Letterhead Mode to No if using pre-printed stationery.',
    },
    {
      q: 'Can the applicant authorize themselves in a Government or Bank letter?',
      a: 'For regular Government/Bank applications, the letter must be signed by a senior Controlling Officer / Head of Office / HoD along with their Govt/Bank ID card. Only where no higher authority exists is the XtraTrust Self-Authorized Govt. format used.',
    },
    {
      q: 'Are KYC details required to match the eKYC account?',
      a: 'Yes. Applicant Name, Email ID, Mobile Number, and Authorizing Person details must match the eKYC / DSC enrolment account exactly for OTP, telephonic, and video verification.',
    },
  ],
};

export const DSC_AUTHORIZE_TEMPLATES: Record<string, DscTemplateConfig> = {
  // 1. Universal DSC Authorization Letter Builder
  'dsc-letter-pad': {
    fields: (firm) => [
      { key: 'caAddressee', label: 'Certifying Authority (To)', placeholder: 'The Certifying Authority / Authorised Registration Authority', defaultValue: '', section: 'client' },
      { key: 'caAddress', label: 'CA Office Address', type: 'textarea', placeholder: 'Enter Certifying Authority / RA office address', defaultValue: '', section: 'client' },
      { key: 'applicantName', label: 'Applicant Full Name', placeholder: 'Enter applicant full name', defaultValue: '', section: 'client' },
      { key: 'applicantPan', label: 'Applicant PAN / ID Number', placeholder: 'Enter 10-char PAN or Govt ID', defaultValue: '', section: 'specific' },
      { key: 'applicantDesig', label: 'Applicant Designation', placeholder: 'Proprietor / Partner / Director / Employee', defaultValue: '', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Active Mobile No.', placeholder: '10-digit active mobile number', defaultValue: '', section: 'specific' },
      { key: 'applicantEmail', label: 'Applicant Active Email ID', placeholder: 'applicant@example.com', defaultValue: '', section: 'specific' },
      { key: 'dscType', label: 'Certificate Class & Purpose', defaultValue: 'Class 3 Organization Digital Signature Certificate (Signing / Combo)', section: 'specific' },
      { key: 'authClause', label: 'Additional Authorization Clauses', type: 'textarea', defaultValue: 'This authorization shall remain in full force and effect until express written notice of revocation or modification is provided by us. I hereby certify that I have personally conducted physical verification of the applicant and confirm that all submitted documents are true and accurate.', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'LETTER OF AUTHORIZATION FOR DIGITAL SIGNATURE CERTIFICATE',
      subtitle: '(Organization Letterhead Format — For eKYC & DSC Issuance)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', b(v.caAddressee, 'The Certifying Authority / Registration Authority'), ...(v.caAddress ? v.caAddress.split('\n') : ['__________________________________________________'])],
      subject: `Authorization Letter for Applying for eKYC & Digital Signature Certificate (${b(v.dscType)})`,
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sir / Madam,' },
        {
          type: 'paragraph',
          text: `We hereby authorize Mr./Ms. ${b(v.applicantName)}, holding PAN / Identity Number ${b(v.applicantPan)}, working as ${b(v.applicantDesig)} at ${b(v.firmName)}, to act as the authorised signatory of our organization to apply for eKYC and obtain ${b(v.dscType)} on our behalf.`,
        },
        {
          type: 'table',
          headers: ['Applicant Name', 'PAN / ID No.', 'Designation', 'Active Email ID', 'Active Mobile No.'],
          rows: [[b(v.applicantName, '—'), b(v.applicantPan, '—'), b(v.applicantDesig, '—'), b(v.applicantEmail, '—'), b(v.applicantMobile, '—')]],
        },
        { type: 'paragraph', text: v.authClause },
      ],
      signatureBlock: {
        rightTitle: `For ${b(v.firmName)}`,
        rightLines: [
          '________________________________________',
          `${b(v.memberName, 'Authorised Signatory Name')} (${b(v.designation, 'Designation')})`,
          'Signature in Blue Ink with Organization Seal & Stamp',
        ],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 2. AB INFOTECH DSC PROVIDE LATTER.docx
  'ab-infotech-dsc-provide-letter': {
    fields: (firm) => [
      { key: 'providerTo', label: 'DSC Provider (To)', placeholder: 'Enter DSC Provider / Registration Authority Name & City', defaultValue: '', section: 'client' },
      { key: 'deptOrgName', label: 'Department / Organization Name', placeholder: 'Enter department or organization name', defaultValue: firm.firmName || '', section: 'client' },
      { key: 'applicantName', label: 'Officer / Applicant Name', placeholder: 'Enter applicant full name', defaultValue: '', section: 'client' },
      { key: 'dscCategory', label: 'DSC Type & Validity', type: 'select', options: ['Class 3 (2 Years) - Sign Only with Organization', 'Class 3 (2 Years) - Sign with Encrypt Organization', 'Class 3 (3 Years) - Sign Only with Organization', 'Class 3 (3 Years) - Sign with Encrypt Organization'], defaultValue: 'Class 3 (2 Years) - Sign with Encrypt Organization', section: 'specific' },
      { key: 'paymentMode', label: 'Payment Mode & Amount', placeholder: 'Cash / DD payable details & Amount (Rs.)', defaultValue: 'Cash / Demand Draft of Rs. __________', section: 'specific' },
      { key: 'tokenStatus', label: 'USB Token Type (FIPS 140-2 Level 2 CSP-2)', type: 'select', options: ['NEW FIPS Certified USB Token', 'EXISTING / OLD FIPS Certified USB Token'], defaultValue: 'NEW FIPS Certified USB Token', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Mobile No. (for OTP / Video)', placeholder: '10-digit mobile number', defaultValue: '', section: 'specific' },
      { key: 'applicantEmail', label: 'Applicant Email ID (for OTP / Video)', placeholder: 'applicant@example.com', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: {
      ...DEFAULT_GUIDE,
      why: 'Used by Departments, Offices, and Organizations submitting DSC requests and download/installation undertakings to a DSC Provider for Class 3 Organizational Digital Signature Certificates.',
    },
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'REQUEST LETTER & DOWNLOAD UNDERTAKING FOR DIGITAL SIGNATURE CERTIFICATE',
      subtitle: '(Print on Organization Letterhead or affix Full Address Rubber Stamp)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', b(v.providerTo, 'The DSC Provider / Authorised Registration Authority')],
      subject: `Request for Issuance & Assistance to Download ${v.dscCategory}`,
      paragraphs: [
        { type: 'paragraph', text: 'Respected Sir / Madam,' },
        {
          type: 'paragraph',
          text: `We require a ${v.dscCategory} for official use in our department/office (${b(v.deptOrgName || v.firmName)}) in the name of our Officer/Authorized Signatory, Mr./Ms. ${b(v.applicantName)}. All required documents—namely colour scanned copies of Government ID, PAN Card, Aadhaar Card / Office Address Proof, and Organization Letter of Authority duly stamped with our Office Rubber Seal—are enclosed herewith for processing the above Digital Signature Certificate.`,
        },
        {
          type: 'paragraph',
          text: `Payment Details: ${b(v.paymentMode)}. Kindly issue a formal receipt upon acknowledgment.`,
        },
        { type: 'heading', text: 'Undertaking for Assistance / Help to Download & Provide the Digital Signature Certificate' },
        {
          type: 'paragraph',
          text: `I, ${b(v.applicantName)}, do not have technical knowledge to upgrade and download my Digital Signature Certificate, so I require assistance/help from the DSC provider. Now I am hereby requesting and giving my formal undertaking to the DSC provider to download and provide my Digital Signature Certificate on a ${v.tokenStatus} as per Government Authority (CCA) guidelines.`,
        },
        { type: 'heading', text: 'Enclosures Checklist (Colour Scanned Soft Copies with Office Attestation)' },
        {
          type: 'bullet',
          items: [
            '1. Applicant PAN Card (Colour Copy)',
            '2. Applicant Aadhaar Card — Front & Back (Colour Copy)',
            '3. Applicant Government / Organization ID Card',
            '4. CA Letter of Authority duly signed & stamped',
            '5. Authorizing Authority / HoD Government ID Card',
          ],
        },
        {
          type: 'quote',
          text: `Important Verification Note: DSC will be processed upon receipt of all colour soft copies with required attestation. Applicant (${b(v.applicantMobile, '____________')} | ${b(v.applicantEmail, '__________________')}) must verify Email & Mobile via OTP received from the Certifying Authority and cooperate for telephonic and video verification (with all original documents ready to display during video KYC).`,
        },
      ],
      signatureBlock: {
        leftTitle: 'UNDERTAKING BY APPLICANT:',
        leftLines: [`Name: ${b(v.applicantName)}`, 'Signature: ______________________'],
        rightTitle: 'FOR DEPARTMENT / OFFICE:',
        rightLines: [`${b(v.memberName, 'Authorised Officer')} (${b(v.designation, 'Designation')})`, 'Office Rubber Stamp & Signature'],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 3. (n)code authority latter fr. govt org.docx
  'ncode-govt-authority-letter': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Applicant Full Name (Mr./Mrs.)', placeholder: 'Enter applicant full name', defaultValue: '', section: 'client' },
      { key: 'govtOrgName', label: 'Government Organization Name & City Pin Code', type: 'textarea', placeholder: 'Enter Govt. organization name, address & PIN code', defaultValue: [firm.firmName, firm.address].filter(Boolean).join(', '), section: 'client' },
      { key: 'applicantMobile', label: 'Applicant Active Mobile No.', placeholder: '10-digit active mobile number', defaultValue: '', section: 'specific' },
      { key: 'applicantEmail', label: 'Applicant Active Email Address', placeholder: 'applicant@gov.in', defaultValue: '', section: 'specific' },
      { key: 'certPurpose', label: 'Certificate Type', type: 'select', options: ['Class-3 Issuance of Digital Signature Certificate', 'Class-3 Renewal of Digital Signature Certificate'], defaultValue: 'Class-3 Issuance of Digital Signature Certificate', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'LETTER OF AUTHORITY',
      subtitle: '(To be printed on Organization Letterhead / Office Seal. To be signed by HRD / Authorized Signatory)',
      dateLine: `Dt.: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', '(n)Code Solutions, A Division of GNFC Limited,', '301 GNFC Info Tower, Bodakdev,', 'Ahmedabad – 380054.'],
      subject: 'APPLICANT VERIFICATION AS PER THE CCA GUIDELINES FOR THE PURPOSE OF DIGITAL SIGNATURE CERTIFICATE ISSUANCE',
      paragraphs: [
        { type: 'paragraph', text: 'Sir,' },
        {
          type: 'paragraph',
          text: `Herewith we are enclosing application forms of Mr./Mrs. ${b(v.applicantName)} for ${v.certPurpose} from (n)Code Solutions. We have gone through the CPS of (n)Code Solutions and we agree to abide by the same.`,
        },
        {
          type: 'paragraph',
          text: 'As a pre-requisite of the Identity Verification Guidelines by Controller of Certifying Authorities (CCA), we hereby certify that:',
        },
        {
          type: 'bullet',
          items: [
            `The applicant is working with ${b(v.govtOrgName || v.firmName, '__________________________________________________')}.`,
            'The applicant has been physically verified by me.',
            `His/Her individual mobile number is active: Mob. No. ${b(v.applicantMobile, '____________________')}.`,
            `His/Her active email address is: ${b(v.applicantEmail, '____________________________')}.`,
            'I am enclosing Government ID copy of the Authorized Signatory / Applicant.',
          ],
        },
        {
          type: 'quote',
          text: 'Note: Sign with organization stamp & seal only in blue ink and attach Government ID soft colour copy of the Authorised Signatory.',
        },
      ],
      signatureBlock: {
        rightTitle: 'AUTHORIZED SIGNATORY',
        rightLines: [
          `Name: ${b(v.memberName)}`,
          `Organization Name: ${b(v.firmName)}`,
          `Designation: ${b(v.designation)}`,
          `Mobile / Contact No.: ${b(v.firmPhone)}`,
          'Signature (Blue Ink) with Org. Stamp & Seal: ____________________',
        ],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 4. Authorization-letter.pdf ((n)Code GIFT City Authorized Signatory Letter — With Partner 1 & Another Partner + Dual Sign & Stamp on 1 Single Page)
  'ncode-authorized-signatory-letter': {
    fields: (firm) => [
      { key: 'employeeScope', label: 'Authorized Employee(s) / Partner(s) Scope', defaultValue: 'the authorized partner(s) / employee(s) of our organization', section: 'client' },
      { key: 'orgIdNumber', label: 'Partner 1 / Authorizing Person PAN / ID Card No.', placeholder: 'Enter PAN or Org ID card number', defaultValue: '', section: 'specific' },
      { key: 'officeTel', label: 'Office Telephone No.', placeholder: 'Enter office tel no.', defaultValue: '', section: 'specific' },
      { key: 'websiteRef', label: 'Website Reference (if any)', placeholder: 'Enter website URL (optional)', defaultValue: '', section: 'specific' },
      { key: 'partner2Name', label: 'Another Partner / Applicant Full Name', placeholder: 'Enter second partner full name', defaultValue: '', section: 'specific' },
      { key: 'partner2Desig', label: 'Another Partner Designation', placeholder: 'Partner / Designated Partner / Director', defaultValue: '', section: 'specific' },
      { key: 'partner2IdNumber', label: 'Another Partner PAN / ID Card No.', placeholder: 'Enter PAN or Org ID number', defaultValue: '', section: 'specific' },
      { key: 'partner2Phone', label: 'Another Partner Mobile No.', placeholder: '10-digit mobile number', defaultValue: '', section: 'specific' },
      { key: 'partner2Email', label: 'Another Partner Email ID', placeholder: 'partner@example.com', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: {
      ...DEFAULT_GUIDE,
      why: '(n)Code Solutions (GNFC / GIFT City) Authorized Signatory Letter formatted on a single A4 page with both Authorizing Partner (Partner 1) and Another Partner (Partner 2) details, along with dual signature and organization seal/stamp blocks.',
    },
    render: (v) => ({
      singlePage: true,
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZED SIGNATORY LETTER',
      subtitle: '((n)Code Solutions — Controlling Authority / Partners DSC Enrolment)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: [
        'To, (n)Code Solutions (A Division of GNFC Ltd.),',
        '14th Floor, Tower One, Road 5C, Zone 5, GIFT City, Gandhinagar – 382355, Gujarat, India.',
      ],
      paragraphs: [
        {
          type: 'paragraph',
          text: `We, Partners / Controlling Authority / Head of Office of ${b(v.firmName)}, have understood the requirements of eSign / DSC Enrolments under the provisions of Information Technology Act, 2000 and CCA Guidelines, and hereby authorize ${b(v.employeeScope)} in line with these requirements. Self-attested ID card / PAN / Proof of association copies are enclosed.`,
        },
        { type: 'heading', text: 'DETAILS OF AUTHORIZING PERSON & ANOTHER PARTNER' },
        {
          type: 'table',
          headers: ['Particulars', 'Partner 1 (Authorizing Signatory)', 'Partner 2 (Another Partner)'],
          rows: [
            ['Full Name', b(v.memberName), b(v.partner2Name)],
            ['Position / Designation', b(v.designation), b(v.partner2Desig)],
            ['PAN / Org ID Card No.', b(v.orgIdNumber), b(v.partner2IdNumber)],
            ['Mobile No.', b(v.firmPhone), b(v.partner2Phone)],
            ['Email ID', b(v.firmEmail), b(v.partner2Email)],
            ['Organization Name', b(v.firmName), b(v.firmName)],
            ['Office Address', b(v.firmAddress), `Tel: ${b(v.officeTel, '____________')}  |  Web: ${v.websiteRef || 'N/A'}`],
          ],
        },
        {
          type: 'quote',
          text: `ENCLOSED: Self-attested ID card / PAN / Partnership Deed proof of both Partner 1 & Partner 2 with organization seal. Place: ${b(v.place, '__________')} | Date: ${b(v.docDate, '____/____/________')}.`,
        },
      ],
      signatureBlock: {
        leftTitle: 'Another Partner Sign & Org Seal/Stamp',
        leftLines: [
          '[ Sign & Stamp Here ]',
          `Name: ${b(v.partner2Name)}`,
          `Designation: ${b(v.partner2Desig)}`,
        ],
        rightTitle: 'Authorizing Partner Sign & Org Seal/Stamp',
        rightLines: [
          '[ Sign & Stamp Here ]',
          `Name: ${b(v.memberName)}`,
          `Designation: ${b(v.designation)}`,
        ],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 5. Authorization letter SPEED SIGN.docx (with KYC Table)
  'speedsign-org-authorization-letter': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Applicant Name', placeholder: 'Enter applicant full name', defaultValue: '', section: 'client' },
      { key: 'applicantPan', label: 'Applicant PAN Number', placeholder: 'Enter 10-char PAN', defaultValue: '', section: 'specific' },
      { key: 'applicantDesig', label: 'Applicant Designation', placeholder: 'Director / Partner / Manager', defaultValue: '', section: 'specific' },
      { key: 'applicantEmail', label: 'Applicant Email ID (Same as KYC Account)', placeholder: 'applicant@example.com', defaultValue: '', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Mobile No. (Same as KYC Account)', placeholder: '10-digit mobile number', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER',
      subtitle: "[To be printed on the organization's official letterhead]",
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', 'Speed Sign Technologies Private Limited,', '25-C Industrial Area, Jhotwara,', 'Jaipur, Rajasthan – 302012.'],
      subject: 'Authorization Letter for Applying for eKYC and Digital Signature Certificate',
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sir/Madam,' },
        {
          type: 'paragraph',
          text: `We hereby authorize Mr./Ms. ${b(v.applicantName)}, holding PAN Number ${b(v.applicantPan)}, and working as ${b(v.applicantDesig)} at ${b(v.firmName)}, to act as the authorized signatory for our organization to apply for eKYC and Digital Signature Certificate on our behalf.`,
        },
        {
          type: 'paragraph',
          text: 'This authorization shall remain in effect until express written notice of revocation or modification is provided by us.',
        },
        {
          type: 'paragraph',
          text: 'I hereby certify that I have personally conducted the physical verification of the applicant and confirm that the information submitted by him/her is accurate to the best of my knowledge.',
        },
        { type: 'quote', text: '(Note - Below information should be same as used in KYC Account)' },
        {
          type: 'table',
          headers: ['Applicant Name', 'Email ID', 'Mobile No.'],
          rows: [[b(v.applicantName, '—'), b(v.applicantEmail, '—'), b(v.applicantMobile, '—')]],
        },
      ],
      signatureBlock: {
        rightTitle: 'Authorizing Person’s Signature with Organization Seal',
        rightLines: [`Name: ${b(v.memberName)}`, `Designation: ${b(v.designation)}`, `Date: ${b(v.docDate, '____/____/________')}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 5B. AUTHORIZED_SIGNATORY_LETTER.pdf (Speed Sign Single Applicant Format)
  'speedsign-single-applicant-letter': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Applicant Name', placeholder: 'Enter applicant full name', defaultValue: '', section: 'client' },
      { key: 'applicantPan', label: 'Applicant PAN Number', placeholder: 'Enter 10-char PAN', defaultValue: '', section: 'specific' },
      { key: 'applicantDesig', label: 'Applicant Designation', placeholder: 'Authorized Signatory / Partner / Director', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', 'Speed Sign Technologies Private limited', '25-C Industrial Area, Jhotwara', 'Jaipur Rajasthan 302012'],
      subject: 'Authorization Letter for Applying for eKYC and Digital Signature Certificate',
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sir/Madam,' },
        {
          type: 'paragraph',
          text: `We hereby authorize Mr./Ms. ${b(v.applicantName)}, holding PAN Number ${b(v.applicantPan)}, and working as ${b(v.applicantDesig)} at ${b(v.firmName)}, to act as the authorized signatory for our organization to apply for eKYC and Digital Signature Certificate on our behalf.`,
        },
        {
          type: 'paragraph',
          text: 'This authorization shall remain in effect until express written notice of revocation or modification is provided by us.',
        },
        {
          type: 'paragraph',
          text: 'I hereby certify that I have personally conducted the physical verification of the applicant and confirm that the information submitted by him/her is accurate to the best of my knowledge.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Authorizing Person’s Signature with Organization Seal',
        rightLines: [`Name: ${b(v.memberName)}`, `Designation: ${b(v.designation)}`, `Date: ${b(v.docDate, '____/____/________')}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 6. AUTHORIZED_SIGNATORY_LETTER_FOR_GOVT_USER.pdf
  'speedsign-govt-signatory-letter': {
    fields: (firm) => [
      { key: 'orgIdNumber', label: 'Organization Identity Card Number', placeholder: 'Enter Govt. ID card number', defaultValue: '', section: 'specific' },
      { key: 'officeTel', label: 'Office Tel No.', placeholder: 'Enter office telephone number', defaultValue: '', section: 'specific' },
      { key: 'websiteRef', label: 'Website Reference (Optional)', placeholder: 'Enter official website URL (optional)', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZED SIGNATORY LETTER TO CA FOR eSign/DSC',
      subtitle: '(APPLICABLE TO ALL CENTRAL/STATE GOVT EMPLOYEES, STATUTORY BODIES, PSUs & OTHER GOVT ORGANIZATIONS)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', 'Speed Sign Technologies Private Limited,', '25-C Industrial Area, Jhotwara,', 'Jaipur, Rajasthan – 302012.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, ${b(v.memberName)}, Controlling / Administrative Authority / Head of Office / Head of Department (HoD) of the Organization ${b(v.firmName)}, have understood the requirements of eSign/DSC enrolments under provisions of the Information Technology Act, and will authorize the employees in line with these requirements. I have enclosed my ID card / identity letter issued by the organization / Proof of association with the organization.`,
        },
        {
          type: 'table',
          headers: ['Field', 'Particulars'],
          rows: [
            ['Full Name', b(v.memberName)],
            ['Organization Name', b(v.firmName)],
            ['Position / Designation', b(v.designation)],
            ['Organization Identity Card Number', b(v.orgIdNumber)],
            ['Office Address', b(v.firmAddress)],
            ['Office Tel No.', b(v.officeTel)],
            ['Mobile No. (Optional)', v.firmPhone || '—'],
            ['Website Reference of my information', v.websiteRef || '—'],
            ['Date', b(v.docDate, '____/____/________')],
          ],
        },
        {
          type: 'quote',
          text: 'Enclosed: ID card of Authorized signatory / identity letter issued by the organization / Proof of individual association with the organization.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature (Seal & Stamp)',
        rightLines: [`${b(v.memberName)}`, `${b(v.designation)}`, `${b(v.firmName)}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 7. revocation_form.pdf (Speed Sign CA)
  'speedsign-revocation-form': {
    fields: (firm) => [
      { key: 'applicationId', label: 'Application ID', placeholder: 'Enter DSC Application ID', defaultValue: '', section: 'client' },
      { key: 'applicantName', label: 'Applicant Name (as per Certificate)', placeholder: 'Enter applicant name as on DSC', defaultValue: '', section: 'client' },
      { key: 'serialNo', label: 'Serial No. of Certificate', placeholder: 'Enter DSC serial number', defaultValue: '', section: 'specific' },
      { key: 'revocationDateTime', label: 'Revocation Date & Time', placeholder: 'DD/MM/YYYY HH:MM', defaultValue: '', section: 'specific' },
      { key: 'certClass', label: 'Certificate Class', type: 'select', options: ['Class 3', 'Class 2', 'Document Signer', 'Code Signer', 'SSL'], defaultValue: 'Class 3', section: 'specific' },
      { key: 'certCategory', label: 'Certificate Type', type: 'select', options: ['Only Signing', 'Only Encryption', 'Combo'], defaultValue: 'Combo', section: 'specific' },
      { key: 'reason', label: 'Reason for Revocation', type: 'select', options: ['Private Key Compromise', 'Information in the Certificate has Changed', 'Death / Insolvency of the Subscriber', 'Dissolution / Winding up of the Company', 'Other (Please Specify)'], defaultValue: 'Information in the Certificate has Changed', section: 'specific' },
      { key: 'otherReason', label: 'Other Reason Details (if applicable)', placeholder: 'Specify reason if Other', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => {
      const ck = (opt: string, cur: string) => `${cur === opt ? '[X]' : '[ ]'} ${opt}`;
      return {
        letterhead: buildLetterhead(v),
        title: 'REVOCATION FORM',
        subtitle: 'SPEED SIGN TECHNOLOGIES PRIVATE LIMITED — A CERTIFYING AUTHORITY',
        dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
        addresseeLines: ['To,', 'Speed Sign Technologies Private Limited,', '25-C Industrial Area, Jhotwara, Jaipur – 302012', 'Website: speedsignca.com  |  Contact: +91 9828388688  |  Email: revoke@speedsignca.com'],
        subject: `Request for Revocation of DSC — Application ID: ${b(v.applicationId, '______________')}`,
        paragraphs: [
          {
            type: 'table',
            headers: ['Field', 'Particulars / Selection'],
            rows: [
              ['APPLICATION ID', b(v.applicationId)],
              ['APPLICANT NAME (as per Certificate)', b(v.applicantName)],
              ['CERTIFICATE CLASS', ['Class 2', 'Class 3', 'Document Signer', 'Code Signer', 'SSL'].map((o) => ck(o, v.certClass)).join('   ')],
              ['CERTIFICATE TYPE', ['Only Signing', 'Only Encryption', 'Combo'].map((o) => ck(o, v.certCategory)).join('   ')],
              ['REASON FOR REVOCATION', ['Private Key Compromise', 'Information in the Certificate has Changed', 'Death / Insolvency of the Subscriber', 'Dissolution / Winding up of the Company', `Other (Please Specify)${v.reason.startsWith('Other') && v.otherReason ? `: ${v.otherReason}` : ''}`].map((o, idx) => ck(idx === 4 ? 'Other (Please Specify)' : o, v.reason).replace(idx === 4 ? 'Other (Please Specify)' : '', o)).join('  |  ')],
              ['SERIAL NO. OF CERTIFICATE', b(v.serialNo)],
              ['REVOCATION DATE & TIME', b(v.revocationDateTime)],
            ],
          },
          {
            type: 'paragraph',
            text: 'I/We hereby request Speed Sign Technologies Private Limited to immediately revoke the Digital Signature Certificate bearing the above Application ID and Serial Number in accordance with the Certification Practice Statement (CPS).',
          },
        ],
        signatureBlock: {
          rightTitle: 'Signature of Certificate Holder / Authorised Signatory',
          rightLines: [`Name: ${b(v.memberName)}`, `Designation: ${b(v.designation)}`, 'Stamp & Seal (for Organization DSC)'],
          place: b(v.place, '____________'),
          date: b(v.docDate, '____/____/________'),
        },
      };
    },
  },

  // 8. Authorized-Signatory-Letter.pdf (VSign CA Organization)
  'vsign-org-authorized-signatory': {
    fields: (firm) => [
      { key: 'orgIdNumber', label: 'Organization Identity Card Number', placeholder: 'Enter organization ID number', defaultValue: '', section: 'specific' },
      { key: 'officeTel', label: 'Office Tel No.', placeholder: 'Enter office telephone number', defaultValue: '', section: 'specific' },
      { key: 'applicantName', label: 'Employee / Applicant Name', placeholder: 'Enter applicant full name', defaultValue: '', section: 'client' },
      { key: 'applicantEmail', label: 'Applicant Email ID', placeholder: 'applicant@example.com', defaultValue: '', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Mobile No.', placeholder: '10-digit mobile number', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZED SIGNATORY LETTER TO CA FOR e-Sign/DSC',
      subtitle: '(To be submitted to CA by Authorized Signatory)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', 'VSign CA,', '2nd Floor, Bhavna Building, V.S. Marg,', 'Prabhadevi, Mumbai – 400025.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, Controlling Authorized person of ${b(v.firmName)}, have understood the requirements of e-Sign/DSC enrolments under provisions of Information Technology Act, and will authorize the employees in line with those requirements. I have enclosed my ID card / identity letter issued by the organization / Proof of association with the organization.`,
        },
        { type: 'quote', text: '(Note - Below information should be same as used in KYC Account)' },
        {
          type: 'table',
          headers: ['Applicant Name', 'Email ID', 'Mobile no.'],
          rows: [[b(v.applicantName, '—'), b(v.applicantEmail, '—'), b(v.applicantMobile, '—')]],
        },
        {
          type: 'table',
          headers: ['Authorized Person Particulars', 'Details'],
          rows: [
            ['Authorized Person Name', b(v.memberName)],
            ['Organization Name', b(v.firmName)],
            ['Position / Designation', b(v.designation)],
            ['Organization Identity Card Number', b(v.orgIdNumber)],
            ['Office Address', b(v.firmAddress)],
            ['Office Tel No.', b(v.officeTel)],
            ['Mobile No.', b(v.firmPhone)],
            ['Email ID', b(v.firmEmail)],
          ],
        },
        {
          type: 'quote',
          text: 'Enclosed: ID card of Authorized signatory / identity letter issued by the organization / Proof of individuals’ association with organization.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature (Seal & Stamp)',
        rightLines: [`${b(v.memberName)}`, `${b(v.designation)}`, `Date: ${b(v.docDate, '____/____/________')}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 9. Government-Authorized-Signatory-Letter.pdf (VSign CA)
  'vsign-govt-authorized-signatory': {
    fields: (firm) => [
      { key: 'orgIdNumber', label: 'Govt. / Organization Identity Card Number', placeholder: 'Enter Govt. ID card number', defaultValue: '', section: 'specific' },
      { key: 'officeTel', label: 'Office Tel No.', placeholder: 'Enter office telephone number', defaultValue: '', section: 'specific' },
      { key: 'applicantName', label: 'Applicant Government Employee Name', placeholder: 'Enter employee full name', defaultValue: '', section: 'client' },
      { key: 'applicantEmail', label: 'Applicant Govt. Email ID', placeholder: 'applicant@gov.in', defaultValue: '', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Mobile No.', placeholder: '10-digit mobile number', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'GOVERNMENT AUTHORIZED SIGNATORY LETTER TO CA FOR e-Sign/DSC',
      subtitle: '(To be submitted to CA by Authorized Signatory)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', 'VSign CA,', '2nd Floor, Bhavna Building, V.S. Marg,', 'Prabhadevi, Mumbai – 400025.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, Controlling / Administrative Authority / Head of Office / Head of Department (HoD) of ${b(v.firmName)}, have understood the requirements of eSign/DSC enrolments under provisions of Information Technology Act, and will authorize the employees in line with these requirements. I have enclosed my ID card / identity letter issued by the organization / Proof of association with the organization.`,
        },
        { type: 'quote', text: '(Note - Below information should be same as used in KYC Account)' },
        {
          type: 'table',
          headers: ['Applicant Name', 'Email ID', 'Mobile no.'],
          rows: [[b(v.applicantName, '—'), b(v.applicantEmail, '—'), b(v.applicantMobile, '—')]],
        },
        {
          type: 'table',
          headers: ['Authorized Person Particulars', 'Details'],
          rows: [
            ['Authorized Person Name', b(v.memberName)],
            ['Organization Name', b(v.firmName)],
            ['Position / Designation', b(v.designation)],
            ['Organization Identity Card Number', b(v.orgIdNumber)],
            ['Office Address', b(v.firmAddress)],
            ['Office Tel No.', b(v.officeTel)],
            ['Mobile No.', b(v.firmPhone)],
            ['Email ID', b(v.firmEmail)],
          ],
        },
        {
          type: 'quote',
          text: 'Enclosed: ID card of Authorized signatory / identity letter issued by the organization / Proof of individuals association with organization.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature (Seal & Stamp)',
        rightLines: [`${b(v.memberName)}`, `${b(v.designation)}`, `Date: ${b(v.docDate, '____/____/________')}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 10. Bank-Authorized-Signatory-Letter.pdf (VSign CA)
  'vsign-bank-authorized-signatory': {
    fields: (firm) => [
      { key: 'orgIdNumber', label: 'Bank Employee / Identity Card Number', placeholder: 'Enter bank employee ID / PF number', defaultValue: '', section: 'specific' },
      { key: 'officeTel', label: 'Branch Office Tel No.', placeholder: 'Enter branch telephone number', defaultValue: '', section: 'specific' },
      { key: 'applicantName', label: 'Bank Employee Applicant Name', placeholder: 'Enter applicant full name', defaultValue: '', section: 'client' },
      { key: 'applicantEmail', label: 'Applicant Bank Email ID', placeholder: 'applicant@bank.in', defaultValue: '', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Mobile No.', placeholder: '10-digit mobile number', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'BANK AUTHORIZED SIGNATORY LETTER TO CA FOR e-Sign/DSC',
      subtitle: '(To be submitted to CA by Authorized Signatory)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', 'VSign CA,', '2nd Floor, Bhavna Building, V.S. Marg,', 'Prabhadevi, Mumbai – 400025.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, Controlling / Branch Manager / Head of Office / Head of Department (HoD) of ${b(v.firmName)}, have understood the requirements of eSign/DSC enrolments under provisions of Information Technology Act, and will authorize the employees mentioned here in line with those requirements. I have enclosed my ID card / identity letter issued by the organization / Proof of association with the organization.`,
        },
        { type: 'quote', text: '(Note - Below information should be same as used in KYC Account)' },
        {
          type: 'table',
          headers: ['Applicant Name', 'Email ID', 'Mobile no.'],
          rows: [[b(v.applicantName, '—'), b(v.applicantEmail, '—'), b(v.applicantMobile, '—')]],
        },
        {
          type: 'table',
          headers: ['Authorized Person Particulars', 'Details'],
          rows: [
            ['Authorized Person Name', b(v.memberName)],
            ['Organization Name', b(v.firmName)],
            ['Position / Designation', b(v.designation)],
            ['Organization Identity Card Number', b(v.orgIdNumber)],
            ['Office Address', b(v.firmAddress)],
            ['Office Tel No.', b(v.officeTel)],
            ['Mobile No.', b(v.firmPhone)],
            ['Email ID', b(v.firmEmail)],
          ],
        },
        {
          type: 'quote',
          text: 'Enclosed: ID card of Authorized signatory / identity letter issued by the organization / Proof of individuals association with organization.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature (Seal & Stamp)',
        rightLines: [`${b(v.memberName)}`, `${b(v.designation)}`, `Date: ${b(v.docDate, '____/____/________')}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 11. id-proof-letter.docx (VSign CA Organization Identity Proof Letter)
  'vsign-id-proof-letter': {
    fields: (firm) => [
      { key: 'employeeName', label: 'Name of the Employee (Applicant)', placeholder: 'Enter employee full name', defaultValue: '', section: 'client' },
      { key: 'employeeDesig', label: 'Designation of the Employee', placeholder: 'Enter employee designation', defaultValue: '', section: 'client' },
      { key: 'employeeId', label: 'Employee ID / Identity Details', placeholder: 'Enter Employee ID number', defaultValue: '', section: 'specific' },
      { key: 'employeeDept', label: 'Department of the Employee', placeholder: 'Enter department name', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'IDENTITY PROOF ISSUED BY ORGANIZATION',
      subtitle: '(To be printed on Organization Letterhead with duly Sign and Stamp by the authorized person)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', 'VSign CA,', '2nd Floor, Bhavna Building, V.S. Marg,', 'Prabhadevi, Mumbai – 400025.'],
      paragraphs: [
        {
          type: 'table',
          headers: ['Particulars of Employee (Applicant)', 'Details', 'Photo & Specimen Signature Box'],
          rows: [
            ['Name of the Employee (Applicant)', b(v.employeeName), '[ Affix Passport Size Employee Photo ]'],
            ['Designation of the Employee (Applicant)', b(v.employeeDesig), '(Cross-Sign & Stamp over Photo)'],
            ['Identity Details (Employee ID)', b(v.employeeId), '___________________________'],
            ['Department of the Employee (Applicant)', b(v.employeeDept), '(Signature of the Employee)'],
          ],
        },
        {
          type: 'paragraph',
          text: 'I hereby certify the identity of the above individual and issue this letter to him/her on behalf of the organization.',
        },
        {
          type: 'quote',
          text: 'Note: On the ID proof letter, the applicant cannot authorize himself/herself. This letter must be signed by a senior / authorizing officer with organization seal and cross-attestation over the employee photograph.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Sign and Seal of the Issuer',
        rightLines: [
          `Name of the Issuer: ${b(v.memberName)}`,
          `Designation of the Issuer: ${b(v.designation)}`,
          `Mobile Number: ${b(v.firmPhone)}`,
        ],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 12. board-resolution-template.docx (VSign / Verasys)
  'vsign-board-resolution-dsc': {
    fields: (firm) => [
      { key: 'meetingDate', label: 'Date of Board Meeting', placeholder: 'DD/MM/YYYY', defaultValue: '', section: 'client' },
      { key: 'meetingAddress', label: 'Place / Registered Office of Meeting', placeholder: 'Enter meeting / registered office address', defaultValue: firm.address || '', section: 'client' },
      { key: 'authorizedPerson', label: 'Authorized Person (Mr./Ms.)', placeholder: 'Enter authorized person full name', defaultValue: '', section: 'specific' },
      { key: 'caRecipient', label: 'Furnished To (Certifying Authority)', defaultValue: 'Verasys Technologies Pvt. Limited (VSign CA)', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'BOARD RESOLUTION (CERTIFIED TRUE COPY)',
      subtitle: '(To be printed on organization letterhead)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${b(v.firmName, '____________________________').toUpperCase()} HELD ON ${b(v.meetingDate, '____/____/________')} AT ${b(v.meetingAddress)}.`,
        },
        {
          type: 'resolved',
          prefix: 'RESOLVED THAT',
          text: `the Company has decided to authorize Mr./Ms. ${b(v.authorizedPerson)}, who is hereby authorized to sign and submit all the necessary papers, letters, forms, etc., to be submitted by the Company in connection with authorizing any of the personnel of the Company (applicant) to procure Digital Signature Certificate (DSC). The acts done and documents shall be binding on the Company until the same is withdrawn by giving written notice thereof.`,
        },
        {
          type: 'table',
          headers: ['Specimen Signatures of Authorised Signatory', 'Name & Designation'],
          rows: [['(Signature) __________________________________', b(v.authorizedPerson)]],
        },
        {
          type: 'resolved',
          prefix: 'RESOLVED FURTHER THAT',
          text: `a copy of the above resolution duly certified as true by designated director / authorised signatory of the Company be furnished to ${b(v.caRecipient)} and such other parties as may be required from time to time in connection with the above matter.`,
        },
      ],
      signatureBlock: {
        rightTitle: `For the Organization (${b(v.firmName)})`,
        rightLines: ['(Seal & Signature)', `Name: ${b(v.memberName)}`, `Designation: ${b(v.designation)}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 13. revocation-form.pdf (VSign CA)
  'vsign-revocation-form': {
    fields: (firm) => [
      { key: 'applicationId', label: 'Application ID', placeholder: 'Enter DSC Application ID', defaultValue: '', section: 'client' },
      { key: 'applicantName', label: 'Applicant Name (As per Certificate)', placeholder: 'Enter applicant name as per certificate', defaultValue: '', section: 'client' },
      { key: 'serialNo', label: 'Serial No. of Certificate', placeholder: 'Enter certificate serial number', defaultValue: '', section: 'specific' },
      { key: 'revocationDateTime', label: 'Revocation Date & Time', placeholder: 'DD/MM/YYYY HH:MM', defaultValue: '', section: 'specific' },
      { key: 'certClass', label: 'Certificate Class', type: 'select', options: ['Class 3', 'Class 2', 'Document Signer', 'Code Signer', 'SSL'], defaultValue: 'Class 3', section: 'specific' },
      { key: 'certType', label: 'Certificate Type', type: 'select', options: ['Only Signing', 'Certificate Type (Encryption / Combo)'], defaultValue: 'Only Signing', section: 'specific' },
      { key: 'reason', label: 'Reason for Revocation', type: 'select', options: ['Private Key Compromise', 'Information in the Certificate has Changed', 'Death / Insolvency of the Subscriber', 'Dissolution / Winding up of the Company', 'Other (Please Specify)'], defaultValue: 'Private Key Compromise', section: 'specific' },
      { key: 'otherNote', label: 'Specification (if Other)', placeholder: 'Enter reason if Other', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => {
      const ck = (opt: string, cur: string) => `${cur === opt ? '[X]' : '[ ]'} ${opt}`;
      return {
        letterhead: buildLetterhead(v),
        title: 'DIGITAL SIGNATURE CERTIFICATE REVOCATION REQUEST FORM',
        subtitle: 'Certifying Authority: VERASYS TECHNOLOGIES PRIVATE LIMITED (VSign CA)',
        dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
        addresseeLines: [
          'To,',
          'Verasys Technologies Private Limited,',
          '2nd Floor, Bhavna Building, V.S. Marg, Prabhadevi, Mumbai – 400025',
          'Website: www.vsign.in  |  Contact: 91 22 43156000  |  Email: info@vsign.in',
        ],
        subject: `DSC Revocation Request — Application ID: ${b(v.applicationId, '______________')}`,
        paragraphs: [
          {
            type: 'table',
            headers: ['Revocation Request Field', 'Submitted Details / Selection'],
            rows: [
              ['Application ID', b(v.applicationId)],
              ['Applicant Name (As per Certificate)', b(v.applicantName)],
              ['Certificate Class', ['Class 2', 'Class 3', 'Document Signer', 'Code Signer', 'SSL'].map((o) => ck(o, v.certClass)).join('   ')],
              ['Certificate Type', ['Only Signing', 'Certificate Type (Encryption / Combo)'].map((o) => ck(o, v.certType)).join('   ')],
              ['Reason for Revocation', ['Private Key Compromise', 'Information in the Certificate has Changed', 'Death / Insolvency of the Subscriber', 'Dissolution / Winding up of the Company', `Other (Please Specify)${v.reason.startsWith('Other') && v.otherNote ? `: ${v.otherNote}` : ''}`].map((o, idx) => ck(idx === 4 ? 'Other (Please Specify)' : o, v.reason).replace(idx === 4 ? 'Other (Please Specify)' : '', o)).join('  |  ')],
              ['Serial No. of Certificate', b(v.serialNo)],
              ['Revocation Date & Time', b(v.revocationDateTime)],
            ],
          },
          {
            type: 'paragraph',
            text: 'I/We request Verasys Technologies Private Limited to revoke the above-mentioned Digital Signature Certificate immediately upon verification.',
          },
        ],
        signatureBlock: {
          rightTitle: 'Signature of Certificate Holder / Authorised Signatory',
          rightLines: [`Name: ${b(v.memberName)}`, `Designation: ${b(v.designation)}`, 'Organization Seal & Stamp'],
          place: b(v.place, '____________'),
          date: b(v.docDate, '____/____/________'),
        },
      };
    },
  },

  // 14. Authorization_letter_formt_for_corporte_and_proprietor_draft.docx (XtraTrust)
  'xtratrust-corporate-authorization': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Authorized Applicant Name', placeholder: 'Enter authorized applicant name', defaultValue: '', section: 'client' },
      { key: 'idDetails', label: 'Director / Partner / Signatory Govt. ID Card Details', placeholder: 'PAN / Govt-issued ID with signature', defaultValue: '', section: 'specific' },
      { key: 'websiteRef', label: 'Company Website (if any)', placeholder: 'Enter company website (optional)', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER FOR APPLYING DIGITAL SIGNATURE CERTIFICATE (CORPORATE / PROPRIETOR)',
      subtitle: '(To be printed on Organization Letterhead along with Seal and Signed by the Authorised Signatory)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', 'XtraTrust Digisign Pvt. Ltd.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I hereby authorize ${b(v.applicantName)} to apply for Digital Signature Certificate on behalf of our organization ${b(v.firmName)}.`,
        },
        {
          type: 'paragraph',
          text: 'I have understood & accepted the requirements of eSign / DSC issuance under provisions of the Information Technology Act, and have acted in line with these requirements. I have enclosed my ID card / identity letter issued by the organization as a Proof of association with the organization.',
        },
        {
          type: 'table',
          headers: ['Particulars', 'Details'],
          rows: [
            ['Authorization Note', 'Authorised Signatory is authorised to perform all the work here on behalf of this company/firm.'],
            ['Name of Director / Partner / Authorized Signatory', b(v.memberName)],
            ['Designation', b(v.designation)],
            ['Identity Details (Govt. ID Card with Signature)', b(v.idDetails)],
            ['Organization Contact Number', b(v.firmPhone)],
            ['Place', b(v.place)],
            ['Website (if any)', v.websiteRef || 'N/A'],
          ],
        },
        {
          type: 'quote',
          text: 'XtraTip: Enclosed — ID card of Authorized signatory / identity letter issued by the organization as a proof of individual’s association with Organisation.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature (Seal & Stamp)',
        rightLines: [`${b(v.memberName)} (${b(v.designation)})`, `Date: ${b(v.docDate, '____/____/________')}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 15. Authorization_letter_Government_draft.docx (XtraTrust)
  'xtratrust-govt-authorization': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Authorized Officer / Employee Name', placeholder: 'Enter authorized officer name', defaultValue: '', section: 'client' },
      { key: 'deptName', label: 'Government Department Name', placeholder: 'Enter government department name', defaultValue: firm.firmName || '', section: 'client' },
      { key: 'govtIdNumber', label: 'Govt. Identity Card Number (with Signature)', placeholder: 'Enter Govt. ID card number', defaultValue: '', section: 'specific' },
      { key: 'officeTel', label: 'Office Tel No.', placeholder: 'Enter office telephone number', defaultValue: '', section: 'specific' },
      { key: 'websiteRef', label: 'Website Reference (Optional)', placeholder: 'Enter department website (optional)', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER FOR APPLYING DIGITAL SIGNATURE CERTIFICATE (GOVERNMENT)',
      subtitle: '(To be printed on Organization Letterhead along with Seal and Signed by the Authorised Signatory)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', 'XtraTrust Digisign Pvt. Ltd.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I hereby authorize ${b(v.applicantName)} to apply for Digital Signature Certificate on behalf of our Government Department ${b(v.deptName || v.firmName)}.`,
        },
        {
          type: 'paragraph',
          text: 'I have understood & accepted the requirements of eSign / DSC issuance under provisions of the Information Technology Act, and have acted in line with these requirements. I have enclosed my ID card / identity letter issued by the organization as a Proof of association with the organization.',
        },
        {
          type: 'table',
          headers: ['Particulars', 'Details'],
          rows: [
            ['Full Name', b(v.memberName)],
            ['Department Name', b(v.deptName || v.firmName)],
            ['Designation', b(v.designation)],
            ['Govt. Identity Card Number (with Signature)', b(v.govtIdNumber)],
            ['Office Address', b(v.firmAddress)],
            ['Office Tel No.', b(v.officeTel)],
            ['Mobile No. (Optional)', v.firmPhone || '—'],
            ['Website Reference (if any)', v.websiteRef || '—'],
          ],
        },
        {
          type: 'quote',
          text: 'XtraTip: Enclosed — ID card of Authorized signatory / identity letter issued by the Government as a Proof of individual’s association with Department.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature (Seal & Stamp)',
        rightLines: [`${b(v.memberName)} (${b(v.designation)})`, `Date: ${b(v.docDate, '____/____/________')}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 16. Authorization_letter_Self_Govt.docx (XtraTrust)
  'xtratrust-self-govt-authorization': {
    fields: (firm) => [
      { key: 'selfApplicantName', label: 'Self-Authorizing Officer Name', placeholder: 'Enter officer full name', defaultValue: firm.memberName || '', section: 'client' },
      { key: 'govtIdNumber', label: 'Government Identity Details / Card No.', placeholder: 'Enter Govt. ID card number', defaultValue: '', section: 'specific' },
      { key: 'websiteRef', label: 'Department Website (if any)', placeholder: 'Enter department website (optional)', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'SELF-AUTHORIZATION LETTER FOR APPLYING DSC (GOVERNMENT ORGANIZATION)',
      subtitle: '(To be printed on Organization Letterhead along with Seal and Signed by the Authorised Signatory)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: ['To,', 'XtraTrust Digisign Pvt. Ltd.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I hereby authorize ${b(v.selfApplicantName || v.memberName)} to apply for Digital Signature Certificate on behalf of our Government Organization ${b(v.firmName)}.`,
        },
        {
          type: 'paragraph',
          text: 'I have understood & accepted the requirements of eSign / DSC issuance under provisions of the Information Technology Act, and have acted in line with these requirements. I have enclosed my ID card / identity letter issued by the organization as a Proof of association with the organization.',
        },
        {
          type: 'paragraph',
          text: 'I hereby declare that there is no higher authority above me.',
        },
        {
          type: 'table',
          headers: ['Particulars', 'Details'],
          rows: [
            ['Name of the Authorizing Person', b(v.memberName || v.selfApplicantName)],
            ['Designation', b(v.designation)],
            ['Identity Details', b(v.govtIdNumber)],
            ['Place', b(v.place)],
            ['Website (if any)', v.websiteRef || 'N/A'],
          ],
        },
        {
          type: 'quote',
          text: 'XtraTip: Enclosed — ID card of Authorized signatory / identity letter issued by the Government as a proof of individual’s association with Organisation.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature (Seal & Stamp)',
        rightLines: [`${b(v.memberName || v.selfApplicantName)} (${b(v.designation)})`, `Date: ${b(v.docDate, '____/____/________')}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 17. Authorization-Letter-for-Org-DSC.doc (ProDigiSign)
  'prodigisign-org-authorization': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Applicant Name (Mr./Ms.)', placeholder: 'Enter applicant full name', defaultValue: '', section: 'client' },
      { key: 'applicantPan', label: 'Applicant PAN Number', placeholder: 'Enter 10-char PAN', defaultValue: '', section: 'specific' },
      { key: 'applicantDesig', label: 'Applicant Designation', placeholder: 'Enter applicant designation', defaultValue: '', section: 'specific' },
      { key: 'authorizingIdNo', label: 'Authorizing Person Identity Number (Attached)', placeholder: 'Enter PAN / Org ID number', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER FOR ORGANIZATION DSC',
      subtitle: '(TO BE PRINTED ON THE ORGANISATION LETTERHEAD)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: [
        'To,',
        'Professional Digisign Private Limited,',
        'Office No. 238, F P 493, Patil Plaza,',
        'Mitra Mandal Chauk, Pune, Maharashtra – 411009.',
      ],
      subject: 'Authorization letter for applying of eKYC and Digital Signature Certificate',
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sir / Madam,' },
        {
          type: 'paragraph',
          text: `We hereby authorise Mr./Ms. ${b(v.applicantName)} with PAN Number ${b(v.applicantPan)}, working as ${b(v.applicantDesig)} at ${b(v.firmName)}, as authorised signatory of the organisation to apply for eKYC and Digital Signature Certificate on behalf of the organisation.`,
        },
        {
          type: 'paragraph',
          text: 'This authorisation shall remain in full force and effect until express written notice of revocation or modification is served by us.',
        },
        {
          type: 'paragraph',
          text: 'I certify the physical verification of the applicant and confirm that the information submitted by him/her is correct to the best of my knowledge.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Authorizing Person’s Signature with Seal of Organisation',
        rightLines: [
          `Name: ${b(v.memberName)}`,
          `Designation: ${b(v.designation)}`,
          `Identity Number (attached with letter): ${b(v.authorizingIdNo)}`,
        ],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 18. Authority-letter-if-person-Government.doc (ProDigiSign)
  'prodigisign-govt-authorization': {
    fields: (firm) => [
      { key: 'deptName', label: 'Department Name', placeholder: 'Enter department name', defaultValue: '', section: 'client' },
      { key: 'applicantName', label: 'Applicant Employee Name', placeholder: 'Enter applicant full name', defaultValue: '', section: 'client' },
      { key: 'applicantDesig', label: 'Applicant Designation', placeholder: 'Enter applicant designation', defaultValue: '', section: 'specific' },
      { key: 'empCode', label: 'Employee Code / Employee ID No.', placeholder: 'Enter Employee Code / ID', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER BY GOVT. ORGANIZATION',
      subtitle: '(TO BE PRINTED ON THE LETTERHEAD ONLY)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: [
        'To,',
        'Professional Digisign Private Limited,',
        'Office No. 238, F P 493, Patil Plaza,',
        'Mitra Mandal Chauk, Pune, Maharashtra – 411009.',
      ],
      subject: 'Authorization for obtaining E-KYC & Digital Signature Certificate',
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sir(s) / Madam(s):' },
        {
          type: 'paragraph',
          text: 'With reference to the subject, the following Employee(s) have applied for E-KYC & Digital Signature Certificate; the details are as under:',
        },
        {
          type: 'bullet',
          items: [
            `Organization Name: ${b(v.firmName)}`,
            `Department Name: ${b(v.deptName)}`,
            `Organization Address: ${b(v.firmAddress)}`,
          ],
        },
        {
          type: 'table',
          headers: ['Applicant Name', 'Designation', 'Employee Code / Employee ID No.'],
          rows: [[b(v.applicantName, '—'), b(v.applicantDesig, '—'), b(v.empCode, '—')]],
        },
        {
          type: 'paragraph',
          text: 'We declare that the above employee(s) are alive and are authorized signatories of the Organization. They are authorized to approve signatures of other employees in our department and Organization. The above information submitted is correct as per my knowledge.',
        },
      ],
      signatureBlock: {
        rightTitle: 'For the Organization — Signature with Seal of Org/Dept.',
        rightLines: [
          `Authorizing Person Name: ${b(v.memberName)}`,
          `Designation: ${b(v.designation)}`,
          `Mobile No.: ${b(v.firmPhone)}`,
        ],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 19. Board-of-resolution-if-applicant-Employee.doc (ProDigiSign)
  'prodigisign-board-resolution': {
    fields: (firm) => [
      { key: 'meetingDate', label: 'Board Meeting Date', placeholder: 'DD/MM/YYYY', defaultValue: '', section: 'client' },
      { key: 'meetingAddress', label: 'Board Meeting Address', placeholder: 'Enter meeting address', defaultValue: firm.address || '', section: 'client' },
      { key: 'authorizedPerson', label: 'Authorized Person (Mr./Ms.)', placeholder: 'Enter authorized person full name', defaultValue: '', section: 'specific' },
      { key: 'authorizedDesig', label: 'Authorized Person Designation', placeholder: 'Director / Authorised Signatory', defaultValue: '', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'BOARD RESOLUTION (FORMAT)',
      subtitle: '(To be printed on organization letterhead)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `Certified true copy of the resolution passed at the meeting of the Board of Directors of ${b(v.firmName)} held on ${b(v.meetingDate, '____/____/________')} at ${b(v.meetingAddress)}.`,
        },
        {
          type: 'resolved',
          prefix: 'RESOLVED THAT',
          text: `the company has decided to authorize Mr./Ms. ${b(v.authorizedPerson)}, Designation: ${b(v.authorizedDesig)}, who is an authorized signatory of the organization and is hereby authorized to sign and submit all the necessary papers, letters, forms, etc., to be submitted by the company in connection with authorizing any of the personnel of the company (applicant) to procure eKYC and Digital Signature Certificate (DSC). The acts done and documents shall be binding on the company until the same is withdrawn by giving written notice thereof.`,
        },
        {
          type: 'table',
          headers: ['Signature of Authorized Signatory', 'Name & Designation'],
          rows: [['(Signature) __________________________________', `${b(v.authorizedPerson)} (${b(v.authorizedDesig)})`]],
        },
        {
          type: 'resolved',
          prefix: 'RESOLVED FURTHER THAT',
          text: 'a copy of the above resolution duly certified as true by designated director / authorized signatory of the company be furnished to Professional Digisign Private Limited and such other parties as may be required from time to time in connection with the above matter.',
        },
      ],
      signatureBlock: {
        rightTitle: 'For the Organization — Signature with Seal of Org',
        rightLines: [`Name: ${b(v.memberName)}`, `Designation: ${b(v.designation)}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 20. Declaration-letter-for-Doc-Signer.doc (ProDigiSign)
  'prodigisign-doc-signer-declaration': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Document Signer Applicant Name', placeholder: 'Enter applicant full name', defaultValue: '', section: 'client' },
      { key: 'applicantMobile', label: 'Verified Active Mobile No. for DSC', placeholder: '10-digit active mobile number', defaultValue: '', section: 'specific' },
      { key: 'caCompany', label: 'Certifying Authority', defaultValue: 'Professional Digisign Private Limited', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'DECLARATION LETTER FOR DOCUMENT SIGNER CERTIFICATE',
      subtitle: '(Print on Organization Letterhead)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: [
        'To,',
        b(v.caCompany),
        'Office No. 238, F P 493, Patil Plaza,',
        'Mitra Mandal Chauk, Pune, Maharashtra – 411009.',
      ],
      subject: 'Applicant verification as per the CCA Guidelines for the purpose of Digital Signature Certificate Issuance',
      paragraphs: [
        { type: 'paragraph', text: 'Sir / Madam,' },
        {
          type: 'paragraph',
          text: `Herewith we are enclosing the Application form of ${b(v.applicantName)} for Document Signer Certificate from ${b(v.caCompany)}. We have gone through the Certification Practice Statement (CPS) of ${b(v.caCompany)} and we agree to abide by the same.`,
        },
        {
          type: 'paragraph',
          text: 'As pre-requisite of the Identity Verification Guidelines by Controller of Certifying Authorities (CCA), we hereby certify as below:',
        },
        {
          type: 'bullet',
          items: [
            `1. All the applicants (as per names mentioned above) are working in ${b(v.firmName)}, ${b(v.firmAddress)}.`,
            '2. All the details of the Applicant(s) are physically verified by me.',
            `3. His/Her individual mobile number (${b(v.applicantMobile)}) is active (contact no. to be put in Digital Signature (DSC)) and has been verified by me.`,
            '4. I am enclosing my self-attested ID Card.',
          ],
        },
        { type: 'paragraph', text: 'Thanking you,' },
      ],
      signatureBlock: {
        rightTitle: 'Authorized Signatory (Signature with Seal of Org.)',
        rightLines: [`Name: ${b(v.memberName)}`, `Designation: ${b(v.designation)}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 21. Security-Letter-for-Doc-Signer.doc (ProDigiSign)
  'prodigisign-doc-signer-security': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Custodian / Applicant Name', placeholder: 'Enter custodian / applicant name', defaultValue: '', section: 'client' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'SECURITY UNDERTAKING LETTER FOR DOCUMENT SIGNER CERTIFICATE (HSM)',
      subtitle: '(Print on Organization Letterhead)',
      dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
      addresseeLines: [
        'To,',
        'Professional Digisign Private Limited,',
        'Office No. 238, F P 493, Patil Plaza,',
        'Mitra Mandal Chauk, Pune, Maharashtra – 411009.',
      ],
      subject: `Security Undertaking for Organizational Document Signer Certificate (For: ${b(v.memberName)})`,
      paragraphs: [
        { type: 'paragraph', text: 'Sir / Madam,' },
        {
          type: 'bullet',
          items: [
            'I. I hereby declare and understand that the organizational Document Signer certificate issued to us will be used only for automated signing of documents / information and will not be used in any other context including individual signature.',
            'II. I hereby declare that necessary controls have been built in Software applications to ensure that there is no misuse.',
            'III. I hereby declare and understand that the documents / messages authenticated using organizational Document Signer Certificate issued to us carry organizational accountability.',
            `IV. The key pair was generated on a Hardware Security Module (HSM) which is under the administrative and physical custody of ${b(v.firmName)} and signing key activation controls are only with ${b(v.applicantName)}.`,
            `V. The HSM will not be used for any purpose other than for signature by ${b(v.applicantName)}.`,
            'VI. The HSM has been configured to ensure that signing keys generated from HSM are not exportable from the HSM.',
            `VII. The DSC will be revoked immediately in the event of ${b(v.applicantName)} quitting or being transferred from ${b(v.firmName)}.`,
          ],
        },
        { type: 'paragraph', text: 'Thanking you,' },
      ],
      signatureBlock: {
        rightTitle: 'Authorized Signatory (Signature with Seal of Org.)',
        rightLines: [`Name: ${b(v.memberName)}`, `Designation: ${b(v.designation)}`],
        place: b(v.place, '____________'),
        date: b(v.docDate, '____/____/________'),
      },
    }),
  },

  // 22. Identity proofing documents.docx (DSC Checklist & Identity Proofing Guide)
  'dsc-identity-proofing-checklist': {
    fields: (firm) => [
      {
        key: 'entityCategory',
        label: 'Applicant / Entity Category',
        type: 'select',
        options: [
          'All Categories Overview',
          'Individual / Foreign Individual',
          'Proprietorship DSC',
          'Company DSC',
          'Partnership Firm DSC',
          'LLP DSC',
          'NGO / Trust DSC',
          'AOP / BOI DSC',
          'Government Organization DSC',
          'Bank Application DSC',
        ],
        defaultValue: 'Company DSC',
        section: 'client',
      },
      {
        key: 'gstStatus',
        label: 'GST Verification Status',
        type: 'select',
        options: ['GST Verified (Active)', 'GST Not Verified (Inactive / Unregistered)', 'Not Applicable (Individual / Govt / Bank)'],
        defaultValue: 'GST Verified (Active)',
        section: 'client',
      },
      { key: 'clientName', label: 'Prepared For (Applicant / Client Name)', placeholder: 'Enter applicant / client name', defaultValue: '', section: 'client' },
      { key: 'dgftApplicable', label: 'DGFT / IEC Application?', type: 'select', options: ['No', 'Yes — Include IEC Certificate & Branch Code 00/000/001 Rule'], defaultValue: 'No', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: {
      ...DEFAULT_GUIDE,
      why: 'Quickly generate a client-ready DSC Document Checklist specifying exact mandatory identity, address, financial, and authorization proofs based on entity type (Company, LLP, Partnership, Proprietorship, Trust, AOP/BOI, Government, Bank, Individual) and active/inactive GST verification status.',
    },
    render: (v) => {
      const cat = v.entityCategory || 'Company DSC';
      const activeGst = v.gstStatus === 'GST Verified (Active)';
      const inactiveGst = v.gstStatus === 'GST Not Verified (Inactive / Unregistered)';

      const rows: string[][] = [];
      const addSection = (title: string, docs: string[]) => {
        rows.push([title, docs.join('; ')]);
      };

      if (cat === 'All Categories Overview' || cat === 'Individual / Foreign Individual') {
        addSection('Individual Application', [
          'Passport size photograph',
          'Applicant PAN Card',
          'Any 1 Address Proof: Aadhaar Card / Telephone Bill / Electricity Bill / Water Bill / Gas Connection / Bank Statement signed by bank / Driving License / RC / Voter ID / Passport / Municipal Property Tax Receipt',
        ]);
        addSection('Foreign Individual Application', [
          'Passport size photograph',
          'PAN Card (if mentioned)',
          'ID Proof: Passport / Local Govt ID / PAN / OCI Passport',
          'Address Proof: Passport / OCI / Local Govt ID with address / Bank details with address / Utility bill (<3 months) / Embassy document (translated into English via agency if foreign language)',
        ]);
      }
      if (cat === 'All Categories Overview' || cat === 'Proprietorship DSC') {
        if (!inactiveGst) {
          addSection('Proprietorship (GST Active)', ['Applicant PAN Card', 'Business Registration Certificate (GST Certificate)', ...(v.dgftApplicable.startsWith('Yes') ? ['IEC Certificate (DGFT)'] : [])]);
        }
        if (!activeGst) {
          addSection('Proprietorship (GST Inactive / Non-GST)', ['Applicant PAN Card', 'Business Registration / GST Certificate', 'Bank Account Statement (First & Second Page)', 'Last FY ITR + Computation / Financial Statement (First & Second Page)', ...(v.dgftApplicable.startsWith('Yes') ? ['IEC Certificate (DGFT)'] : [])]);
        }
      }
      if (cat === 'All Categories Overview' || cat === 'Company DSC') {
        if (!inactiveGst) {
          addSection('Company (GST Active)', ['Applicant PAN Card', 'GST Registration Certificate', 'Authority Letter or Board Resolution (if applicant not listed on MCA)', 'Authorised Signatory PAN Card', ...(v.dgftApplicable.startsWith('Yes') ? ['IEC Certificate (DGFT)'] : [])]);
        }
        if (!activeGst) {
          addSection('Company (GST Inactive / Non-GST)', ['Applicant PAN Card', 'Company PAN Card', 'Incorporation / GST Certificate', 'Bank Statement (First 2 Pages)', 'Audit Report + Annual Return (First 2 Pages) / Self Affidavit with reason', 'Board Resolution (Authorised Signatory Proof)', 'Authorised Signatory PAN Card', 'MOA & AOA / Rules / Bye Laws (First 2 Pages)', ...(v.dgftApplicable.startsWith('Yes') ? ['IEC Certificate (DGFT)'] : [])]);
        }
      }
      if (cat === 'All Categories Overview' || cat === 'Partnership Firm DSC') {
        if (!inactiveGst) {
          addSection('Partnership Firm (GST Active)', ['Applicant PAN Card', 'GST Certificate', 'Partnership Deed', 'Authority Letter (if applicant not named in deed)', 'Authorised Person PAN Card']);
        }
        if (!activeGst) {
          addSection('Partnership Firm (GST Inactive)', ['Firm PAN Card', 'Bank Statement (First 2 Pages)', 'Last FY ITR + Computation / Audit Report (First 2 Pages)', 'Registration / GST Certificate', 'Partnership Deed (Max first 3 pages incl. partners & signatories list)', 'Applicant PAN + Authorised Person PAN']);
        }
      }
      if (cat === 'All Categories Overview' || cat === 'LLP DSC') {
        if (!inactiveGst) {
          addSection('LLP (GST Active)', ['Applicant PAN Card', 'LLP Agreement', 'Authority Letter or Board Resolution (if applicant not on MCA)', 'Authorised Signatory PAN Card']);
        }
        if (!activeGst) {
          addSection('LLP (GST Inactive)', ['LLP PAN Card', 'Bank Statement (First 2 Pages)', 'Incorporation / GST Certificate', 'Last FY ITR + Computation / Financial Statement (First 2 Pages)', 'LLP Agreement (Max first 3 pages incl. partners & signatories list)', 'Board Resolution + Authorised Signatory PAN + Applicant PAN']);
        }
      }
      if (cat === 'All Categories Overview' || cat === 'NGO / Trust DSC') {
        if (!inactiveGst) {
          addSection('NGO / Trust (GST Active)', ['Applicant PAN Card', 'NGO/Trust Resolution authorising signatory', 'Trust Deed', 'Authority Letter', 'Authorised Person PAN Card']);
        }
        if (!activeGst) {
          addSection('NGO / Trust (GST Inactive)', ['Applicant PAN & Org PAN', 'Bank Statement (First 2 Pages)', 'Registration / GST Certificate', 'AOA & MOA / Rules / Bye Laws (First 2 Pages)', 'Last FY ITR + Computation (First 2 Pages)', 'Trust Deed (First 3 Pages)', 'Board Resolution + Authorised Signatory PAN']);
        }
      }
      if (cat === 'All Categories Overview' || cat === 'AOP / BOI DSC') {
        if (!inactiveGst) {
          addSection('AOP / BOI (GST Active)', ['Applicant PAN Card', 'Resolution from Association/Society authorising signatory', 'Authority Letter', 'Authorised Person PAN Card']);
        }
        if (!activeGst) {
          addSection('AOP / BOI (GST Inactive)', ['Applicant PAN & AOP/BOI PAN', 'Bank Statement (First 2 Pages)', 'Registration / GST Certificate', 'AOA & MOA / Rules / Bye Laws (First 2 Pages)', 'Last FY ITR + Computation (First 2 Pages)', 'Board Resolution + Authorised Signatory PAN']);
        }
      }
      if (cat === 'All Categories Overview' || cat === 'Government Organization DSC') {
        addSection('Government Application', [
          'Applicant PAN Card',
          'Applicant Govt ID Card (Salary slip / Order letter / Serving certificate — any 1)',
          'Government Authority Letter',
          'Authorised Signatory PAN Card (if applicant & signatory differ or applicant holds lower designation)',
          'Authorised Signatory Govt ID Card (Salary slip / Order letter / Serving certificate)',
          'Rule: Applicant cannot authorise himself on ID proof letter; senior officer signature & Govt ID mandatory.',
        ]);
      }
      if (cat === 'All Categories Overview' || cat === 'Bank Application DSC') {
        addSection('Bank Application', [
          'Applicant PAN Card',
          'Applicant Bank ID Card',
          'Bank Authority Letter',
          'Authorised Signatory PAN Card (if different or junior applicant)',
          'Authorised Signatory Bank ID Card (Salary slip / Order letter / Appointment letter)',
        ]);
      }

      return {
        letterhead: buildLetterhead(v),
        title: 'DSC IDENTITY PROOFING & MANDATORY DOCUMENTS CHECKLIST',
        subtitle: `Prepared for ${b(v.clientName, 'Applicant / Organization')} — Category: ${cat} (${v.gstStatus})`,
        dateLine: `Date: ${b(v.docDate, '____/____/________')}`,
        paragraphs: [
          {
            type: 'table',
            headers: ['Category / Verification Track', 'Required Attested Colour Soft Copy Documents'],
            rows,
          },
          ...(v.dgftApplicable.startsWith('Yes') || cat === 'All Categories Overview'
            ? [
                {
                  type: 'quote' as const,
                  text: 'DGFT Branch Code Rule: Ensure branch code format is 00, 000, or 001 (never a single digit); refer to IEC Certificate before submitting DGFT DSC applications.',
                },
              ]
            : []),
        ],
        signatureBlock: {
          rightTitle: `Checklist Issued By (${b(v.firmName)})`,
          rightLines: [`${b(v.memberName)} (${b(v.designation)})`, `Contact: ${b(v.firmPhone)}`],
          place: b(v.place, '____________'),
          date: b(v.docDate, '____/____/________'),
        },
      };
    },
  },
};

export const DSC_KIT_ITEM_SPECS: Array<{
  id: string;
  name: string;
  subCategory: string;
  lawRef: string;
  filingInfo: string;
  summary: string;
}> = [
  {
    id: 'dsc-letter-pad',
    name: 'Universal DSC Authorization Letter Builder',
    subCategory: 'Universal & General',
    lawRef: 'IT Act, 2000 & CCA Identity Verification Guidelines',
    filingInfo: 'Print on Organization Letterhead (PDF & .docx)',
    summary: 'Customizable Organization Letterhead Authorization Letter with Authorizing Signatory, PAN, Mobile, Email, and Rubber Seal block for any Certifying Authority.',
  },
  {
    id: 'ab-infotech-dsc-provide-letter',
    name: 'DSC Request & Download Undertaking Letter',
    subCategory: 'DSC Request & Undertaking',
    lawRef: 'CCA Guidelines & FIPS 140-2 Level 2 USB Token Undertaking',
    filingInfo: 'Official Request + Undertaking',
    summary: 'Request letter for Class 3 DSC issuance, payment receipt acknowledgment, enclosures checklist, and USB token download undertaking.',
  },
  {
    id: 'ncode-govt-authority-letter',
    name: '(n)Code Solutions – Govt. Organization Authority Letter',
    subCategory: '(n)Code Solutions',
    lawRef: '(n)Code Solutions CPS & CCA Guidelines',
    filingInfo: 'Blue Ink + Office Seal Required',
    summary: 'Letter of Authority addressed to (n)Code Solutions (GNFC Bodakdev, Ahmedabad) verifying applicant working status, active mobile, email, and Govt ID.',
  },
  {
    id: 'ncode-authorized-signatory-letter',
    name: '(n)Code Solutions – Authorized Signatory Letter (With Another Partner & 1-Page Sign/Stamp)',
    subCategory: '(n)Code Solutions',
    lawRef: 'IT Act, 2000 · (n)Code GIFT City Format',
    filingInfo: '1 Single A4 Page · Both Partners Sign & Stamp',
    summary: 'Single-page Authorized Signatory Letter to (n)Code Solutions (GIFT City) featuring Partner 1 & Another Partner details plus dual Sign & Organization Seal/Stamp blocks.',
  },
  {
    id: 'speedsign-org-authorization-letter',
    name: 'Speed Sign CA – Organization eKYC & DSC Letter (with KYC Table)',
    subCategory: 'Speed Sign CA',
    lawRef: 'IT Act, 2000 & Speed Sign eKYC Guidelines',
    filingInfo: 'Org Letterhead + KYC Table',
    summary: 'Authorization Letter to Speed Sign Technologies Pvt. Ltd. (Jaipur) with applicant PAN, designation, physical verification clause, and KYC details table.',
  },
  {
    id: 'speedsign-single-applicant-letter',
    name: 'Speed Sign CA – Authorization Letter (Single Applicant PAN)',
    subCategory: 'Speed Sign CA',
    lawRef: 'IT Act, 2000 & Speed Sign Single Applicant Format',
    filingInfo: 'AUTHORIZED_SIGNATORY_LETTER.pdf',
    summary: 'Standard Speed Sign CA Authorization Letter certifying applicant PAN, designation, physical verification, and revocation clause.',
  },
  {
    id: 'speedsign-govt-signatory-letter',
    name: 'Speed Sign CA – Govt. / PSU / Statutory Authorized Signatory Letter',
    subCategory: 'Speed Sign CA',
    lawRef: 'IT Act, 2000 · Govt / PSU / Statutory Body Format',
    filingInfo: 'HoD / Administrative Authority',
    summary: 'Authorized Signatory Letter for Central/State Government employees, PSUs, and statutory bodies addressed to Speed Sign CA.',
  },
  {
    id: 'speedsign-revocation-form',
    name: 'Speed Sign CA – DSC Revocation Request Form',
    subCategory: 'Speed Sign CA',
    lawRef: 'Speed Sign CPS · DSC Revocation',
    filingInfo: 'Email to revoke@speedsignca.com',
    summary: 'Structured DSC Revocation Form for Speed Sign CA covering Application ID, Serial No., Class/Type, and revocation reasons.',
  },
  {
    id: 'vsign-org-authorized-signatory',
    name: 'VSign CA – Organization Authorized Signatory Letter',
    subCategory: 'VSign CA (Verasys)',
    lawRef: 'IT Act, 2000 · VSign CA Format',
    filingInfo: 'Verasys Technologies Mumbai',
    summary: 'Authorized Signatory Letter addressed to VSign CA (Mumbai) with KYC-matched signatory profile table and employee applicant details.',
  },
  {
    id: 'vsign-govt-authorized-signatory',
    name: 'VSign CA – Government Authorized Signatory Letter',
    subCategory: 'VSign CA (Verasys)',
    lawRef: 'IT Act, 2000 · Govt HoD Signatory',
    filingInfo: 'Verasys Technologies Mumbai',
    summary: 'Government Authorized Signatory Letter to VSign CA (Mumbai) for e-Sign/DSC employee authorization by Controlling Authority / HoD.',
  },
  {
    id: 'vsign-bank-authorized-signatory',
    name: 'VSign CA – Bank Authorized Signatory Letter',
    subCategory: 'VSign CA (Verasys)',
    lawRef: 'IT Act, 2000 · Bank Branch Manager / HoD',
    filingInfo: 'Verasys Technologies Mumbai',
    summary: 'Bank Authorized Signatory Letter to VSign CA signed by Branch Manager / Controlling Officer for bank employee DSC enrolment.',
  },
  {
    id: 'vsign-id-proof-letter',
    name: 'VSign CA – Organization Identity Proof Letter (with Photo Box)',
    subCategory: 'VSign CA (Verasys)',
    lawRef: 'CCA Identity Verification Guidelines',
    filingInfo: 'Affix Photo + Cross Seal & Sign',
    summary: 'Organization Identity Proof Letter to VSign CA containing employee designation, Employee ID, department, photo box, and specimen signature.',
  },
  {
    id: 'vsign-board-resolution-dsc',
    name: 'VSign CA – Board Resolution for Organization DSC',
    subCategory: 'VSign CA (Verasys)',
    lawRef: 'Companies Act, 2013 & Verasys DSC Guidelines',
    filingInfo: 'CTC on Company Letterhead',
    summary: 'Certified True Copy of Board Resolution with Specimen Signature box authorizing DSC procurement via Verasys Technologies Pvt. Ltd.',
  },
  {
    id: 'vsign-revocation-form',
    name: 'VSign CA – DSC Revocation Request Form',
    subCategory: 'VSign CA (Verasys)',
    lawRef: 'VSign CA CPS · DSC Revocation',
    filingInfo: 'Email to info@vsign.in',
    summary: 'DSC Revocation Request Form for Verasys Technologies Pvt. Ltd. (VSign CA) with Application ID, Serial No., Class, Type, and reason.',
  },
  {
    id: 'xtratrust-corporate-authorization',
    name: 'XtraTrust CA – Corporate & Proprietor DSC Authorization Letter',
    subCategory: 'XtraTrust CA',
    lawRef: 'IT Act, 2000 · XtraTrust Digisign Format',
    filingInfo: 'Org Letterhead + Seal',
    summary: 'Corporate & Proprietorship Authorization Letter addressed to XtraTrust Digisign Pvt. Ltd. with Director/Partner/Signatory identity table.',
  },
  {
    id: 'xtratrust-govt-authorization',
    name: 'XtraTrust CA – Government Department DSC Authorization Letter',
    subCategory: 'XtraTrust CA',
    lawRef: 'IT Act, 2000 · XtraTrust Govt Format',
    filingInfo: 'Department Letterhead + Govt ID',
    summary: 'Government Department DSC Authorization Letter to XtraTrust Digisign Pvt. Ltd. with Govt Identity Card verification details.',
  },
  {
    id: 'xtratrust-self-govt-authorization',
    name: 'XtraTrust CA – Self-Authorized Govt. Organization Letter',
    subCategory: 'XtraTrust CA',
    lawRef: 'IT Act, 2000 · Self-Declaration (No Higher Authority)',
    filingInfo: 'Gazetted / Top HoD Declaration',
    summary: 'Government self-authorization format for XtraTrust Digisign declaring that there is no higher authority above the applicant officer.',
  },
  {
    id: 'prodigisign-org-authorization',
    name: 'ProDigiSign CA – Organization DSC Authorization Letter',
    subCategory: 'ProDigiSign CA',
    lawRef: 'IT Act, 2000 · Professional Digisign Format',
    filingInfo: 'Org Letterhead + Identity No.',
    summary: 'Organization eKYC & DSC Authorization Letter addressed to Professional Digisign Pvt. Ltd. (Pune) with applicant PAN and signatory ID number.',
  },
  {
    id: 'prodigisign-govt-authorization',
    name: 'ProDigiSign CA – Govt. Organization Authorization Letter',
    subCategory: 'ProDigiSign CA',
    lawRef: 'CCA Govt Verification Guidelines · ProDigiSign',
    filingInfo: 'Govt Letterhead + Employee Code',
    summary: 'Government Organization Authorization Letter to Professional Digisign Pvt. Ltd. (Pune) with Employee Name, Designation, and Employee Code table.',
  },
  {
    id: 'prodigisign-board-resolution',
    name: 'ProDigiSign CA – Board Resolution for Employee DSC',
    subCategory: 'ProDigiSign CA',
    lawRef: 'Companies Act, 2013 · ProDigiSign Format',
    filingInfo: 'CTC on Company Letterhead',
    summary: 'Board Resolution authorizing designated employee/signatory to procure eKYC and DSC via Professional Digisign Pvt. Ltd. (Pune).',
  },
  {
    id: 'prodigisign-doc-signer-declaration',
    name: 'ProDigiSign CA – Document Signer Verification & CPS Declaration',
    subCategory: 'ProDigiSign CA',
    lawRef: 'CCA Guidelines · Document Signer Certificate',
    filingInfo: 'Org Letterhead + Self-Attested ID',
    summary: 'Applicant verification and CPS declaration letter to Professional Digisign Pvt. Ltd. for Organizational Document Signer Certificate.',
  },
  {
    id: 'prodigisign-doc-signer-security',
    name: 'ProDigiSign CA – Document Signer HSM Security Undertaking',
    subCategory: 'ProDigiSign CA',
    lawRef: 'CCA Security Controls · Non-Exportable HSM Keys',
    filingInfo: '7-Point HSM Undertaking',
    summary: '7-point Hardware Security Module (HSM) accountability, non-exportable key, and immediate revocation undertaking for Document Signer DSC.',
  },
  {
    id: 'dsc-identity-proofing-checklist',
    name: 'DSC Document Checklist & Identity Proofing Guide (All Entities)',
    subCategory: 'Checklists & Guides',
    lawRef: 'CCA Identity Proofing & DGFT IEC Guidelines',
    filingInfo: '10 Entity Types · Active/Inactive GST',
    summary: 'Complete client document checklist for Individual, Proprietorship, Company, Partnership, LLP, NGO/Trust, AOP/BOI, Govt, and Bank DSC applications.',
  },
];

export function buildDscAuthorizeCatalogItems(): ToolItem[] {
  return DSC_KIT_ITEM_SPECS.map((spec) => ({
    id: spec.id,
    slug: `dsc-authorize-kit/${spec.id}`,
    kitId: 'dsc-authorize-kit',
    href: `/free-tools/dsc-authorize-kit/${spec.id}`,
    name: spec.name,
    category: 'DSC Authorization Letters',
    subCategory: spec.subCategory,
    lawRef: spec.lawRef,
    filingInfo: spec.filingInfo,
    summary: spec.summary,
    isPdfTool: false,
  }));
}
