import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import test from 'node:test';

// An English comma between two Arabic words makes the text look machine-made (job PP14). Keyword lists stay as they are.
test('Arabic, Urdu and Persian text has its own comma', () => {
  const bad: string[] = [];
  for (const file of globSync('src/{i18n/ui/{ar,ur,fa}.json,{content/*,data/glossary}/{ar,ur,fa}/*}')) {
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      if (/^\s*"?(keywords|tags)"?\s*:/.test(line)) return;
      const m = /[\u0621-\u0652\u066E-\u06D3\u06FA-\u06FF»”)],\s+[\u0621-\u06D3«“(]/.exec(line);
      if (m) bad.push(`${file}:${i + 1} ${line.slice(Math.max(0, m.index - 20), m.index + 20)}`);
    });
  }
  assert.deepEqual(bad, []);
});
