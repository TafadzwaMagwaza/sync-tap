// utils/phone.ts
export function toE164(countryCode?: string | null, local?: string | null): string | null {
  if (!countryCode || !local) return null;
  const cc = countryCode.trim();
  const digits = (local || '').replace(/\D/g, '');
  if (!cc.startsWith('+') || digits.length < 6) return null;
  return `${cc}${digits}`;
}