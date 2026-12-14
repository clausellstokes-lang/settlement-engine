# NAME FORMS MEET 1: THE PROBES OF A MEETING (for a successor; run outside the repository, plain node)

Copy each block to a scratch directory OUTSIDE the repository (COMMON point 3). Make a worktree at each tip compared
(`git worktree add --detach <dir> <sha>`, then link `node_modules` from the checkout). `<root>` is a tree: a worktree or
the merged checkout. Run order at a meeting: `probe.mjs` on the base, on the merged lane's tip and on the merged tree;
`cmp.mjs base.jsonl lane.jsonl merged.jsonl <the lane's cultures, comma separated>`; `names.mjs` on each tree with the
births files, the outputs united; `read.mjs` on each tree; compare each name's reading to its own lane's (a short
node comparison of the read files by key `culture|name`). `card.js <seed> <old name>` (run in the directory of the three
births files) finds a pinned card's id and its name on each tree. `lowerhead.mjs <root> <out.json>` is unit 5's measure
(sentence heads), run again at each meeting.

## probe.mjs

```js
// Births probe (scratch, never committed). Usage: node probe.mjs <treeRoot> <outFile> [fresh-prefix]
// The census's banked r2 720 and five fresh a culture and size; per birth its culture, a sha256 of the
// record's JSON, and every person's name the record holds (key `name` under people-like arrays).
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const [root, out, prefix = 'nfm'] = process.argv.slice(2);
const imp = (p) => import(pathToFileURL(path.join(root, p)).href);
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { censusPlan, configOf, SIZES } = await imp('tests/components/pageCensusWalk.shared.mjs');
const { NAMING_DATA } = await imp('src/data/namingData.js');
await loadGenerationLawPayloads?.();

const rows = censusPlan('r2').map((r) => ({ ...r, culture: null }));
for (const culture of Object.keys(NAMING_DATA)) for (const size of SIZES) for (let i = 0; i < 5; i++)
  rows.push({ seed: `${prefix}-${culture}-${size}-${i}`, size, crisis: null, culture });

const lines = [];
for (const row of rows) {
  const cfg = configOf(row, DEFAULT_CONFIG, birthConfig);
  if (row.culture) cfg.culture = row.culture;
  const rec = generateSettlementPipeline(cfg, null, { seed: row.seed });
  const json = JSON.stringify(rec);
  const npcs = Array.isArray(rec?.npcs) ? rec.npcs : [];
  const names = npcs.map((n) => `${n.id}=${n.name}`);
  lines.push(JSON.stringify({ seed: row.seed, culture: rec?.config?.culture ?? row.culture, sha: createHash('sha256').update(json).digest('hex'), names }));
}
writeFileSync(out, lines.join('\n') + '\n');
console.log('births', lines.length);
```

## cmp.mjs

```js
// Compare births: for cultures in laneCultures, ref=laneFile; else ref=baseFile. Usage: node cmp.mjs base.jsonl lane.jsonl merged.jsonl celtic,slavic,greek
import { readFileSync } from 'node:fs';
const [baseF, laneF, mergedF, cs] = process.argv.slice(2); const laneC = new Set(cs.split(','));
const load = (f) => new Map(readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { const b = JSON.parse(l); return [b.seed, b]; }));
const base = load(baseF), lane = load(laneF), merged = load(mergedF);
const by = {};
for (const [seed, m] of merged) {
  const ref = (laneC.has(m.culture) ? lane : base).get(seed);
  const r = (by[m.culture] ||= { n: 0, eq: 0, moved: [] }); r.n += 1;
  if (ref.sha === m.sha && ref.culture === m.culture) r.eq += 1; else r.moved.push(seed);
}
for (const [c, r] of Object.entries(by).sort()) console.log(c, laneC.has(c) ? 'vs lane' : 'vs base', `${r.eq}/${r.n}`, r.moved.slice(0, 5).join(' '));
```

## names.mjs

```js
// Enumerate names every row (and today's lists) can make, on one tree. Usage: node names.mjs <treeRoot> <out.json> [births.jsonl...]
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const [root, out, ...births] = process.argv.slice(2);
const imp = (p) => import(pathToFileURL(path.join(root, p)).href);
const { makeName } = await imp('src/generators/people/nameMaker.js');
const { NAME_FORM_ROWS, HIGH_TITLES, BISHOP_TITLES, LAND_AND_LOW_CRAFTS, SOVEREIGN_HOUSES, NOBLE_HOUSES, SERVANT_HOUSES } = await imp('src/data/people/nameFormRows.js');
const { NAMING_DATA } = await imp('src/data/namingData.js');
const names = {}; const add = (c, n) => { (names[c] ||= new Set()).add(n); };
const tiers = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const titles = [null, 'the miller', HIGH_TITLES[0], BISHOP_TITLES[0], 'the watch commander', 'the headman', LAND_AND_LOW_CRAFTS[3]];
const houses = [null, SOVEREIGN_HOUSES[0], NOBLE_HOUSES[0], SERVANT_HOUSES[0]];
const ages = ['thirties', 'sixties'];
for (const culture of Object.keys(NAMING_DATA)) {
  const d = NAMING_DATA[culture];
  for (const g of [...d.maleNames, ...d.femaleNames]) add(`${culture}:lists`, g);
  for (const g of d.maleNames.slice(0, 12)) for (const s of d.surnames) add(`${culture}:lists`, `${g} ${s}`);
  if (!NAME_FORM_ROWS[culture]) continue;
  let k = 0;
  for (const tier of tiers) for (const title of titles) for (const houseKey of houses) for (const gender of ['male', 'female']) for (const veiled of [false, true]) for (let i = 0; i < 12; i++) {
    k += 1;
    const list = gender === 'male' ? d.maleNames : d.femaleNames;
    const input = { culture, gender, given: list[k % list.length], second: d.surnames[k % d.surnames.length], value: (k * 7919) % 1000003 / 1000003,
      id: `npc_${k}`, title, houseKey, noblePower: houseKey === NOBLE_HOUSES[0] ? 'Noble Governorship' : null, seat: null,
      lordSeat: i % 2 ? null : undefined, veiled, tier, townName: 'Testford', age: ages[i % 2], takenNames: new Set(), takenGivens: new Set(), heldSeats: new Set(), birth: `nm-${k % 40}` };
    try { add(culture, makeName(input).name); } catch (e) { add(culture, `!ERR ${e.message}`); }
  }
}
for (const f of births) for (const line of readFileSync(f, 'utf8').split('\n').filter(Boolean)) {
  const b = JSON.parse(line); for (const n of b.names) add(`${b.culture}:births`, n.slice(n.indexOf('=') + 1));
}
writeFileSync(out, JSON.stringify(Object.fromEntries(Object.entries(names).map(([c, s]) => [c, [...s].sort()]))));
console.log(Object.entries(names).map(([c, s]) => `${c} ${s.size}`).join('\n'));
```

## read.mjs

```js
// Read every name with one tree's readers. Usage: node read.mjs <treeRoot> <names.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const [root, inp, out] = process.argv.slice(2);
const imp = (p) => import(pathToFileURL(path.join(root, p)).href);
const { readNameParts } = await imp('src/data/people/nameParts.js');
const { laterMentionWords } = await imp('src/data/people/personMention.js');
const names = JSON.parse(readFileSync(inp, 'utf8')); const res = {};
for (const [c, list] of Object.entries(names)) for (const n of list) res[`${c}|${n}`] = JSON.stringify([readNameParts(n), laterMentionWords(n)]);
writeFileSync(out, JSON.stringify(res)); console.log('read', Object.keys(res).length);
```

## card.js

```js
// node card.js <seed> <oldName>  -> id, culture, name at base / B / merged
const fs=require("fs");const load=f=>new Map(fs.readFileSync(f,"utf8").split("\n").filter(Boolean).map(l=>{const b=JSON.parse(l);return[b.seed,b]}));
const T={base:load("births-base.jsonl"),b:load("births-b.jsonl"),merged:load("births-merged.jsonl")};
const [seed,old]=process.argv.slice(2);const nm=(t,id)=>{const x=T[t].get(seed).names.find(s=>s.startsWith(id+"="));return x?x.slice(id.length+1):"(none)"};
let id=null;for(const t of ["base","b","merged"]){const x=T[t].get(seed).names.find(s=>s.endsWith("="+old));if(x){id=x.slice(0,x.indexOf("="));break}}
console.log(seed,T.merged.get(seed).culture,id,"| base:",nm("base",id),"| B:",nm("b",id),"| merged:",nm("merged",id));
```

## lowerhead.mjs

```js
// Unit 5 measure: sentences that OPEN with a lower-case part of a person's name, by row and by part. Usage: node lowerhead.mjs <root> <out.json>
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const [root, out] = process.argv.slice(2);
const imp = (p) => import(pathToFileURL(path.join(root, p)).href);
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { censusPlan, configOf, SIZES } = await imp('tests/components/pageCensusWalk.shared.mjs');
const { NAME_FORM_ROWS } = await imp('src/data/people/nameFormRows.js');
const { laterMentionWords } = await imp('src/data/people/personMention.js');
await loadGenerationLawPayloads();
const rows = censusPlan('r2').map((r) => ({ ...r, culture: null }));
for (const culture of Object.keys(NAME_FORM_ROWS)) for (const size of SIZES) for (let i = 0; i < 10; i++) rows.push({ seed: `nfu5-${culture}-${size}-${i}`, size, crisis: null, culture });
const strings = (v, acc = new Set()) => { if (typeof v === 'string') acc.add(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, acc); return acc; };
const res = { births: {}, sentences: {}, hits: {}, anywhere: {}, capital: {}, later: {} };
for (const row of rows) {
  const cfg = configOf(row, DEFAULT_CONFIG, birthConfig); if (row.culture) cfg.culture = row.culture;
  const s = generateSettlementPipeline(cfg, null, { seed: row.seed });
  const culture = s.config?.culture;
  res.births[culture] = (res.births[culture] || 0) + 1;
  // every lower-case-led tail of a card's name ("von Falkenburg", "ingen Pátraic", "son of Primus", "of the Sostratids")
  const parts = [];
  for (const n of s.npcs || []) {
    const w = String(n.name).replace(/\s*\([^)]*\)\s*$/, '').split(/\s+/);
    for (let i = 1; i < w.length; i++) if (/^\p{Ll}/u.test(w[i])) { parts.push({ part: w[i], tail: w.slice(i).join(' '), name: n.name }); }
  }
  for (const text of strings(s)) {
    for (const sent of text.split(/(?<=[.!?]["”’]?)\s+/)) {
      const head = sent.replace(/^["“‘(\s]+/, '');
      const lead = (p) => p.tail.split(' ').slice(0, 2).join(' ');
      for (const p of parts) { const t = lead(p); const at = sent.indexOf(t); if (at > 0 && !/[\p{L}'’-]/u.test(sent[at - 1] || '') && !/^[\p{L}'’-]/u.test(sent.slice(at + t.length))) { const k = `${culture}|${p.part}`; res.anywhere[k] = (res.anywhere[k] || 0) + 1; break; } }
      for (const p of parts) { const w = laterMentionWords(p.name)[0]; if (!w || !head.startsWith(w) || !/^(?:'s)? \p{Ll}/u.test(head.slice(w.length)) || head.split(/\s+/).length < 6) continue;
        const l = (res.later[culture] ||= { count: 0, examples: [] }); l.count += 1; if (l.examples.length < 3 && !l.examples.some((e) => e.seed === row.seed)) l.examples.push({ seed: row.seed, name: p.name, later: w, sentence: sent.slice(0, 200) }); break; }
      { const cap = parts.find((p) => { const t = lead(p); const T = t[0].toUpperCase() + t.slice(1); return head.startsWith(T) && !/^[\p{L}'’-]/u.test(head.slice(T.length)); });
        if (cap) { const k = `${culture}|${cap.part}`; const r = (res.capital[k] ||= { count: 0, examples: [] }); r.count += 1; if (r.examples.length < 4) r.examples.push({ seed: row.seed, name: cap.name, sentence: sent.slice(0, 200) }); } }
      if (!/^\p{Ll}/u.test(head)) continue;
      res.sentences[culture] = (res.sentences[culture] || 0) + 1;
      // the opening words are a lower-case part of a name: the part and the next word of the same name (or the part alone, a last word)
      const hit = parts.find((p) => { const two = lead(p); return head.startsWith(two) && !/^[\p{L}'’-]/u.test(head.slice(two.length)); });
      if (!hit) continue;
      const key = `${culture}|${hit.part}`;
      const r = (res.hits[key] ||= { count: 0, births: new Set(), examples: [] });
      r.count += 1; r.births.add(row.seed); if (r.examples.length < 6) r.examples.push({ seed: row.seed, name: hit.name, sentence: sent.slice(0, 240) });
    }
  }
}
for (const r of Object.values(res.hits)) r.births = r.births.size;
writeFileSync(out, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res.births));
```
