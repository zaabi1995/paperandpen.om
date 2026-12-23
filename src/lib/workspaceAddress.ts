/*
 * The workspace address: <address>.paperandpen.om.
 *
 * Same rule as the server (check-subdomain and signup/initiate in bhd-erp):
 * 3 to 30 characters, a-z, 0-9 and hyphens, a letter or a digit at both ends.
 *
 * Until 23 Dec 2026 the form built the address from the company name and gave no
 * box to change it. A name written only in Arabic gave no address at all, a long
 * name gave one the server refused at the last step, and a name that was taken
 * could only be fixed by changing the company name.
 */
export const ADDRESS_MIN = 3;
export const ADDRESS_MAX = 30;

const RULE = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;

/** Accents off, Arabic and Persian digits as 0-9, lower case. */
function latin(value: unknown): string {
  return String(value ?? '')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * The address a company name suggests: its Latin letters and digits, whole words
 * while they fit. '' when the name has none, for example a name in Arabic.
 */
export function addressFromName(name: unknown): string {
  const words = latin(name).split(/[^a-z0-9]+/).filter(Boolean);
  let out = '';
  for (const word of words) {
    if (out && out.length + word.length > ADDRESS_MAX) break;
    out += word;
  }
  return out.slice(0, ADDRESS_MAX);
}

/**
 * What a person types or pastes in an address box. A whole address or link
 * ("https://alnoor.paperandpen.om/login") gives its first part.
 */
export function cleanAddress(value: unknown): string {
  return latin(value)
    .trim()
    .replace(/^[a-z]+:\/\//, '')
    .split(/[./?#]/)[0]
    .replace(/[^a-z0-9-]/g, '')
    .replace(/^-+/, '')
    .slice(0, ADDRESS_MAX);
}

export function isValidAddress(address: string): boolean {
  return RULE.test(address);
}
