import snapshot from './signupModules.snapshot.json' with { type: 'json' };

/*
 * The module codes the signup form shows, in the order it shows them. The
 * site has a title and description for each of these (modules.<code>.*), so a
 * code the API adds later (car_care) stays off the form until the site has its
 * words.
 */
// The customer portal is part of the free plan (PLAN_MODULES in the ERP), so nobody is asked to buy it here.
export const MODULE_ORDER = [
  'inventory', 'accounting', 'hr', 'manufacturing', 'reports', 'crm', 'pos', 'ecommerce',
  'loyalty', 'banking', 'projects', 'delivery', 'stock_reports', 'knowledge_base',
  'surveys', 'pdf_designer',
];

/** Growth holds these too, Enterprise holds all of them (PLAN_MODULES in the ERP, read on 25 December 2026). */
export const IN_GROWTH = [
  'inventory', 'hr', 'manufacturing', 'reports', 'crm', 'pos', 'loyalty', 'projects', 'delivery',
  'stock_reports', 'knowledge_base', 'surveys',
];

type PricedModule = { code: string; priceOMR: number };

/*
 * Prices come from the backend (GET /api/pnp-billing/signup/modules), never
 * from this repo. signupModules.snapshot.json is the list the last build
 * fetched (scripts/fetch_signup_modules.mjs runs before every build); it shows
 * before the live call answers, or if that call never does.
 */
function priced(list: PricedModule[], base: { key: string; price: number }[] = []) {
  const byCode = new Map(list.map((m) => [m.code, m.priceOMR]));
  const before = new Map(base.map((m) => [m.key, m.price]));
  return MODULE_ORDER.flatMap((key) => {
    const price = byCode.get(key) ?? before.get(key);
    return typeof price === 'number' ? [{ key, price }] : [];
  });
}

export const SIGNUP_MODULES: { key: string; price: number }[] = priced(snapshot as PricedModule[]);

/** Live prices over the build-time list. Unknown codes from the API are ignored. */
export function withLivePrices(live: PricedModule[]) {
  return priced(live, SIGNUP_MODULES);
}

/** "{{price:accounting}}" in a content file becomes "Accounting: 8.000 OMR/mo". The price is the one of the billing engine. */
export function fillPrices<T>(data: T, t: (key: string) => string): T {
  const text = JSON.stringify(data).replace(/\{\{price:(\w+)\}\}/g, (_, key) => {
    const price = SIGNUP_MODULES.find((m) => m.key === key)?.price;
    if (price === undefined) throw new Error(`No price for the module "${key}"`);
    return JSON.stringify(`${t(`modules.${key}.title`)}: ${price.toFixed(3)} ${t('modules.omrPerMonth')}`).slice(1, -1);
  });
  return JSON.parse(text);
}

/** A pack id from ?template=: lowercase letters, digits and hyphens. The backend checks it is real. */
export function parseTemplate(value: string | null) {
  const v = (value || '').trim().toLowerCase();
  return /^[a-z0-9-]{1,40}$/.test(v) ? v : '';
}
