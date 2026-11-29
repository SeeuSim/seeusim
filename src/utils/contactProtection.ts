/**
 * Anti-scraping contact assembly.
 * Keeps plaintext email addresses and `mailto:` strings completely out of
 * prerendered HTML, static metadata, and readable JS string literals.
 * Only decodes inside a real user-triggered interaction (`event.isTrusted`).
 */

const SHIFT = 7;

// Shifted character codes for the email address (never stored as a literal string)
const LOCAL_CODES = [122, 108, 108, 124, 122, 112, 116, 118, 117, 110];
const DOMAIN_CODES = [110, 116, 104, 112, 115, 53, 106, 118, 116];

function decodeCodes(codes: number[]): string {
  return String.fromCharCode(...codes.map((c) => c - SHIFT));
}

export function revealProtectedEmail(isTrustedEvent: boolean): string | null {
  if (!isTrustedEvent) {
    return null;
  }
  const at = String.fromCharCode(71 - SHIFT);
  return `${decodeCodes(LOCAL_CODES)}${at}${decodeCodes(DOMAIN_CODES)}`;
}

export function openProtectedMailClient(isTrustedEvent: boolean): void {
  const addr = revealProtectedEmail(isTrustedEvent);
  if (!addr) return;
  const scheme = ['m', 'a', 'i', 'l', 't', 'o', ':'].join('');
  window.location.href = `${scheme}${addr}`;
}
