// The draft of a free document tool. Run: npm test
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readDraft, keepDraft, clearDraft } from '../src/lib/docDraft.ts';

const box = new Map<string, string>();
beforeEach(() => {
  box.clear();
  (globalThis as any).sessionStorage = {
    getItem: (k: string) => box.get(k) ?? null,
    setItem: (k: string, v: string) => box.set(k, v),
    removeItem: (k: string) => box.delete(k),
  };
});
const quotation = {
  type: 'quotation', company: 'Al Noor Trading', client: 'Muscat Cafe', docNo: 'Q-7', date: '2026-12-25', notes: '', paidBy: '',
  currency: 'AED', vatEnabled: false, vatRate: 5, lines: [{ desc: 'Menu', qty: 2, rate: 3.5 }],
};

test('a reload finds the whole draft again', () => {
  keepDraft(quotation);
  assert.deepEqual(readDraft('quotation'), quotation);
});

test('another kind of document takes the people and the lines, not the number or the tax switch', () => {
  keepDraft(quotation);
  const invoice = readDraft('invoice');
  assert.equal(invoice.client, 'Muscat Cafe');
  assert.deepEqual(invoice.lines, quotation.lines);
  assert.equal(invoice.docNo, undefined);
  assert.equal(invoice.vatEnabled, undefined);
});

test('cleared, broken or blocked storage gives an empty draft and never an error', () => {
  keepDraft(quotation);
  clearDraft();
  assert.equal(readDraft('quotation').company, undefined);
  box.set('pnp_doc_draft', '{broken');
  assert.deepEqual(readDraft('quotation'), {});
  (globalThis as any).sessionStorage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  keepDraft(quotation);
  clearDraft();
  assert.deepEqual(readDraft('quotation'), {});
});
