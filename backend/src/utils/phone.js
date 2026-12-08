/**
 * Normalize phone numbers so 10-digit Indian numbers consistently become +91XXXXXXXXXX.
 */
export function normalizePhone(rawPhone) {
  if (!rawPhone || typeof rawPhone !== 'string') return '';
  const cleaned = rawPhone.trim().replace(/[\s()-]/g, '');
  if (/^\d{10}$/.test(cleaned)) {
    return `+91${cleaned}`;
  }
  if (/^91\d{10}$/.test(cleaned)) {
    return `+${cleaned}`;
  }
  return cleaned;
}

/**
 * Return possible stored variants of a phone number for backwards-compatible lookups.
 */
export function getPhoneCandidates(rawPhone) {
  const normalized = normalizePhone(rawPhone);
  if (!normalized) return [];
  const candidates = new Set([normalized, rawPhone.trim()]);
  if (normalized.startsWith('+91') && normalized.length === 13) {
    candidates.add(normalized.slice(3));
  }
  return Array.from(candidates);
}
