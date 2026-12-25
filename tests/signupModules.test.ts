// The signup form's module prices come from the API; this is the mapping. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MODULE_ORDER, SIGNUP_MODULES, withLivePrices } from '../src/lib/signupModules.ts';
import { validList } from '../scripts/fetch_signup_modules.mjs';

const price = (list: { key: string; price: number }[], key: string) => list.find((m) => m.key === key)?.price;

test('the build-time list covers every module the form shows, in order', () => {
  assert.deepEqual(SIGNUP_MODULES.map((m) => m.key), MODULE_ORDER);
});

test('a live price replaces the build-time price', () => {
  const list = withLivePrices([{ code: 'hr', priceOMR: 9 }]);
  assert.equal(price(list, 'hr'), 9);
  assert.equal(price(list, 'inventory'), price(SIGNUP_MODULES, 'inventory'));
  assert.equal(list.length, MODULE_ORDER.length);
});

test('a code the site has no words for stays off the form', () => {
  const list = withLivePrices([{ code: 'car_care', priceOMR: 25 }]);
  assert.equal(price(list, 'car_care'), undefined);
  assert.equal(list.length, MODULE_ORDER.length);
});

test('the build-time fetch keeps only well-formed rows', () => {
  const rows = validList({ result: [{ code: 'hr', priceOMR: 8, label: 'x' }, { code: 'bad', priceOMR: '3' }, null] });
  assert.deepEqual(rows, [{ code: 'hr', priceOMR: 8 }]);
  assert.deepEqual(validList({}), []);
});

test("the Oman buyer's guide shows the live prices of our own modules", () => {
  for (const [lang, unit] of [['en', (n: string) => `OMR ${n} a month`], ['ar', (n: string) => `${n} ر.ع. في الشهر`]] as const) {
    const guide = JSON.parse(readFileSync(`src/content/comparisons/${lang}/best-free-invoicing-software-oman.json`, 'utf8'));
    const ours = guide.matrix.map((r: { values: unknown[] }) => r.values[0]);
    for (const key of ['accounting', 'inventory']) assert.ok(ours.includes(unit(price(SIGNUP_MODULES, key)!.toFixed(3))), `${lang} ${key}`);
  }
});
