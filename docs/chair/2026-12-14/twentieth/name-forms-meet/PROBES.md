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

# NAME FORMS MEET 3: THE PROBES ADDED AT THE LAST MEETING (run as above, outside the repository)

`bracket.mjs <root> <out.json>`: the rename bars' bracketed people by culture, over the K12-S13 corpora (the test file's own seeds and
plan V config, read from the tree's test file). `union.mjs` then `parity.mjs`: run in the directory of `names-{base,c,merged}.json` and
`read-{base,c,merged}.json` (`names.mjs` and `read.mjs` above; `read.mjs` over the union); a culture's own lane is `c` for the third
lane's cultures, else `base`. `vtcmp.mjs vt-base.json vt-c.json vt-merged.json`: the named files' reds case by case, each marked by the
tips it is also red at (vitest's JSON reporter, `--reporter=json --outputFile=<file>`, run in each tree). `ties.mjs <root> <seed>
<regex>` and `scan3.mjs <root> <from> <to>`: a bar3 file's ties by id, and the re-pick scan of r2r-hamlets by the file's predicates.

## bracket.mjs

```js
// The rename bars' bracketed people by culture (the K12-S13 corpora C and V, the test's own seeds and configs). Usage: node bracket.mjs <root> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const [root, out] = process.argv.slice(2);
const imp = (p) => import(pathToFileURL(path.join(root, p)).href);
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
await loadGenerationLawPayloads();
const src = readFileSync(path.join(root, 'tests/store/personRenameAiCopyBar.test.js'), 'utf8');
const SEEDS = eval('(' + /const SEEDS = (\{[\s\S]*?\n\});/.exec(src)[1] + ')');
const PLAN_V = eval(/const PLAN_V = (\(settType\) => \(\{.*\}\));/.exec(src)[1]);
const BR = /^(.*\S)\s*\(([^()]+)\)$/;
const res = {}; const towns = {};
for (const plan of ['C', 'V']) for (const seed of SEEDS[plan]) {
  const settType = seed.split('-')[1];
  const born = generateSettlementPipeline(birthConfig(plan === 'C' ? { settType } : PLAN_V(settType)), null, { seed, customContent: {} });
  const c = born.config?.culture; towns[c] = (towns[c] || 0) + 1;
  const r = (res[c] ||= { people: 0, list: [] });
  for (const n of born.npcs || []) { const m = BR.exec(String(n?.name || '')); if (m) { r.people++; r.list.push(`${plan} ${seed} ${n.id} ${n.name}`); } }
}
writeFileSync(out, JSON.stringify({ towns, res }, null, 1));
console.log(Object.entries(res).sort().map(([c, r]) => `${c} towns ${towns[c]} people ${r.people}`).join('\n'));
```

## union.mjs

```js
import { readFileSync, writeFileSync } from 'node:fs';
const [b, c, m] = ['base', 'c', 'merged'].map((n) => JSON.parse(readFileSync(`names-${n}.json`, 'utf8')));
const lane = (k) => /^(arabic|steppe)(:|$)/.test(k) ? c : b;
let same = 0, diff = [];
for (const [k, list] of Object.entries(m)) { if (k.includes(':')) continue; const ref = lane(k)[k] || []; (JSON.stringify(ref) === JSON.stringify(list) ? same++ : diff.push(k)); }
console.log('makers equal to own lane:', same, 'differ:', diff.join(' ') || 'none');
const all = {}; for (const t of [b, c, m]) for (const [k, l] of Object.entries(t)) { const s = (all[k] ||= new Set()); for (const n of l) s.add(n); }
writeFileSync('names-all.json', JSON.stringify(Object.fromEntries(Object.entries(all).map(([k, s]) => [k, [...s].sort()]))));
console.log('names', Object.values(all).reduce((a, s) => a + s.size, 0));
```

## parity.mjs

```js
import { readFileSync } from 'node:fs';
const [b, c, m] = ['base', 'c', 'merged'].map((n) => JSON.parse(readFileSync(`read-${n}.json`, 'utf8')));
// a reading compared whole; the third lane's reader adds the key `lead` (null where no leading part): a reading of a tree without it
// is compared with `lead: null` set, and a merged reading whose lead is not null against such a tree counts as a break
const norm = (s) => { const [p, l] = JSON.parse(s); return JSON.stringify([{ lead: null, ...p }, l]); };
const res = {}; const breaks = [];
let cMovesVsBase = 0, bMovesVsC = 0;
for (const [key, mv] of Object.entries(m)) {
  const culture = key.split('|')[0].split(':')[0];
  const own = culture === 'arabic' || culture === 'steppe' ? c : b;
  const r = (res[culture] ||= { n: 0, eq: 0 }); r.n++;
  if (norm(own[key]) === norm(mv)) r.eq++; else breaks.push([key, own[key], mv]);
  if (norm(b[key]) !== norm(c[key])) { if (own === c) cMovesVsBase++; else bMovesVsC++; }
}
for (const [k, r] of Object.entries(res).sort()) console.log(k, `${r.eq}/${r.n}`);
console.log('total', Object.values(res).reduce((a, r) => a + r.eq, 0), '/', Object.keys(m).length, 'breaks', breaks.length);
console.log('names of the third lane read otherwise on the base reader:', cMovesVsBase, '; names of other rows read otherwise on the third lane reader:', bMovesVsC);
for (const x of breaks.slice(0, 10)) console.log(JSON.stringify(x));
```

## vtcmp.mjs

```js
// node vtcmp.mjs vt-base.json vt-c.json vt-merged.json : reds by file and case, each merged red marked by where else it is red
import { readFileSync } from 'node:fs';
const load = (f) => { const j = JSON.parse(readFileSync(f, 'utf8')); const m = new Map(); let pass = 0, fail = 0;
  for (const tf of j.testResults) { const file = tf.name.replace(/^.*?\/tests\//, 'tests/'); if (!tf.assertionResults.length && tf.status === 'failed') m.set(`${file} :: (file failed) ${String(tf.message).slice(0, 120)}`, 'failed');
    for (const a of tf.assertionResults) { const k = `${file} :: ${a.fullName}`; m.set(k, a.status); a.status === 'passed' ? pass++ : a.status === 'failed' ? fail++ : 0; } }
  return { m, pass, fail }; };
const [b, c, m] = process.argv.slice(2).map(load);
console.log(`base ${b.pass} green ${b.fail} red; c ${c.pass} green ${c.fail} red; merged ${m.pass} green ${m.fail} red`);
const byFile = {};
for (const [k, s] of m.m) if (s === 'failed') { const where = [b.m.get(k) === 'failed' ? 'B' : '', c.m.get(k) === 'failed' ? 'C' : ''].join('') || 'MERGED-ONLY'; (byFile[k.split(' :: ')[0]] ||= []).push(`[${where}] ${k.split(' :: ')[1].slice(0, 150)}`); }
for (const [f, l] of Object.entries(byFile)) { console.log(f, l.length); for (const x of l) console.log('   ', x); }
const missing = [...m.m.keys()].filter((k) => !b.m.has(k) && !c.m.has(k)); console.log('cases on merged tree only (new by neither):', missing.length);
```

## ties.mjs

```js
// node ties.mjs <root> <seed> <regex> : the town's ties (id, the two ends by id and name, the line matching) as the bar3 files birth it
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const [root, seed, re] = process.argv.slice(2);
const imp = (p) => import(pathToFileURL(path.join(root, p)).href);
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
await loadGenerationLawPayloads();
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: seed.split('-')[1] }), null, { seed, customContent: {} });
console.log(seed, s.config?.culture, s.name);
const rx = new RegExp(re);
for (const r of s.relationships || []) { const j = JSON.stringify(r); if (rx.test(j)) console.log(JSON.stringify({ id: r.id, type: r.type || r.relationshipType, a: [r.npc1Id ?? r.npc1?.id, r.npc1Name], b: [r.npc2Id ?? r.npc2?.id, r.npc2Name], d: String(r.description).slice(0, 220) })); }
```

## scan3.mjs

```js
// node scan3.mjs <root> <from> <to> : r2r-hamlets whose ties print (A) the alliance's twin with the refused claim absent, (B) the vote line
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const [root, from, to] = process.argv.slice(2);
const imp = (p) => import(pathToFileURL(path.join(root, p)).href);
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
await loadGenerationLawPayloads();
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
for (let i = Number(from); i <= Number(to); i++) {
  const seed = `r2r-hamlet-${i}`;
  const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'hamlet' }), null, { seed, customContent: {} });
  const json = JSON.stringify({ relationships: s.relationships, rumour: s.prominentRelationship ?? null });
  const c = s.config?.culture;
  for (const r of s.relationships || []) {
    const d = String(r.description);
    if (/ are allies because each has reckoned what the other would cost as an enemy\. The friendship is courteous, and it lasts only while that reckoning holds\./.test(d) && !json.includes('The friendship is warm and public')) console.log('A', seed, c, r.id, JSON.stringify(d));
    if (/ sit on opposite sides of most questions and vote together/.test(d)) console.log('B', seed, c, r.id, JSON.stringify(d.slice(0, 120)));
  }
}
```
