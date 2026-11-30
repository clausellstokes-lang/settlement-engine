// READER 124b 2: node attribute-voices.mjs <attr.tsv (attribute-r4s2.mjs's)> <out.tsv> <VOICES-*.jsonl...>
// THE VOICES' CLASS, BY EXECUTION: every line attribute-r4s2.mjs left UNATTRIBUTED is looked up among the lines the voices' plan
// prints on the owner's page of the SAME town in the SAME arm (r124b-voices.jsx: the born and the renamed record; in the coup arm
// the coup-only record and the record renamed twice after it): the quote “<text>” and its byline "<Name>, <role>". The voices'
// lines are folded with the analyser's own canon (each power's old and new name, in the product's display forms, to one token).
// A line found there is of the class THE VOICES (126b); a line found nowhere stays UNATTRIBUTED and is printed.
import { readFileSync, writeFileSync } from 'node:fs';
import { formsOf } from './forms2.mjs';
const [ATTR, OUT, ...VF] = process.argv.slice(2);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const norm = (s) => String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/[‘’]/g, "'");
const slug = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
function canonFor(olds, news) {
  const pairs = [];
  olds.forEach((o, i) => { if (o) for (const f of formsOf(o)) pairs.push([f, i]); });
  news.forEach((n, i) => { if (n) for (const f of formsOf(n)) pairs.push([f, i]); });
  pairs.sort((a, b) => b[0].length - a[0].length);
  return (line) => { let t = norm(line); for (const [n, i] of pairs) { const bare = String(n).replace(/^the\s+/i, ''); if (!bare) continue; t = t.replace(new RegExp(`(?:[Tt]he\\s+)?${esc(bare)}`, 'gi'), `§P${i}`); t = t.split(slug(n)).join(`§S${i}`); } return t.replace(/\b[Tt]he\s+(§P\d+)/g, '$1'); };
}
const squash = (s) => s.replace(/\s+/g, ' ').trim();
const V = new Map(); // `${corpus}:${seed}:${arm}` -> Map(line -> [kind...])
for (const f of VF) { const corpus = /-(C|V)\.jsonl$/.exec(f)?.[1] || '?';
  for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l); if (j.error) continue;
    const put = (arm, olds, news, cards) => { const canon = canonFor(olds, news); const m = new Map(); for (const [kind, , text, name, role] of cards) { for (const line of [`“${text}”`, role ? `${name}, ${role}` : name]) { const k = squash(canon(line)); if (!m.has(k)) m.set(k, new Set()); m.get(k).add(kind); } } V.set(`${corpus}:${j.seed}:${arm}`, m); };
    put('main', j.olds, j.news, [...j.born, ...j.renamed]); if (j.coup) put('coup', j.coup.olds, j.coup.news, [...j.coup.born, ...j.coup.renamed]); } }
const rows = readFileSync(ATTR, 'utf8').split('\n').filter(Boolean); const head = rows.shift();
const T = {}; const out = [head]; const left = []; const noPlan = new Set();
for (const r of rows) { const c = r.split('\t'); const [corpus, seed, page, view, , cls, line] = c;
  if (cls !== 'UNATTRIBUTED') { out.push(r); continue; }
  const arm = /^coup/.test(page) ? 'coup' : 'main'; const m = V.get(`${corpus}:${seed}:${arm}`);
  if (!m) noPlan.add(`${corpus}:${seed}:${arm}`);
  const kinds = m?.get(squash(line));
  if (kinds) { c[5] = `THE VOICES (126b): a line the voices' plan prints on the owner's page (${[...kinds].sort().join('+')} card)`; const k = `${corpus} ${/share/.test(page) ? 'SHARED' : 'owner'} ${arm} ${view}`; T[k] = (T[k] || 0) + 1; (T[`${corpus} towns ${arm}`] ||= new Set()).add(seed); for (const kk of kinds) T[`${corpus} ${arm} by card: ${kk}`] = (T[`${corpus} ${arm} by card: ${kk}`] || 0) + 1; }
  else left.push(r);
  out.push(c.join('\t'));
}
writeFileSync(OUT, `${out.join('\n')}\n`);
for (const k of Object.keys(T).sort()) console.log(`${k}: ${T[k] instanceof Set ? T[k].size : T[k]}`);
console.log(`towns with no voices plan on file: ${noPlan.size} ${[...noPlan].slice(0, 8).join(' ')}`);
console.log(`STILL UNATTRIBUTED: ${left.length}`); for (const r of left.slice(0, 60)) console.log(`  ${r.slice(0, 330)}`);
