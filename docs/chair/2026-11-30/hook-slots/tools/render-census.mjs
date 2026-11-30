#!/usr/bin/env node
/**
 * HOOK-SLOTS DESIGN: the tables. node render-census.mjs <C.json> <V.json> <decl.json> <src-C.jsonl> <src-V.jsonl> <outDir>
 * Writes MEASURE.md (measure 5 under each variant, C and V side by side), CENSUS-HOOKS.md (every printed plot-hook
 * template: its pool, its draw, its frequency, the facts its declaration guarantees, its slot) and CENSUS-VOICE-SECRETS.md.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [CJ, VJ, DJ, SC, SV, OUT] = process.argv.slice(2);
const C = JSON.parse(readFileSync(CJ, 'utf8')); const V = JSON.parse(readFileSync(VJ, 'utf8'));
const DECL = JSON.parse(readFileSync(DJ, 'utf8'));
const srcOf = new Map(); // hook text -> collector category (crisis / faction / tension / economics / safety / history / npc)
for (const f of [SC, SV]) for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l.trim()) continue; const r = JSON.parse(l); for (const [text, cat, crisis, source] of r.hooks || []) { const k = String(text).trim(); if (!srcOf.has(k)) srcOf.set(k, crisis ? 'crisis' : source === 'Traditions' ? 'tradition' : cat); } }
const pct = (x) => `${(100 * x).toFixed(1)}%`;
const esc = (s) => String(s).replace(/\|/g, '\\|');
const DRAW = (pool) => {
  if (/^loyalty:small_settlement/.test(pool)) return 'drawLoyalty (thorp and hamlet: 45% of cards)';
  if (/^loyalty:/.test(pool)) return 'drawLoyalty: drawUnique over the category pool, town-scoped (titles + themes); crisis bias 40%';
  if (/^title:/.test(pool)) return 'the dry-pool walk (spareHookLine), draw-free, when the card\'s category line is held';
  if (/^sibling:/.test(pool)) return 'resolveSibling (the declared twin)';
  if (/^event:/.test(pool)) return 'the history event template\'s hooks (narratives step), re-answered by storedHookGate';
  if (/^dealing/.test(pool)) return 'dealingLineFor(disposition, first trait family): pure, draw-free, no guard';
  if (/^titlePres/.test(pool)) return 'pickFromArray(titled.presentations), no guard';
  if (/^titleSecret/.test(pool)) return 'pickFromArray(the title\'s unheld secrets)';
  if (/^crimSecrets/.test(pool)) return 'generateFactionLeaderSecret: drawRefusingHeldThrough (held refused)';
  if (pool === 'place:crisis') return 'crisisHooksOf: composed from the crisis cast at view time (names its people)';
  if (pool === 'place:faction') return "the conflict's issue library (createConflictHookDraw), or its stored flag hooks";
  if (pool === 'place:tension') return "the tension's stored hooks (history.currentTensions[].plotHooks)";
  if (pool === 'place:history') return "a history event's stored hooks outside the template pools";
  if (pool === 'place:economics') return 'economicViability.plotHooks (composed from the record)';
  if (pool === 'place:safety') return 'economicState.safetyProfile.plotHooks';
  if (pool === 'place:tradition') return 'traditionHook (the festival register)';
  return '';
};
const guaranteed = (line) => { const d = DECL[line]; if (!d) return ''; return [...d.needs.map((x) => `needs ${x}`), ...d.excludes.map((x) => `excludes ${x}`), ...d.crisis.map((x) => `crisis ${x}`)].join('; '); };

// ── MEASURE.md ──
{
  const vs = ['base', 'hooksA', 'hooksAB', 'A', 'AB', 'refName'];
  const NAME = { base: 'today (no slot)', hooksA: '**THE BUILD, tier A** (hooks only: the town, the holder\'s good, a quarter, the governing body, the holder\'s power)', hooksAB: '**THE BUILD, tier A + B** (hooks only; and the holder\'s recorded rival)', A: 'tier A with the secret rows too (§2d, not proposed)', AB: 'tier A + B with the secret rows too (not proposed)', refName: 'REFERENCE, not a design: the holder\'s own name for "They"/"Their"' };
  const row = (v) => { const c = C.variants[v]; const w = V.variants[v]; const dc = 1 - c.meanRepeatsPerWindow / C.variants.base.meanRepeatsPerWindow; const dv = 1 - w.meanRepeatsPerWindow / V.variants.base.meanRepeatsPerWindow; return `| ${NAME[v]} | ${c.meanRepeatsPerWindow} (${c.median}, ${c.p10}–${c.p90}) | ${v === 'base' ? '' : `−${pct(dc)}`} | ${w.meanRepeatsPerWindow} (${w.median}, ${w.p10}–${w.p90}) | ${v === 'base' ? '' : `−${pct(dv)}`} | ${c.hookRepeatsPerWindow} | ${w.hookRepeatsPerWindow} |`; };
  const fams = [...new Set([...Object.keys(C.variants.base.byFamilyPerWindow), ...Object.keys(V.variants.base.byFamilyPerWindow)])];
  const out = [
    '## M1. Measure 5 re-run: verbatim S repeats per 10-town window (the same 1,000 windows, seed 20261130)',
    '',
    `Towns: C ${C.towns} (errors ${C.errors}), V ${V.towns} (errors ${V.errors}). First windows: C ${C.firstWindows[0].join(' ')}; V ${V.firstWindows[0].join(' ')}.`,
    '',
    '| variant | C: mean (median, p10–p90) | C: change | V: mean (median, p10–p90) | V: change | C: hook repeats | V: hook repeats |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...vs.map(row),
    '',
    '## M2. By family, repeats per window (a sentence in two families counts in each)',
    '',
    `| family | ${vs.map((v) => `C ${v}`).join(' | ')} | ${vs.map((v) => `V ${v}`).join(' | ')} |`,
    `| --- | ${vs.map(() => '---:').join(' | ')} | ${vs.map(() => '---:').join(' | ')} |`,
    ...fams.map((f) => `| ${f} | ${vs.map((v) => C.variants[v].byFamilyPerWindow[f] ?? 0).join(' | ')} | ${vs.map((v) => V.variants[v].byFamilyPerWindow[f] ?? 0).join(' | ')} |`),
    '',
    '## M3. The 20 most frequent verbatim S sentences after tier A + B (windows where each repeats, of 1,000)',
    '',
    '| # | C: windows | C: sentence | V: windows | V: sentence |',
    '| ---: | ---: | --- | ---: | --- |',
    ...C.variants.AB.top20.map((x, k) => `| ${k + 1} | ${x.windows} | ${esc(x.sent)} | ${V.variants.AB.top20[k]?.windows ?? ''} | ${esc(V.variants.AB.top20[k]?.sent ?? '')} |`),
    '',
    '## M4. Coverage of each slot row: towns printing the template, and the share of them where the fact exists (the slot fills)',
    '',
    '| tier | kind | template | condition | C: towns | C: fills | V: towns | V: fills |',
    '| --- | --- | --- | --- | ---: | ---: | ---: | ---: |',
    ...C.coverage.map((x) => { const y = V.coverage.find((z) => z.text === x.text) || {}; return `| ${x.tier} | ${x.kind} | ${esc(x.text)} | ${esc(x.cond)} | ${x.towns} | ${pct(x.fillShare)} | ${y.towns ?? 0} | ${pct(y.fillShare ?? 0)} |`; }),
    '',
  ];
  writeFileSync(join(OUT, 'MEASURE.md'), out.join('\n'));
}

// ── CENSUS-HOOKS.md and CENSUS-VOICE-SECRETS.md ──
function merged(fams) {
  const m = new Map();
  for (const [lab, R] of [['C', C], ['V', V]]) for (const x of R.census) {
    if (!fams.includes(x.fam)) continue;
    let o = m.get(x.line); if (!o) { o = { line: x.line, fam: x.fam, pool: x.pool, slot: x.slot, C: null, V: null }; m.set(x.line, o); }
    o[lab] = x; if (o.pool === 'place-source' || o.pool === 'unpooled') o.pool = x.pool;
  }
  for (const o of m.values()) if (o.pool === 'place-source') o.pool = `place:${srcOf.get(o.line) || 'unknown'}`;
  return [...m.values()].sort((a, b) => ((b.C?.windowRepeats || 0) + (b.V?.windowRepeats || 0)) - ((a.C?.windowRepeats || 0) + (a.V?.windowRepeats || 0)));
}
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const sizeStr = (x) => (x ? SIZES.map((s) => Math.round(100 * (x.bySize[s] || 0))).join('/') : '');
const tableOf = (rows, slotCol) => [
  `| # | pool | template (as printed) | draw | guaranteed by its declaration | C: towns | C: by size % (th/ha/vi/to/ci/me) | C: window repeats | V: towns | V: window repeats | ${slotCol} |`,
  '| ---: | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | --- |',
  ...rows.map((o, k) => `| ${k + 1} | ${o.pool} | ${esc(o.line)} | ${DRAW(o.pool)} | ${esc(guaranteed(o.line))} | ${o.C ? pct(o.C.townShare) : '0'} | ${sizeStr(o.C)} | ${o.C?.windowRepeats || 0} | ${o.V ? pct(o.V.townShare) : '0'} | ${o.V?.windowRepeats || 0} | ${o.slot || 'none'} |`),
];
{
  const rows = merged(['hook']);
  const by = new Map(); for (const o of rows) { const k = o.pool.split(':')[0] + (o.pool.startsWith('place:') ? `:${o.pool.split(':')[1]}` : ''); const b = by.get(k) || { n: 0, rep: 0, slotted: 0, repSlotted: 0 }; b.n++; const r = (o.C?.windowRepeats || 0) + (o.V?.windowRepeats || 0); b.rep += r; if (o.slot) { b.slotted++; b.repSlotted += r; } by.set(k, b); }
  const tot = [...by.values()].reduce((a, b) => a + b.rep, 0);
  writeFileSync(join(OUT, 'CENSUS-HOOKS.md'), [
    '## H1. Every printed plot-hook template by source (C and V together)',
    '',
    '| source | templates printed | of which slotted | share of the hook window repeats (C+V) | of which on slotted templates |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...[...by.entries()].sort((a, b) => b[1].rep - a[1].rep).map(([k, b]) => `| ${k} | ${b.n} | ${b.slotted} | ${pct(b.rep / (tot || 1))} | ${pct(b.repSlotted / (tot || 1))} |`),
    '',
    '"window repeats" here: the windows (of 1,000) in which a sentence of the template prints word for word in two or more towns, summed over the template\'s sentences (measure 5, today). The slot column is the row of `tools/slotSpec.mjs` that carries it, or none.',
    '',
    '## H2. The templates, most repeated first',
    '',
    ...tableOf(rows, 'slot'),
    '',
  ].join('\n'));
}
{
  const rows = merged(['npc-voice', 'npc-secret']);
  const voice = rows.filter((o) => o.fam === 'npc-voice'); const sec = rows.filter((o) => o.fam === 'npc-secret');
  const sum = (xs) => xs.reduce((a, o) => a + (o.C?.windowRepeats || 0) + (o.V?.windowRepeats || 0), 0);
  writeFileSync(join(OUT, 'CENSUS-VOICE-SECRETS.md'), [
    `## VS1. The NPC voice ("How they deal"): ${voice.length} templates printed; window repeats (C+V) ${sum(voice)}`,
    '',
    ...tableOf(voice.slice(0, 120), 'slot'),
    '',
    voice.length > 120 ? `(${voice.length - 120} rarer templates omitted; the JSON holds every row.)` : '',
    '',
    `## VS2. The NPC secrets: ${sec.length} templates printed; window repeats (C+V) ${sum(sec)}; slotted ${sec.filter((o) => o.slot).length}`,
    '',
    ...tableOf(sec.slice(0, 120), 'slot'),
    '',
    sec.length > 120 ? `(${sec.length - 120} rarer templates omitted; the JSON holds every row.)` : '',
  ].join('\n'));
}
console.log('wrote', OUT);
