import type { DocumentGuide, FieldDef, FirmProfile, GeneratedDocument, ToolItem } from '../types/tools';

interface ResolutionSpec {
  heading: string;
  sectionRef: string;
  filing: string;
  specificLabel: string;
  specificDefault: string;
  operativeText: (v: Record<string, string>) => string[];
}

const RESOLUTION_SPECS: Record<string, ResolutionSpec> = {
  'opening-a-bank-account': {
    heading: 'OPENING OF BANK CURRENT ACCOUNT',
    sectionRef: 'Section 179(3) of the Companies Act, 2013',
    filing: 'Board Minutes Book; Bank KYC & CTC submission (no ROC form required for private company)',
    specificLabel: 'Bank, Branch & Signatories / Mode of Operation',
    specificDefault: 'HDFC Bank Limited, Anna Salai Branch, Chennai — to be operated jointly/severally by Shri Vikram Aditya (Director) and Smt. Ananya Iyer (Director)',
    operativeText: (v) => [
      `a Current Account in the name of the Company be opened with ${v.specificDetails}, and the said Bank be and is hereby authorised to honour all cheques, bills of exchange, promissory notes, and electronic fund transfers drawn, accepted, or endorsed on behalf of the Company.`,
      `the Authorised Signatories be and are hereby empowered to execute all account opening forms, KYC mandates, and specimen signature cards, and a Certified True Copy of this resolution be furnished to the Bank.`,
    ],
  },
  'changing-bank-signatories-mode-of-operation': {
    heading: 'MODIFICATION OF AUTHORISED SIGNATORIES & MODE OF OPERATION',
    sectionRef: 'Section 179(3) of the Companies Act, 2013',
    filing: 'Bank Mandate Revision Form & KYC of new signatories',
    specificLabel: 'Bank Account No. & Revised Signatory Mandate',
    specificDefault: 'HDFC Bank Current A/c No. 50200012345678 — Superseding earlier instructions, authorised to be operated jointly by any two Directors up to ₹ 10,00,000',
    operativeText: (v) => [
      `in supersession of all earlier resolutions in this behalf, the mode of operation and authorised signatories for ${v.specificDetails} be and are hereby revised with immediate effect.`,
      `the Bank be instructed to accept and act upon the revised specimen signatures and update the mandate accordingly.`,
    ],
  },
  'closing-a-bank-account': {
    heading: 'CLOSURE OF BANK ACCOUNT',
    sectionRef: 'Section 179(3) of the Companies Act, 2013',
    filing: 'Bank Account Closure Request + Unused Cheque Leaves Surrender',
    specificLabel: 'Bank Name, Branch, Account No. & Balance Transfer Account',
    specificDefault: 'ICICI Bank, Guindy Branch, A/c No. 000905012345 — transfer closing balance to HDFC Bank A/c No. 50200012345678',
    operativeText: (v) => [
      `the Company’s bank account maintained with ${v.specificDetails} be closed, and the Bank be requested to transfer any residual credit balance after recovering applicable charges.`,
      `${v.signingDirector} be and is hereby authorised to sign the account closure form, surrender unused cheque leaves/debit cards, and obtain closure confirmation.`,
    ],
  },
  'net-banking-and-digital-signatories': {
    heading: 'ACTIVATION OF CORPORATE NET BANKING & DIGITAL SIGNATORIES',
    sectionRef: 'Section 179(3) of the Companies Act, 2013',
    filing: 'Corporate Internet Banking (CIB) Maker-Checker Form with Bank',
    specificLabel: 'Bank Account & Maker / Checker Users & Daily Limits',
    specificDefault: 'HDFC Bank A/c No. 50200012345678 — Maker: Accounts Manager; Checker/Authoriser: Shri Vikram Aditya (Director), Daily Limit ₹ 25,00,000',
    operativeText: (v) => [
      `the Company do avail Corporate Internet Banking, RTGS/NEFT/IMPS, and API banking facilities for ${v.specificDetails}.`,
      `the named Maker and Checker users be authorised to receive user IDs, tokens, and OTPs and approve digital transactions within the limits stated above.`,
    ],
  },
  'borrowing-availing-a-credit-facility': {
    heading: 'BORROWING / AVAILING CREDIT FACILITY FROM BANK / NBFC',
    sectionRef: 'Section 179(3)(d) & Section 180(1)(c), Companies Act, 2013',
    filing: 'Form MGT-14 within 30 days (for public companies / specified entities; private companies exempt under MCA Notification dated 05.06.2015)',
    specificLabel: 'Lender Name, Facility Type & Sanction Limit',
    specificDefault: 'State Bank of India — Cash Credit Limit of ₹ 2,00,00,000/- and Term Loan of ₹ 1,00,00,000/- as per Sanction Letter dated 15th December, 2026',
    operativeText: (v) => [
      `pursuant to Section 179(3)(d) of the Companies Act, 2013 and within the borrowing limits approved under Section 180(1)(c) (where applicable), the consent of the Board be and is hereby accorded to avail ${v.specificDetails}.`,
      `${v.signingDirector} be and is hereby authorised to execute the loan agreement, demand promissory note, hypothecation deeds, and all ancillary security documents on behalf of the Company.`,
    ],
  },
  'creating-a-charge-mortgage-for-a-loan': {
    heading: 'CREATION OF CHARGE / MORTGAGE ON ASSETS OF THE COMPANY',
    sectionRef: 'Section 77 & Section 179(3), Companies Act, 2013',
    filing: 'Form CHG-1 with ROC within 30 days of creation of charge',
    specificLabel: 'Charge Holder, Facility Amount & Charged Assets',
    specificDefault: 'State Bank of India — Hypothecation of inventories & book debts and equitable mortgage of factory land & building for credit facility of ₹ 3,00,00,000/-',
    operativeText: (v) => [
      `pursuant to Sections 77 and 179 of the Companies Act, 2013, the Company do create a first/pari-passu charge on its movable and immovable properties in favour of ${v.specificDetails}.`,
      `${v.signingDirector} be authorised to execute the Memorandum of Deposit of Title Deeds / Deed of Hypothecation and file e-Form CHG-1 with the Registrar of Companies within 30 days.`,
    ],
  },
  'investing-the-funds-of-the-company': {
    heading: 'INVESTMENT OF SURPLUS FUNDS OF THE COMPANY',
    sectionRef: 'Section 179(3)(e) & Section 186, Companies Act, 2013',
    filing: 'Register of Investments (MBP-2) & MGT-14 (if public company)',
    specificLabel: 'Investment Instrument, Amount & Tenure',
    specificDefault: 'Fixed Deposit / Debt Mutual Fund / Equity Shares up to ₹ 50,00,000/- with HDFC Bank / SBI Mutual Fund within Section 186 limits',
    operativeText: (v) => [
      `pursuant to Section 179(3)(e) and Section 186 of the Companies Act, 2013, the Company be authorised to invest its surplus funds in ${v.specificDetails}.`,
      `${v.signingDirector} be and is hereby authorised to execute application forms, KYC, and redemption instructions and enter particulars in Form MBP-2.`,
    ],
  },
  'giving-a-loan-guarantee-or-security': {
    heading: 'GRANTING OF INTER-CORPORATE LOAN / GUARANTEE / SECURITY',
    sectionRef: 'Section 179(3)(f), Section 185 & Section 186, Companies Act, 2013',
    filing: 'Form MBP-2 Register; MGT-14 (if applicable); verify Sec. 185 & 186(2) limits',
    specificLabel: 'Borrower / Beneficiary, Amount, Rate of Interest & Tenure',
    specificDefault: 'Unsecured Loan of ₹ 25,00,000/- to ABC Manufacturing Pvt Ltd at 9.50% p.a. (not lower than prevailing G-Sec yield u/s 186(7)) for 24 months',
    operativeText: (v) => [
      `pursuant to Sections 179(3)(f), 185, and 186 of the Companies Act, 2013, consent of the Board be and is hereby accorded to grant ${v.specificDetails}, which is within the prescribed 60% / 100% limits under Section 186(2).`,
      `${v.signingDirector} be authorised to execute the loan/guarantee agreement and record the transaction in the statutory Register MBP-2.`,
    ],
  },
  'vehicle-equipment-loan': {
    heading: 'AVAILING VEHICLE / EQUIPMENT FINANCE LOAN',
    sectionRef: 'Section 179(3)(d) & Section 77, Companies Act, 2013',
    filing: 'Form CHG-1 (within 30 days if hypothecation registered with ROC)',
    specificLabel: 'Lender, Asset Description & Loan Amount',
    specificDefault: 'ICICI Bank Limited — Commercial Vehicle / Machinery Loan of ₹ 18,50,000/- for 48 months against hypothecation of the financed asset',
    operativeText: (v) => [
      `the Company do avail a vehicle/equipment loan from ${v.specificDetails}.`,
      `${v.signingDirector} be authorised to sign loan agreements, RTO Form 34 / hypothecation endorsements, ECS mandates, and file Form CHG-1 if required.`,
    ],
  },
  'appointing-an-additional-director': {
    heading: 'APPOINTMENT OF ADDITIONAL DIRECTOR',
    sectionRef: 'Section 161(1) & Section 152, Companies Act, 2013',
    filing: 'Form DIR-12 within 30 days (attach DIR-2, MBP-1, DIR-8 & Board Resolution)',
    specificLabel: 'Additional Director Name, DIN & Tenure',
    specificDefault: 'Smt. Meera Krishnan (DIN: 08765432), holding office up to the date of the next Annual General Meeting',
    operativeText: (v) => [
      `pursuant to Section 161(1) of the Companies Act, 2013 and Articles of Association, ${v.specificDetails}, who has submitted consent in Form DIR-2 and declarations in Form DIR-8 and MBP-1, be and is hereby appointed as an Additional Director of the Company with immediate effect.`,
      `${v.signingDirector} be authorised to file Form DIR-12 with the Registrar of Companies within 30 days and update the Register of Directors.`,
    ],
  },
  'filling-a-casual-vacancy-of-a-director': {
    heading: 'APPOINTMENT TO FILL CASUAL VACANCY OF A DIRECTOR',
    sectionRef: 'Section 161(4), Companies Act, 2013',
    filing: 'Form DIR-12 within 30 days; ratify at immediate next General Meeting',
    specificLabel: 'Incoming Director (DIN) & Vacating Director Details',
    specificDefault: 'Shri Karthik Sundaram (DIN: 07654321) appointed in place of Shri R. Narayanan who resigned on 10th December, 2026',
    operativeText: (v) => [
      `pursuant to Section 161(4) of the Companies Act, 2013, ${v.specificDetails}, be and is hereby appointed as a Director of the Company to fill the casual vacancy, subject to approval of members in the immediate next general meeting.`,
      `${v.signingDirector} be authorised to file e-Form DIR-12 with the ROC within 30 days.`,
    ],
  },
  'noting-a-directors-resignation': {
    heading: 'NOTING OF RESIGNATION OF DIRECTOR',
    sectionRef: 'Section 168, Companies Act, 2013',
    filing: 'Company files Form DIR-12 within 30 days; Director may file DIR-11',
    specificLabel: 'Resigning Director Name, DIN & Effective Date',
    specificDefault: 'Shri R. Narayanan (DIN: 06543210) with effect from 23rd December, 2026',
    operativeText: (v) => [
      `the resignation letter tendered by ${v.specificDetails} be and is hereby accepted and taken on record, and the Board places on record its appreciation for the valuable services rendered during his/her tenure.`,
      `${v.signingDirector} be authorised to file Form DIR-12 with the Registrar of Companies within 30 days and update the Register of Directors.`,
    ],
  },
  'appointing-a-managing-whole-time-director': {
    heading: 'APPOINTMENT OF MANAGING / WHOLE-TIME DIRECTOR',
    sectionRef: 'Sections 196, 197, 203 & Schedule V, Companies Act, 2013',
    filing: 'Form MR-1 (within 60 days), Form DIR-12 (within 30 days), MGT-14 (if applicable)',
    specificLabel: 'Appointee Name, DIN, Tenure & Remuneration',
    specificDefault: 'Shri Vikram Aditya (DIN: 09876543) as Managing Director for 5 years w.e.f. 1st January, 2027 at remuneration of ₹ 2,50,000/- per month',
    operativeText: (v) => [
      `pursuant to Sections 196, 197, 203 and Schedule V of the Companies Act, 2013, and subject to members' approval in general meeting (where applicable), ${v.specificDetails}, be and is hereby appointed.`,
      `${v.signingDirector} be authorised to file e-Forms DIR-12, MR-1, and MGT-14 (if applicable) with the ROC.`,
    ],
  },
  'appointing-a-company-secretary': {
    heading: 'APPOINTMENT OF WHOLE-TIME COMPANY SECRETARY (KMP)',
    sectionRef: 'Section 203 & Rule 8A, Companies (Appointment & Remuneration of Managerial Personnel) Rules, 2014',
    filing: 'Form DIR-12 (within 30 days) & Form MGT-14 (for public companies)',
    specificLabel: 'CS Name, ICSI Membership No. & Effective Date',
    specificDefault: 'Ms. Divya Subramanian (ACS 54321, eCSIN: A054321F000123456) w.e.f. 1st January, 2027',
    operativeText: (v) => [
      `pursuant to Section 203 of the Companies Act, 2013 and Rule 8 / 8A, ${v.specificDetails}, be and is hereby appointed as Whole-Time Company Secretary and Key Managerial Personnel (KMP) of the Company.`,
      `${v.signingDirector} be authorised to issue the appointment letter and file Form DIR-12 within 30 days.`,
    ],
  },
  'appointing-a-chief-financial-officer': {
    heading: 'APPOINTMENT OF CHIEF FINANCIAL OFFICER (CFO)',
    sectionRef: 'Section 203 & Section 179(3), Companies Act, 2013',
    filing: 'Form DIR-12 (within 30 days) & MGT-14 (for public companies)',
    specificLabel: 'CFO Name, PAN & Effective Date',
    specificDefault: 'Shri Suresh Balakrishnan (CA, PAN: BDFPS4321K) as Chief Financial Officer w.e.f. 1st January, 2027',
    operativeText: (v) => [
      `pursuant to Section 203 of the Companies Act, 2013, ${v.specificDetails}, be and is hereby appointed as the Chief Financial Officer (Key Managerial Personnel) of the Company.`,
      `${v.signingDirector} be authorised to file Form DIR-12 with the Registrar of Companies within 30 days.`,
    ],
  },
  'noting-the-directors-mbp-1-and-dir-8': {
    heading: 'TAKING NOTE OF DISCLOSURES IN FORM MBP-1 AND FORM DIR-8',
    sectionRef: 'Section 184(1) & Section 164(2), Companies Act, 2013',
    filing: 'Preserve in Registered Office for 8 years; file MGT-14 if public company',
    specificLabel: 'Financial Year & Directors Covered',
    specificDefault: 'Financial Year 2026-27 — Form MBP-1 and Form DIR-8 received from all Directors on the Board',
    operativeText: (v) => [
      `the disclosures of interest in Form MBP-1 under Section 184(1) and intimations of non-disqualification in Form DIR-8 under Section 164(2) submitted by the Directors for ${v.specificDetails} be and are hereby noted and taken on record.`,
      `the particulars be entered in the Register of Contracts/Arrangements (Form MBP-4) wherever applicable.`,
    ],
  },
  're-designating-a-director-as-whole-time-director': {
    heading: 'RE-DESIGNATION OF DIRECTOR AS WHOLE-TIME DIRECTOR',
    sectionRef: 'Sections 196, 197, 203 & Schedule V, Companies Act, 2013',
    filing: 'Form DIR-12 (30 days), Form MR-1 (60 days), MGT-14 (if applicable)',
    specificLabel: 'Director Name, DIN & Revised Terms',
    specificDefault: 'Smt. Ananya Iyer (DIN: 08877665) re-designated from Non-Executive Director to Whole-Time Director for 3 years w.e.f. 1st January, 2027',
    operativeText: (v) => [
      `pursuant to Sections 196, 197 and Schedule V of the Companies Act, 2013, ${v.specificDetails}, subject to shareholders' approval if required.`,
      `${v.signingDirector} be authorised to file e-Forms DIR-12 and MR-1 with the Registrar of Companies.`,
    ],
  },
};

function getGenericResolutionSpec(slug: string, name: string): ResolutionSpec {
  const low = name.toLowerCase();
  if (low.includes('authorisation') || low.includes('power of attorney')) {
    return {
      heading: name.toUpperCase(),
      sectionRef: 'Section 179 & Section 21, Companies Act, 2013',
      filing: 'Furnish Certified True Copy to respective portal / department / authority',
      specificLabel: 'Authorised Person Name, Designation & Scope',
      specificDefault: `Shri Vikram Aditya (Director) — authorised to sign applications, returns, digital filings, replies, and represent the Company for ${name}`,
      operativeText: (v) => [
        `${v.specificDetails} be and is hereby appointed and authorised as the Authorised Signatory / Attorney of the Company for the aforesaid purpose.`,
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
      specificDefault: `Details relating to ${name}: Effective from 1st January, 2027; New Address / Proposal duly verified`,
      operativeText: (v) => [
        `subject to such statutory approvals and shareholders' consent (where required under Section 12/13), the proposal regarding ${v.specificDetails} be and is hereby approved.`,
        `${v.signingDirector} be and is hereby authorised to execute necessary agreements/notices and file requisite e-Forms (INC-22 / MGT-14 / INC-24) with the Registrar of Companies.`,
      ],
    };
  }
  if (low.includes('share') || low.includes('rights') || low.includes('bonus') || low.includes('demat') || low.includes('capital') || low.includes('placement')) {
    return {
      heading: name.toUpperCase(),
      sectionRef: 'Sections 42, 46, 56, 61, 62, 63 & 29, Companies Act, 2013',
      filing: 'Form PAS-3 / SH-7 / MGT-14 / PAS-6 / SH-4 as applicable',
      specificLabel: 'Share Class, Quantity, Face Value & Allottee/RTA Details',
      specificDefault: `10,000 Equity Shares of ₹ 10/- each (₹ 1,00,000/- total) — update statutory Registers MGT-1 & SH-1/Demat records`,
      operativeText: (v) => [
        `pursuant to applicable provisions of the Companies Act, 2013 and Articles of Association, the Board hereby approves ${name.toLowerCase()} on the following terms: ${v.specificDetails}.`,
        `${v.signingDirector} be authorised to issue share certificates / file PAS-3 / SH-7 / coordinate with NSDL/CDSL/RTA and update statutory registers.`,
      ],
    };
  }
  return {
    heading: name.toUpperCase(),
    sectionRef: 'Sections 123, 129, 134, 135, 138, 139, 148 & 188, Companies Act, 2013',
    filing: 'Form AOC-4 / ADT-1 / MGT-14 / CRA-2 / CSR-2 as applicable',
    specificLabel: 'Financial Year, Parties, Amount & Key Terms',
    specificDefault: `Pertaining to Financial Year 2026-27 — Terms and particulars for ${name} duly reviewed and placed before the Board`,
    operativeText: (v) => [
      `pursuant to the applicable provisions of the Companies Act, 2013 and rules made thereunder, the Board hereby approves ${name.toLowerCase()} (${v.specificDetails}).`,
      `${v.signingDirector} be and is hereby authorised to sign, execute, and file all requisite returns, notices, and e-Forms with the Registrar of Companies and other authorities.`,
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
      { key: 'companyName', label: 'Company Name', defaultValue: 'Lakshmi Textiles Private Limited', section: 'client' },
      { key: 'cin', label: 'CIN', defaultValue: 'U17111TN2018PTC123456', section: 'client' },
      { key: 'regOffice', label: 'Registered Office Address', defaultValue: 'No. 12, Anna Salai, Teynampet, Chennai – 600018', section: 'client' },
      { key: 'meetingDate', label: 'Board Meeting Date & Time', defaultValue: '23rd December, 2026 at 11:00 A.M.', section: 'specific' },
      { key: 'venue', label: 'Meeting Venue', defaultValue: 'Registered Office of the Company', section: 'specific' },
      { key: 'specificDetails', label: spec.specificLabel, type: 'textarea', defaultValue: spec.specificDefault, section: 'specific' },
      { key: 'signingDirector', label: 'Certifying Director / CS Name & DIN', defaultValue: 'Shri Vikram Aditya (Director, DIN: 09876543)', section: 'firm' },
      { key: 'place', label: 'Place', defaultValue: firm.city || 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'CTC Issue Date', defaultValue: '23rd December, 2026', section: 'firm' },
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
      return {
        title: 'CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS',
        subtitle: `${v.companyName}  |  CIN: ${v.cin}`,
        dateLine: `Registered Office: ${v.regOffice}`,
        paragraphs: [
          {
            type: 'paragraph',
            text: `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF ${v.companyName.toUpperCase()} HELD ON ${v.meetingDate.toUpperCase()} AT ${v.venue.toUpperCase()}.`,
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
          rightTitle: `// CERTIFIED TRUE COPY //   For ${v.companyName}`,
          rightLines: [v.signingDirector, 'Authorised Signatory'],
          place: v.place,
          date: v.docDate,
        },
      };
    },
  };
}
