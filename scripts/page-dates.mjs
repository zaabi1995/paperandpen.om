// The sitemap date of a page is the last commit of its own content file (job PP9, 25 Dec 2026).
// A page whose text sits in the shared label files has no date of its own and gets none.
// Check a build: node scripts/page-dates.mjs dist/sitemap-0.xml
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DIR = {
  features: 'src/content/features', invoicing: 'src/content/documents', industries: 'src/content/industries',
  'use-cases': 'src/content/usecases', compare: 'src/content/comparisons', alternatives: 'src/content/alternatives',
  tools: 'src/content/tools', vat: 'src/content/vat', 'e-invoicing': 'src/content/einvoicing',
  'invoice-templates': 'src/content/templates', blog: 'src/content/blog', glossary: 'src/data/glossary',
};
const OWN_TEXT = ['accounting-software-oman', 'erp-software-oman', 'stationery-supplies-oman', 'terms', 'privacy'];

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
const last = {}, first = {};
export const shallow = git('rev-parse', '--is-shallow-repository').trim() === 'true';
if (!shallow) {
  let date;
  for (const line of git('-c', 'core.quotepath=off', 'log', '--format=@%cI', '--name-only', '--', 'src/content', 'src/data', 'src/pages').split('\n')) {
    if (line[0] === '@') date = new Date(line.slice(1));
    else if (line) { last[line] ??= date; first[line] = date; }
  }
}

function fileOf(pathname) {
  const p = pathname.split('/').filter(Boolean);
  const locale = p[0] && !DIR[p[0]] && !OWN_TEXT.includes(p[0]) ? p.shift() : 'en';
  if (p.length === 1 && OWN_TEXT.includes(p[0])) return `src/pages/[...locale]/${p[0]}.astro`;
  const dir = DIR[p[0]];
  if (!dir || p.length > 2) return null;
  if (p.length === 2) {
    // A core language without its own text shows the English one.
    return [locale, 'en'].flatMap((l) => ['json', 'mdx', 'md'].map((x) => `${dir}/${l}/${p[1]}.${x}`)).find((f) => last[f]) ?? null;
  }
  // A list page is as new as the newest entry it lists.
  const files = Object.keys(last).filter((f) => f.startsWith(`${dir}/${locale}/`));
  return files.sort((a, b) => last[b] - last[a])[0] ?? null;
}

export const pageDate = (pathname) => last[fileOf(pathname)];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const bad = [], dates = new Set(); let without = 0, n = 0;
  if (shallow) bad.push('shallow clone: the dates need the full git history (git fetch --unshallow)');
  for (const [, url, , lastmod] of readFileSync(process.argv[2], 'utf8').matchAll(/<url><loc>(.*?)<\/loc>(<lastmod>(.*?)<\/lastmod>)?/g)) {
    n += 1;
    if (!lastmod) { without += 1; continue; }
    const d = new Date(lastmod), f = fileOf(new URL(url).pathname);
    if (Number.isNaN(+d) || d > new Date()) bad.push(`${url}: ${lastmod} is no past date`);
    else if (!f || d < first[f]) bad.push(`${url}: ${lastmod} is before its file was made`);
    dates.add(lastmod.slice(0, 10));
  }
  if (dates.size < 2) bad.push(`only ${dates.size} date(s) for ${n} pages`);
  console.log(`page dates: ${n} pages, ${dates.size} different days, ${without} without a date, ${bad.length} wrong`);
  bad.slice(0, 10).forEach((b) => console.log('  ' + b));
  process.exit(bad.length ? 1 : 0);
}
