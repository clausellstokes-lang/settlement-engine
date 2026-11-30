#!/usr/bin/env node
/**
 * SAMENESS-MEASURE 2, follow-up (6), the RECORD reading: within one town, does a person's drawn line repeat on another
 * person of the same town? Reads record-harness.jsx's jsonl (every person's goal short / long, secret, plot hooks, dealing
 * line as the born record stores them). The page walk keeps a line once per tab, so two cards printing the same line on
 * one tab read as ONE there; this reading counts them.
 * Usage: node analyze-rec.mjs <label> <out.json> <records.jsonl...>
 * Per field and size: the share of towns where two people hold the same text WORD FOR WORD, and where they hold the same
 * MASKED template (analyze.mjs's typed mask: ⟨T⟩ ⟨N⟩ ⟨I⟩ ⟨P⟩ ⟨G⟩, ⟨S⟩, digits 0), with the commonest repeated templates.
 */
import { readFileSync, writeFileSync } from 'node:fs';
const [LABEL, OUT, ...FILES] = process.argv.slice(2);
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SIZE_RE = /(?<![\p{L}\p{N}])(thorp|hamlet|village|town|city|metropolis)(?![\p{L}\p{N}])/giu;
const B0 = '(?<![\\p{L}\\p{N}])('; const B1 = ')(?![\\p{L}\\p{N}])';
function maskerFor(facts) { // analyze.mjs :: maskerFor, verbatim
  const cs = new Map(); const ci = new Map();
  for (const k of ['T', 'N', 'I']) for (const s of facts[k] || []) if (!cs.has(s)) cs.set(s, k);
  for (const k of ['P', 'G']) for (const s of facts[k] || []) if (!cs.has(s) && !ci.has(s.toLowerCase())) ci.set(s.toLowerCase(), k);
  const reOf = (keys, flags) => (keys.length ? new RegExp(B0 + keys.sort((a, b) => b.length - a.length).map(esc).join('|') + B1, flags) : null);
  const reCS = reOf([...cs.keys()], 'gu'); const reCI = reOf([...ci.keys()], 'giu');
  return (s) => {
    let tpl = String(s);
    if (reCS) tpl = tpl.replace(reCS, (m) => `⟨${cs.get(m)}⟩`);
    if (reCI) tpl = tpl.replace(reCI, (m) => `⟨${ci.get(m.toLowerCase())}⟩`);
    return tpl.replace(SIZE_RE, '⟨S⟩').replace(/\d+/g, '0');
  };
}
const FIELDS = { goal: (p) => [p.goalShort, p.goalLong], goalShort: (p) => [p.goalShort], goalLong: (p) => [p.goalLong], secret: (p) => [p.secret], hook: (p) => p.hooks, dealing: (p) => [p.dealing] };
const towns = []; const seen = new Set(); let errors = 0;
for (const f of FILES) for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l.trim()) continue; const r = JSON.parse(l); if (r.error) { errors++; continue; } if (seen.has(r.seed)) continue; seen.add(r.seed); towns.push(r); }
const res = {};
for (const [field, get] of Object.entries(FIELDS)) {
  const by = Object.fromEntries(SIZES.map((s) => [s, { towns: 0, people: 0, verbatim: 0, masked: 0 }]));
  const tops = new Map(); const topsV = new Map();
  for (const t of towns) {
    const mask = maskerFor(t.facts || {});
    const raw = new Map(); const tpl = new Map();
    for (const p of t.people) {
      const mine = [...new Set(get(p).filter((x) => typeof x === 'string' && x.trim()))]; // one person's own lines once
      for (const x of mine) { raw.set(x, (raw.get(x) || 0) + 1); }
      for (const m of new Set(mine.map(mask))) tpl.set(m, (tpl.get(m) || 0) + 1);
    }
    const b = by[t.size]; b.towns++; b.people += t.people.length;
    const v = [...raw.entries()].filter(([, n]) => n >= 2); const m = [...tpl.entries()].filter(([, n]) => n >= 2);
    if (v.length) b.verbatim++; if (m.length) b.masked++;
    for (const [x] of v) topsV.set(x, (topsV.get(x) || 0) + 1);
    for (const [x] of m) tops.set(x, (tops.get(x) || 0) + 1);
  }
  const all = Object.values(by).reduce((a, b) => ({ towns: a.towns + b.towns, verbatim: a.verbatim + b.verbatim, masked: a.masked + b.masked }), { towns: 0, verbatim: 0, masked: 0 });
  res[field] = {
    verbatimShare: +(all.verbatim / all.towns).toFixed(3), maskedShare: +(all.masked / all.towns).toFixed(3),
    bySize: Object.fromEntries(SIZES.map((s) => [s, { meanPeople: +(by[s].people / (by[s].towns || 1)).toFixed(1), verbatim: +(by[s].verbatim / (by[s].towns || 1)).toFixed(3), masked: +(by[s].masked / (by[s].towns || 1)).toFixed(3) }])),
    topVerbatim: [...topsV.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([x, n]) => ({ towns: n, text: x })),
    topMasked: [...tops.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([x, n]) => ({ towns: n, tpl: x })),
  };
}
const out = { label: LABEL, towns: towns.length, errors, fields: res };
writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ label: LABEL, towns: towns.length, errors, ...Object.fromEntries(Object.entries(res).map(([k, v]) => [k, [v.verbatimShare, v.maskedShare]])) }));
