export const BRAND = {
  name: 'A B Infotech',
  tagline: 'Free CA Tools & Formats',
  domain: 'a-b-infotech.in',
  websiteUrl: 'https://a-b-infotech.in',
  signPortalUrl: 'https://sign.a-b-infotech.in/Token',
  // Set via VITE_SUPABASE_API_URL / VITE_SUPABASE_PUBLISHABLE_KEY or deployed Supabase Edge Function for project abinfotech-tools
  supabaseApiUrl:
    (import.meta.env.VITE_SUPABASE_API_URL as string | undefined)?.trim() ||
    'https://iqbozwjwmquzzeytdxvu.supabase.co/functions/v1/api',
  supabasePublishableKey:
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
    'sb_publishable_2RCim0pgmcvxr-xxSn4YGw_s8EYpC5G',
  phones: ['+91 70167 97720', '+91 94281 87869'],
  emails: ['abinfodsc@gmail.com', 'shethabhi11@gmail.com'],
  address:
    'Shop No. 4, Lower Ground, Essal Dreamplex, Opposite Sakarbag Zoo, Junagadh, Gujarat – 362001, India',
  city: 'Junagadh',
  hours: 'Monday to Saturday · 9:30 AM – 6:30 PM',
  services: [
    {
      title: 'Digital Signature Certificates (DSC)',
      desc: 'Class 3 Individual & Organisation DSC, DGFT DSC, and FIPS-compliant USB tokens (Hyp2003, mToken) with fast paperless verification.',
    },
    {
      title: 'E-Tendering & GeM Support',
      desc: 'End-to-end assistance for Government e-Marketplace (GeM) seller registration, e-Tender portals, and e-Auction bidding setup.',
    },
    {
      title: 'Business Registrations & Licences',
      desc: 'Udyam / MSME Registration, Import Export Code (IEC / DGFT), FSSAI licences, and GST registration & filing support.',
    },
    {
      title: 'Software, Web & Sign PDF Utilities',
      desc: 'Custom websites, business software, USB token drivers/utilities, and digital PDF signing tools at sign.a-b-infotech.in/Token.',
    },
  ],
};
