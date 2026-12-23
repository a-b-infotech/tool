import type { DocumentGuide, FieldDef, FirmProfile, GeneratedDocument } from '../types/tools';

export interface KitTemplateSpec {
  fields: (firm: FirmProfile) => FieldDef[];
  guide: DocumentGuide;
  render: (v: Record<string, string>, firm: FirmProfile) => GeneratedDocument;
}

const commonFirmFields = (firm: FirmProfile): FieldDef[] => [
  { key: 'firmName', label: 'CA Firm Name', defaultValue: firm.firmName, section: 'firm' },
  { key: 'frn', label: 'Firm Registration No. (FRN)', defaultValue: firm.frn, section: 'firm' },
  { key: 'memberName', label: 'Signing CA Name', defaultValue: firm.memberName, section: 'firm' },
  { key: 'membershipNo', label: 'ICAI Membership No.', defaultValue: firm.membershipNo, section: 'firm' },
  { key: 'designation', label: 'Designation', defaultValue: firm.designation, section: 'firm' },
  { key: 'firmAddress', label: 'Firm Address', defaultValue: firm.address, section: 'firm' },
  { key: 'firmEmail', label: 'Firm Email', defaultValue: firm.email, section: 'firm' },
  { key: 'place', label: 'Place', defaultValue: firm.city, section: 'firm' },
  { key: 'docDate', label: 'Document Date', defaultValue: '23rd December, 2026', section: 'firm' },
];

export const KIT_TEMPLATES: Record<string, KitTemplateSpec> = {
  // ==================== PARTNERSHIP FIRM KIT (7) ====================
  'partnership-deed': {
    fields: () => [
      { key: 'firmEntityName', label: 'Partnership Firm Name', defaultValue: 'M/s. Sri Venkateswara Enterprises', section: 'client' },
      { key: 'businessNature', label: 'Nature of Business', defaultValue: 'Trading and distribution of industrial hardware, electrical supplies, and allied goods', section: 'client' },
      { key: 'principalPlace', label: 'Principal Place of Business', defaultValue: 'No. 45, Mount Road, Guindy, Chennai – 600032, Tamil Nadu', section: 'client' },
      { key: 'commencementDate', label: 'Commencement Date', defaultValue: '1st April, 2026', section: 'specific' },
      { key: 'partner1', label: 'First Partner (Name & Father/Spouse & Address)', type: 'textarea', defaultValue: 'Shri Arjun Sharma, S/o Shri Ramesh Sharma, aged 38 years, residing at 14, Adyar Bridge Road, Chennai – 600020', section: 'specific' },
      { key: 'partner2', label: 'Second Partner (Name & Father/Spouse & Address)', type: 'textarea', defaultValue: 'Smt. Priya Nair, W/o Shri Karthik Nair, aged 35 years, residing at 22, Besant Nagar 4th Avenue, Chennai – 600090', section: 'specific' },
      { key: 'totalCapital', label: 'Total Initial Capital (₹)', defaultValue: '₹ 10,00,000 (Rupees Ten Lakhs only)', section: 'specific' },
      { key: 'capitalRatio', label: 'Capital & Profit Sharing Ratio', defaultValue: '50% : 50% equally between the First Partner and Second Partner', section: 'specific' },
      { key: 'interestRate', label: 'Interest on Capital (% p.a., Sec. 40(b))', defaultValue: '12% per annum simple interest', section: 'specific' },
      { key: 'remunerationClause', label: 'Working Partner Remuneration', defaultValue: 'As permissible under Section 40(b)(v) of the Income-tax Act, 1961 on book profit', section: 'specific' },
      { key: 'executionPlace', label: 'Place of Execution', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date of Execution', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'A Partnership Deed is the foundational written agreement governing the rights, duties, capital contribution, profit-sharing ratio, interest on capital, and working partner remuneration under the Indian Partnership Act, 1932 and Section 40(b) of the Income-tax Act, 1961.',
      when: ['When forming a new partnership firm.', 'Before applying for firm PAN, GST registration, bank current account, or Registrar of Firms registration.'],
      whatYouNeed: ['Full legal names, ages, father/spouse names, and residential addresses of all partners.', 'Firm name, principal business address, and nature of business.', 'Capital contribution, profit/loss sharing ratio, interest rate (max 12% u/s 40(b)), and remuneration terms.'],
      howToPrepare: ['Verify the firm name is not misleading or prohibited under Section 58(3) of the Partnership Act.', 'Execute on non-judicial stamp paper of value prescribed by the respective State Stamp Act.', 'Have all partners sign each page in the presence of two independent witnesses.'],
      lawReferences: ['Indian Partnership Act, 1932 (Sections 4, 11–17, 58–59)', 'Income-tax Act, 1961 (Section 40(b) & Section 184)'],
      faqs: [
        { q: 'Is registration of a partnership firm mandatory?', a: 'Registration with the Registrar of Firms is optional, but Section 69 bars an unregistered firm from suing third parties or partners in civil courts.' },
        { q: 'What is the maximum interest allowed for tax deduction?', a: 'Section 40(b)(iv) allows deduction of simple interest up to 12% per annum if expressly authorised by the deed.' },
      ],
    },
    render: (v) => ({
      title: 'DEED OF PARTNERSHIP',
      subtitle: 'Executed under the Indian Partnership Act, 1932',
      dateLine: `Executed at ${v.executionPlace} on ${v.docDate}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `THIS DEED OF PARTNERSHIP is made and executed at ${v.executionPlace} on this ${v.docDate}, BETWEEN:`,
        },
        {
          type: 'bullet',
          items: [
            `${v.partner1} (hereinafter referred to as the "FIRST PARTNER", which expression shall unless repugnant to the context include his/her heirs, executors, and legal representatives) of the ONE PART; AND`,
            `${v.partner2} (hereinafter referred to as the "SECOND PARTNER", which expression shall unless repugnant to the context include his/her heirs, executors, and legal representatives) of the OTHER PART.`,
          ],
        },
        { type: 'heading', text: '1. Name, Business & Commencement' },
        {
          type: 'paragraph',
          text: `The Parties hereby agree to carry on business in partnership under the name and style of "${v.firmEntityName}" with effect from ${v.commencementDate}. The principal place of business shall be at ${v.principalPlace}, or such other place(s) as the Partners may mutually decide. The business of the firm shall be ${v.businessNature}.`,
        },
        { type: 'heading', text: '2. Capital & Profit-Sharing Ratio' },
        {
          type: 'paragraph',
          text: `The initial capital of the Partnership Firm shall be ${v.totalCapital}, contributed by the Partners in the ratio of ${v.capitalRatio}. The net profits and losses of the business after deducting all expenses, interest, and remuneration shall be shared in the ratio of ${v.capitalRatio}.`,
        },
        { type: 'heading', text: '3. Interest on Capital & Working Partner Remuneration (Sec. 40(b))' },
        {
          type: 'paragraph',
          text: `Simple interest at the rate of ${v.interestRate} (or such lower rate as may be mutually agreed and within the limits prescribed under Section 40(b) of the Income-tax Act, 1961) shall be payable on the capital standing to the credit of each Partner. Working partners devoting time and attention to the business shall be entitled to remuneration ${v.remunerationClause}.`,
        },
        { type: 'heading', text: '4. Banking, Books of Account & Audit' },
        {
          type: 'paragraph',
          text: `Bank account(s) in the name of the firm shall be opened and operated jointly or severally as mutually decided in writing by the Partners. Proper books of account shall be maintained on mercantile basis and closed on 31st March every year.`,
        },
        { type: 'heading', text: '5. Retirement, Death & Arbitration' },
        {
          type: 'paragraph',
          text: `The Partnership is at WILL. Death or retirement of a Partner shall not dissolve the firm if remaining partners decide to continue. Any dispute arising out of this Deed shall be resolved by arbitration under the Arbitration and Conciliation Act, 1996.`,
        },
        {
          type: 'paragraph',
          text: `IN WITNESS WHEREOF, the Parties hereto have set and subscribed their respective hands on the day, month and year first above written in the presence of witnesses.`,
        },
      ],
      signatureBlock: {
        leftTitle: 'WITNESSES:',
        leftLines: ['1. ___________________________ (Name & Address)', '2. ___________________________ (Name & Address)'],
        rightTitle: 'PARTNERS:',
        rightLines: ['1. ___________________________ (First Partner)', '2. ___________________________ (Second Partner)'],
        place: v.executionPlace,
        date: v.docDate,
      },
    }),
  },

  'partnership-reconstitution': {
    fields: () => [
      { key: 'firmEntityName', label: 'Partnership Firm Name', defaultValue: 'M/s. Sri Venkateswara Enterprises', section: 'client' },
      { key: 'originalDeedDate', label: 'Original Deed Date', defaultValue: '1st April, 2022', section: 'specific' },
      { key: 'effectiveDate', label: 'Effective Date of Reconstitution', defaultValue: '1st January, 2027', section: 'specific' },
      { key: 'changeSummary', label: 'Nature of Reconstitution', type: 'textarea', defaultValue: 'Admission of Shri Vikram Mehta as Incoming Partner and revision of profit-sharing ratio to 40% : 40% : 20%', section: 'specific' },
      { key: 'continuingPartners', label: 'Continuing / Existing Partners', type: 'textarea', defaultValue: 'Shri Arjun Sharma & Smt. Priya Nair', section: 'specific' },
      { key: 'incomingOrRetiring', label: 'Incoming / Retiring Partner Details', type: 'textarea', defaultValue: 'Shri Vikram Mehta, S/o Shri Suresh Mehta, residing at 8, Boat Club Road, Chennai – 600028', section: 'specific' },
      { key: 'executionPlace', label: 'Place of Execution', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date of Execution', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'A Reconstitution Deed records changes in the constitution of a partnership firm—such as admission of a new partner, retirement of an existing partner, or alteration of profit-sharing ratios—while continuing the same firm without dissolution.',
      when: ['When a new partner joins or an existing partner retires.', 'When profit-sharing ratios or capital obligations change (Sec. 187 of the Income-tax Act).'],
      whatYouNeed: ['Date of original Partnership Deed and earlier amendments.', 'Particulars of continuing, incoming, and/or retiring partners.', 'Settlement of retiring partner balance and revised profit-sharing ratio.'],
      howToPrepare: ['Close or draw up interim trial balance on the effective date.', 'Execute on appropriate stamp paper and file Form V with the Registrar of Firms (if registered).', 'Update bank KYC, GST portal (non-core amendment), and Income Tax records.'],
      lawReferences: ['Indian Partnership Act, 1932 (Sections 31, 32, 63)', 'Income-tax Act, 1961 (Sections 184 & 187)'],
      faqs: [
        { q: 'Does the firm need a new PAN on reconstitution?', a: 'No. A change in partners does not dissolve the firm, so the existing PAN continues; only GST/bank records and Form V need updating.' },
      ],
    },
    render: (v) => ({
      title: 'DEED OF RECONSTITUTION OF PARTNERSHIP',
      subtitle: 'Admission / Retirement & Continuation of Firm',
      dateLine: `Executed at ${v.executionPlace} on ${v.docDate}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `THIS DEED OF RECONSTITUTION is made at ${v.executionPlace} on ${v.docDate}, by and between the Continuing Partners (${v.continuingPartners}) and ${v.incomingOrRetiring}, in respect of the Partnership Firm "${v.firmEntityName}", originally constituted under Deed dated ${v.originalDeedDate}.`,
        },
        { type: 'heading', text: '1. Effective Date & Change in Constitution' },
        {
          type: 'paragraph',
          text: `With effect from ${v.effectiveDate}, the Partnership Firm stands reconstituted as follows: ${v.changeSummary}.`,
        },
        { type: 'heading', text: '2. Continuity of Business, Assets & Liabilities' },
        {
          type: 'paragraph',
          text: `The reconstituted Firm shall continue to carry on the existing business under the same name "${v.firmEntityName}" and shall take over all existing assets, goodwill, licences, GST registration, bank accounts, and liabilities as on ${v.effectiveDate}.`,
        },
        { type: 'heading', text: '3. Ratification of Remaining Terms' },
        {
          type: 'paragraph',
          text: `Save as expressly modified by this Deed of Reconstitution, all other terms and conditions of the original Partnership Deed dated ${v.originalDeedDate} shall remain unaltered and binding on all Partners.`,
        },
      ],
      signatureBlock: {
        leftTitle: 'WITNESSES:',
        leftLines: ['1. ___________________________', '2. ___________________________'],
        rightTitle: 'PARTNERS:',
        rightLines: ['Continuing Partner(s): ______________________', 'Incoming / Retiring Partner: ______________________'],
        place: v.executionPlace,
        date: v.docDate,
      },
    }),
  },

  'supplementary-deed': {
    fields: () => [
      { key: 'firmEntityName', label: 'Partnership Firm Name', defaultValue: 'M/s. Sri Venkateswara Enterprises', section: 'client' },
      { key: 'originalDeedDate', label: 'Principal Deed Date', defaultValue: '1st April, 2024', section: 'specific' },
      { key: 'effectiveDate', label: 'Effective Date of Amendment', defaultValue: '1st April, 2026', section: 'specific' },
      { key: 'amendmentClause', label: 'Clauses Being Amended / Added', type: 'textarea', defaultValue: 'Modification of Clause 5 (Working Partner Remuneration) and Clause 2 (Addition of new branch office at Coimbatore)', section: 'specific' },
      { key: 'partnerNames', label: 'Names of Partners', defaultValue: 'Shri Arjun Sharma and Smt. Priya Nair', section: 'specific' },
      { key: 'executionPlace', label: 'Place of Execution', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date of Execution', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'A Supplementary Partnership Deed amends specific clauses (remuneration, interest rate, business objects, or address) of an existing Partnership Deed without rewriting the entire deed.',
      when: ['When updating working partner remuneration limits (e.g., Finance Act amendments u/s 40(b)).', 'When adding a new business activity or branch address.'],
      whatYouNeed: ['Date of principal deed and exact clause numbers to modify.', 'Effective date of the revised terms (prospectively, not retrospectively for Sec. 40(b)).'],
      howToPrepare: ['Refer explicitly to the Principal Deed date and clause numbers.', 'Ensure all current partners execute it on applicable stamp paper.'],
      lawReferences: ['Indian Partnership Act, 1932 (Section 11)', 'Income-tax Act, 1961 (Section 40(b) & CBDT Circulars)'],
      faqs: [
        { q: 'Can remuneration clauses be amended retrospectively?', a: 'No. Under Section 40(b) and settled case law, a supplementary deed enhancing remuneration or interest applies only prospectively from the date of execution.' },
      ],
    },
    render: (v) => ({
      title: 'SUPPLEMENTARY PARTNERSHIP DEED',
      dateLine: `Executed at ${v.executionPlace} on ${v.docDate}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `THIS SUPPLEMENTARY DEED is executed at ${v.executionPlace} on ${v.docDate} by and between ${v.partnerNames}, carrying on business in partnership under the name and style of "${v.firmEntityName}" pursuant to the Principal Partnership Deed dated ${v.originalDeedDate}.`,
        },
        { type: 'heading', text: 'Amendments Effective From ' + v.effectiveDate },
        {
          type: 'paragraph',
          text: `The Partners have mutually agreed to amend and supplement the Principal Deed dated ${v.originalDeedDate} with effect from ${v.effectiveDate} as follows: ${v.amendmentClause}.`,
        },
        { type: 'heading', text: 'Confirmation of Principal Deed' },
        {
          type: 'paragraph',
          text: `All other clauses, covenants, and provisions contained in the Principal Partnership Deed dated ${v.originalDeedDate} shall continue in full force and effect and shall be read harmoniously with this Supplementary Deed.`,
        },
      ],
      signatureBlock: {
        leftTitle: 'WITNESSES:',
        leftLines: ['1. ___________________________', '2. ___________________________'],
        rightTitle: 'FOR ' + v.firmEntityName.toUpperCase(),
        rightLines: ['Partner 1: ______________________', 'Partner 2: ______________________'],
        place: v.executionPlace,
        date: v.docDate,
      },
    }),
  },

  'partners-authority-letter': {
    fields: () => [
      { key: 'firmEntityName', label: 'Partnership Firm Name', defaultValue: 'M/s. Sri Venkateswara Enterprises', section: 'client' },
      { key: 'firmAddress', label: 'Firm Address', defaultValue: 'No. 45, Mount Road, Guindy, Chennai – 600032', section: 'client' },
      { key: 'authorisedPartner', label: 'Authorised Partner Name', defaultValue: 'Shri Arjun Sharma', section: 'specific' },
      { key: 'purpose', label: 'Authority / Portal / Bank Purpose', type: 'textarea', defaultValue: 'Applying for GST Registration, signing e-way bills, operating current bank account, and representing the firm before Income Tax & GST authorities', section: 'specific' },
      { key: 'allPartners', label: 'All Signing Partners', defaultValue: 'Shri Arjun Sharma, Smt. Priya Nair', section: 'specific' },
      { key: 'executionPlace', label: 'Place', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'Authorises one or more named partners as the Authorised Signatory for GST registration, bank operations, ICEGATE, Udyam, or tender submissions.',
      when: ['During GST registration (Letter of Authorisation upload on GST portal).', 'When opening a firm bank account or executing contracts.'],
      whatYouNeed: ['Firm name, address, name of authorised partner, and scope of authority.'],
      howToPrepare: ['Print on firm letterhead, have all partners sign with firm rubber stamp, and upload/submit PDF copy.'],
      lawReferences: ['Indian Partnership Act, 1932 (Sections 18 & 19)', 'CGST Rules, 2017 (Rule 8 / Authorised Signatory)'],
      faqs: [
        { q: 'Does GST require all partners to sign the authority letter?', a: 'Yes, GST officers typically require all partners (other than or including the authorised partner) to sign the Letter of Authorisation.' },
      ],
    },
    render: (v) => ({
      title: 'LETTER OF AUTHORISATION BY PARTNERS',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'Whomsoever It May Concern / The Proper Officer (GST / Bank / Statutory Authority)'],
      subject: `Authorisation of Partner for ${v.firmEntityName}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `We, the undersigned Partners of M/s. ${v.firmEntityName}, having our principal place of business at ${v.firmAddress}, do hereby jointly nominate, constitute and appoint ${v.authorisedPartner}, Partner of the Firm, as the Authorised Signatory of the Firm.`,
        },
        {
          type: 'paragraph',
          text: `The said Authorised Signatory is hereby empowered and authorised to act on behalf of the Firm for the following purposes: ${v.purpose}.`,
        },
        {
          type: 'paragraph',
          text: `All acts, deeds, applications, and documents signed and executed by ${v.authorisedPartner} in pursuance of this authority shall be valid and binding on the Firm and all its Partners (${v.allPartners}).`,
        },
      ],
      signatureBlock: {
        rightTitle: `For ${v.firmEntityName}`,
        rightLines: ['Partner 1: ______________________', 'Partner 2: ______________________'],
        place: v.executionPlace,
        date: v.docDate,
      },
    }),
  },

  'dissolution-deed': {
    fields: () => [
      { key: 'firmEntityName', label: 'Partnership Firm Name', defaultValue: 'M/s. Sri Venkateswara Enterprises', section: 'client' },
      { key: 'originalDeedDate', label: 'Original Deed Date', defaultValue: '1st April, 2021', section: 'specific' },
      { key: 'dissolutionDate', label: 'Effective Date of Dissolution', defaultValue: '31st December, 2026', section: 'specific' },
      { key: 'partners', label: 'Partners', defaultValue: 'Shri Arjun Sharma (First Partner) and Smt. Priya Nair (Second Partner)', section: 'specific' },
      { key: 'settlementTerms', label: 'Asset & Liability Settlement Terms', type: 'textarea', defaultValue: 'All external liabilities have been discharged in full, bank accounts closed/marked for closure, and remaining net assets distributed equally in the profit-sharing ratio.', section: 'specific' },
      { key: 'custodian', label: 'Custodian of Books & Records', defaultValue: 'Shri Arjun Sharma', section: 'specific' },
      { key: 'executionPlace', label: 'Place', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date of Execution', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'A Deed of Dissolution formally winds up a partnership firm by mutual consent under Section 40 of the Indian Partnership Act, 1932 and settles accounts under Section 48.',
      when: ['When partners mutually decide to close the partnership business.', 'Required for GST cancellation (REG-16), bank closure, and informing the Income Tax Officer (Sec. 176).'],
      whatYouNeed: ['Final Balance Sheet as on dissolution date.', 'Terms of asset distribution, tax liability indemnity, and record custody.'],
      howToPrepare: ['Settle third-party creditors before distributing capital.', 'Execute on non-judicial stamp paper with two witnesses and notify Registrar of Firms (Form V) & tax authorities.'],
      lawReferences: ['Indian Partnership Act, 1932 (Sections 40, 45, 48)', 'Income-tax Act, 1961 (Section 176 & Section 45(4) / 9B)'],
      faqs: [
        { q: 'Are there capital gains implications on dissolution?', a: 'Yes, Section 9B and Section 45(4) of the Income-tax Act, 1961 govern taxability when capital assets or stock-in-trade are distributed to partners upon dissolution.' },
      ],
    },
    render: (v) => ({
      title: 'DEED OF DISSOLUTION OF PARTNERSHIP',
      dateLine: `Executed at ${v.executionPlace} on ${v.docDate}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `THIS DEED OF DISSOLUTION is made at ${v.executionPlace} on ${v.docDate} between ${v.partners}, carrying on business in partnership under the name and style of "${v.firmEntityName}" under Partnership Deed dated ${v.originalDeedDate}.`,
        },
        { type: 'heading', text: '1. Dissolution by Mutual Consent' },
        {
          type: 'paragraph',
          text: `The Partners hereby mutually agree that the Partnership Firm "${v.firmEntityName}" shall stand dissolved with effect from the close of business hours on ${v.dissolutionDate}.`,
        },
        { type: 'heading', text: '2. Settlement of Accounts (Section 48)' },
        {
          type: 'paragraph',
          text: `${v.settlementTerms} Each Partner hereby releases and discharges the other from all future claims, accounts, and demands in respect of the dissolved Firm, except for statutory tax liabilities pertaining to pre-dissolution periods which shall be borne in the profit-sharing ratio.`,
        },
        { type: 'heading', text: '3. Custody of Books & Public Notice' },
        {
          type: 'paragraph',
          text: `The books of account, tax filings, and statutory records of the dissolved Firm shall remain in the safe custody of ${v.custodian} for a minimum period of 8 years. Public notice under Section 45 of the Indian Partnership Act, 1932 and intimations to GST, Income Tax, and Registrar of Firms shall be duly filed.`,
        },
      ],
      signatureBlock: {
        leftTitle: 'WITNESSES:',
        leftLines: ['1. ___________________________', '2. ___________________________'],
        rightTitle: 'DISSOLVING PARTNERS:',
        rightLines: ['1. ___________________________', '2. ___________________________'],
        place: v.executionPlace,
        date: v.docDate,
      },
    }),
  },

  'minor-benefits-deed': {
    fields: () => [
      { key: 'firmEntityName', label: 'Partnership Firm Name', defaultValue: 'M/s. Sri Venkateswara Enterprises', section: 'client' },
      { key: 'majorPartners', label: 'Major Partners', defaultValue: 'Shri Arjun Sharma and Smt. Priya Nair', section: 'specific' },
      { key: 'minorName', label: 'Minor Name & DOB', defaultValue: 'Master Aarav Sharma (DOB: 15th May, 2012), represented by natural guardian Shri Arjun Sharma', section: 'specific' },
      { key: 'profitShare', label: 'Minor Share in Profits Only', defaultValue: '10% of net profits (no liability for losses)', section: 'specific' },
      { key: 'effectiveDate', label: 'Effective Date', defaultValue: '1st April, 2026', section: 'specific' },
      { key: 'executionPlace', label: 'Place', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'Under Section 30 of the Indian Partnership Act, 1932, a minor cannot become a full partner, but may be admitted to the benefits of an existing partnership with the consent of all partners.',
      when: ['When admitting a minor family member strictly to share profits of an existing firm.'],
      whatYouNeed: ['Existing firm details, minor particulars, natural guardian details, and profit-only share percentage.'],
      howToPrepare: ['Ensure at least two major partners already exist.', 'Clearly state that the minor is not personally liable for firm losses or debts.'],
      lawReferences: ['Indian Partnership Act, 1932 (Section 30)', 'Indian Contract Act, 1872 (Section 11)'],
      faqs: [
        { q: 'Can a minor be made liable for firm losses?', a: 'No. Under Section 30(3), only the minor’s share in the property and profits of the firm is liable; the minor is not personally liable.' },
      ],
    },
    render: (v) => ({
      title: 'DEED ADMITTING MINOR TO BENEFITS OF PARTNERSHIP',
      subtitle: 'Under Section 30 of the Indian Partnership Act, 1932',
      dateLine: `Executed at ${v.executionPlace} on ${v.docDate}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `THIS DEED is executed at ${v.executionPlace} on ${v.docDate} by and between ${v.majorPartners} (existing Major Partners of "${v.firmEntityName}") AND ${v.minorName}.`,
        },
        {
          type: 'paragraph',
          text: `With the unanimous consent of all existing Partners and effective from ${v.effectiveDate}, the Minor is hereby admitted solely to the benefits of the Partnership Firm "${v.firmEntityName}" pursuant to Section 30 of the Indian Partnership Act, 1932.`,
        },
        {
          type: 'bullet',
          items: [
            `Profit Share: The Minor shall be entitled to ${v.profitShare}.`,
            'No Personal Liability: The Minor shall not be personally liable for any losses, debts, or obligations of the Firm; liability is strictly limited to the Minor’s share in the firm.',
            'Election on Majority: Within six months of attaining majority (or obtaining knowledge of admission), the Minor shall give public notice under Section 30(5) electing to become or not become a full partner.',
          ],
        },
      ],
      signatureBlock: {
        leftTitle: 'WITNESSES:',
        leftLines: ['1. ___________________________', '2. ___________________________'],
        rightTitle: 'SIGNATORIES:',
        rightLines: ['Major Partners: ______________________', 'Natural Guardian on behalf of Minor: ______________________'],
        place: v.executionPlace,
        date: v.docDate,
      },
    }),
  },

  'premises-noc': {
    fields: () => [
      { key: 'ownerName', label: 'Property Owner Name', defaultValue: 'Shri K. Subramanian', section: 'client' },
      { key: 'firmEntityName', label: 'Firm / Occupant Name', defaultValue: 'M/s. Sri Venkateswara Enterprises', section: 'client' },
      { key: 'premisesAddress', label: 'Full Address of Premises', type: 'textarea', defaultValue: 'No. 45, Mount Road, Guindy, Chennai – 600032, Tamil Nadu', section: 'specific' },
      { key: 'purpose', label: 'Permitted Use', defaultValue: 'Principal Place of Business for GST Registration, Income Tax, Bank Account & Municipal Licences', section: 'specific' },
      { key: 'executionPlace', label: 'Place', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'A No Objection Certificate (NOC) from the premises owner is required by GST, Banks, and Udyam authorities when the firm operates from rent-free/family-owned or co-owned premises.',
      when: ['Applying for GST registration (REG-01) alongside electricity bill / property tax receipt.', 'Opening a firm current account or updating principal place of business.'],
      whatYouNeed: ['Owner full name matching utility bill / property tax receipt, full address, and firm name.'],
      howToPrepare: ['Attach latest electricity bill or property tax receipt matching owner name and address.'],
      lawReferences: ['CGST Rules, 2017 (Rule 8 & REG-01 Proof of Principal Place of Business)'],
      faqs: [
        { q: 'Is stamp paper needed for an owner NOC?', a: 'Usually plain paper signed by the owner along with a utility bill is accepted for GST, though some states/banks prefer a ₹100 stamp paper.' },
      ],
    },
    render: (v) => ({
      title: 'NO OBJECTION CERTIFICATE (NOC) FOR BUSINESS PREMISES',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'The Proper Officer (GST / Bank / Statutory Authorities)'],
      subject: `No Objection for using premises at ${v.premisesAddress}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, ${v.ownerName}, being the lawful owner / co-owner of the premises situated at ${v.premisesAddress}, do hereby state and confirm that I have no objection whatsoever to ${v.firmEntityName} using the said premises for ${v.purpose}.`,
        },
        {
          type: 'paragraph',
          text: `This No Objection Certificate is issued solely for statutory registration and business address verification purposes and does not confer any tenancy or ownership rights unless separately agreed in writing.`,
        },
      ],
      signatureBlock: {
        rightTitle: 'SIGNATURE OF PROPERTY OWNER',
        rightLines: [v.ownerName, 'Owner of the Premises'],
        place: v.executionPlace,
        date: v.docDate,
      },
    }),
  },

  // ==================== COMPANY INCORPORATION KIT (11) ====================
  'main-objects-clause': {
    fields: () => [
      { key: 'companyName', label: 'Proposed Company Name', defaultValue: 'Aarav TechSolutions Private Limited', section: 'client' },
      { key: 'industry', label: 'Primary Business Activity / Industry', defaultValue: 'Software development, SaaS platforms, IT consulting, and digital transformation services', section: 'specific' },
      { key: 'secondaryLine', label: 'Ancillary / Related Main Activity', type: 'textarea', defaultValue: 'To design, develop, license, host, maintain, import, export, and deal in enterprise cloud applications, artificial intelligence tools, data analytics solutions, and technology advisory services in India and abroad.', section: 'specific' },
      { key: 'place', label: 'Place', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'Clause III(a) of the Memorandum of Association (INC-33 e-MOA) defines the main business objects for which the company is incorporated under Section 4(1)(c) of the Companies Act, 2013.',
      when: ['During SPICe+ incorporation filing (e-MOA INC-33) or alteration of objects u/s 13.'],
      whatYouNeed: ['Proposed company name and clear description of revenue-generating activities matching NIC codes.'],
      howToPrepare: ['Align wording with NIC 2008 5-digit code selected in SPICe+ Part B.', 'Avoid restricted words (Banking, Insurance, Stock Exchange) without sectoral NOC.'],
      lawReferences: ['Companies Act, 2013 (Section 4(1)(c) & Table A of Schedule I)'],
      faqs: [{ q: 'Can a company undertake activities outside Clause III(a)?', a: 'Doing business outside main objects is ultra vires unless included in Clause III(a) or incidental under Clause III(b).' }],
    },
    render: (v) => ({
      title: 'MEMORANDUM OF ASSOCIATION — CLAUSE III(a) MAIN OBJECTS',
      subtitle: `Proposed Company: ${v.companyName}`,
      paragraphs: [
        { type: 'heading', text: 'III. (a) THE OBJECTS TO BE PURSUED BY THE COMPANY ON ITS INCORPORATION ARE:' },
        {
          type: 'paragraph',
          text: `1. To carry on the business of ${v.industry} across India and overseas, and to provide end-to-end technical, operational, implementation, and managed support services to corporate, institutional, and individual clients.`,
        },
        { type: 'paragraph', text: `2. ${v.secondaryLine}` },
        {
          type: 'paragraph',
          text: '3. To enter into collaborations, strategic alliances, licensing arrangements, and service agreements with domestic and international entities for furthering the above main objects.',
        },
      ],
      signatureBlock: {
        rightTitle: 'FOR SUBSCRIBERS / PROMOTERS',
        rightLines: ['Drafted for SPICe+ e-MOA (Form INC-33)'],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  'dir-2': {
    fields: () => [
      { key: 'companyName', label: 'Company Name', defaultValue: 'Aarav TechSolutions Private Limited', section: 'client' },
      { key: 'companyAddress', label: 'Registered Office Address', defaultValue: 'No. 12, Anna Salai, Chennai – 600002', section: 'client' },
      { key: 'directorName', label: 'Proposed Director Full Name', defaultValue: 'Shri Vikram Aditya', section: 'specific' },
      { key: 'din', label: 'DIN (if allotted, else "Applied in SPICe+")', defaultValue: '09876543', section: 'specific' },
      { key: 'fatherName', label: "Father's Name", defaultValue: 'Shri Sundar Aditya', section: 'specific' },
      { key: 'pan', label: 'PAN / Passport No.', defaultValue: 'ABCDE1234F', section: 'specific' },
      { key: 'dob', label: 'Date of Birth & Nationality', defaultValue: '12th August, 1986 (Indian)', section: 'specific' },
      { key: 'directorAddress', label: 'Present Residential Address', defaultValue: '18, Boat Club Road, RA Puram, Chennai – 600028', section: 'specific' },
      { key: 'emailMobile', label: 'Email & Mobile', defaultValue: 'vikram@aaravtech.in | +91 98400 12345', section: 'specific' },
      { key: 'place', label: 'Place', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'Form DIR-2 is the mandatory written consent to act as a director under Section 152(5) of the Companies Act, 2013 read with Rule 8 of Companies (Appointment and Qualification of Directors) Rules, 2014.',
      when: ['At incorporation (attached to SPICe+ / AGILE) and on every subsequent appointment of a director (DIR-12 within 30 days).'],
      whatYouNeed: ['Director full name, DIN/PAN, DOB, address, occupation, and confirmation of non-disqualification u/s 164.'],
      howToPrepare: ['Attach self-attested PAN and address proof.', 'File DIR-12 with ROC within 30 days of appointment (or attach in SPICe+).'],
      lawReferences: ['Section 152(5) & Section 164, Companies Act, 2013', 'Rule 8, Companies (Appointment and Qualification of Directors) Rules, 2014'],
      faqs: [{ q: 'Does a subscriber-director in SPICe+ still need physical DIR-2?', a: 'While SPICe+ captures consent electronically, maintaining a signed DIR-2 in statutory records is best practice and required for non-subscriber appointments.' }],
    },
    render: (v) => ({
      title: 'FORM DIR-2',
      subtitle: 'Consent to act as a Director of a Company [Pursuant to section 152(5) and rule 8]',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', v.companyName, v.companyAddress],
      subject: `Consent to act as a Director of ${v.companyName}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, ${v.directorName}, hereby give my consent to act as Director of ${v.companyName}, pursuant to sub-section (5) of section 152 of the Companies Act, 2013 and certify that I am not disqualified to become a director under the Companies Act, 2013.`,
        },
        {
          type: 'table',
          headers: ['Particulars', 'Details'],
          rows: [
            ['1. Director Identification Number (DIN)', v.din],
            ['2. Name (in full)', v.directorName],
            ["3. Father's Name", v.fatherName],
            ['4. PAN', v.pan],
            ['5. Date of Birth & Nationality', v.dob],
            ['6. Address', v.directorAddress],
            ['7. Email ID & Mobile No.', v.emailMobile],
            ['8. Interest in other entities / Directorships', 'Nil / As per MBP-1 attached'],
          ],
        },
        {
          type: 'paragraph',
          text: 'DECLARATION: I declare that I have not been convicted of any offence in connection with the promotion, formation or management of any company or LLP and have not been found guilty of any fraud or misfeasance.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature of Proposed Director',
        rightLines: [v.directorName, `DIN / PAN: ${v.din} / ${v.pan}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  'registered-office-noc': {
    fields: () => [
      { key: 'ownerName', label: 'Owner Name', defaultValue: 'Shri Vikram Aditya', section: 'client' },
      { key: 'companyName', label: 'Company Name', defaultValue: 'Aarav TechSolutions Private Limited', section: 'client' },
      { key: 'officeAddress', label: 'Registered Office Address', type: 'textarea', defaultValue: 'No. 12, Anna Salai, Teynampet, Chennai – 600018, Tamil Nadu', section: 'specific' },
      { key: 'place', label: 'Place', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'Required under Rule 25 of Companies (Incorporation) Rules, 2014 as proof of registered office during SPICe+ or Form INC-22 filing when the premises are owned by a director/promoter or third party without a formal lease.',
      when: ['At incorporation (SPICe+) or shifting registered office (INC-22).'],
      whatYouNeed: ['Owner name, exact registered office address, and latest utility bill (not older than 2 months).'],
      howToPrepare: ['Ensure the address matches the electricity/gas/telephone bill line-for-line.', 'Attach signed NOC + utility bill in INC-22 / SPICe+.'],
      lawReferences: ['Section 12, Companies Act, 2013', 'Rule 25, Companies (Incorporation) Rules, 2014'],
      faqs: [{ q: 'How old can the utility bill be?', a: 'Rule 25 requires the utility bill (electricity, gas, water, or telephone) to be not older than two months.' }],
    },
    render: (v) => ({
      title: 'NO OBJECTION CERTIFICATE FOR REGISTERED OFFICE',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'The Registrar of Companies (ROC)', 'Ministry of Corporate Affairs'],
      subject: `No Objection for Registered Office of ${v.companyName}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, ${v.ownerName}, absolute owner of the premises situated at ${v.officeAddress}, hereby give my unconditional consent and no objection to ${v.companyName} (proposed / incorporated under the Companies Act, 2013) to use the aforesaid premises as its Registered Office.`,
        },
        {
          type: 'paragraph',
          text: 'A copy of the latest utility bill standing in my name for the said premises is enclosed herewith as proof of address pursuant to Section 12 of the Companies Act, 2013 and Rule 25 of the Companies (Incorporation) Rules, 2014.',
        },
      ],
      signatureBlock: {
        rightTitle: 'SIGNATURE OF OWNER',
        rightLines: [v.ownerName, 'Premises Owner'],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  'first-board-meeting-notice': {
    fields: () => [
      { key: 'companyName', label: 'Company Name', defaultValue: 'Aarav TechSolutions Private Limited', section: 'client' },
      { key: 'cin', label: 'CIN', defaultValue: 'U62013TN2026PTC123456', section: 'client' },
      { key: 'meetingDate', label: 'Date of First Board Meeting', defaultValue: '28th December, 2026', section: 'specific' },
      { key: 'meetingTime', label: 'Time & Day', defaultValue: '11:00 A.M., Monday', section: 'specific' },
      { key: 'venue', label: 'Venue', defaultValue: 'Registered Office: No. 12, Anna Salai, Chennai – 600018', section: 'specific' },
      { key: 'convenor', label: 'Convening Director', defaultValue: 'Shri Vikram Aditya (Director)', section: 'specific' },
      { key: 'docDate', label: 'Notice Issue Date', defaultValue: '20th December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'Under Section 173(1) of the Companies Act, 2013, every company must hold its First Board Meeting within 30 days of incorporation, preceded by at least 7 days written notice under SS-1.',
      when: ['Within 23 days of incorporation (to allow 7-day notice before the 30-day deadline).'],
      whatYouNeed: ['CIN, registered office, date/time/venue, and standard first-meeting agenda items.'],
      howToPrepare: ['Send notice to every first director with agenda & notes on agenda; maintain proof of dispatch under SS-1.'],
      lawReferences: ['Section 173(1) & (3), Companies Act, 2013', 'Secretarial Standard-1 (SS-1)'],
      faqs: [{ q: 'Within how many days must the first board meeting be held?', a: 'Within 30 days from the date of incorporation per Section 173(1).' }],
    },
    render: (v) => ({
      title: 'NOTICE OF THE FIRST MEETING OF THE BOARD OF DIRECTORS',
      subtitle: `${v.companyName} | CIN: ${v.cin}`,
      dateLine: `Date of Notice: ${v.docDate}`,
      addresseeLines: ['To,', 'All the Directors of the Company'],
      paragraphs: [
        {
          type: 'paragraph',
          text: `Notice is hereby given pursuant to Section 173 of the Companies Act, 2013 that the First Meeting of the Board of Directors of ${v.companyName} will be held on ${v.meetingDate} at ${v.meetingTime} at ${v.venue}, to transact the following business:`,
        },
        { type: 'heading', text: 'AGENDA' },
        {
          type: 'bullet',
          items: [
            '1. To elect the Chairperson of the meeting.',
            '2. To take note of the Certificate of Incorporation, MOA, AOA, and first directors.',
            '3. To take note of the Registered Office and disclosures in Form MBP-1 and Form DIR-8.',
            '4. To appoint the First Statutory Auditors under Section 139(6) of the Companies Act, 2013.',
            '5. To authorise opening of a Bank Account and approve authorised signatories.',
            '6. To approve issue of Share Certificates (Form SH-1) to initial subscribers and note preliminary expenses.',
          ],
        },
      ],
      signatureBlock: {
        rightTitle: `By Order of the Board / For ${v.companyName}`,
        rightLines: [v.convenor],
        date: v.docDate,
      },
    }),
  },

  'mbp-1': {
    fields: () => [
      { key: 'companyName', label: 'Company Name', defaultValue: 'Aarav TechSolutions Private Limited', section: 'client' },
      { key: 'directorName', label: 'Director Name & DIN', defaultValue: 'Shri Vikram Aditya (DIN: 09876543)', section: 'specific' },
      { key: 'financialYear', label: 'Financial Year', defaultValue: '2026-27', section: 'specific' },
      { key: 'entitiesList', label: 'Concern / Interest in Other Entities', type: 'textarea', defaultValue: '1. Aditya Logistics LLP — Designated Partner (25% share)\n2. Nil other companies or body corporates', section: 'specific' },
      { key: 'place', label: 'Place', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'Form MBP-1 is the annual and first-meeting disclosure of a director’s concern or interest in any company, body corporate, firm, or association of individuals u/s 184(1).',
      when: ['At the first Board meeting in which the director participates, at the first Board meeting of every financial year, and whenever interest changes.'],
      whatYouNeed: ['List of all companies, LLPs, partnership firms, and entities in which the director holds shares (>2% in a company) or office.'],
      howToPrepare: ['Place before the Board and record a Board resolution taking note of MBP-1.', 'Preserve in registered office custody for 8 years (Rule 9).'],
      lawReferences: ['Section 184(1), Companies Act, 2013', 'Rule 9(1), Companies (Meetings of Board and its Powers) Rules, 2014'],
      faqs: [{ q: 'Is Form MBP-1 filed with ROC?', a: 'For private companies, MBP-1 is kept in company records; public companies file MGT-14 for the Board resolution taking note of MBP-1.' }],
    },
    render: (v) => ({
      title: 'FORM MBP-1',
      subtitle: 'Notice of Interest by Director [Pursuant to section 184(1) and rule 9(1)]',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'The Board of Directors', v.companyName],
      paragraphs: [
        {
          type: 'paragraph',
          text: `Dear Sir/Madam, I, ${v.directorName}, being a Director in ${v.companyName}, hereby give notice of my interest or concern in the following company or companies, bodies corporate, firms or other associations of individuals for Financial Year ${v.financialYear}:`,
        },
        {
          type: 'table',
          headers: ['Sl. No.', 'Name & Details of Entity / Nature of Interest / Shareholding'],
          rows: v.entitiesList.split('\n').map((line, i) => [String(i + 1), line]),
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature of Director',
        rightLines: [v.directorName],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  'dir-8': {
    fields: () => [
      { key: 'companyName', label: 'Company Name', defaultValue: 'Aarav TechSolutions Private Limited', section: 'client' },
      { key: 'cin', label: 'Company CIN', defaultValue: 'U62013TN2026PTC123456', section: 'client' },
      { key: 'directorName', label: 'Director Name & DIN', defaultValue: 'Shri Vikram Aditya (DIN: 09876543)', section: 'specific' },
      { key: 'fatherAddress', label: "Father's Name & Residential Address", defaultValue: 'S/o Shri Sundar Aditya, 18, Boat Club Road, Chennai – 600028', section: 'specific' },
      { key: 'place', label: 'Place', defaultValue: 'Chennai', section: 'firm' },
      { key: 'docDate', label: 'Date', defaultValue: '23rd December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'Form DIR-8 is the intimation by a director confirming non-disqualification under Section 164(2) of the Companies Act, 2013 before appointment or re-appointment and annually.',
      when: ['Before appointment/re-appointment and at the first Board Meeting of every financial year.'],
      whatYouNeed: ['Director name, DIN, address, and confirmation regarding companies where the person is a director.'],
      howToPrepare: ['Verify MCA portal status of other companies (no 3-year default in AOC-4/MGT-7) before signing.'],
      lawReferences: ['Section 164(2) & Section 143(3)(g), Companies Act, 2013', 'Rule 14(1), Companies (Appointment and Qualification of Directors) Rules, 2014'],
      faqs: [{ q: 'Why do statutory auditors ask for DIR-8?', a: 'Auditors must report under Section 143(3)(g) whether any director is disqualified under Section 164(2) based on written representations (DIR-8).' }],
    },
    render: (v) => ({
      title: 'FORM DIR-8',
      subtitle: 'Intimation by Director [Pursuant to Section 164(2) and rule 14(1)]',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'The Board of Directors', `${v.companyName} (CIN: ${v.cin})`],
      paragraphs: [
        {
          type: 'paragraph',
          text: `I, ${v.directorName}, ${v.fatherAddress}, Director in the Company, hereby give notice that I am/was a director in the companies as disclosed in Form MBP-1 and confirm that:`,
        },
        {
          type: 'bullet',
          items: [
            'None of the companies in which I am a director has failed to file financial statements or annual returns for any continuous period of three financial years; and',
            'None of such companies has failed to repay deposits, redeem debentures, or pay declared dividend for one year or more.',
          ],
        },
        {
          type: 'paragraph',
          text: 'I further confirm that I have not incurred any disqualification under Section 164(1) or Section 164(2) of the Companies Act, 2013.',
        },
      ],
      signatureBlock: {
        rightTitle: 'Signature of Director',
        rightLines: [v.directorName],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  'first-auditor-consent': {
    fields: (firm) => [
      { key: 'companyName', label: 'Company Name', defaultValue: 'Aarav TechSolutions Private Limited', section: 'client' },
      { key: 'companyAddress', label: 'Company Registered Office', defaultValue: 'No. 12, Anna Salai, Chennai – 600018', section: 'client' },
      { key: 'financialYear', label: 'First Financial Year', defaultValue: '2026-27 (till conclusion of 1st AGM)', section: 'specific' },
      ...commonFirmFields(firm),
    ],
    guide: {
      why: 'Written consent and eligibility certificate under Section 139(1) & 141 of the Companies Act, 2013 read with Rule 4 before being appointed as First Statutory Auditor.',
      when: ['Before the First Board Meeting (within 30 days of incorporation).'],
      whatYouNeed: ['CA Firm Name, FRN, PAN, Peer Review / Membership particulars, and target company name.'],
      howToPrepare: ['Verify ceiling limit (20 companies per partner u/s 141(3)(g)) and independence criteria before issuing.'],
      lawReferences: ['Section 139(6), Section 141 & Rule 4, Companies (Audit and Auditors) Rules, 2014'],
      faqs: [{ q: 'Is ADT-1 required for the First Auditor?', a: 'Technically Section 139(6) does not mandate ADT-1 for the first auditor appointed by the Board, though many practitioners file it voluntarily as good practice.' }],
    },
    render: (v) => ({
      title: 'CONSENT AND ELIGIBILITY CERTIFICATE OF FIRST AUDITOR',
      subtitle: 'Pursuant to Section 139 and Section 141 of the Companies Act, 2013 & Rule 4',
      letterhead: {
        firmName: v.firmName,
        subtitle: `Chartered Accountants (FRN: ${v.frn})`,
        address: v.firmAddress,
        email: v.firmEmail,
      },
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'The Board of Directors', v.companyName, v.companyAddress],
      subject: `Consent & Eligibility Certificate for appointment as First Statutory Auditor for FY ${v.financialYear}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `We, ${v.firmName}, Chartered Accountants (FRN: ${v.frn}), hereby give our consent to be appointed as the First Statutory Auditors of ${v.companyName} under Section 139(6) of the Companies Act, 2013 to hold office till the conclusion of the first Annual General Meeting.`,
        },
        {
          type: 'paragraph',
          text: 'Pursuant to Rule 4 of the Companies (Audit and Auditors) Rules, 2014, we further certify that:',
        },
        {
          type: 'bullet',
          items: [
            'The firm is eligible for appointment and is not disqualified under Section 141 of the Companies Act, 2013, the Chartered Accountants Act, 1949, and rules/regulations thereunder;',
            'The proposed appointment is within the limits laid down under Section 141(3)(g) of the Companies Act, 2013;',
            'There are no orders or proceedings pending against the firm or any partner with respect to professional matters of conduct before ICAI or any competent authority.',
          ],
        },
      ],
      signatureBlock: {
        rightTitle: `For ${v.firmName}, Chartered Accountants`,
        rightLines: [v.memberName, `${v.designation} | Membership No.: ${v.membershipNo}`, `FRN: ${v.frn}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  'first-board-meeting-minutes': {
    fields: () => [
      { key: 'companyName', label: 'Company Name', defaultValue: 'Aarav TechSolutions Private Limited', section: 'client' },
      { key: 'cin', label: 'CIN', defaultValue: 'U62013TN2026PTC123456', section: 'client' },
      { key: 'meetingDate', label: 'Meeting Date & Time', defaultValue: '28th December, 2026 at 11:00 A.M.', section: 'specific' },
      { key: 'venue', label: 'Venue', defaultValue: 'Registered Office: No. 12, Anna Salai, Chennai – 600018', section: 'specific' },
      { key: 'directorsPresent', label: 'Directors Present', defaultValue: '1. Shri Vikram Aditya (Chairperson)\n2. Smt. Ananya Iyer (Director)', section: 'specific' },
      { key: 'auditorFirm', label: 'First Auditor Firm & FRN', defaultValue: 'M/s. Kumar & Associates, Chartered Accountants (FRN: 012345S)', section: 'specific' },
      { key: 'bankName', label: 'Bank Name & Branch', defaultValue: 'HDFC Bank Limited, Anna Salai Branch, Chennai', section: 'specific' },
      { key: 'docDate', label: 'Date of Signing Minutes', defaultValue: '30th December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'Statutory minutes of the First Board Meeting recording compliance with Section 173, noting incorporation, MBP-1/DIR-8, appointing the First Auditor, opening bank account, and issuing share certificates.',
      when: ['Draft within 15 days and enter into Minutes Book within 30 days of the meeting (Sec. 118 & SS-1).'],
      whatYouNeed: ['Attendance details, Incorporation Certificate date, First Auditor name, and Bank branch.'],
      howToPrepare: ['Number pages consecutively, have Chairperson initial every page and sign the last page with date and place.'],
      lawReferences: ['Section 118 & Section 173, Companies Act, 2013', 'Secretarial Standard-1 (SS-1)'],
      faqs: [{ q: 'Can minutes be maintained in loose-leaf form?', a: 'Yes, under SS-1, provided pages are consecutively numbered, bound periodically, and safeguarded against tampering.' }],
    },
    render: (v) => ({
      title: 'MINUTES OF THE FIRST MEETING OF THE BOARD OF DIRECTORS',
      subtitle: `${v.companyName} | CIN: ${v.cin}`,
      dateLine: `Held on ${v.meetingDate} at ${v.venue}`,
      paragraphs: [
        { type: 'heading', text: 'DIRECTORS PRESENT' },
        { type: 'bullet', items: v.directorsPresent.split('\n') },
        { type: 'heading', text: '1. Chairperson & Quorum' },
        {
          type: 'paragraph',
          text: 'The Directors present elected the Chairperson for the meeting. The requisite quorum being present under Section 174 of the Companies Act, 2013, the Chairperson declared the meeting open.',
        },
        { type: 'heading', text: '2. Noting of Incorporation, MOA, AOA & Disclosures (MBP-1 / DIR-8)' },
        {
          type: 'paragraph',
          text: 'The Board noted the Certificate of Incorporation, Memorandum and Articles of Association, Registered Office address, and took on record Form MBP-1 and Form DIR-8 submitted by each Director.',
        },
        { type: 'heading', text: '3. Appointment of First Statutory Auditors (Section 139(6))' },
        {
          type: 'resolved',
          prefix: 'RESOLVED THAT',
          text: `pursuant to Section 139(6) of the Companies Act, 2013, ${v.auditorFirm} be and are hereby appointed as the First Statutory Auditors of the Company to hold office from the conclusion of this meeting until the conclusion of the First Annual General Meeting.`,
        },
        { type: 'heading', text: '4. Opening of Bank Account' },
        {
          type: 'resolved',
          prefix: 'RESOLVED THAT',
          text: `a Current Account in the name of the Company be opened with ${v.bankName}, and the Directors present be and are hereby authorised to sign account opening forms and operate the account as per the Board mandate.`,
        },
        { type: 'heading', text: '5. Issue of Share Certificates (Form SH-1)' },
        {
          type: 'resolved',
          prefix: 'RESOLVED THAT',
          text: 'Share Certificates in Form SH-1 be issued to the subscribers to the Memorandum of Association upon receipt of subscription money in the bank account of the Company.',
        },
      ],
      signatureBlock: {
        rightTitle: 'CONFIRMED & SIGNED',
        rightLines: ['Chairperson of the Meeting'],
        date: v.docDate,
      },
    }),
  },

  'first-auditor-appointment-letter': {
    fields: (firm) => [
      { key: 'companyName', label: 'Company Name', defaultValue: 'Aarav TechSolutions Private Limited', section: 'client' },
      { key: 'companyAddress', label: 'Company Address', defaultValue: 'No. 12, Anna Salai, Chennai – 600018', section: 'client' },
      { key: 'boardDate', label: 'Board Meeting Date', defaultValue: '28th December, 2026', section: 'specific' },
      { key: 'directorName', label: 'Signing Director Name', defaultValue: 'Shri Vikram Aditya', section: 'specific' },
      { key: 'remuneration', label: 'Remuneration Terms', defaultValue: 'as may be mutually agreed by the Board of Directors', section: 'specific' },
      ...commonFirmFields(firm),
    ],
    guide: {
      why: 'Formal communication from the Company to the CA Firm confirming their appointment as First Statutory Auditors under Section 139(6) of the Companies Act, 2013.',
      when: ['Immediately after passing the Board Resolution in the First Board Meeting.'],
      whatYouNeed: ['Board meeting date, auditor firm details, and tenure (until 1st AGM).'],
      howToPrepare: ['Print on company letterhead, sign by a director, and retain acknowledged copy in audit file.'],
      lawReferences: ['Section 139(6), Companies Act, 2013'],
      faqs: [{ q: 'What is the tenure of the First Auditor?', a: 'From date of appointment until the conclusion of the first Annual General Meeting (AGM).' }],
    },
    render: (v) => ({
      title: 'FIRST AUDITOR APPOINTMENT LETTER',
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', v.firmName, 'Chartered Accountants', `FRN: ${v.frn}`, v.firmAddress],
      subject: `Appointment as First Statutory Auditors of ${v.companyName}`,
      paragraphs: [
        {
          type: 'paragraph',
          text: `Dear Sir/Madam, We are pleased to inform you that the Board of Directors of ${v.companyName} at its meeting held on ${v.boardDate} has appointed your firm, ${v.firmName} (FRN: ${v.frn}), as the First Statutory Auditors of the Company pursuant to Section 139(6) of the Companies Act, 2013.`,
        },
        {
          type: 'paragraph',
          text: `You shall hold office from the date of the said Board Meeting until the conclusion of the First Annual General Meeting of the Company at a remuneration ${v.remuneration}. Kindly acknowledge receipt and submit your SA 210 Audit Engagement Letter.`,
        },
      ],
      signatureBlock: {
        rightTitle: `For ${v.companyName}`,
        rightLines: [v.directorName, 'Director'],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  'bank-account-resolution': {
    fields: () => [
      { key: 'companyName', label: 'Company Name', defaultValue: 'Aarav TechSolutions Private Limited', section: 'client' },
      { key: 'cin', label: 'CIN', defaultValue: 'U62013TN2026PTC123456', section: 'client' },
      { key: 'boardDate', label: 'Board Meeting Date', defaultValue: '28th December, 2026', section: 'specific' },
      { key: 'bankName', label: 'Bank & Branch Name', defaultValue: 'HDFC Bank Limited, Anna Salai Branch, Chennai', section: 'specific' },
      { key: 'signatories', label: 'Authorised Signatories & Mode', defaultValue: 'Shri Vikram Aditya (Director) and Smt. Ananya Iyer (Director) — Severally / Jointly as specified', section: 'specific' },
      { key: 'docDate', label: 'CTC Issue Date', defaultValue: '28th December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'Certified True Copy (CTC) of the Board Resolution required by banks to open a new company current account and verify KYC / mode of operation.',
      when: ['Immediately after incorporation (before filing INC-20A Commencement of Business, since subscription money must be deposited into the company bank account).'],
      whatYouNeed: ['Bank & branch name, authorised signatory names, mode of operation (singly/jointly).'],
      howToPrepare: ['Print on company letterhead, sign as Certified True Copy by a director with company round stamp.'],
      lawReferences: ['Section 179(3) & Section 10A (INC-20A), Companies Act, 2013'],
      faqs: [{ q: 'Why is opening the bank account urgent for a new company?', a: 'Form INC-20A (Declaration for Commencement of Business) must be filed within 180 days of incorporation along with bank statement showing receipt of subscription capital.' }],
    },
    render: (v) => ({
      title: 'CERTIFIED TRUE COPY OF BOARD RESOLUTION',
      subtitle: `${v.companyName} | CIN: ${v.cin}`,
      dateLine: `Meeting held on ${v.boardDate}`,
      paragraphs: [
        { type: 'heading', text: 'OPENING OF CURRENT BANK ACCOUNT (NEW COMPANY)' },
        {
          type: 'resolved',
          prefix: 'RESOLVED THAT',
          text: `a Current Account in the name and style of "${v.companyName}" be opened with ${v.bankName}, and the said Bank be and is hereby authorised to honour all cheques, bills of exchange, promissory notes, and electronic fund transfers signed or authorised by ${v.signatories}.`,
        },
        {
          type: 'resolved',
          prefix: 'RESOLVED FURTHER THAT',
          text: 'the Authorised Signatories be and are hereby empowered to avail net banking, corporate debit card, and RTGS/NEFT/IMPS facilities, and to submit KYC and Certified True Copies of this resolution to the Bank.',
        },
      ],
      signatureBlock: {
        rightTitle: `Certified True Copy | For ${v.companyName}`,
        rightLines: ['Director / Authorised Signatory'],
        date: v.docDate,
      },
    }),
  },

  'sh-1': {
    fields: () => [
      { key: 'companyName', label: 'Company Name', defaultValue: 'Aarav TechSolutions Private Limited', section: 'client' },
      { key: 'cin', label: 'CIN', defaultValue: 'U62013TN2026PTC123456', section: 'client' },
      { key: 'regOffice', label: 'Registered Office', defaultValue: 'No. 12, Anna Salai, Chennai – 600018', section: 'client' },
      { key: 'certNo', label: 'Certificate No.', defaultValue: '001', section: 'specific' },
      { key: 'folioNo', label: 'Folio No.', defaultValue: '01', section: 'specific' },
      { key: 'holderName', label: 'Shareholder Name', defaultValue: 'Shri Vikram Aditya', section: 'specific' },
      { key: 'numShares', label: 'Number of Equity Shares & Face Value', defaultValue: '5,000 Equity Shares of ₹ 10/- each (₹ 10/- paid-up)', section: 'specific' },
      { key: 'distinctiveNos', label: 'Distinctive Numbers', defaultValue: '00001 to 05000 (both inclusive)', section: 'specific' },
      { key: 'docDate', label: 'Date of Issue', defaultValue: '30th December, 2026', section: 'firm' },
    ],
    guide: {
      why: 'Form SH-1 is the statutory Share Certificate issued to subscribers/shareholders within 2 months of incorporation (Sec. 56(4)) upon receipt of subscription money.',
      when: ['Within 2 months from incorporation date or allotment of shares.'],
      whatYouNeed: ['Certificate number, Folio number, Distinctive numbers, shareholder name, and share count.'],
      howToPrepare: ['Signed by two directors (or one director + Company Secretary, if appointed).', 'Pay applicable State Share Certificate Stamp Duty (e.g., via SHCIL/e-stamp) within 30 days of issue.'],
      lawReferences: ['Section 46 & Section 56(4), Companies Act, 2013', 'Rule 5(2), Companies (Share Capital and Debentures) Rules, 2014'],
      faqs: [{ q: 'Is Common Seal mandatory on SH-1?', a: 'No, Companies (Amendment) Act, 2015 made Common Seal optional; two directors can sign (or one director + CS).' }],
    },
    render: (v) => ({
      title: 'FORM SH-1 — SHARE CERTIFICATE',
      subtitle: `[Pursuant to Section 46(3) of the Companies Act, 2013 & Rule 5(2)]`,
      paragraphs: [
        { type: 'heading', text: v.companyName.toUpperCase() },
        { type: 'paragraph', text: `CIN: ${v.cin}  |  Registered Office: ${v.regOffice}` },
        {
          type: 'paragraph',
          text: 'THIS IS TO CERTIFY that the person(s) named in this Certificate is/are the Registered Holder(s) of the within-mentioned share(s) bearing the distinctive number(s) herein specified in the above-named Company, subject to the Memorandum and Articles of Association of the Company.',
        },
        {
          type: 'table',
          headers: ['Certificate No.', 'Reg. Folio No.', 'Name of Holder(s)', 'No. of Shares & Paid-up', 'Distinctive Nos.'],
          rows: [[v.certNo, v.folioNo, v.holderName, v.numShares, v.distinctiveNos]],
        },
        {
          type: 'paragraph',
          text: `Given under the hands of the Authorised Signatories of the Company on ${v.docDate}.`,
        },
      ],
      signatureBlock: {
        leftTitle: 'Director 1:',
        leftLines: ['___________________________'],
        rightTitle: 'Director 2 / Company Secretary:',
        rightLines: ['___________________________'],
        date: v.docDate,
      },
    }),
  },

  // ==================== AUDIT ENGAGEMENT KIT (4) ====================
  'communication-to-previous-auditor': {
    fields: (firm) => [
      { key: 'companyName', label: 'Client Company Name', defaultValue: 'Lakshmi Textiles Private Limited', section: 'client' },
      { key: 'financialYear', label: 'Financial Year', defaultValue: '2026-27', section: 'specific' },
      { key: 'prevFirmName', label: 'Previous Auditor Firm Name', defaultValue: 'M/s. Rao & Co., Chartered Accountants', section: 'specific' },
      { key: 'prevFirmAddress', label: 'Previous Auditor Address', defaultValue: 'No. 24, Cathedral Road, Chennai – 600086', section: 'specific' },
      { key: 'appointmentDate', label: 'Date of Proposed Appointment / AGM', defaultValue: '30th September, 2026', section: 'specific' },
      ...commonFirmFields(firm),
    ],
    guide: {
      why: 'Under Clause (8) of Part I of the First Schedule to the Chartered Accountants Act, 1949, an incoming auditor must communicate in writing with the previous auditor before accepting appointment.',
      when: ['Before accepting appointment as statutory auditor, tax auditor, or internal auditor previously held by another CA.'],
      whatYouNeed: ['Previous auditor name & address, client name, financial year, and positive proof of delivery (RPAD / Speed Post / official email).'],
      howToPrepare: ['Send via Registered Post AD / Speed Post / verifiable email to establish clear evidence of communication per ICAI Council guidelines.'],
      lawReferences: ['Clause (8), Part I, First Schedule, Chartered Accountants Act, 1949', 'ICAI Code of Ethics (Revised 2019)'],
      faqs: [{ q: 'Do we have to wait indefinitely for a reply?', a: 'No. If no reply is received within a reasonable time (usually 7–14 days) after verifiable delivery, you may proceed unless professional reasons exist not to accept.' }],
    },
    render: (v) => ({
      title: 'COMMUNICATION TO PREVIOUS AUDITOR (CLAUSE 8)',
      letterhead: {
        firmName: v.firmName,
        subtitle: `Chartered Accountants (FRN: ${v.frn})`,
        address: v.firmAddress,
        email: v.firmEmail,
      },
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', v.prevFirmName, v.prevFirmAddress],
      subject: `Proposed appointment as Statutory Auditors of ${v.companyName} for FY ${v.financialYear} — Communication under Clause (8)`,
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sir/Madam,' },
        {
          type: 'paragraph',
          text: `We wish to inform you that we have been approached by ${v.companyName} (vide communication dated ${v.appointmentDate}) for appointment as Statutory Auditors of the Company for the Financial Year ${v.financialYear} in place of your esteemed firm.`,
        },
        {
          type: 'paragraph',
          text: `In compliance with Clause (8) of Part I of the First Schedule to the Chartered Accountants Act, 1949 and the ICAI Code of Ethics, we request you to kindly confirm whether there are any professional or other reasons why we should not accept the said appointment.`,
        },
        {
          type: 'paragraph',
          text: 'If we do not hear from you within 7 days of receipt of this letter, we shall presume that you have no professional objection to our accepting this assignment. Thanking you.',
        },
      ],
      signatureBlock: {
        rightTitle: `Yours faithfully, For ${v.firmName}`,
        rightLines: [v.memberName, `${v.designation} | Membership No.: ${v.membershipNo}`, `FRN: ${v.frn}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  'previous-auditor-noc': {
    fields: (firm) => [
      { key: 'companyName', label: 'Client Company Name', defaultValue: 'Lakshmi Textiles Private Limited', section: 'client' },
      { key: 'financialYear', label: 'Financial Year', defaultValue: '2026-27', section: 'specific' },
      { key: 'incomingFirmName', label: 'Incoming Auditor Firm Name', defaultValue: 'M/s. Sharma & Associates, Chartered Accountants', section: 'specific' },
      { key: 'incomingFirmAddress', label: 'Incoming Auditor Address', defaultValue: 'No. 19, Nungambakkam High Road, Chennai – 600034', section: 'specific' },
      { key: 'letterRefDate', label: 'Incoming Auditor Letter Date', defaultValue: '18th December, 2026', section: 'specific' },
      { key: 'feesStatus', label: 'Undisputed Audit Fees Status', defaultValue: 'No undisputed audit fees are outstanding / All undisputed fees have been settled', section: 'specific' },
      ...commonFirmFields(firm),
    ],
    guide: {
      why: 'Formal reply by the outgoing auditor confirming no professional objection under Clause (8) and noting undisputed fee status as per ICAI Council guidelines.',
      when: ['Upon receiving a Clause (8) inquiry letter from the incoming auditor.'],
      whatYouNeed: ['Incoming auditor firm name, date of their letter, client name, and fee clearance status.'],
      howToPrepare: ['Check ledger for any undisputed audit fees before issuing.', 'Reply promptly in writing via email/post.'],
      lawReferences: ['Clause (8), Part I, First Schedule, CA Act, 1949', 'ICAI Council Guidelines on Undisputed Audit Fees'],
      faqs: [{ q: 'Can an outgoing auditor withhold NOC for disputed fees?', a: 'An objection is valid only for undisputed audit fees; disputed fees or non-audit dues should not block professional transition.' }],
    },
    render: (v) => ({
      title: 'NO-OBJECTION REPLY OF THE PREVIOUS AUDITOR',
      letterhead: {
        firmName: v.firmName,
        subtitle: `Chartered Accountants (FRN: ${v.frn})`,
        address: v.firmAddress,
        email: v.firmEmail,
      },
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', v.incomingFirmName, v.incomingFirmAddress],
      subject: `Reply to communication under Clause (8) — ${v.companyName} (FY ${v.financialYear})`,
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sir/Madam,' },
        {
          type: 'paragraph',
          text: `We acknowledge receipt of your letter dated ${v.letterRefDate} regarding your proposed appointment as Statutory Auditors of ${v.companyName} for Financial Year ${v.financialYear}.`,
        },
        {
          type: 'paragraph',
          text: `We hereby confirm that we have no professional objection to your accepting the said audit assignment. Status of fees: ${v.feesStatus}.`,
        },
        { type: 'paragraph', text: 'We wish you all the best in your professional engagement.' },
      ],
      signatureBlock: {
        rightTitle: `Yours faithfully, For ${v.firmName}`,
        rightLines: [v.memberName, `${v.designation} | Membership No.: ${v.membershipNo}`, `FRN: ${v.frn}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  'audit-engagement-letter': {
    fields: (firm) => [
      { key: 'companyName', label: 'Company Name', defaultValue: 'Lakshmi Textiles Private Limited', section: 'client' },
      { key: 'companyAddress', label: 'Registered Office Address', defaultValue: 'No. 12, Anna Salai, Teynampet, Chennai – 600018, Tamil Nadu', section: 'client' },
      { key: 'financialYear', label: 'Financial Year', defaultValue: '2026-27', section: 'specific' },
      { key: 'fyStart', label: 'FY Start Date', defaultValue: '1st April, 2026', section: 'specific' },
      { key: 'fyEnd', label: 'FY End Date', defaultValue: '31st March, 2027', section: 'specific' },
      { key: 'appointmentDate', label: 'Appointment Letter / AGM Date', defaultValue: '30th September, 2026', section: 'specific' },
      { key: 'ifcApplicable', label: 'Internal Financial Controls (Sec. 143(3)(i))', type: 'select', options: ['Applicable', 'Exempt (Small / OPC / Eligible Private Company)'], defaultValue: 'Applicable', section: 'specific' },
      { key: 'auditFee', label: 'Statutory Audit Fee', defaultValue: '₹ 1,50,000/- plus applicable GST and out-of-pocket expenses', section: 'specific' },
      ...commonFirmFields(firm),
    ],
    guide: {
      why: 'SA 210 requires the terms of the audit engagement to be agreed in writing between the auditor and the Company’s Board, setting out management responsibilities, auditor responsibilities, reporting scope, and fees.',
      when: ['On accepting appointment as statutory auditor, and whenever terms or statutory scope change.'],
      whatYouNeed: ['Company name & address, financial year dates, appointment date, Sec. 143(3)(i) IFC applicability, and audit fee.'],
      howToPrepare: ['Issue on CA firm letterhead in duplicate and obtain countersignature of a Director on behalf of the Board before commencing audit fieldwork.'],
      lawReferences: ['SA 210 – Agreeing the Terms of Audit Engagements (ICAI)', 'Sections 139, 143(3) & 143(10), Companies Act, 2013'],
      faqs: [{ q: 'Is a new engagement letter needed every year?', a: 'For recurring audits, SA 210 requires assessing whether circumstances warrant revising or reminding the entity of existing terms.' }],
    },
    render: (v) => ({
      title: 'AUDIT ENGAGEMENT LETTER (SA 210)',
      letterhead: {
        firmName: v.firmName,
        subtitle: `Chartered Accountants (FRN: ${v.frn})`,
        address: v.firmAddress,
        email: v.firmEmail,
      },
      dateLine: `Date: ${v.docDate}`,
      addresseeLines: ['To,', 'The Board of Directors', v.companyName, v.companyAddress],
      subject: `Terms of engagement – audit of the financial statements for the financial year ${v.financialYear}`,
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sirs,' },
        {
          type: 'paragraph',
          text: `We refer to your communication dated ${v.appointmentDate} informing us about our appointment as the statutory auditors of the Company. You have requested that we audit the financial statements of ${v.companyName}, as defined in section 2(40) of the Companies Act, 2013 ("the 2013 Act"), for the financial year beginning ${v.fyStart} and ending ${v.fyEnd}. We are pleased to confirm our acceptance and our understanding of this audit engagement by means of this letter.`,
        },
        { type: 'heading', text: 'Objective and Scope of the Audit' },
        {
          type: 'paragraph',
          text: `Our audit will be conducted with the objective of expressing an opinion on whether the financial statements give a true and fair view in conformity with the accounting principles generally accepted in India, as at ${v.fyEnd}, and of the profit or loss and cash flows for the year ended on that date, in accordance with Standards on Auditing (SAs) issued by ICAI under section 143(10) of the 2013 Act.`,
        },
        {
          type: 'paragraph',
          text: `Reporting under Section 143(3)(i) on Internal Financial Controls with reference to Financial Statements: ${v.ifcApplicable}.`,
        },
        { type: 'heading', text: 'Responsibilities of Management' },
        {
          type: 'bullet',
          items: [
            'Preparation and fair presentation of financial statements in accordance with the 2013 Act and applicable Accounting Standards.',
            'Designing, implementing, and maintaining internal controls free from material misstatement due to fraud or error.',
            'Providing unrestricted access to all records, documents, explanations, and written representations (SA 580).',
          ],
        },
        { type: 'heading', text: 'Fees and Billing' },
        {
          type: 'paragraph',
          text: `Our professional fee for the statutory audit for FY ${v.financialYear} shall be ${v.auditFee}. Kindly sign and return the duplicate copy of this letter as confirmation of your agreement.`,
        },
      ],
      signatureBlock: {
        leftTitle: 'Acknowledged & Agreed on behalf of the Board:',
        leftLines: [`For ${v.companyName}`, 'Director (Name & DIN): ______________________', 'Date: ______________________'],
        rightTitle: `For ${v.firmName}, Chartered Accountants`,
        rightLines: [v.memberName, `${v.designation} | Membership No.: ${v.membershipNo}`, `FRN: ${v.frn}`],
        place: v.place,
        date: v.docDate,
      },
    }),
  },

  'management-representation-letter': {
    fields: (firm) => [
      { key: 'companyName', label: 'Company Name', defaultValue: 'Lakshmi Textiles Private Limited', section: 'client' },
      { key: 'companyAddress', label: 'Registered Office Address', defaultValue: 'No. 12, Anna Salai, Teynampet, Chennai – 600018', section: 'client' },
      { key: 'fyEnd', label: 'Balance Sheet Date', defaultValue: '31st March, 2027', section: 'specific' },
      { key: 'signatoryDirector', label: 'Signing Director & CFO', defaultValue: 'Shri Ramesh Babu (Managing Director)', section: 'specific' },
      { key: 'auditReportDate', label: 'Date of Audit Report / MRL', defaultValue: '2nd September, 2027', section: 'specific' },
      ...commonFirmFields(firm),
    ],
    guide: {
      why: 'SA 580 requires the auditor to obtain written representations from management that they have fulfilled their responsibility for the preparation of the financial statements and completeness of information provided.',
      when: ['Dated as near as practicable to, but not after, the date of the Independent Auditor’s Report.'],
      whatYouNeed: ['Company details, Balance Sheet date, auditor firm details, and signing director/KMP name.'],
      howToPrepare: ['Print on the Client Company’s letterhead (not the CA letterhead) and obtain signatures of MD/Director/CFO.'],
      lawReferences: ['SA 580 – Written Representations (ICAI)', 'CARO 2020 & Section 134(5), Companies Act, 2013'],
      faqs: [{ q: 'What if management refuses to provide the MRL?', a: 'Under SA 580 Para 20, the auditor must disclaim an opinion on the financial statements due to scope limitation.' }],
    },
    render: (v) => ({
      title: 'MANAGEMENT REPRESENTATION LETTER (SA 580)',
      subtitle: `[To be printed on the Letterhead of ${v.companyName}]`,
      dateLine: `Date: ${v.auditReportDate}`,
      addresseeLines: ['To,', v.firmName, 'Chartered Accountants', v.firmAddress],
      subject: `Written Representations for the Statutory Audit for the year ended ${v.fyEnd}`,
      paragraphs: [
        { type: 'paragraph', text: 'Dear Sirs,' },
        {
          type: 'paragraph',
          text: `This representation letter is provided in connection with your audit of the financial statements of ${v.companyName} for the year ended ${v.fyEnd} for the purpose of expressing an opinion as to whether the financial statements give a true and fair view in accordance with the Companies Act, 2013 and applicable Accounting Standards.`,
        },
        {
          type: 'bullet',
          items: [
            '1. We have fulfilled our responsibilities, as set out in the terms of the audit engagement, for the preparation of the financial statements in accordance with the Companies Act, 2013.',
            '2. All transactions have been recorded in the accounting records and are reflected in the financial statements; we have provided you with access to all relevant information and personnel.',
            '3. Significant assumptions used by us in making accounting estimates, including fair value measurements, are reasonable.',
            '4. Related party relationships and transactions (AS 18 / Ind AS 24 & Sec. 188) have been appropriately accounted for and disclosed.',
            '5. All known instances of non-compliance with laws and regulations, pending litigations, contingent liabilities, and subsequent events up to the date of this letter have been disclosed.',
            '6. No fraud or suspected fraud involving management, employees, or others has come to our notice during the year.',
          ],
        },
      ],
      signatureBlock: {
        rightTitle: `For and on behalf of ${v.companyName}`,
        rightLines: [v.signatoryDirector],
        place: v.place,
        date: v.auditReportDate,
      },
    }),
  },
};
