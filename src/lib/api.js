const DEFAULT_API_BASE = 'https://erp.paperandpen.om/api';
// Astro hands the browser only PUBLIC_ variables, so VITE_API_URL never reached
// it and every build talked to production. PUBLIC_API_URL points a build at
// another API (staging: https://erp.staging.paperandpen.om/api). Unset in the
// production build, so production keeps the default.
const BASE = (import.meta.env.PUBLIC_API_URL || DEFAULT_API_BASE).replace(/\/+$/, '');

function buildUrl(path, params) {
  const url = new URL(`${BASE}${path}`, window.location.origin);

  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });

  return url.toString();
}

/* An error keeps the server's code, so a form can answer it in its own words. */
function apiError(message, code, status) {
  return Object.assign(new Error(message), { code: code || null, status: status || 0 });
}

async function request(method, path, { body, params, headers, timeoutMs } = {}) {
  let res;

  try {
    res = await fetch(buildUrl(path, params), {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body ? JSON.stringify(body) : undefined,
      signal: timeoutMs && typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(timeoutMs) : undefined,
    });
  } catch {
    throw apiError('Unable to reach the server. Please try again.', 'network');
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw apiError(data.message || 'Request failed', data.code || data.error, res.status);
  }

  return data;
}

export function parseSubdomainAvailabilityResponse(data) {
  if (!data || typeof data !== 'object' || typeof data.available !== 'boolean') {
    throw new Error('Invalid subdomain availability response');
  }

  return { available: data.available };
}

async function checkSubdomainAvailability(address) {
  /* No answer in 6 seconds counts as "cannot say": the person goes on, and the
     server looks again when it makes the workspace. */
  const data = await request('GET', '/pnp-billing/check-subdomain', { params: { id: address }, timeoutMs: 6000 });
  return parseSubdomainAvailabilityResponse(data);
}

/* The key names this attempt (lib/signupAttempt.ts): pressing again after a
   failure takes up the same workspace. */
async function initiateSignup(payload, attemptKey) {
  return request('POST', '/pnp-billing/signup/initiate', {
    body: payload,
    headers: attemptKey ? { 'Idempotency-Key': attemptKey } : undefined,
  });
}

/*
 * Where a signup may send the browser. The free path answers with the new
 * workspace, https://<id>.paperandpen.om/login/code, so every paperandpen.om
 * subdomain is trusted (staging tenants are <id>.staging.paperandpen.om). The
 * paid path answers with the Paymob checkout. Anything else is refused.
 */
function isTrustedRedirectUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return false;
    // erp.bhd.om/pay/checkout: the card check runs there so Apple Pay works
    // (Apple Pay is registered per domain; FU-4126, Ali 17 Oct 2026).
    if (url.hostname === 'erp.bhd.om') return url.pathname === '/pay/checkout';
    return url.hostname === 'oman.paymob.com' || url.hostname.endsWith('.paperandpen.om');
  } catch {
    return false;
  }
}

/*
 * The modules a person can pick at signup, at the price the backend charges.
 * Public: GET /api/pnp-billing/signup/modules. Returns [] on any failure, so the
 * form falls back to its own list instead of breaking.
 */
async function fetchSignupModules() {
  try {
    const data = await request('GET', '/pnp-billing/signup/modules');
    const list = Array.isArray(data?.result) ? data.result : [];
    return list.filter((m) => m && typeof m.code === 'string' && typeof m.priceOMR === 'number');
  } catch {
    return [];
  }
}

export const api = {
  get: (path, params) => request('GET', path, { params }),
  post: (path, body) => request('POST', path, { body }),
};

export {
  BASE as API_BASE,
  checkSubdomainAvailability,
  fetchSignupModules,
  initiateSignup,
  isTrustedRedirectUrl,
};
