// The public WhatsApp and phone is the group line +968 9111 7795 (Ali, decision D1 of
// 24 Dec 2026; who answers it: register FU-16273). Anna's own line 9116 1761 writes to
// no customer, so it must not show on any page. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { whatsappLink } from '../src/lib/whatsapp.ts';

const ROOT = new URL('..', import.meta.url).pathname;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test('no source or public file shows the old number 91161761', () => {
  const hits = [...files(join(ROOT, 'src')), ...files(join(ROOT, 'public'))]
    .filter((f) => /\.(astro|ts|json|txt|md|mdx|html)$/.test(f))
    .filter((f) => /91161761|9116 1761|9116-1761/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(hits, []);
});

test('schema telephone and WhatsApp link are the E.164 group line', () => {
  const schema = readFileSync(join(ROOT, 'src/lib/schema.ts'), 'utf8');
  assert.match(schema, /telephone: '\+96891117795'/);
  assert.match(schema, /https:\/\/api\.whatsapp\.com\/send\?phone=96891117795/);
});

test('the footer shows +968 9111 7795 and links api.whatsapp.com, not wa.me', () => {
  const footer = readFileSync(join(ROOT, 'src/components/layout/Footer.astro'), 'utf8');
  assert.match(footer, /\+968 9111 7795/);
  assert.match(footer, /href=\{whatsappLink\(locale/);
  assert.equal(/wa\.me\//.test(footer), false);
});

test('every WhatsApp button names the brand, because the line answers for several', () => {
  for (const locale of ['en', 'ar', 'hi']) {
    const url = new URL(whatsappLink(locale));
    assert.equal(url.searchParams.get('phone'), '96891117795');
    assert.match(url.searchParams.get('text') ?? '', /Paper & Pen \(paperandpen\.om\)/);
  }
});
