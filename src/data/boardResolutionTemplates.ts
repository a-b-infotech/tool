import type { DocumentGuide, FieldDef, FirmProfile, GeneratedDocument, ToolItem } from '../types/tools';

interface ResolutionSpec {
  heading: string;
  sectionRef: string;
  filing: string;
  specificLabel: string;
  specificPlaceholder: string;
  operativeText: (v: Record<string, string>) => string[];
}

const b = (val: string | undefined, line = '________________________'): string => {
  const t = String(val || '').trim();
  return t || line;
};

const RESOLUTION_SPECS: Record<string, ResolutionSpec> = {
  'opening-a-bank-account': {
    heading: 'OPENING OF BANK CURRENT ACCOUNT',
    sectionRef: 'Section 179(3) of the Companies Act, 2013',
    filing: 'Board Minutes Book; Bank KYC & CTC submission (no ROC form required for private company)',
    specificLabel: 'Bank, Branch & Signatories / Mode of Operation',
    specificPlaceholder: 'e.g., Bank Name & Branch — to be operated jointly/severally by Mr. XYZ (Director) and Mrs. ABC (Director)',
    operativeText: (v) => [
      `a Current Account in the name of the Company be opened with ${b(v.specificDetails, '[Bank Name, Branch & Authorised Signatories]')}, and the said Bank be and is hereby authorised to honour all cheques, bills of exchange, promissory notes, and electronic fund transfers drawn, accepted, or endorsed on behalf of the Company.`,
      `the Authorised Signatories be and are hereby empowered to execute all account opening forms, KYC mandates, and specimen signature cards, and a Certified True Copy of this resolution be furnished to the Bank.`,
    ],
  },
  'changing-bank-signatories-mode-of-operation': {
    heading: 'MODIFICATION OF AUTHORISED SIGNATORIES & MODE OF OPERATION',
    sectionRef: 'Section 179(3) of the Companies Act, 2013',
    filing: 'Bank Mandate Revision Form & KYC of new signatories',
    specificLabel: 'Bank Account No. & Revised Signatory Mandate',
    specificPlaceholder: 'e.g., Bank Name Current A/c No. ________ — revised mode of operation & authorised signatories',
    operativeText: (v) => [
      `in supersession of all earlier resolutions in this behalf, the mode of operation and authorised signatories for ${b(v.specificDetails, '[Bank Account & Revised Signatory Mandate]')} be and are hereby revised with immediate effect.`,
      `the Bank be instructed to accept and act upon the revised specimen signatures and update the mandate accordingly.`,
    ],
  },
  'closing-a-bank-account': {
    heading: 'CLOSURE OF BANK ACCOUNT',
    sectionRef: 'Section 179(3) of the Companies Act, 2013',
    filing: 'Bank Account Closure Request + Unused Cheque Leaves Surrender',
    specificLabel: 'Bank Name, Branch, Account No. & Balance Transfer Account',
    specificPlaceholder: 'e.g., Bank Name, Branch, A/c No. ________ — transfer closing balance to A/c No. ________',
    operativeText: (v) => [
      `the Company’s bank account maintained with ${b(v.specificDetails, '[Bank Name, Branch & Account No.]')} be closed, and the Bank be requested to transfer any residual credit balance after recovering applicable charges.`,
      `${b(v.signingDirector, 'Authorised Director')} be and is hereby authorised to sign the account closure form, surrender unused cheque leaves/debit cards, and obtain closure confirmation.`,
    ],
  },
  'net-banking-and-digital-signatories': {
    heading: 'ACTIVATION OF CORPORATE NET BANKING & DIGITAL SIGNATORIES',
    sectionRef: 'Section 179(3) of the Companies Act, 2013',
    filing: 'Corporate Internet Banking (CIB) Maker-Checker Form with Bank',
    specificLabel: 'Bank Account & Maker / Checker Users & Daily Limits',
    specificPlaceholder: 'e.g., Bank A/c No. ________ — Maker & Checker names (Mr. XYZ) and daily limit',
    operativeText: (v) => [
      `the Company do avail Corporate Internet Banking, RTGS/NEFT/IMPS, and API banking facilities for ${b(v.specificDetails, '[Bank Account & Maker/Checker Particulars]')}.`,
      `the named Maker and Checker users be authorised to receive user IDs, tokens, and OTPs and approve digital transactions within the limits stated above.`,
    ],
  },
  'borrowing-availing-a-credit-facility': {
    heading: 'BORROWING / AVAILING CREDIT FACILITY FROM BANK / NBFC',
    sectionRef: 'Section 179(3)(d) & Section 180(1)(c), Companies Act, 2013',
    filing: 'Form MGT-14 within 30 days (for public companies / specified entities; private companies exempt under MCA Notification dated 05.06.2015)',
    specificLabel: 'Lender Name, Facility Type & Sanction Limit',
    specificPlaceholder: 'e.g., Bank / NBFC Name — Credit Facility & Sanction Limit as per Sanction Letter dated ________',
    operativeText: (v) => [
      `pursuant to Section 179(3)(d) of the Companies Act, 2013 and within the borrowing limits approved under Section 180(1)(c) (where applicable), the consent of the Board be and is hereby accorded to avail ${b(v.specificDetails, '[Lender Name, Facility Type & Sanction Limit]')}.`,
      `${b(v.signingDirector, 'Authorised Director')} be and is hereby authorised to execute the loan agreement, demand promissory note, hypothecation deeds, and all ancillary security documents on behalf of the Company.`,
    ],
  },
  'creating-a-charge-mortgage-for-a-loan': {
    heading: 'CREATION OF CHARGE / MORTGAGE ON ASSETS OF THE COMPANY',
    sectionRef: 'Section 77 & Section 179(3), Companies Act, 2013',
    filing: 'Form CHG-1 with ROC within 30 days of creation of charge',
    specificLabel: 'Charge Holder, Facility Amount & Charged Assets',
    specificPlaceholder: 'e.g., Bank / Financial Institution — Charged assets and credit facility amount',
    operativeText: (v) => [
      `pursuant to Sections 77 and 179 of the Companies Act, 2013, the Company do create a first/pari-passu charge on its movable and immovable properties in favour of ${b(v.specificDetails, '[Charge Holder, Assets & Amount]')}.`,
      `${b(v.signingDirector, 'Authorised Director')} be authorised to execute the Memorandum of Deposit of Title Deeds / Deed of Hypothecation and file e-Form CHG-1 with the Registrar of Companies within 30 days.`,
    ],
  },
  'investing-the-funds-of-the-company': {
    heading: 'INVESTMENT OF SURPLUS FUNDS OF THE COMPANY',
    sectionRef: 'Section 179(3)(e) & Section 186, Companies Act, 2013',
    filing: 'Register of Investments (MBP-2) & MGT-14 (if public company)',
    specificLabel: 'Investment Instrument, Amount & Tenure',
    specificPlaceholder: 'e.g., Fixed Deposit / Mutual Fund / Securities up to Rs. ________ within Sec. 186 limits',
    operativeText: (v) => [
      `pursuant to Section 179(3)(e) and Section 186 of the Companies Act, 2013, the Company be authorised to invest its surplus funds in ${b(v.specificDetails, '[Investment Instrument, Amount & Tenure]')}.`,
      `${b(v.signingDirector, 'Authorised Director')} be and is hereby authorised to execute application forms, KYC, and redemption instructions and enter particulars in Form MBP-2.`,
    ],
  },
  'giving-a-loan-guarantee-or-security': {
    heading: 'GRANTING OF INTER-CORPORATE LOAN / GUARANTEE / SECURITY',
    sectionRef: 'Section 179(3)(f), Section 185 & Section 186, Companies Act, 2013',
    filing: 'Form MBP-2 Register; MGT-14 (if applicable); verify Sec. 185 & 186(2) limits',
    specificLabel: 'Borrower / Beneficiary, Amount, Rate of Interest & Tenure',
    specificPlaceholder: 'e.g., Unsecured Loan of Rs. ________ to M/s. XYZ Pvt. Ltd. at ____% p.a. for ____ months',
    operativeText: (v) => [
      `pursuant to Sections 179(3)(f), 185, and 186 of the Companies Act, 2013, consent of the Board be and is hereby accorded to grant ${b(v.specificDetails, '[Borrower, Amount, Interest Rate & Tenure]')}, which is within the prescribed 60% / 100% limits under Section 186(2).`,
      `${b(v.signingDirector, 'Authorised Director')} be authorised to execute the loan/guarantee agreement and record the transaction in the statutory Register MBP-2.`,
    ],
  },
  'vehicle-equipment-loan': {
    heading: 'AVAILING VEHICLE / EQUIPMENT FINANCE LOAN',
    sectionRef: 'Section 179(3)(d) & Section 77, Companies Act, 2013',
    filing: 'Form CHG-1 (within 30 days if hypothecation registered with ROC)',
    specificLabel: 'Lender, Asset Description & Loan Amount',
    specificPlaceholder: 'e.g., Bank / NBFC — Commercial Vehicle / Equipment Loan of Rs. ________',
    operativeText: (v) => [
      `the Company do avail a vehicle/equipment loan from ${b(v.specificDetails, '[Lender, Asset & Loan Amount]')}.`,
      `${b(v.signingDirector, 'Authorised Director')} be authorised to sign loan agreements, RTO Form 34 / hypothecation endorsements, ECS mandates, and file Form CHG-1 if required.`,
    ],
  },
  'appointing-an-additional-director': {
    heading: 'APPOINTMENT OF ADDITIONAL DIRECTOR',
    sectionRef: 'Section 161(1) & Section 152, Companies Act, 2013',
    filing: 'Form DIR-12 within 30 days (attach DIR-2, MBP-1, DIR-8 & Board Resolution)',
    specificLabel: 'Additional Director Name, DIN & Tenure',
    specificPlaceholder: 'e.g., Mr./Ms. XYZ (DIN: ________), holding office up to the next AGM',
    operativeText: (v) => [
      `pursuant to Section 161(1) of the Companies Act, 2013 and Articles of Association, ${b(v.specificDetails, '[Additional Director Name & DIN]')}, who has submitted consent in Form DIR-2 and declarations in Form DIR-8 and MBP-1, be and is hereby appointed as an Additional Director of the Company with immediate effect.`,
      `${b(v.signingDirector, 'Authorised Director')} be authorised to file Form DIR-12 with the Registrar of Companies within 30 days and update the Register of Directors.`,
    ],
  },
  'filling-a-casual-vacancy-of-a-director': {
    heading: 'APPOINTMENT TO FILL CASUAL VACANCY OF A DIRECTOR',
    sectionRef: 'Section 161(4), Companies Act, 2013',
    filing: 'Form DIR-12 within 30 days; ratify at immediate next General Meeting',
    specificLabel: 'Incoming Director (DIN) & Vacating Director Details',
    specificPlaceholder: 'e.g., Mr. XYZ (DIN: ________) appointed in place of Mr. ABC who vacated office on DD/MM/YYYY',
    operativeText: (v) => [
      `pursuant to Section 161(4) of the Companies Act, 2013, ${b(v.specificDetails, '[Incoming Director & Vacating Director Particulars]')}, be and is hereby appointed as a Director of the Company to fill the casual vacancy, subject to approval of members in the immediate next general meeting.`,
      `${b(v.signingDirector, 'Authorised Director')} be authorised to file e-Form DIR-12 with the ROC within 30 days.`,
    ],
  },
  'noting-a-directors-resignation': {
    heading: 'NOTING OF RESIGNATION OF DIRECTOR',
    sectionRef: 'Section 168, Companies Act, 2013',
    filing: 'Company files Form DIR-12 within 30 days; Director may file DIR-11',
    specificLabel: 'Resigning Director Name, DIN & Effective Date',
    specificPlaceholder: 'e.g., Mr./Ms. XYZ (DIN: ________) with effect from DD/MM/YYYY',
    operativeText: (v) => [
      `the resignation letter tendered by ${b(v.specificDetails, '[Resigning Director Name, DIN & Effective Date]')} be and is hereby accepted and taken on record, and the Board places on record its appreciation for the valuable services rendered during his/her tenure.`,
      `${b(v.signingDirector, 'Authorised Director')} be authorised to file Form DIR-12 with the Registrar of Companies within 30 days and update the Register of Directors.`,
    ],
  },
  'appointing-a-managing-whole-time-director': {
    heading: 'APPOINTMENT OF MANAGING / WHOLE-TIME DIRECTOR',
    sectionRef: 'Sections 196, 197, 203 & Schedule V, Companies Act, 2013',
    filing: 'Form MR-1 (within 60 days), Form DIR-12 (within 30 days), MGT-14 (if applicable)',
    specificLabel: 'Appointee Name, DIN, Tenure & Remuneration',
    specificPlaceholder: 'e.g., Mr. XYZ (DIN: ________) as Managing Director for 5 years w.e.f. DD/MM/YYYY',
    operativeText: (v) => [
      `pursuant to Sections 196, 197, 203 and Schedule V of the Companies Act, 2013, and subject to members' approval in general meeting (where applicable), ${b(v.specificDetails, '[Appointee Name, DIN, Tenure & Remuneration]')}, be and is hereby appointed.`,
      `${b(v.signingDirector, 'Authorised Director')} be authorised to file e-Forms DIR-12, MR-1, and MGT-14 (if applicable) with the ROC.`,
    ],
  },
  'appointing-a-company-secretary': {
    heading: 'APPOINTMENT OF WHOLE-TIME COMPANY SECRETARY (KMP)',
    sectionRef: 'Section 203 & Rule 8A, Companies (Appointment & Remuneration of Managerial Personnel) Rules, 2014',
    filing: 'Form DIR-12 (within 30 days) & Form MGT-14 (for public companies)',
    specificLabel: 'CS Name, ICSI Membership No. & Effective Date',
    specificPlaceholder: 'e.g., Mr./Ms. XYZ (ACS/FCS ________, eCSIN: ________) w.e.f. DD/MM/YYYY',
    operativeText: (v) => [
      `pursuant to Section 203 of the Companies Act, 2013 and Rule 8 / 8A, ${b(v.specificDetails, '[Company Secretary Name, ICSI No. & Effective Date]')}, be and is hereby appointed as Whole-Time Company Secretary and Key Managerial Personnel (KMP) of the Company.`,
      `${b(v.signingDirector, 'Authorised Director')} be authorised to issue the appointment letter and file Form DIR-12 within 30 days.`,
    ],
  },
  'appointing-a-chief-financial-officer': {
    heading: 'APPOINTMENT OF CHIEF FINANCIAL OFFICER (CFO)',
    sectionRef: 'Section 203 & Section 179(3), Companies Act, 2013',
    filing: 'Form DIR-12 (within 30 days) & MGT-14 (for public companies)',
    specificLabel: 'CFO Name, PAN & Effective Date',
    specificPlaceholder: 'e.g., Mr./Ms. XYZ (PAN: ________) as Chief Financial Officer w.e.f. DD/MM/YYYY',
    operativeText: (v) => [
      `pursuant to Section 203 of the Companies Act, 2013, ${b(v.specificDetails, '[CFO Name, PAN & Effective Date]')}, be and is hereby appointed as the Chief Financial Officer (Key Managerial Personnel) of the Company.`,
      `${b(v.signingDirector, 'Authorised Director')} be authorised to file Form DIR-12 with the Registrar of Companies within 30 days.`,
    ],
  },
  'noting-the-directors-mbp-1-and-dir-8': {
    heading: 'TAKING NOTE OF DISCLOSURES IN FORM MBP-1 AND FORM DIR-8',
    sectionRef: 'Section 184(1) & Section 164(2), Companies Act, 2013',
    filing: 'Preserve in Registered Office for 8 years; file MGT-14 if public company',
    specificLabel: 'Financial Year & Directors Covered',
    specificPlaceholder: 'e.g., Financial Year 2026-27 — Form MBP-1 and Form DIR-8 received from all Directors',
    operativeText: (v) => [
      `the disclosures of interest in Form MBP-1 under Section 184(1) and intimations of non-disqualification in Form DIR-8 under Section 164(2) submitted by the Directors for ${b(v.specificDetails, 'Financial Year ________')} be and are hereby noted and taken on record.`,
      `the particulars be entered in the Register of Contracts/Arrangements (Form MBP-4) wherever applicable.`,
    ],
  },
  're-designating-a-director-as-whole-time-director': {
    heading: 'RE-DESIGNATION OF DIRECTOR AS WHOLE-TIME DIRECTOR',
    sectionRef: 'Sections 196, 197, 203 & Schedule V, Companies Act, 2013',
    filing: 'Form DIR-12 (30 days), Form MR-1 (60 days), MGT-14 (if applicable)',
    specificLabel: 'Director Name, DIN & Revised Terms',
    specificPlaceholder: 'e.g., Mr./Ms. XYZ (DIN: ________) re-designated as Whole-Time Director w.e.f. DD/MM/YYYY',
    operativeText: (v) => [
      `pursuant to Sections 196, 197 and Schedule V of the Companies Act, 2013, ${b(v.specificDetails, '[Director Name, DIN & Revised Designation Terms]')}, subject to shareholders' approval if required.`,
      `${b(v.signingDirector, 'Authorised Director')} be authorised to file e-Forms DIR-12 and MR-1 with the Registrar of Companies.`,
    ],
  },
};

function getGenericResolutionSpec(_slug: string, name: string): ResolutionSpec {
  const low = name.toLowerCase();
  if (low.includes('authorisation') || low.includes('power of attorney')) {
    return {
      heading: name.toUpperCase(),
      sectionRef: 'Section 179 & Section 21, Companies Act, 2013',
      filing: 'Furnish Certified True Copy to respective portal / department / authority',
      specificLabel: 'Authorised Person Name, Designation & Scope',
      specificPlaceholder: `e.g., Mr. XYZ (Director) — authorised to execute filings and represent the Company for ${name}`,
      operativeText: (v) => [
        `${b(v.specificDetails, '[Authorised Person Name, Designation & Scope]')} be and is hereby appointed and authorised as the Authorised Signatory / Attorney of the Company for the aforesaid purpose.`,
        `all acts, deeds, returns, declarations, and documents executed by the said Authorised Signatory in pursuance of this resolution shall be valid and binding upon the Company.`,
      ],
    };
  }
  if (low.includes('office') || low.includes('premises') || low.includes('name') || low.includes('objects')) {
    return {
      heading: name.toUpperCase(),
      sectionRef: 'Sections 12, 13 & 179, Companies Act, 2013',
      filing: 'Form INC-22 / MGT-14 / INC-24 / RUN as applicable within 30 days',
      specificLabel: 'Particulars of Change / Premises / Clause',
      specificPlaceholder: `Enter details relating to ${name} (effective date, new address / clause)`,
      operativeText: (v) => [
        `subject to such statutory approvals and shareholders' consent (where required under Section 12/13), the proposal regarding ${b(v.specificDetails, `[Details of ${name}]`)} be and is hereby approved.`,
        `${b(v.signingDirector, 'Authorised Director')} be and is hereby authorised to execute necessary agreements/notices and file requisite e-Forms (INC-22 / MGT-14 / INC-24) with the Registrar of Companies.`,
      ],
    };
  }
  if (low.includes('share') || low.includes('rights') || low.includes('bonus') || low.includes('demat') || low.includes('capital') || low.includes('placement')) {
    return {
      heading: name.toUpperCase(),
      sectionRef: 'Sections 42, 46, 56, 61, 62, 63 & 29, Companies Act, 2013',
      filing: 'Form PAS-3 / SH-7 / MGT-14 / PAS-6 / SH-4 as applicable',
      specificLabel: 'Share Class, Quantity, Face Value & Allottee/RTA Details',
      specificPlaceholder: 'e.g., Quantity & Class of Shares, Face Value, Allottee / RTA details',
      operativeText: (v) => [
        `pursuant to applicable provisions of the Companies Act, 2013 and Articles of Association, the Board hereby approves ${name.toLowerCase()} on the following terms: ${b(v.specificDetails, '[Share Class, Quantity & Terms]')}.`,
        `${b(v.signingDirector, 'Authorised Director')} be authorised to issue share certificates / file PAS-3 / SH-7 / coordinate with NSDL/CDSL/RTA and update statutory registers.`,
      ],
    };
  }
  return {
    heading: name.toUpperCase(),
    sectionRef: 'Sections 123, 129, 134, 135, 138, 139, 148 & 188, Companies Act, 2013',
    filing: 'Form AOC-4 / ADT-1 / MGT-14 / CRA-2 / CSR-2 as applicable',
    specificLabel: 'Financial Year, Parties, Amount & Key Terms',
    specificPlaceholder: `Enter Financial Year, parties, amount & terms for ${name}`,
    operativeText: (v) => [
      `pursuant to the applicable provisions of the Companies Act, 2013 and rules made thereunder, the Board hereby approves ${name.toLowerCase()} (${b(v.specificDetails, `[Particulars for ${name}]`)}).`,
      `${b(v.signingDirector, 'Authorised Director')} be and is hereby authorised to sign, execute, and file all requisite returns, notices, and e-Forms with the Registrar of Companies and other authorities.`,
    ],
  };
}

export function getBoardResolutionConfig(tool: ToolItem): {
  fields: (firm: FirmProfile) => FieldDef[];
  guide: DocumentGuide;
  render: (v: Record<string, string>) => GeneratedDocument;
} {
  const id = tool.id;
  const spec = RESOLUTION_SPECS[id] || getGenericResolutionSpec(id, tool.name);

  return {
    fields: (firm) => [
      { key: 'companyName', label: 'Company Name', placeholder: 'Enter Company Name (e.g., M/s. XYZ Private Limited)', defaultValue: '', section: 'client' },
      { key: 'cin', label: 'CIN', placeholder: 'Enter 21-character CIN', defaultValue: '', section: 'client' },
      { key: 'regOffice', label: 'Registered Office Address', placeholder: 'Enter Registered Office Address', defaultValue: '', section: 'client' },
      { key: 'meetingDate', label: 'Board Meeting Date & Time', placeholder: 'e.g., DD/MM/YYYY at 11:00 A.M.', defaultValue: '', section: 'specific' },
      { key: 'venue', label: 'Meeting Venue', placeholder: 'Registered Office of the Company', defaultValue: 'Registered Office of the Company', section: 'specific' },
      { key: 'specificDetails', label: spec.specificLabel, type: 'textarea', placeholder: spec.specificPlaceholder, defaultValue: '', section: 'specific' },
      { key: 'signingDirector', label: 'Certifying Director / CS Name & DIN', placeholder: 'Mr. XYZ (Director, DIN: ________)', defaultValue: '', section: 'firm' },
      { key: 'place', label: 'Place', placeholder: 'Enter Place / City', defaultValue: firm.city || '', section: 'firm' },
      { key: 'docDate', label: 'CTC Issue Date', placeholder: 'DD/MM/YYYY', defaultValue: '', section: 'firm' },
    ],
    guide: {
      why: `Provides a ready-to-file Certified True Copy (CTC) of the Board Resolution for "${tool.name}" under ${spec.sectionRef}.`,
      when: [`Whenever the Board approves ${tool.name.toLowerCase()} and a Certified True Copy is required for banks, ROC, GST, or statutory records.`],
      whatYouNeed: ['Company Name, CIN, Registered Office address, Board Meeting date/venue, specific transaction particulars, and certifying Director/CS details.'],
      howToPrepare: ['Print on the Company’s official letterhead.', 'Have a Director or Company Secretary sign under "Certified True Copy" with DIN/Membership No. and Company stamp.', `Statutory Filing / Action: ${spec.filing}.`],
      lawReferences: [spec.sectionRef, 'Secretarial Standard-1 (SS-1) on Meetings of the Board of Directors', `Filing Note: ${spec.filing}`],
      faqs: [
        { q: 'Who can certify a True Copy of a Board Resolution?', a: 'Any Director, Managing Director, Whole-time Director, or Company Secretary of the Company.' },
        { q: 'What is the filing timeline if MGT-14 / DIR-12 / CHG-1 applies?', a: 'Most ROC event-based filings must be submitted within 30 days of passing the Board Resolution to avoid additional fees.' },
      ],
    },
    render: (v) => {
      const clauses = spec.operativeText(v);
      const companyDisplay = b(v.companyName);
      return {
        title: 'CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS',
        subtitle: `${companyDisplay}  |  CIN: ${b(v.cin, '_____________________')}`,
        dateLine: `Registered Office: ${b(v.regOffice)}`,
        paragraphs: [
          {
            type: 'paragraph',
            text: `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${companyDisplay.toUpperCase()} HELD ON ${b(v.meetingDate, '____/____/________').toUpperCase()} AT ${b(v.venue, 'REGISTERED OFFICE OF THE COMPANY').toUpperCase()}.`,
          },
          { type: 'heading', text: `${spec.heading}` },
          ...clauses.map((txt, idx) => ({
            type: 'resolved' as const,
            prefix: idx === 0 ? '“RESOLVED THAT' : '“RESOLVED FURTHER THAT',
            text: idx === clauses.length - 1 ? `${txt}”` : txt,
          })),
          {
            type: 'paragraph',
            text: `Statutory Reference: ${spec.sectionRef}. Filing / Compliance Note: ${spec.filing}.`,
          },
        ],
        signatureBlock: {
          rightTitle: `// CERTIFIED TRUE COPY //   For ${companyDisplay}`,
          rightLines: [b(v.signingDirector, 'Authorised Director (DIN: ________)'), 'Authorised Signatory'],
          place: b(v.place, '____________'),
          date: b(v.docDate, '____/____/________'),
        },
      };
    },
  };
}
