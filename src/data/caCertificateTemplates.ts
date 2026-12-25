import type { DocumentGuide, FieldDef, FirmProfile, GeneratedDocument, ToolItem } from '../types/tools';

interface CertProfile {
  addressee: string;
  scopeNote: string;
  tableHeaders: string[];
  defaultRows: string;
  recordsVerified: string;
}

function classifyCertificate(tool: ToolItem): CertProfile {
  const low = tool.name.toLowerCase();

  if (low.includes('net worth') && (low.includes('individual') || low.includes('visa') || low.includes('investor'))) {
    return {
      addressee: 'Whomsoever It May Concern / Visa & Immigration Authority',
      scopeNote: 'Statement of Assets, Liabilities, and Net Worth of the Individual as on the valuation date',
      tableHeaders: ['Particulars of Assets / Liabilities', 'Basis of Valuation', 'Amount (₹)'],
      defaultRows:
        'Immovable Residential Property (Self-occupied)|Registered Valuer / Guideline Value|85,00,000\nBank Fixed Deposits & Savings Balances|Bank Balance Certificates|24,50,000\nListed Equity & Mutual Funds|Market Value as on date|18,25,000\nLess: Housing Loan Outstanding|Bank Loan Statement|(22,75,000)\nNET WORTH (Total Assets less Liabilities)|Net Worth|1,05,00,000',
      recordsVerified: 'Income Tax Returns, Bank Statements, Demat Holdings, Title Deeds, and Loan Confirmations',
    };
  }

  if (low.includes('turnover') || low.includes('export') || low.includes('profitability') || low.includes('similar works')) {
    return {
      addressee: 'Whomsoever It May Concern / Tender Issuing Authority',
      scopeNote: 'Year-wise Turnover / Revenue / Profitability extracted from Audited Financial Statements & GST Returns',
      tableHeaders: ['Financial Year', 'Turnover / Revenue (₹)', 'Net Profit / Remarks (₹)'],
      defaultRows:
        'FY 2023-24|4,85,20,000|42,10,000 (Audited)\nFY 2024-25|6,12,40,000|58,35,000 (Audited)\nFY 2025-26|7,45,80,000|71,20,000 (Audited)\nAverage Annual Turnover (3 Years)|6,14,46,667|Computed as simple average',
      recordsVerified: 'Audited Profit & Loss Accounts, Balance Sheets, Tax Audit Reports (Form 3CD), and GSTR-9/GSTR-3B',
    };
  }

  if (low.includes('drawing power') || low.includes('book debts') || low.includes('stock') || low.includes('dscr') || low.includes('working capital')) {
    return {
      addressee: 'The Branch Manager, Financing Bank / Consortium Leader',
      scopeNote: 'Verification of Working Capital / Stock / Book Debts / Financial Ratios per Sanction Terms',
      tableHeaders: ['Particulars', 'Gross Value / Formula', 'Eligible / Computed Value'],
      defaultRows:
        'Raw Material & Finished Goods Stock|As per Stock Register|1,45,00,000\nLess: Unpaid Sundry Creditors (Margin 25%)|Net Paid Stock|(35,00,000)\nEligible Book Debts (up to 90 days)|Ageing Verified|92,00,000\nComputed Drawing Power (after Bank Margin)|75% on Stock & 75% on Debtors|1,51,50,000',
      recordsVerified: 'Stock Registers, Debtors Ageing Schedule, Purchase/Sales Invoices, and Bank Sanction Letter',
    };
  }

  if (low.includes('gst') || low.includes('itc') || low.includes('customs') || low.includes('tds')) {
    return {
      addressee: 'The Proper Officer / Jurisdictional Assistant Commissioner of GST & Central Tax',
      scopeNote: 'Statutory Verification of Tax Paid, ITC Claimed, Turnover Reconciliation, or Unjust Enrichment',
      tableHeaders: ['Tax Period / Head', 'As per Books of Account (₹)', 'As per GST / Tax Returns (₹)'],
      defaultRows:
        'Taxable Outward Supplies (IGST/CGST/SGST)|5,40,00,000|5,40,00,000\nInput Tax Credit Availed / Transferred|48,60,000|48,60,000\nTax Incidence Passed On to Any Other Person|NIL (Incidence borne by claimant)|Verified from Books & Invoices',
      recordsVerified: 'Books of Account, Tax Invoices, Electronic Credit/Cash Ledgers, GSTR-1, GSTR-3B, and GSTR-2B',
    };
  }

  if (low.includes('rera') || low.includes('real estate')) {
    return {
      addressee: 'The Real Estate Regulatory Authority (RERA) & Project Promoter',
      scopeNote: 'RERA Form-3 Chartered Accountant Certificate for Project Cost Incurred & Withdrawal from 70% Designated Account',
      tableHeaders: ['Cost Component', 'Estimated Cost (₹)', 'Incurred & Paid till Date (₹)'],
      defaultRows:
        '1. Land Cost (Acquisition & Premium)|4,50,00,000|4,50,00,000\n2. Development & Construction Cost|12,00,00,000|6,80,00,000\n3. Proportionate Total Cost Incurred|16,50,00,000|11,30,00,000 (68.48%)\n4. Eligible Withdrawal Limit (70% A/c)|Less: Earlier Withdrawals|Net Eligible Amount Verified',
      recordsVerified: 'Audited Project Books, Architect Certificate (Form 1), Engineer Certificate (Form 2), and RERA Escrow Passbook',
    };
  }

  if (low.includes('fema') || low.includes('odi') || low.includes('nro') || low.includes('nbfc') || low.includes('sebi') || low.includes('irdai')) {
    return {
      addressee: 'Authorised Dealer (AD Category-I) Bank / RBI / SEBI / IRDAI',
      scopeNote: 'Regulatory Valuation / Net Owned Fund / Repatriation Source Verification under FEMA / RBI / Sectoral Norms',
      tableHeaders: ['Regulatory Parameter', 'Computation Basis', 'Verified Figure'],
      defaultRows:
        'Paid-up Equity Capital + Free Reserves|Audited Balance Sheet|3,25,00,000\nLess: Accumulated Losses & Intangible Assets|As per RBI Master Direction|(15,00,000)\nNet Owned Fund / Fair Value per Share|DCF / NAV / Regulatory Formula|3,10,00,000 (₹ 142.50 / share)',
      recordsVerified: 'Audited Financial Statements, Share Register, Valuation Workings, Bank Remittance Advices (FIRC/BRC)',
    };
  }

  if (low.includes('stk-2') || low.includes('form 24') || low.includes('form 17') || low.includes('form 18') || low.includes('dpt-3') || low.includes('nclt')) {
    return {
      addressee: 'The Registrar of Companies (ROC) / National Company Law Tribunal (NCLT)',
      scopeNote: 'Statutory Statement of Accounts / Assets & Liabilities / Deposits as of the cut-off date',
      tableHeaders: ['Particulars (Assets / Liabilities / Deposits)', 'As per Audited / Cut-off Books', 'Amount (₹)'],
      defaultRows:
        'Paid-up Capital & Reserves|Cut-off Statement of Accounts|10,00,000\nSecured & Unsecured Creditors|Nil / Settled as per Ledger|0\nCash & Bank Balances|Closing Bank Confirmation|45,000\nStatutory Liabilities Pending|Nil (All returns filed)|0',
      recordsVerified: 'Audited Financial Statements, Trial Balance as on cut-off date (within 30 days), Bank Closure/Statements, and Creditor Ledgers',
    };
  }

  return {
    addressee: 'Whomsoever It May Concern / Statutory Authority / Financial Institution',
    scopeNote: `Verification and Certification for ${tool.name} based on Books of Account and supporting records`,
    tableHeaders: ['Particulars / Metric', 'Reference / Period', 'Verified Value / Amount (₹)'],
    defaultRows:
      'Gross Revenue / Eligible Amount|FY 2025-26 (Audited)|2,45,00,000\nNet Eligible / Certified Figure|As per Books & Supporting Records|1,85,00,000\nCompliance / Verification Status|Verified up to Certificate Date|Complied',
    recordsVerified: 'Audited Financial Statements, Trial Balance, Statutory Registers, Bank Statements, and Management Representations',
  };
}

export function getCaCertificateConfig(tool: ToolItem): {
  fields: (firm: FirmProfile) => FieldDef[];
  guide: DocumentGuide;
  render: (v: Record<string, string>) => GeneratedDocument;
} {
  const profile = classifyCertificate(tool);

  return {
    fields: (firm) => [
      { key: 'entityName', label: 'Client / Entity / Individual Name', placeholder: 'Enter Client / Entity Name (e.g., M/s. XYZ / Mr. XYZ)', defaultValue: '', section: 'client' },
      { key: 'panOrCin', label: 'PAN / CIN / Registration No.', placeholder: 'Enter PAN / CIN / Reg. No.', defaultValue: '', section: 'client' },
      { key: 'entityAddress', label: 'Client Address', placeholder: 'Enter Client / Entity Address', defaultValue: '', section: 'client' },
      { key: 'addressee', label: 'Addressed To', defaultValue: profile.addressee, section: 'specific' },
      { key: 'periodOrDate', label: 'Relevant Period / Valuation Date', placeholder: 'e.g., FY 2025-26 / As at 31st March, 2026', defaultValue: 'Financial Year 2025-26 / As at 31st March, 2026', section: 'specific' },
      {
        key: 'scheduleRows',
        label: 'Certificate Schedule (Format: Item | Basis/Period | Amount per line)',
        type: 'textarea',
        defaultValue: profile.defaultRows,
        section: 'specific',
        help: 'Use "|" to separate columns on each line; updates the table live.',
      },
      { key: 'recordsVerified', label: 'Records & Documents Verified', type: 'textarea', defaultValue: profile.recordsVerified, section: 'specific' },
      {
        key: 'includeMrl',
        label: 'Include Client Representation Note?',
        type: 'select',
        options: ['Yes – Append Client Representation Reference', 'No – Certificate Only'],
        defaultValue: 'Yes – Append Client Representation Reference',
        section: 'specific',
      },
      { key: 'udin', label: 'UDIN (18-digit ICAI UDIN)', placeholder: 'Enter 18-digit ICAI UDIN', defaultValue: '', section: 'firm' },
      { key: 'firmName', label: 'CA Firm Name', placeholder: 'Enter CA Firm Name', defaultValue: firm.firmName, section: 'firm' },
      { key: 'frn', label: 'Firm Registration No. (FRN)', placeholder: 'Enter FRN', defaultValue: firm.frn, section: 'firm' },
      { key: 'memberName', label: 'Signing CA Name', placeholder: 'Enter Signing CA Name', defaultValue: firm.memberName, section: 'firm' },
      { key: 'membershipNo', label: 'Membership No.', placeholder: 'Enter ICAI Membership No.', defaultValue: firm.membershipNo, section: 'firm' },
      { key: 'designation', label: 'Designation', placeholder: 'Partner / Proprietor', defaultValue: firm.designation, section: 'firm' },
      { key: 'firmAddress', label: 'Firm Address', placeholder: 'Enter Firm Address', defaultValue: firm.address, section: 'firm' },
      { key: 'firmEmail', label: 'Firm Email', placeholder: 'Enter Firm Email', defaultValue: firm.email, section: 'firm' },
      { key: 'place', label: 'Place', placeholder: 'Enter Place / City', defaultValue: firm.city, section: 'firm' },
      { key: 'docDate', label: 'Certificate Date', placeholder: 'DD/MM/YYYY', defaultValue: '', section: 'firm' },
    ],
    guide: {
      why: `Drafted in alignment with the ICAI Guidance Note on Reports or Certificates for Special Purposes (Revised 2016) for "${tool.name}", clearly demarcating Management Responsibility, Practitioner Responsibility, and Restriction on Use.`,
      when: [`Whenever a bank, visa authority, tender portal, regulator, or statutory body requests a CA Certificate for ${tool.name.toLowerCase()}.`],
      whatYouNeed: ['Client entity details (Name, PAN/CIN, Address), verified books/documents, itemized figures for the schedule, and a valid 18-digit UDIN generated on udin.icai.org.'],
      howToPrepare: [
        'Obtain a signed Management Representation Letter and primary evidence before certifying.',
        'Print on CA Firm letterhead, sign with Membership No. & FRN, and generate UDIN within 60 days (preferably immediately before signing).',
      ],
      lawReferences: [
        'ICAI Guidance Note on Reports or Certificates for Special Purposes (Revised 2016)',
        'SAE 3400 / SRS 4400 (as applicable)',
        'ICAI UDIN Mandatory Guidelines (effective 1st February, 2019)',
      ],
      faqs: [
        { q: 'Is UDIN mandatory on every CA Certificate?', a: 'Yes. Every certificate issued by a practising Chartered Accountant in India must carry a valid 18-digit UDIN generated on udin.icai.org.' },
        { q: 'Why does the template include a Restriction on Use clause?', a: 'The ICAI Guidance Note mandates restricting distribution/use strictly to the specified purpose and addressee to limit unintended third-party reliance.' },
      ],
    },
    render: (v) => {
      const b = (val: string | undefined, line = '________________________') => String(val || '').trim() || line;
      const entityName = b(v.entityName);
      const panOrCin = b(v.panOrCin);
      const entityAddress = b(v.entityAddress);
      const firmName = b(v.firmName, 'CA FIRM LETTERHEAD');
      const frn = b(v.frn, '____________');
      const memberName = b(v.memberName);
      const membershipNo = b(v.membershipNo, '____________');
      const docDate = b(v.docDate, '____/____/________');

      const parsedRows = (v.scheduleRows || '')
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean)
        .map((r) => {
          const cols = r.split('|').map((c) => c.trim());
          while (cols.length < 3) cols.push('—');
          return cols.slice(0, 3);
        });

      const paragraphs: GeneratedDocument['paragraphs'] = [
        {
          type: 'paragraph',
          text: `We have been requested by ${entityName} (PAN/CIN: ${panOrCin}), having its address at ${entityAddress}, to issue a certificate in respect of "${tool.name}" for ${v.periodOrDate}.`,
        },
        { type: 'heading', text: '1. Management’s Responsibility' },
        {
          type: 'paragraph',
          text: `The preparation and completeness of the underlying books of account, financial statements, schedules, and representations relating to ${profile.scopeNote} is the sole responsibility of the Management / Applicant. This responsibility includes designing, implementing, and maintaining internal controls relevant to the compilation of accurate financial information.`,
        },
        { type: 'heading', text: '2. Practitioner’s Responsibility' },
        {
          type: 'paragraph',
          text: `Our responsibility is to examine the books of account and relevant records produced before us and express reasonable/limited assurance thereon in accordance with the Guidance Note on Reports or Certificates for Special Purposes issued by the Institute of Chartered Accountants of India (ICAI). We have verified: ${v.recordsVerified}.`,
        },
        { type: 'heading', text: '3. Certified Particulars / Schedule' },
        {
          type: 'table',
          headers: profile.tableHeaders,
          rows: parsedRows.length ? parsedRows : [['Certified Item', v.periodOrDate, 'As verified']],
        },
        { type: 'heading', text: '4. Certificate & Conclusion' },
        {
          type: 'paragraph',
          text: `Based on our examination of the books of account, records, and explanations provided to us by ${entityName}, we certify that the particulars stated in the schedule above are true, correct, and in accordance with the audited/verified records produced before us for ${v.periodOrDate}.`,
        },
        { type: 'heading', text: '5. Restriction on Use' },
        {
          type: 'paragraph',
          text: `This certificate is issued at the specific request of ${entityName} solely for submission to ${v.addressee} in connection with ${tool.name} and should not be used for any other purpose or distributed to any other party without our prior written consent.`,
        },
      ];

      if ((v.includeMrl || '').startsWith('Yes')) {
        paragraphs.push({
          type: 'quote',
          text: `Note: Management Representation & Working Paper Reference maintained on file confirming completeness of all records submitted for ${tool.name}.`,
        });
      }

      return {
        title: `INDEPENDENT PRACTITIONER’S CERTIFICATE — ${tool.name.toUpperCase()}`,
        subtitle: 'Issued pursuant to the ICAI Guidance Note on Reports or Certificates for Special Purposes',
        letterhead: {
          firmName,
          subtitle: `Chartered Accountants (FRN: ${frn})`,
          address: b(v.firmAddress, 'Office Address: __________________________________________________'),
          email: b(v.firmEmail, 'Email: ______________________'),
        },
        dateLine: `Date: ${docDate}`,
        addresseeLines: ['To,', v.addressee],
        subject: `Certificate for ${tool.name} — ${entityName} (${v.periodOrDate})`,
        paragraphs,
        signatureBlock: {
          rightTitle: `For ${firmName}, Chartered Accountants`,
          rightLines: [
            memberName,
            `${b(v.designation, 'Partner / Proprietor')}  |  Membership No.: ${membershipNo}`,
            `FRN: ${frn}`,
          ],
          place: b(v.place, '____________'),
          date: docDate,
          udin: b(v.udin, '__________________'),
        },
      };
    },
  };
}
