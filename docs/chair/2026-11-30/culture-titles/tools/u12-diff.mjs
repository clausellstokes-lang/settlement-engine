/**
 * CULTURE-TITLES 127b / U12 (2026-11-30): today's births against the scratch-wired births (u12-births.mjs), and the
 * legacy arm (born with no seat-law marker on the wired tree). A READER: imports nothing from src/.
 *
 *   node u12-diff.mjs <today.jsonl> <wired.jsonl> [<today-legacy.jsonl> <wired-legacy.jsonl>]
 *
 * (iii) births moved (the whole record's hash), the cards whose role moved, the words before -> after;
 * (iv) after U12, the leaders' office words that still print a TODAY (English or Christian) word, by culture and tier.
 */
import { readFileSync } from 'node:fs';

const [, , A, B, AL, BL] = process.argv;
const read = (f) => new Map(readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [`${j.corpus}:${j.seed}`, j]));
const a = read(A); const b = read(B);
const CULTURES = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
// Today's office words (officeTitles.js :: OFFICE_TITLES values and CIVIC_OFFICE_BY_SIZE), copied, not imported.
const TODAY_WORDS = ['Elder', 'Governor', 'Household Elder', 'Headman', 'Reeve', 'Elder Priest', 'Mayor', 'Lord Mayor', 'Speaker of the Assembly', 'First Councillor',
  'Warden of the Council', 'Lord Warden', 'Lord Protector of the Faith', 'Captain of the Muster', 'Captain-Mayor', 'Lord Marshal', 'Burgomaster',
  'Lord Burgomaster', 'Doge', 'First Magnate', 'Alderman', 'Lord Alderman', 'Master of the Guilds', 'First Adept', 'Archmage of the Council', 'Archmage of the Senate'];
// The English or Christian ones among them (the census's families D and E, and "Reeve"); the rest are plain descriptive English.
const ENGLISH = new Set(['Reeve', 'Mayor', 'Lord Mayor', 'Alderman', 'Lord Alderman', 'Burgomaster', 'Lord Burgomaster', 'Doge', 'Captain-Mayor']);
const pct = (x, n) => (n ? `${x}/${n} (${((100 * x) / n).toFixed(1)}%)` : '—');
const out = [];

let n = 0; let moved = 0; let rolesMoved = 0; let onlyElsewhere = 0; const byTier = new Map(); const byCulture = new Map(); const words = new Map();
const after = []; // { culture, tier, word } per leader card on the wired arm (a card whose role is an office word)
for (const [k, x] of a) {
  const y = b.get(k); if (!y) continue; n++;
  const ra = new Map(x.cards.map((c) => [c[0], c[1]]));
  let rm = 0;
  for (const c of y.cards) {
    const before = ra.get(c[0]);
    if (before !== undefined && before !== c[1]) { rm++; const w = `${before} -> ${c[1]}`; words.set(w, (words.get(w) || 0) + 1); }
    if (TODAY_WORDS.includes(before) || (before !== c[1] && before !== undefined)) after.push({ culture: y.culture, tier: y.tier, word: c[1], before });
  }
  const m = x.hash !== y.hash;
  if (m) moved++;
  if (rm) rolesMoved++;
  if (m && !rm) onlyElsewhere++;
  for (const [map, key] of [[byTier, x.tier], [byCulture, x.culture]]) { const o = map.get(key) || { n: 0, m: 0 }; o.n++; if (m) o.m++; map.set(key, o); }
}
out.push(`# U12 MEASURE — C + V births, today's tree against the scratch-wired tree (officeTitleIn at castPowers.js's one birth site, under seatsByHolder)`);
out.push(`towns paired ${n}; births moved (record hash) ${pct(moved, n)}; towns with a card whose role moved ${pct(rolesMoved, n)}; moved with no role moved ${onlyElsewhere}`);
out.push(`by tier: ${TIERS.map((t) => `${t} ${pct(byTier.get(t)?.m || 0, byTier.get(t)?.n || 0)}`).join(' · ')}`);
out.push(`by culture: ${CULTURES.map((c) => `${c} ${pct(byCulture.get(c)?.m || 0, byCulture.get(c)?.n || 0)}`).join(' · ')}`);
// THE RIPPLE: the sections that moved with the role copies taken out (u12-births.mjs :: keys)
const ripple = new Map(); let rippleTowns = 0;
for (const [k, x] of a) {
  const y = b.get(k); if (!y || !x.keys || !y.keys) continue;
  const moved = Object.keys({ ...x.keys, ...y.keys }).filter((s) => x.keys[s] !== y.keys[s]);
  if (moved.length) rippleTowns++;
  for (const s of moved) ripple.set(s, (ripple.get(s) || 0) + 1);
}
out.push(`THE RIPPLE (sections moved with every role copy taken out: role, npc1Role, npc2Role): towns ${rippleTowns}; ${[...ripple].sort((p, q) => q[1] - p[1]).map(([s, c]) => `${s} ${c}`).join(' · ') || 'none'}`);
out.push('');
out.push('## The words, before -> after (cards)');
for (const [w, c] of [...words].sort((p, q) => q[1] - p[1])) out.push(`- ${w}: ${c}`);
out.push('');
out.push('## (iv) After U12: leaders still holding a TODAY office word, by culture (cards; the English/Christian ones starred)');
const left = after.filter((r) => TODAY_WORDS.includes(r.word));
const tally = new Map();
for (const r of left) { const key = `${r.word}`; const o = tally.get(key) || new Map(); o.set(r.culture, (o.get(r.culture) || 0) + 1); tally.set(key, o); }
out.push(`| word | ${CULTURES.join(' | ')} | all |`);
out.push(`|---|${CULTURES.map(() => '---:').join('|')}|---:|`);
for (const [w, o] of [...tally].sort((p, q) => [...q[1].values()].reduce((s, v) => s + v, 0) - [...p[1].values()].reduce((s, v) => s + v, 0))) {
  out.push(`| ${ENGLISH.has(w) ? '**' + w + '** *' : w} | ${CULTURES.map((c) => o.get(c) || 0).join(' | ')} | ${[...o.values()].reduce((s, v) => s + v, 0)} |`);
}
out.push('');
out.push('## (iv) The English/Christian words left after U12, by tier (cards)');
out.push(`| word | ${TIERS.join(' | ')} |`);
out.push(`|---|${TIERS.map(() => '---:').join('|')}|`);
for (const w of ENGLISH) {
  const r = left.filter((x) => x.word === w); if (!r.length) continue;
  out.push(`| ${w} | ${TIERS.map((t) => r.filter((x) => x.tier === t).length).join(' | ')} |`);
}
if (AL && BL) {
  const al = read(AL); const bl = read(BL); let ln = 0; let lm = 0; let laws = new Map();
  for (const [k, x] of al) { const y = bl.get(k); if (!y) continue; ln++; if (x.hash !== y.hash) lm++; laws.set(x.law, (laws.get(x.law) || 0) + 1); }
  out.push('');
  out.push(`## A town born with NO seat-law marker (a save from before the law, regenerated): today vs wired`);
  out.push(`towns ${ln}; births moved ${pct(lm, ln)}; the law they read: ${[...laws].map(([l, c]) => `v${l} ${c}`).join(', ')}`);
}
console.log(out.join('\n'));
