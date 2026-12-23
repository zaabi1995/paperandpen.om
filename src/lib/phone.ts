/*
 * The owner's WhatsApp number on the signup form (17 Oct 2026). The onboarding
 * WhatsApp needs it, and 89 of 103 workspaces had none.
 *
 * The field opens on "+968 " (Oman); a person in another country replaces the
 * code. Same rule as the backend (backend/src/utils/signupPhone.js in bhd-erp):
 * a bare 8-digit number is Oman, at least 8 digits must be left, digits typed on
 * an Arabic, Persian or Urdu keyboard count, and a number pasted or autofilled
 * after the "+968 " is read from its own code.
 */
export const PHONE_PREFIX = '+968 ';

const latinDigits = (value: unknown): string =>
  String(value ?? '')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

/** "+<digits>", or '' when the value is not a phone number. */
export function normalizePhone(raw: string): string {
  const typed = latinDigits(raw);
  let d = typed.slice(Math.max(0, typed.lastIndexOf('+'))).replace(/\D/g, '').replace(/^00/, '');
  if (/^968(?:00)?968\d{8}$/.test(d)) d = d.slice(-11);
  if (d.startsWith('0') && d.length === 9) d = `968${d.slice(1)}`;
  else if (d.length === 8) d = `968${d}`;
  if (d.length < 8 || d.length > 15) return '';
  return `+${d}`;
}

/** The error key for the field, or null when the number is good. */
export function phoneProblem(raw: string): 'phoneRequired' | 'phoneInvalid' | null {
  const d = latinDigits(raw).replace(/\D/g, '');
  if (!d || d === '968') return 'phoneRequired';
  return normalizePhone(raw) ? null : 'phoneInvalid';
}
