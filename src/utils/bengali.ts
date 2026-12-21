const EN_TO_BN: Record<string, string> = {
  '0': '০',
  '1': '১',
  '2': '২',
  '3': '৩',
  '4': '৪',
  '5': '৫',
  '6': '৬',
  '7': '৭',
  '8': '৮',
  '9': '৯',
};

const BN_TO_EN: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

/**
 * Convert ASCII digits (0-9) into Bengali numerals (০-৯).
 */
export function toBengaliDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => EN_TO_BN[d] ?? d);
}

/**
 * Convert Bengali numerals (০-৯) back into ASCII digits (0-9).
 */
export function toAsciiDigits(value: string): string {
  return value.replace(/[০-৯]/g, (d) => BN_TO_EN[d] ?? d);
}

/**
 * Increment a Bengali or ASCII numeric string by 1, preserving Bengali digits and zero-padding.
 */
export function incrementBengaliNumber(current: string): string {
  const ascii = toAsciiDigits(current).trim();
  const match = ascii.match(/^(.*?)(\d+)([^\d]*)$/);
  if (!match) return toBengaliDigits(current);
  const [, prefix, digits, suffix] = match;
  const nextVal = String(Number.parseInt(digits, 10) + 1).padStart(digits.length, '0');
  return toBengaliDigits(`${prefix}${nextVal}${suffix}`);
}

/**
 * Return today's date formatted as DD-MM-YYYY in Bengali digits.
 */
export function todayBengaliDate(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = String(now.getFullYear());
  return toBengaliDigits(`${dd}-${mm}-${yyyy}`);
}

/**
 * Format an ISO timestamp in readable Bengali date/time for history entries.
 */
export function formatBengaliTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return toBengaliDigits(iso);
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = String(date.getFullYear());
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return toBengaliDigits(`${dd}-${mm}-${yyyy}, ${hh}:${min}`);
}
