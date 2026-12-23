import type { FirmProfile } from '../types/tools';
import { BRAND } from '../data/brand';

const STORAGE_KEY = 'ab_infotech_tools_firm_profile_v2';

export const DEFAULT_FIRM_PROFILE: FirmProfile = {
  firmName: BRAND.name,
  frn: '',
  gstin: '24AABFA0000A1Z5',
  memberName: 'Abhishek Sheth',
  membershipNo: '',
  registrationId: 'DSC-REG-001',
  designation: 'Proprietor / Authorised Signatory',
  address: BRAND.address,
  city: BRAND.city,
  email: BRAND.emails[0],
  phone: BRAND.phones[0],
};

export function loadFirmProfile(): FirmProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_FIRM_PROFILE;
    return { ...DEFAULT_FIRM_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_FIRM_PROFILE;
  }
}

export function saveFirmProfile(profile: FirmProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}
