/*
 * One sign-up attempt, as the server sees it.
 *
 * The key goes out as Idempotency-Key. When the first press makes the workspace
 * row and then fails (a lost connection, a server that did not finish), the same
 * person presses again: the server takes up the same workspace when the key is
 * the same, and answers "Use the same device and signup attempt" when there is
 * none. The key lives as long as the browser tab.
 */
const KEY = 'pnp_signup_attempt';
let memoryKey = '';

function newKey(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
  }
}

export function signupAttemptKey(): string {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return saved;
    const key = memoryKey || newKey();
    sessionStorage.setItem(KEY, key);
    return key;
  } catch {
    /* No storage (private mode): the key lives as long as the page. */
    memoryKey = memoryKey || newKey();
    return memoryKey;
  }
}

export type SignupProblem = 'address' | 'email' | 'phone' | 'network' | null;

/** Which field a refusal is about, from its code or, for an older server, its words. */
export function signupProblem(answer: unknown): SignupProblem {
  const { code, message } = (answer || {}) as { code?: unknown; message?: unknown };
  if (code === 'network') return 'network';
  if (code === 'subdomain_taken' || code === 'subdomain_reserved') return 'address';
  if (code === 'email_exists') return 'email';
  if (code === 'phone_required') return 'phone';
  const words = typeof message === 'string' ? message : '';
  if (/^Subdomain ".*" is (already taken|reserved)/.test(words) || /^tenantId must be/.test(words)) return 'address';
  if (/account with this email already exists/i.test(words)) return 'email';
  return null;
}
