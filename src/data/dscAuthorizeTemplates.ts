import type { DocumentGuide, FieldDef, FirmProfile, GeneratedDocument, ToolItem } from '../types/tools';

export interface DscTemplateConfig {
  fields: (firm: FirmProfile) => FieldDef[];
  guide: DocumentGuide;
  render: (v: Record<string, string>) => GeneratedDocument;
}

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
  { key: 'firmName', label: 'Organization / Firm Name', defaultValue: firm.firmName, section: 'firm' },
  { key: 'frn', label: 'FRN (Firm Reg. No.)', defaultValue: firm.frn || '', section: 'firm' },
  { key: 'gstin', label: 'GSTIN', defaultValue: firm.gstin || '', section: 'firm' },
  { key: 'firmAddress', label: 'Registered / Office Address', defaultValue: firm.address, section: 'firm' },
  { key: 'firmEmail', label: 'Official Email', defaultValue: firm.email, section: 'firm' },
  { key: 'firmPhone', label: 'Official Phone / Mobile', defaultValue: firm.phone, section: 'firm' },
  { key: 'memberName', label: 'Authorizing Signatory Name', defaultValue: firm.memberName, section: 'firm' },
  { key: 'designation', label: 'Authorizing Signatory Designation', defaultValue: firm.designation, section: 'firm' },
  { key: 'place', label: 'Place', defaultValue: firm.city, section: 'firm' },
  { key: 'docDate', label: 'Date', defaultValue: '23rd December, 2026', section: 'firm' },
];

function buildLetterhead(v: Record<string, string>): GeneratedDocument['letterhead'] | undefined {
  if (v.includeLetterhead === 'No (Use Pre-Printed Letterhead)') return undefined;
  const subParts = [
    v.frn ? `FRN: ${v.frn}` : '',
    v.gstin ? `GSTIN: ${v.gstin}` : '',
  ].filter(Boolean);
  return {
    firmName: (v.firmName || 'ORGANIZATION NAME').toUpperCase(),
    subtitle: subParts.length ? subParts.join('  |  ') : undefined,
    address: v.firmAddress || '',
    email: [v.firmEmail, v.firmPhone ? `Tel: ${v.firmPhone}` : ''].filter(Boolean).join('  |  '),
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
      { key: 'caAddressee', label: 'Certifying Authority (To)', defaultValue: 'The Certifying Authority / Authorised Registration Authority (RA)', section: 'client' },
      { key: 'caAddress', label: 'CA Office Address', type: 'textarea', defaultValue: 'A B Infotech (DSC Services), Junagadh, Gujarat – 362001\n(For (n)Code / VSign / Speed Sign / XtraTrust / ProDigiSign)', section: 'client' },
      { key: 'applicantName', label: 'Applicant Full Name', defaultValue: 'Shri Rajesh Kumar Patel', section: 'client' },
      { key: 'applicantPan', label: 'Applicant PAN / ID Number', defaultValue: 'ABCDE1234F', section: 'specific' },
      { key: 'applicantDesig', label: 'Applicant Designation', defaultValue: 'Authorised Signatory / Manager', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Active Mobile No.', defaultValue: '9876543210', section: 'specific' },
      { key: 'applicantEmail', label: 'Applicant Active Email ID', defaultValue: 'rajesh.patel@example.com', section: 'specific' },
      { key: 'dscType', label: 'Certificate Class & Purpose', defaultValue: 'Class 3 Organization Digital Signature Certificate (Signing / Combo) for eKYC, e-Tender, GeM & Statutory Filings', section: 'specific' },
      { key: 'authClause', label: 'Additional Authorization Clauses', type: 'textarea', defaultValue: 'This authorization shall remain in full force and effect until express written notice of revocation or modification is provided by us. I hereby certify that I have personally conducted physical verification of the applicant and confirm that all submitted documents are true and accurate.', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'LETTER OF AUTHORIZATION FOR DIGITAL SIGNATURE CERTIFICATE',
      subtitle: '(Organization Letterhead Format — For eKYC & DSC Issuance)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', v.caAddressee, ...(v.caAddress || '').split('\n')],
      subject: `Authorization Letter for Applying for eKYC & Digital Signature Certificate (${v.dscType})`,
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sir / Madam,' },
        {
          type: 'paragraph',
          text: `We hereby authorize Mr./Ms. ${v.applicantName}, holding PAN / Identity Number ${v.applicantPan}, working as ${v.applicantDesig} at ${v.firmName}, to act as the authorised signatory of our organization to apply for eKYC and obtain ${v.dscType} on our behalf.`,
        },
        {
          type: 'table',
          headers: ['Applicant Name', 'PAN / ID No.', 'Designation', 'Active Email ID', 'Active Mobile No.'],
          rows: [[v.applicantName, v.applicantPan, v.applicantDesig, v.applicantEmail, v.applicantMobile]],
        },
        { type: 'paragraph', text: v.authClause },
      ],
      signatureBlock: {
        rightTitle: `For ${v.firmName}`,
        rightLines: [
          '________________________________________',
          `${v.memberName} (${v.designation})`,
          'Signature in Blue Ink with Organization Seal & Stamp',
        ],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 2. AB INFOTECH DSC PROVIDE LATTER.docx
  'ab-infotech-dsc-provide-letter': {
    fields: (firm) => [
      { key: 'deptOrgName', label: 'Department / Organization Name', defaultValue: firm.firmName, section: 'client' },
      { key: 'applicantName', label: 'Officer / Applicant Name', defaultValue: 'Shri Rameshbhai K. Joshi', section: 'client' },
      { key: 'dscCategory', label: 'DSC Type & Validity', type: 'select', options: ['Class 3 (2 Years) - Sign Only with Organization', 'Class 3 (2 Years) - Sign with Encrypt Organization', 'Class 3 (3 Years) - Sign Only with Organization', 'Class 3 (3 Years) - Sign with Encrypt Organization'], defaultValue: 'Class 3 (2 Years) - Sign with Encrypt Organization', section: 'specific' },
      { key: 'paymentMode', label: 'Payment Mode & Amount', defaultValue: 'Cash / Demand Draft (Payable at Junagadh) of Rs. __________', section: 'specific' },
      { key: 'tokenStatus', label: 'USB Token Type (FIPS 140-2 Level 2 CSP-2)', type: 'select', options: ['NEW FIPS Certified USB Token', 'EXISTING / OLD FIPS Certified USB Token'], defaultValue: 'NEW FIPS Certified USB Token', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Mobile No. (for OTP / Video)', defaultValue: '9876543210', section: 'specific' },
      { key: 'applicantEmail', label: 'Applicant Email ID (for OTP / Video)', defaultValue: 'officer@example.gov.in', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: {
      ...DEFAULT_GUIDE,
      why: 'Used by Government Departments, Offices, and Organizations submitting DSC requests and download/installation undertakings to A B Infotech – Junagadh for Class 3 Organizational Digital Signature Certificates.',
    },
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'REQUEST LETTER & DOWNLOAD UNDERTAKING FOR DIGITAL SIGNATURE CERTIFICATE',
      subtitle: '(Print on Organization Letterhead or affix Full Address Rubber Stamp)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'Shri Abhi B. Sheth,', 'A B Infotech – Junagadh, Gujarat'],
      subject: `Request for Issuance & Assistance to Download ${v.dscCategory}`,
      paragraphs: [
        { type: 'paragraph', text: 'Respected Sir,' },
        {
          type: 'paragraph',
          text: `We require a ${v.dscCategory} for official use in our department/office (${v.deptOrgName}) in the name of our Officer/Authorized Signatory, Mr./Ms. ${v.applicantName}. All required documents—namely colour scanned copies of Government ID, PAN Card, Aadhaar Card / Office Address Proof, and Organization Letter of Authority duly stamped with our Office Rubber Seal—are enclosed herewith for processing the above Digital Signature Certificate.`,
        },
        {
          type: 'paragraph',
          text: `Payment Details: ${v.paymentMode}. Kindly issue a formal receipt upon acknowledgment.`,
        },
        { type: 'heading', text: 'Undertaking for Assistance / Help to Download & Provide the Digital Signature Certificate' },
        {
          type: 'paragraph',
          text: `I, ${v.applicantName}, do not have technical knowledge to upgrade and download my Digital Signature Certificate, so I require assistance/help from the DSC provider (A B Infotech). Now I am hereby requesting and giving my formal undertaking to the DSC provider to download and provide my Digital Signature Certificate on a ${v.tokenStatus} as per Government Authority (CCA) guidelines.`,
        },
        { type: 'heading', text: 'Enclosures Checklist (Colour Scanned Soft Copies with Office Attestation)' },
        {
          type: 'bullet',
          items: [
            '1. Applicant PAN Card (Colour Copy)',
            '2. Applicant Aadhaar Card — Front & Back (Colour Copy)',
            '3. Applicant Government / Organization ID Card',
            '4. (n)Code / CA Letter of Authority duly signed & stamped',
            '5. Authorizing Authority / HoD Government ID Card',
          ],
        },
        {
          type: 'quote',
          text: `Important Verification Note: DSC will be processed upon receipt of all colour soft copies with required attestation. Applicant (${v.applicantMobile} | ${v.applicantEmail}) must verify Email & Mobile via OTP received from the Certifying Authority and cooperate for telephonic and video verification (with all original documents ready to display during video KYC).`,
        },
      ],
      signatureBlock: {
        leftTitle: 'UNDERTAKING BY APPLICANT:',
        leftLines: [`Name: ${v.applicantName}`, 'Signature: ______________________'],
        rightTitle: 'FOR DEPARTMENT / OFFICE:',
        rightLines: [`${v.memberName} (${v.designation})`, 'Office Rubber Stamp & Signature'],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 3. (n)code authority latter fr. govt org.docx
  'ncode-govt-authority-letter': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Applicant Full Name (Mr./Mrs.)', defaultValue: 'Shri Maheshkumar D. Trivedi', section: 'client' },
      { key: 'govtOrgName', label: 'Government Organization Name & City Pin Code', type: 'textarea', defaultValue: `${firm.firmName}, ${firm.address}`, section: 'client' },
      { key: 'applicantMobile', label: 'Applicant Active Mobile No.', defaultValue: '9876543210', section: 'specific' },
      { key: 'applicantEmail', label: 'Applicant Active Email Address', defaultValue: 'applicant@gujarat.gov.in', section: 'specific' },
      { key: 'certPurpose', label: 'Certificate Type', type: 'select', options: ['Class-3 Issuance of Digital Signature Certificate', 'Class-3 Renewal of Digital Signature Certificate'], defaultValue: 'Class-3 Issuance of Digital Signature Certificate', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'LETTER OF AUTHORITY',
      subtitle: '(To be printed on Organization Letterhead / Office Seal. To be signed by HRD / Authorized Signatory)',
      dateLine: `Dt.: ${v.docDate}`,
      addresseeLines: ['To,', '(n)Code Solutions, A Division of GNFC Limited,', '301 GNFC Info Tower, Bodakdev,', 'Ahmedabad – 380054.'],
      subject: 'APPLICANT VERIFICATION AS PER THE CCA GUIDELINES FOR THE PURPOSE OF DIGITAL SIGNATURE CERTIFICATE ISSUANCE',
      paragraphs: [
        { type: 'paragraph', text: 'Sir,' },
        {
          type: 'paragraph',
          text: `Herewith we are enclosing application forms of Mr./Mrs. ${v.applicantName} for ${v.certPurpose} from (n)Code Solutions. We have gone through the CPS of (n)Code Solutions and we agree to abide by the same.`,
        },
        {
          type: 'paragraph',
          text: 'As a pre-requisite of the Identity Verification Guidelines by Controller of Certifying Authorities (CCA), we hereby certify that:',
        },
        {
          type: 'bullet',
          items: [
            `The applicant is working with ${v.govtOrgName}.`,
            'The applicant has been physically verified by me.',
            `His/Her individual mobile number is active: Mob. No. ${v.applicantMobile}.`,
            `His/Her active email address is: ${v.applicantEmail}.`,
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
          `Name: ${v.memberName}`,
          `Organization Name: ${v.firmName}`,
          `Designation: ${v.designation}`,
          `Mobile / Contact No.: ${v.firmPhone}`,
          'Signature (Blue Ink) with Org. Stamp & Seal: ____________________',
        ],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 4. Authorization-letter.pdf ((n)Code GIFT City Authorized Signatory Letter)
  'ncode-authorized-signatory-letter': {
    fields: (firm) => [
      { key: 'employeeScope', label: 'Authorized Employee(s) / Scope', defaultValue: 'all authorized employees / officers applying through this office', section: 'client' },
      { key: 'orgIdNumber', label: 'Organization Identity Card Number', defaultValue: 'GOV-ID-2026-045', section: 'specific' },
      { key: 'officeTel', label: 'Office Telephone No.', defaultValue: '0285-2630000', section: 'specific' },
      { key: 'websiteRef', label: 'Website Reference of Information (if any)', defaultValue: 'https://gujarat.gov.in', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZED SIGNATORY LETTER',
      subtitle: '((n)Code Solutions — Controlling / Administrative Authority / HoD Enrolment)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: [
        'To,',
        '(n)Code Solutions (A Division of GNFC Ltd.)',
        '14th Floor, Tower One, Road 5C, Zone 5,',
        'Gujarat International Finance Tech City (GIFT City),',
        'Gandhinagar – 382355, Gujarat, India.',
      ],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, Controlling / Administrative Authority / Head of Office / Head of Department (HoD) of ${v.firmName}, have understood the requirements of eSign / DSC Enrolments under provisions of Information Technology Act, and will authorize ${v.employeeScope} in line with these requirements. I have enclosed my ID card / identity letter issued by the Organization / Proof of association with the organization.`,
        },
        { type: 'heading', text: 'DETAILS OF AUTHORIZED PERSON' },
        {
          type: 'table',
          headers: ['Particulars', 'Details'],
          rows: [
            ['Full Name', v.memberName],
            ['Organization Name', v.firmName],
            ['Position / Designation', v.designation],
            ['Organization Identity Card Number', v.orgIdNumber],
            ['Office Address', v.firmAddress],
            ['Office Tel No.', v.officeTel],
            ['Mobile No.', v.firmPhone],
            ['Website Reference of Information', v.websiteRef || 'N/A'],
            ['Date', v.docDate],
          ],
        },
        {
          type: 'quote',
          text: 'ENCLOSED: ID card of Authorized signatory / identity letter issued by the organization / Proof of individual association with organization.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature of Authorising Person (with Seal of Organization)',
        rightLines: [`[Sign: ____________________]`, `${v.memberName} — ${v.designation}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 5. Authorization letter SPEED SIGN.docx (with KYC Table)
  'speedsign-org-authorization-letter': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Applicant Name', defaultValue: 'Mr. Prakash Kumar Jain', section: 'client' },
      { key: 'applicantPan', label: 'Applicant PAN Number', defaultValue: 'AFZPK7190K', section: 'specific' },
      { key: 'applicantDesig', label: 'Applicant Designation', defaultValue: 'Senior Manager / Director', section: 'specific' },
      { key: 'applicantEmail', label: 'Applicant Email ID (Same as KYC Account)', defaultValue: 'prakash.jain@example.com', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Mobile No. (Same as KYC Account)', defaultValue: '9829012345', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER',
      subtitle: "[To be printed on the organization's official letterhead]",
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'Speed Sign Technologies Private Limited,', '25-C Industrial Area, Jhotwara,', 'Jaipur, Rajasthan – 302012.'],
      subject: 'Authorization Letter for Applying for eKYC and Digital Signature Certificate',
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sir/Madam,' },
        {
          type: 'paragraph',
          text: `We hereby authorize Mr./Ms. ${v.applicantName}, holding PAN Number ${v.applicantPan}, and working as ${v.applicantDesig} at ${v.firmName}, to act as the authorized signatory for our organization to apply for eKYC and Digital Signature Certificate on our behalf.`,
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
          rows: [[v.applicantName, v.applicantEmail, v.applicantMobile]],
        },
      ],
      signatureBlock: {
        rightTitle: 'Authorizing Person’s Signature with Organization Seal',
        rightLines: [`Name: ${v.memberName}`, `Designation: ${v.designation}`, `Date: ${v.docDate}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 5B. AUTHORIZED_SIGNATORY_LETTER.pdf (Speed Sign Single Applicant Format)
  'speedsign-single-applicant-letter': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Applicant Name', defaultValue: 'Mr. Prakash Kumar Jain', section: 'client' },
      { key: 'applicantPan', label: 'Applicant PAN Number', defaultValue: 'AFZPK7190K', section: 'specific' },
      { key: 'applicantDesig', label: 'Applicant Designation', defaultValue: 'Authorized Signatory', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'Speed Sign Technologies Private limited', '25-C Industrial Area, Jhotwara', 'Jaipur Rajasthan 302012'],
      subject: 'Authorization Letter for Applying for eKYC and Digital Signature Certificate',
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sir/Madam,' },
        {
          type: 'paragraph',
          text: `We hereby authorize Mr./Ms. ${v.applicantName}, holding PAN Number ${v.applicantPan}, and working as ${v.applicantDesig} at ${v.firmName}, to act as the authorized signatory for our organization to apply for eKYC and Digital Signature Certificate on our behalf.`,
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
        rightLines: [`Name: ${v.memberName}`, `Designation: ${v.designation}`, `Date: ${v.docDate}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 6. AUTHORIZED_SIGNATORY_LETTER_FOR_GOVT_USER.pdf
  'speedsign-govt-signatory-letter': {
    fields: (firm) => [
      { key: 'orgIdNumber', label: 'Organization Identity Card Number', defaultValue: 'GOV-EMP-1084', section: 'specific' },
      { key: 'officeTel', label: 'Office Tel No.', defaultValue: '0285-2631100', section: 'specific' },
      { key: 'websiteRef', label: 'Website Reference (Optional)', defaultValue: 'https://gujarat.gov.in', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZED SIGNATORY LETTER TO CA FOR eSign/DSC',
      subtitle: '(APPLICABLE TO ALL CENTRAL/STATE GOVT EMPLOYEES, STATUTORY BODIES, PSUs & OTHER GOVT ORGANIZATIONS)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'Speed Sign Technologies Private Limited,', '25-C Industrial Area, Jhotwara,', 'Jaipur, Rajasthan – 302012.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, ${v.memberName}, Controlling / Administrative Authority / Head of Office / Head of Department (HoD) of the Organization ${v.firmName}, have understood the requirements of eSign/DSC enrolments under provisions of the Information Technology Act, and will authorize the employees in line with these requirements. I have enclosed my ID card / identity letter issued by the organization / Proof of association with the organization.`,
        },
        {
          type: 'table',
          headers: ['Field', 'Particulars'],
          rows: [
            ['Full Name', v.memberName],
            ['Organization Name', v.firmName],
            ['Position / Designation', v.designation],
            ['Organization Identity Card Number', v.orgIdNumber],
            ['Office Address', v.firmAddress],
            ['Office Tel No.', v.officeTel],
            ['Mobile No. (Optional)', v.firmPhone || '—'],
            ['Website Reference of my information', v.websiteRef || '—'],
            ['Date', v.docDate],
          ],
        },
        {
          type: 'quote',
          text: 'Enclosed: ID card of Authorized signatory / identity letter issued by the organization / Proof of individual association with the organization.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature (Seal & Stamp)',
        rightLines: [`${v.memberName}`, `${v.designation}`, `${v.firmName}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 7. revocation_form.pdf (Speed Sign CA)
  'speedsign-revocation-form': {
    fields: (firm) => [
      { key: 'applicationId', label: 'Application ID', defaultValue: 'SS-2026-009841', section: 'client' },
      { key: 'applicantName', label: 'Applicant Name (as per Certificate)', defaultValue: 'Shri Rajesh Kumar Patel', section: 'client' },
      { key: 'serialNo', label: 'Serial No. of Certificate', defaultValue: '5A9E3C12F0B84D77', section: 'specific' },
      { key: 'revocationDateTime', label: 'Revocation Date & Time', defaultValue: '23rd December, 2026 at 11:30 AM', section: 'specific' },
      { key: 'certClass', label: 'Certificate Class', type: 'select', options: ['Class 3', 'Class 2', 'Document Signer', 'Code Signer', 'SSL'], defaultValue: 'Class 3', section: 'specific' },
      { key: 'certCategory', label: 'Certificate Type', type: 'select', options: ['Only Signing', 'Only Encryption', 'Combo'], defaultValue: 'Combo', section: 'specific' },
      { key: 'reason', label: 'Reason for Revocation', type: 'select', options: ['Private Key Compromise', 'Information in the Certificate has Changed', 'Death / Insolvency of the Subscriber', 'Dissolution / Winding up of the Company', 'Other (Please Specify)'], defaultValue: 'Information in the Certificate has Changed', section: 'specific' },
      { key: 'otherReason', label: 'Other Reason Details (if applicable)', defaultValue: 'Subscriber resigned / transferred from organization', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => {
      const ck = (opt: string, cur: string) => `${cur === opt ? '[X]' : '[ ]'} ${opt}`;
      return {
        letterhead: buildLetterhead(v),
        title: 'REVOCATION FORM',
        subtitle: 'SPEED SIGN TECHNOLOGIES PRIVATE LIMITED — A CERTIFYING AUTHORITY',
        dateLine: `Date: ${v.docDate}`,
        addresseeLines: ['To,', 'Speed Sign Technologies Private Limited,', '25-C Industrial Area, Jhotwara, Jaipur – 302012', 'Website: speedsignca.com  |  Contact: +91 9828388688  |  Email: revoke@speedsignca.com'],
        subject: `Request for Revocation of DSC — Application ID: ${v.applicationId}`,
        paragraphs: [
          {
            type: 'table',
            headers: ['Field', 'Particulars / Selection'],
            rows: [
              ['APPLICATION ID', v.applicationId],
              ['APPLICANT NAME (as per Certificate)', v.applicantName],
              ['CERTIFICATE CLASS', ['Class 2', 'Class 3', 'Document Signer', 'Code Signer', 'SSL'].map((o) => ck(o, v.certClass)).join('   ')],
              ['CERTIFICATE TYPE', ['Only Signing', 'Only Encryption', 'Combo'].map((o) => ck(o, v.certCategory)).join('   ')],
              ['REASON FOR REVOCATION', ['Private Key Compromise', 'Information in the Certificate has Changed', 'Death / Insolvency of the Subscriber', 'Dissolution / Winding up of the Company', `Other (Please Specify)${v.reason.startsWith('Other') && v.otherReason ? `: ${v.otherReason}` : ''}`].map((o, idx) => ck(idx === 4 ? 'Other (Please Specify)' : o, v.reason).replace(idx === 4 ? 'Other (Please Specify)' : '', o)).join('  |  ')],
              ['SERIAL NO. OF CERTIFICATE', v.serialNo],
              ['REVOCATION DATE & TIME', v.revocationDateTime],
            ],
          },
          {
            type: 'paragraph',
            text: 'I/We hereby request Speed Sign Technologies Private Limited to immediately revoke the Digital Signature Certificate bearing the above Application ID and Serial Number in accordance with the Certification Practice Statement (CPS).',
          },
        ],
        signatureBlock: {
          rightTitle: 'Signature of Certificate Holder / Authorised Signatory',
          rightLines: [`Name: ${v.memberName}`, `Designation: ${v.designation}`, 'Stamp & Seal (for Organization DSC)'],
          place: v.place,
          date: v.docDate,
        },
      };
    },
  },

  // 8. Authorized-Signatory-Letter.pdf (VSign CA Organization)
  'vsign-org-authorized-signatory': {
    fields: (firm) => [
      { key: 'orgIdNumber', label: 'Organization Identity Card Number', defaultValue: 'ORG-ID-001', section: 'specific' },
      { key: 'officeTel', label: 'Office Tel No.', defaultValue: '0285-2630000', section: 'specific' },
      { key: 'applicantName', label: 'Employee / Applicant Name', defaultValue: 'Mr. Amitbhai S. Desai', section: 'client' },
      { key: 'applicantEmail', label: 'Applicant Email ID', defaultValue: 'amit.desai@example.com', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Mobile No.', defaultValue: '9876501234', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZED SIGNATORY LETTER TO CA FOR e-Sign/DSC',
      subtitle: '(To be submitted to CA by Authorized Signatory)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'VSign CA,', '2nd Floor, Bhavna Building, V.S. Marg,', 'Prabhadevi, Mumbai – 400025.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, Controlling Authorized person of ${v.firmName}, have understood the requirements of e-Sign/DSC enrolments under provisions of Information Technology Act, and will authorize the employees in line with those requirements. I have enclosed my ID card / identity letter issued by the organization / Proof of association with the organization.`,
        },
        { type: 'quote', text: '(Note - Below information should be same as used in KYC Account)' },
        {
          type: 'table',
          headers: ['Applicant Name', 'Email ID', 'Mobile no.'],
          rows: [[v.applicantName, v.applicantEmail, v.applicantMobile]],
        },
        {
          type: 'table',
          headers: ['Authorized Person Particulars', 'Details'],
          rows: [
            ['Authorized Person Name', v.memberName],
            ['Organization Name', v.firmName],
            ['Position / Designation', v.designation],
            ['Organization Identity Card Number', v.orgIdNumber],
            ['Office Address', v.firmAddress],
            ['Office Tel No.', v.officeTel],
            ['Mobile No.', v.firmPhone],
            ['Email ID', v.firmEmail],
          ],
        },
        {
          type: 'quote',
          text: 'Enclosed: ID card of Authorized signatory / identity letter issued by the organization / Proof of individuals’ association with organization.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature (Seal & Stamp)',
        rightLines: [`${v.memberName}`, `${v.designation}`, `Date: ${v.docDate}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 9. Government-Authorized-Signatory-Letter.pdf (VSign CA)
  'vsign-govt-authorized-signatory': {
    fields: (firm) => [
      { key: 'orgIdNumber', label: 'Govt. / Organization Identity Card Number', defaultValue: 'GOV-MH-2241', section: 'specific' },
      { key: 'officeTel', label: 'Office Tel No.', defaultValue: '0285-2631100', section: 'specific' },
      { key: 'applicantName', label: 'Applicant Government Employee Name', defaultValue: 'Shri Nilesh P. Parmar', section: 'client' },
      { key: 'applicantEmail', label: 'Applicant Govt. Email ID', defaultValue: 'nilesh.parmar@gov.in', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Mobile No.', defaultValue: '9825011223', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'GOVERNMENT AUTHORIZED SIGNATORY LETTER TO CA FOR e-Sign/DSC',
      subtitle: '(To be submitted to CA by Authorized Signatory)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'VSign CA,', '2nd Floor, Bhavna Building, V.S. Marg,', 'Prabhadevi, Mumbai – 400025.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, Controlling / Administrative Authority / Head of Office / Head of Department (HoD) of ${v.firmName}, have understood the requirements of eSign/DSC enrolments under provisions of Information Technology Act, and will authorize the employees in line with these requirements. I have enclosed my ID card / identity letter issued by the organization / Proof of association with the organization.`,
        },
        { type: 'quote', text: '(Note - Below information should be same as used in KYC Account)' },
        {
          type: 'table',
          headers: ['Applicant Name', 'Email ID', 'Mobile no.'],
          rows: [[v.applicantName, v.applicantEmail, v.applicantMobile]],
        },
        {
          type: 'table',
          headers: ['Authorized Person Particulars', 'Details'],
          rows: [
            ['Authorized Person Name', v.memberName],
            ['Organization Name', v.firmName],
            ['Position / Designation', v.designation],
            ['Organization Identity Card Number', v.orgIdNumber],
            ['Office Address', v.firmAddress],
            ['Office Tel No.', v.officeTel],
            ['Mobile No.', v.firmPhone],
            ['Email ID', v.firmEmail],
          ],
        },
        {
          type: 'quote',
          text: 'Enclosed: ID card of Authorized signatory / identity letter issued by the organization / Proof of individuals association with organization.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature (Seal & Stamp)',
        rightLines: [`${v.memberName}`, `${v.designation}`, `Date: ${v.docDate}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 10. Bank-Authorized-Signatory-Letter.pdf (VSign CA)
  'vsign-bank-authorized-signatory': {
    fields: (firm) => [
      { key: 'orgIdNumber', label: 'Bank Employee / Identity Card Number', defaultValue: 'BNK-PF-78412', section: 'specific' },
      { key: 'officeTel', label: 'Branch Office Tel No.', defaultValue: '0285-2620455', section: 'specific' },
      { key: 'applicantName', label: 'Bank Employee Applicant Name', defaultValue: 'Smt. Kavita R. Solanki', section: 'client' },
      { key: 'applicantEmail', label: 'Applicant Bank Email ID', defaultValue: 'kavita.solanki@bankexample.co.in', section: 'specific' },
      { key: 'applicantMobile', label: 'Applicant Mobile No.', defaultValue: '9898012345', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'BANK AUTHORIZED SIGNATORY LETTER TO CA FOR e-Sign/DSC',
      subtitle: '(To be submitted to CA by Authorized Signatory)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'VSign CA,', '2nd Floor, Bhavna Building, V.S. Marg,', 'Prabhadevi, Mumbai – 400025.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, Controlling / Branch Manager / Head of Office / Head of Department (HoD) of ${v.firmName}, have understood the requirements of eSign/DSC enrolments under provisions of Information Technology Act, and will authorize the employees mentioned here in line with those requirements. I have enclosed my ID card / identity letter issued by the organization / Proof of association with the organization.`,
        },
        { type: 'quote', text: '(Note - Below information should be same as used in KYC Account)' },
        {
          type: 'table',
          headers: ['Applicant Name', 'Email ID', 'Mobile no.'],
          rows: [[v.applicantName, v.applicantEmail, v.applicantMobile]],
        },
        {
          type: 'table',
          headers: ['Authorized Person Particulars', 'Details'],
          rows: [
            ['Authorized Person Name', v.memberName],
            ['Organization Name', v.firmName],
            ['Position / Designation', v.designation],
            ['Organization Identity Card Number', v.orgIdNumber],
            ['Office Address', v.firmAddress],
            ['Office Tel No.', v.officeTel],
            ['Mobile No.', v.firmPhone],
            ['Email ID', v.firmEmail],
          ],
        },
        {
          type: 'quote',
          text: 'Enclosed: ID card of Authorized signatory / identity letter issued by the organization / Proof of individuals association with organization.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature (Seal & Stamp)',
        rightLines: [`${v.memberName}`, `${v.designation}`, `Date: ${v.docDate}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 11. id-proof-letter.docx (VSign CA Organization Identity Proof Letter)
  'vsign-id-proof-letter': {
    fields: (firm) => [
      { key: 'employeeName', label: 'Name of the Employee (Applicant)', defaultValue: 'Shri Krunal H. Dave', section: 'client' },
      { key: 'employeeDesig', label: 'Designation of the Employee', defaultValue: 'Assistant Engineer / Officer', section: 'client' },
      { key: 'employeeId', label: 'Employee ID / Identity Details', defaultValue: 'EMP-2026-089', section: 'specific' },
      { key: 'employeeDept', label: 'Department of the Employee', defaultValue: 'Accounts & e-Procurement Department', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'IDENTITY PROOF ISSUED BY ORGANIZATION',
      subtitle: '(To be printed on Organization Letterhead with duly Sign and Stamp by the authorized person)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'VSign CA,', '2nd Floor, Bhavna Building, V.S. Marg,', 'Prabhadevi, Mumbai – 400025.'],
      paragraphs: [
        {
          type: 'table',
          headers: ['Particulars of Employee (Applicant)', 'Details', 'Photo & Specimen Signature Box'],
          rows: [
            ['Name of the Employee (Applicant)', v.employeeName, '[ Affix Passport Size Employee Photo ]'],
            ['Designation of the Employee (Applicant)', v.employeeDesig, '(Cross-Sign & Stamp over Photo)'],
            ['Identity Details (Employee ID)', v.employeeId, '___________________________'],
            ['Department of the Employee (Applicant)', v.employeeDept, '(Signature of the Employee)'],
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
          `Name of the Issuer: ${v.memberName}`,
          `Designation of the Issuer: ${v.designation}`,
          `Mobile Number: ${v.firmPhone}`,
        ],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 12. board-resolution-template.docx (VSign / Verasys)
  'vsign-board-resolution-dsc': {
    fields: (firm) => [
      { key: 'meetingDate', label: 'Date of Board Meeting', defaultValue: '20th December, 2026', section: 'client' },
      { key: 'meetingAddress', label: 'Place / Registered Office of Meeting', defaultValue: firm.address, section: 'client' },
      { key: 'authorizedPerson', label: 'Authorized Person (Mr./Ms.)', defaultValue: 'Mr. Vikramaditya N. Mehta', section: 'specific' },
      { key: 'caRecipient', label: 'Furnished To (Certifying Authority)', defaultValue: 'Verasys Technologies Pvt. Limited (VSign CA)', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'BOARD RESOLUTION (CERTIFIED TRUE COPY)',
      subtitle: '(To be printed on organization letterhead)',
      dateLine: `Date: ${v.docDate}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${v.firmName.toUpperCase()} HELD ON ${v.meetingDate} AT ${v.meetingAddress}.`,
        },
        {
          type: 'resolved',
          prefix: 'RESOLVED THAT',
          text: `the Company has decided to authorize Mr./Ms. ${v.authorizedPerson}, who is hereby authorized to sign and submit all the necessary papers, letters, forms, etc., to be submitted by the Company in connection with authorizing any of the personnel of the Company (applicant) to procure Digital Signature Certificate (DSC). The acts done and documents shall be binding on the Company until the same is withdrawn by giving written notice thereof.`,
        },
        {
          type: 'table',
          headers: ['Specimen Signatures of Authorised Signatory', 'Name & Designation'],
          rows: [['(Signature) __________________________________', `${v.authorizedPerson}`]],
        },
        {
          type: 'resolved',
          prefix: 'RESOLVED FURTHER THAT',
          text: `a copy of the above resolution duly certified as true by designated director / authorised signatory of the Company be furnished to ${v.caRecipient} and such other parties as may be required from time to time in connection with the above matter.`,
        },
      ],
      signatureBlock: {
        rightTitle: `For the Organization (${v.firmName})`,
        rightLines: ['(Seal & Signature)', `Name: ${v.memberName}`, `Designation: ${v.designation}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 13. revocation-form.pdf (VSign CA)
  'vsign-revocation-form': {
    fields: (firm) => [
      { key: 'applicationId', label: 'Application ID', defaultValue: 'VS-2026-441820', section: 'client' },
      { key: 'applicantName', label: 'Applicant Name (As per Certificate)', defaultValue: 'Shri Rajesh Kumar Patel', section: 'client' },
      { key: 'serialNo', label: 'Serial No. of Certificate', defaultValue: '7C14B09E2A3155F0', section: 'specific' },
      { key: 'revocationDateTime', label: 'Revocation Date & Time', defaultValue: '23rd December, 2026 at 12:00 PM', section: 'specific' },
      { key: 'certClass', label: 'Certificate Class', type: 'select', options: ['Class 3', 'Class 2', 'Document Signer', 'Code Signer', 'SSL'], defaultValue: 'Class 3', section: 'specific' },
      { key: 'certType', label: 'Certificate Type', type: 'select', options: ['Only Signing', 'Certificate Type (Encryption / Combo)'], defaultValue: 'Only Signing', section: 'specific' },
      { key: 'reason', label: 'Reason for Revocation', type: 'select', options: ['Private Key Compromise', 'Information in the Certificate has Changed', 'Death / Insolvency of the Subscriber', 'Dissolution / Winding up of the Company', 'Other (Please Specify)'], defaultValue: 'Private Key Compromise', section: 'specific' },
      { key: 'otherNote', label: 'Specification (if Other)', defaultValue: 'Token lost / misplaced', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => {
      const ck = (opt: string, cur: string) => `${cur === opt ? '[X]' : '[ ]'} ${opt}`;
      return {
        letterhead: buildLetterhead(v),
        title: 'DIGITAL SIGNATURE CERTIFICATE REVOCATION REQUEST FORM',
        subtitle: 'Certifying Authority: VERASYS TECHNOLOGIES PRIVATE LIMITED (VSign CA)',
        dateLine: `Date: ${v.docDate}`,
        addresseeLines: [
          'To,',
          'Verasys Technologies Private Limited,',
          '2nd Floor, Bhavna Building, V.S. Marg, Prabhadevi, Mumbai – 400025',
          'Website: www.vsign.in  |  Contact: 91 22 43156000  |  Email: info@vsign.in',
        ],
        subject: `DSC Revocation Request — Application ID: ${v.applicationId}`,
        paragraphs: [
          {
            type: 'table',
            headers: ['Revocation Request Field', 'Submitted Details / Selection'],
            rows: [
              ['Application ID', v.applicationId],
              ['Applicant Name (As per Certificate)', v.applicantName],
              ['Certificate Class', ['Class 2', 'Class 3', 'Document Signer', 'Code Signer', 'SSL'].map((o) => ck(o, v.certClass)).join('   ')],
              ['Certificate Type', ['Only Signing', 'Certificate Type (Encryption / Combo)'].map((o) => ck(o, v.certType)).join('   ')],
              ['Reason for Revocation', ['Private Key Compromise', 'Information in the Certificate has Changed', 'Death / Insolvency of the Subscriber', 'Dissolution / Winding up of the Company', `Other (Please Specify)${v.reason.startsWith('Other') && v.otherNote ? `: ${v.otherNote}` : ''}`].map((o, idx) => ck(idx === 4 ? 'Other (Please Specify)' : o, v.reason).replace(idx === 4 ? 'Other (Please Specify)' : '', o)).join('  |  ')],
              ['Serial No. of Certificate', v.serialNo],
              ['Revocation Date & Time', v.revocationDateTime],
            ],
          },
          {
            type: 'paragraph',
            text: 'I/We request Verasys Technologies Private Limited to revoke the above-mentioned Digital Signature Certificate immediately upon verification.',
          },
        ],
        signatureBlock: {
          rightTitle: 'Signature of Certificate Holder / Authorised Signatory',
          rightLines: [`Name: ${v.memberName}`, `Designation: ${v.designation}`, 'Organization Seal & Stamp'],
          place: v.place,
          date: v.docDate,
        },
      };
    },
  },

  // 14. Authorization_letter_formt_for_corporte_and_proprietor_draft.docx (XtraTrust)
  'xtratrust-corporate-authorization': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Authorized Applicant Name', defaultValue: 'Mr. Bhaveshbhai G. Virani', section: 'client' },
      { key: 'idDetails', label: 'Director / Partner / Signatory Govt. ID Card Details', defaultValue: 'PAN: AABPV1234K (Govt.-issued ID with Signature)', section: 'specific' },
      { key: 'websiteRef', label: 'Company Website (if any)', defaultValue: 'https://www.exampleenterprise.in', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER FOR APPLYING DIGITAL SIGNATURE CERTIFICATE (CORPORATE / PROPRIETOR)',
      subtitle: '(To be printed on Organization Letterhead along with Seal and Signed by the Authorised Signatory)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'XtraTrust Digisign Pvt. Ltd.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I hereby authorize ${v.applicantName} to apply for Digital Signature Certificate on behalf of our organization ${v.firmName}.`,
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
            ['Name of Director / Partner / Authorized Signatory', v.memberName],
            ['Designation', v.designation],
            ['Identity Details (Govt. ID Card with Signature)', v.idDetails],
            ['Organization Contact Number', v.firmPhone],
            ['Place', v.place],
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
        rightLines: [`${v.memberName} (${v.designation})`, `Date: ${v.docDate}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 15. Authorization_letter_Government_draft.docx (XtraTrust)
  'xtratrust-govt-authorization': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Authorized Officer / Employee Name', defaultValue: 'Shri Chiragbhai R. Chauhan', section: 'client' },
      { key: 'deptName', label: 'Government Department Name', defaultValue: firm.firmName, section: 'client' },
      { key: 'govtIdNumber', label: 'Govt. Identity Card Number (with Signature)', defaultValue: 'GJ-GOV-88412', section: 'specific' },
      { key: 'officeTel', label: 'Office Tel No.', defaultValue: '0285-2634500', section: 'specific' },
      { key: 'websiteRef', label: 'Website Reference (Optional)', defaultValue: 'https://gujarat.gov.in', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER FOR APPLYING DIGITAL SIGNATURE CERTIFICATE (GOVERNMENT)',
      subtitle: '(To be printed on Organization Letterhead along with Seal and Signed by the Authorised Signatory)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'XtraTrust Digisign Pvt. Ltd.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I hereby authorize ${v.applicantName} to apply for Digital Signature Certificate on behalf of our Government Department ${v.deptName}.`,
        },
        {
          type: 'paragraph',
          text: 'I have understood & accepted the requirements of eSign / DSC issuance under provisions of the Information Technology Act, and have acted in line with these requirements. I have enclosed my ID card / identity letter issued by the organization as a Proof of association with the organization.',
        },
        {
          type: 'table',
          headers: ['Particulars', 'Details'],
          rows: [
            ['Full Name', v.memberName],
            ['Department Name', v.deptName],
            ['Designation', v.designation],
            ['Govt. Identity Card Number (with Signature)', v.govtIdNumber],
            ['Office Address', v.firmAddress],
            ['Office Tel No.', v.officeTel],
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
        rightLines: [`${v.memberName} (${v.designation})`, `Date: ${v.docDate}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 16. Authorization_letter_Self_Govt.docx (XtraTrust)
  'xtratrust-self-govt-authorization': {
    fields: (firm) => [
      { key: 'selfApplicantName', label: 'Self-Authorizing Officer Name', defaultValue: firm.memberName, section: 'client' },
      { key: 'govtIdNumber', label: 'Government Identity Details / Card No.', defaultValue: 'GAZ-GJ-2026-109', section: 'specific' },
      { key: 'websiteRef', label: 'Department Website (if any)', defaultValue: 'https://gujarat.gov.in', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'SELF-AUTHORIZATION LETTER FOR APPLYING DSC (GOVERNMENT ORGANIZATION)',
      subtitle: '(To be printed on Organization Letterhead along with Seal and Signed by the Authorised Signatory)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'XtraTrust Digisign Pvt. Ltd.'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I hereby authorize ${v.selfApplicantName} to apply for Digital Signature Certificate on behalf of our Government Organization ${v.firmName}.`,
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
            ['Name of the Authorizing Person', v.memberName],
            ['Designation', v.designation],
            ['Identity Details', v.govtIdNumber],
            ['Place', v.place],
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
        rightLines: [`${v.memberName} (${v.designation})`, `Date: ${v.docDate}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 17. Authorization-Letter-for-Org-DSC.doc (ProDigiSign)
  'prodigisign-org-authorization': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Applicant Name (Mr./Ms.)', defaultValue: 'Shri Alpeshbhai V. Jadeja', section: 'client' },
      { key: 'applicantPan', label: 'Applicant PAN Number', defaultValue: 'ACZPJ4512N', section: 'specific' },
      { key: 'applicantDesig', label: 'Applicant Designation', defaultValue: 'Authorized Representative / Manager', section: 'specific' },
      { key: 'authorizingIdNo', label: 'Authorizing Person Identity Number (Attached)', defaultValue: 'PAN / Org ID: AABPS9988L', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER FOR ORGANIZATION DSC',
      subtitle: '(TO BE PRINTED ON THE ORGANISATION LETTERHEAD)',
      dateLine: `Date: ${v.docDate}`,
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
          text: `We hereby authorise Mr./Ms. ${v.applicantName} with PAN Number ${v.applicantPan}, working as ${v.applicantDesig} at ${v.firmName}, as authorised signatory of the organisation to apply for eKYC and Digital Signature Certificate on behalf of the organisation.`,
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
          `Name: ${v.memberName}`,
          `Designation: ${v.designation}`,
          `Identity Number (attached with letter): ${v.authorizingIdNo}`,
        ],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 18. Authority-letter-if-person-Government.doc (ProDigiSign)
  'prodigisign-govt-authorization': {
    fields: (firm) => [
      { key: 'deptName', label: 'Department Name', defaultValue: 'Public Works / Accounts Department', section: 'client' },
      { key: 'applicantName', label: 'Applicant Employee Name', defaultValue: 'Shri Manishbhai K. Bhatt', section: 'client' },
      { key: 'applicantDesig', label: 'Applicant Designation', defaultValue: 'Executive Engineer', section: 'specific' },
      { key: 'empCode', label: 'Employee Code / Employee ID No.', defaultValue: 'GOV-EMP-45012', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'AUTHORIZATION LETTER BY GOVT. ORGANIZATION',
      subtitle: '(TO BE PRINTED ON THE LETTERHEAD ONLY)',
      dateLine: `Date: ${v.docDate}`,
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
            `Organization Name: ${v.firmName}`,
            `Department Name: ${v.deptName}`,
            `Organization Address: ${v.firmAddress}`,
          ],
        },
        {
          type: 'table',
          headers: ['Applicant Name', 'Designation', 'Employee Code / Employee ID No.'],
          rows: [[v.applicantName, v.applicantDesig, v.empCode]],
        },
        {
          type: 'paragraph',
          text: 'We declare that the above employee(s) are alive and are authorized signatories of the Organization. They are authorized to approve signatures of other employees in our department and Organization. The above information submitted is correct as per my knowledge.',
        },
      ],
      signatureBlock: {
        rightTitle: 'For the Organization — Signature with Seal of Org/Dept.',
        rightLines: [
          `Authorizing Person Name: ${v.memberName}`,
          `Designation: ${v.designation}`,
          `Mobile No.: ${v.firmPhone}`,
        ],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 19. Board-of-resolution-if-applicant-Employee.doc (ProDigiSign)
  'prodigisign-board-resolution': {
    fields: (firm) => [
      { key: 'meetingDate', label: 'Board Meeting Date', defaultValue: '20th December, 2026', section: 'client' },
      { key: 'meetingAddress', label: 'Board Meeting Address', defaultValue: firm.address, section: 'client' },
      { key: 'authorizedPerson', label: 'Authorized Person (Mr./Ms.)', defaultValue: 'Mr. Sanjaykumar T. Patel', section: 'specific' },
      { key: 'authorizedDesig', label: 'Authorized Person Designation', defaultValue: 'Director / Authorised Signatory', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'BOARD RESOLUTION (FORMAT)',
      subtitle: '(To be printed on organization letterhead)',
      dateLine: `Date: ${v.docDate}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `Certified true copy of the resolution passed at the meeting of the Board of Directors of ${v.firmName} held on ${v.meetingDate} at ${v.meetingAddress}.`,
        },
        {
          type: 'resolved',
          prefix: 'RESOLVED THAT',
          text: `the company has decided to authorize Mr./Ms. ${v.authorizedPerson}, Designation: ${v.authorizedDesig}, who is an authorized signatory of the organization and is hereby authorized to sign and submit all the necessary papers, letters, forms, etc., to be submitted by the company in connection with authorizing any of the personnel of the company (applicant) to procure eKYC and Digital Signature Certificate (DSC). The acts done and documents shall be binding on the company until the same is withdrawn by giving written notice thereof.`,
        },
        {
          type: 'table',
          headers: ['Signature of Authorized Signatory', 'Name & Designation'],
          rows: [['(Signature) __________________________________', `${v.authorizedPerson} (${v.authorizedDesig})`]],
        },
        {
          type: 'resolved',
          prefix: 'RESOLVED FURTHER THAT',
          text: 'a copy of the above resolution duly certified as true by designated director / authorized signatory of the company be furnished to Professional Digisign Private Limited and such other parties as may be required from time to time in connection with the above matter.',
        },
      ],
      signatureBlock: {
        rightTitle: 'For the Organization — Signature with Seal of Org',
        rightLines: [`Name: ${v.memberName}`, `Designation: ${v.designation}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 20. Declaration-letter-for-Doc-Signer.doc (ProDigiSign)
  'prodigisign-doc-signer-declaration': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Document Signer Applicant Name', defaultValue: 'Shri Harshadbhai L. Mehta', section: 'client' },
      { key: 'applicantMobile', label: 'Verified Active Mobile No. for DSC', defaultValue: '9825098765', section: 'specific' },
      { key: 'caCompany', label: 'Certifying Authority', defaultValue: 'Professional Digisign Private Limited', section: 'specific' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'DECLARATION LETTER FOR DOCUMENT SIGNER CERTIFICATE',
      subtitle: '(Print on Organization Letterhead)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: [
        'To,',
        v.caCompany,
        'Office No. 238, F P 493, Patil Plaza,',
        'Mitra Mandal Chauk, Pune, Maharashtra – 411009.',
      ],
      subject: 'Applicant verification as per the CCA Guidelines for the purpose of Digital Signature Certificate Issuance',
      paragraphs: [
        { type: 'paragraph', text: 'Sir / Madam,' },
        {
          type: 'paragraph',
          text: `Herewith we are enclosing the Application form of ${v.applicantName} for Document Signer Certificate from ${v.caCompany}. We have gone through the Certification Practice Statement (CPS) of ${v.caCompany} and we agree to abide by the same.`,
        },
        {
          type: 'paragraph',
          text: 'As pre-requisite of the Identity Verification Guidelines by Controller of Certifying Authorities (CCA), we hereby certify as below:',
        },
        {
          type: 'bullet',
          items: [
            `1. All the applicants (as per names mentioned above) are working in ${v.firmName}, ${v.firmAddress}.`,
            '2. All the details of the Applicant(s) are physically verified by me.',
            `3. His/Her individual mobile number (${v.applicantMobile}) is active (contact no. to be put in Digital Signature (DSC)) and has been verified by me.`,
            '4. I am enclosing my self-attested ID Card.',
          ],
        },
        { type: 'paragraph', text: 'Thanking you,' },
      ],
      signatureBlock: {
        rightTitle: 'Authorized Signatory (Signature with Seal of Org.)',
        rightLines: [`Name: ${v.memberName}`, `Designation: ${v.designation}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  // 21. Security-Letter-for-Doc-Signer.doc (ProDigiSign)
  'prodigisign-doc-signer-security': {
    fields: (firm) => [
      { key: 'applicantName', label: 'Custodian / Applicant Name', defaultValue: 'Shri Harshadbhai L. Mehta', section: 'client' },
      ...letterHeadFields(firm),
    ],
    guide: DEFAULT_GUIDE,
    render: (v) => ({
      letterhead: buildLetterhead(v),
      title: 'SECURITY UNDERTAKING LETTER FOR DOCUMENT SIGNER CERTIFICATE (HSM)',
      subtitle: '(Print on Organization Letterhead)',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: [
        'To,',
        'Professional Digisign Private Limited,',
        'Office No. 238, F P 493, Patil Plaza,',
        'Mitra Mandal Chauk, Pune, Maharashtra – 411009.',
      ],
      subject: `Security Undertaking for Organizational Document Signer Certificate (For: ${v.memberName})`,
      paragraphs: [
        { type: 'paragraph', text: 'Sir / Madam,' },
        {
          type: 'bullet',
          items: [
            'I. I hereby declare and understand that the organizational Document Signer certificate issued to us will be used only for automated signing of documents / information and will not be used in any other context including individual signature.',
            'II. I hereby declare that necessary controls have been built in Software applications to ensure that there is no misuse.',
            'III. I hereby declare and understand that the documents / messages authenticated using organizational Document Signer Certificate issued to us carry organizational accountability.',
            `IV. The key pair was generated on a Hardware Security Module (HSM) which is under the administrative and physical custody of ${v.firmName} and signing key activation controls are only with ${v.applicantName}.`,
            `V. The HSM will not be used for any purpose other than for signature by ${v.applicantName}.`,
            'VI. The HSM has been configured to ensure that signing keys generated from HSM are not exportable from the HSM.',
            `VII. The DSC will be revoked immediately in the event of ${v.applicantName} quitting or being transferred from ${v.firmName}.`,
          ],
        },
        { type: 'paragraph', text: 'Thanking you,' },
      ],
      signatureBlock: {
        rightTitle: 'Authorized Signatory (Signature with Seal of Org.)',
        rightLines: [`Name: ${v.memberName}`, `Designation: ${v.designation}`],
        place: v.place,
        date: v.docDate,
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
      { key: 'clientName', label: 'Prepared For (Applicant / Client Name)', defaultValue: 'M/s. A B Infotech Client', section: 'client' },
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
        subtitle: `Prepared for ${v.clientName} — Category: ${cat} (${v.gstStatus})`,
        dateLine: `Date: ${v.docDate}`,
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
          rightTitle: `Checklist Issued By (${v.firmName})`,
          rightLines: [`${v.memberName} (${v.designation})`, `Contact: ${v.firmPhone}`],
          place: v.place,
          date: v.docDate,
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
    name: 'A B Infotech – DSC Request & Download Undertaking Letter',
    subCategory: 'A B Infotech Forms',
    lawRef: 'CCA Guidelines & FIPS 140-2 Level 2 USB Token Undertaking',
    filingInfo: 'Official Request + Undertaking',
    summary: 'Request letter to A B Infotech (Junagadh) for Class 3 DSC issuance, cash/DD payment receipt, enclosures checklist, and USB token download undertaking.',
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
    name: '(n)Code Solutions – Authorized Signatory Letter (eSign / DSC)',
    subCategory: '(n)Code Solutions',
    lawRef: 'IT Act, 2000 · (n)Code GIFT City Format',
    filingInfo: 'HoD / Controlling Officer Signatory',
    summary: 'Authorized Signatory Letter to (n)Code Solutions (GIFT City, Gandhinagar) with complete Authorized Person details table and ID enclosure.',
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
