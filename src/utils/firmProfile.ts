import type { FirmProfile } from '../types/tools';

const STORAGE_KEY = 'ab_infotech_tools_firm_profile_v2';

export const DEFAULT_FIRM_PROFILE: FirmProfile = {
  firmName: '',
  frn: '',
  gstin: '',
  memberName: '',
  membershipNo: '',
  registrationId: '',
  designation: '',
  address: '',
  city: '',
  email: '',
  phone: '',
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
