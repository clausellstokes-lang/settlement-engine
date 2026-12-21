#!/usr/bin/env node
/**
 * scripts/power-law-corpus.mjs: THE CORPUS OF POWER LAW 1 (the owner's order of 13:45 UTC on 2026-12-20: "Make
 * 100-10000 settlements of varying tiers to adjust the calculations"). A tool that can be run again. It writes its rows
 * OUTSIDE the tree (the directory `--out` names, which must not be inside the repository) and prints tables a person
 * can read. It changes nothing of the making and commits nothing.
 *
 *   node scripts/power-law-corpus.mjs run --out /some/dir [--natural 1000] [--pairs 40] [--edits 3] [--jobs 4]
 *   node scripts/power-law-corpus.mjs report --out /some/dir
 *
 * THE CORPUS: `--natural` towns a size, the size alone in the settings, seeds `c24-<size>-<n>`, every crisis as the
 * making draws it; and for each of the fifteen crises, `--pairs` same-seed pairs a size that can hold it (the crisis
 * chosen, and no crisis chosen), seeds `pl-<crisis>-<size>-<n>`. For the first `--edits` pairs of each, today's Edit
 * mode lifts the crisis from the town made with it (`remove-crisis`) and adds it to the town made without it
 * (`add-crisis`), and the powers' shares after are kept beside the pair's.
 */
import { spawn } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateSettlementPipeline } from '../src/generators/generateSettlementPipeline.js';
import { legitimacyBandFor, seatHolderApartOf } from '../src/generators/factionDynamics.js';
import { backingLedger } from '../src/domain/dossier/powerSupport.js';
import { factionArchetype } from '../src/domain/factionArchetypes.js';
import { governingFactionOf, nameOf } from '../src/domain/rulingPower.js';
import { isLiveInstitution } from '../src/domain/institutions/institutionRoster.js';
import { houseStateFactor } from '../src/domain/institutions/houseState.js';
import { STRESS_TYPE_MAP } from '../src/data/stressTypes.js';
import { applyTownChange } from '../src/domain/townEdit/door.js';

const REPO = resolve(fileURLToPath(new URL('..', import.meta.url)));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CRISES = Object.keys(STRESS_TYPE_MAP);
const args = process.argv.slice(2);
const mode = args[0];
const argOf = (flag, fallback) => { const i = args.indexOf(flag); return i >= 0 && args[i + 1] != null ? args[i + 1] : fallback; };
const OUT = argOf('--out', null);
if (!OUT) throw new Error('--out <dir> is required, outside the repository');
const outDir = resolve(OUT);
if (!relative(REPO, outDir).startsWith('..')) throw new Error('--out must stand outside the repository');

const tierAtLeast = (tier, min) => TIERS.indexOf(tier) >= TIERS.indexOf(min);
const crisisTypes = (s) => (Array.isArray(s?.stress) ? s.stress : s?.stress ? [s.stress] : []).map((e) => e?.type).filter(Boolean);

/** The jobs, in a fixed order; a shard takes every n-th. */
function jobsOf({ natural, pairs, edits }) {
  const jobs = [];
  for (const tier of TIERS) for (let n = 0; n < natural; n += 1) jobs.push({ kind: 'natural', tier, seed: `c24-${tier}-${n}` });
  for (const crisis of CRISES) {
    const min = STRESS_TYPE_MAP[crisis].requiresTier;
    for (const tier of TIERS) {
      if (min && !tierAtLeast(tier, min)) continue;
      for (let n = 0; n < pairs; n += 1) jobs.push({ kind: 'pair', tier, crisis, seed: `pl-${crisis}-${tier}-${n}`, edit: n < edits });
    }
  }
  return jobs;
}

/** One made town's row: what the measure reads, and nothing of a page. */
function rowOf(s) {
  const ps = s.powerStructure || {};
  const L = ps.publicLegitimacy || {};
  const b = L.breakdown || {};
  const fares = Math.max(0, Math.min(100, 50 + (b.prosperity || 0) + (b.safety || 0) + (b.defense || 0) + (b.food || 0)));
  const gov = governingFactionOf(s);
  const factions = (ps.factions || []).map((f) => ({
    n: nameOf(f), p: Number(f.power) || 0, a: factionArchetype(f), h: f.hidden === true || undefined, o: f.own === true || undefined,
    g: f === gov || undefined, c: f.category,
  }));
  const apart = seatHolderApartOf(ps.factions || [], s.config || {});
  const statusCount = {};
  const working = { whole: 0, half: 0, nought: 0, gone: 0 };
  for (const inst of s.institutions || []) {
    const st = isLiveInstitution(inst) ? 'live' : String(inst?.status || 'none') + (inst?._worldPulseInactive ? '*' : '');
    statusCount[st] = (statusCount[st] || 0) + 1;
    if (!isLiveInstitution(inst)) { working.gone += 1; continue; }
    const k = houseStateFactor(inst, s);
    if (k === 1) working.whole += 1; else if (k === 0) working.nought += 1; else working.half += 1;
  }
  let ledger;
  try { const l = backingLedger(s); ledger = { d: l.distance, r: l.rank }; } catch { ledger = null; }
  return {
    gov: gov ? nameOf(gov) : null, govCat: gov?.category ?? null,
    score: L.score, label: L.label, fares, gm: L.govMultiplier,
    factions, holderApart: apart?.holder ? nameOf(apart.holder) : null,
    crises: crisisTypes(s), statusCount, working, ledger,
    route: s.config?.tradeRouteAccess ?? null,
  };
}

const sharesOf = (s) => (s?.powerStructure?.factions || []).map((f) => [nameOf(f), Number(f.power) || 0]);
const freeze = (v) => { if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); for (const k of Object.keys(v)) freeze(v[k]); } return v; };
function edited(s, change) {
  try {
    const r = applyTownChange(freeze({ id: 'corpus', settlement: structuredClone(s) }), change);
    return r?.ok ? { shares: sharesOf(r.town.settlement), crises: crisisTypes(r.town.settlement) } : { refused: r?.code || r?.reason || 'refused' };
  } catch (e) { return { error: String(e?.message || e).slice(0, 120) }; }
}

function runShard(index, count, opts) {
  const file = join(outDir, `rows-${index}.jsonl`);
  writeFileSync(file, '');
  const jobs = jobsOf(opts).filter((_, i) => i % count === index);
  const make = (tier, seed, extra) => generateSettlementPipeline({ settType: tier, ...extra }, null, { seed, customContent: {} });
  for (const job of jobs) {
    const t0 = Date.now();
    try {
      if (job.kind === 'natural') {
        appendFileSync(file, JSON.stringify({ ...job, ms: 0, ...rowOf(make(job.tier, job.seed, {})), ms2: Date.now() - t0 }) + '\n');
      } else {
        const withC = make(job.tier, job.seed, { selectedStressesRandom: false, selectedStresses: [job.crisis] });
        const without = make(job.tier, job.seed, { selectedStressesRandom: false, selectedStresses: [] });
        const row = { ...job, with: rowOf(withC), without: rowOf(without) };
        if (job.edit) {
          row.removed = crisisTypes(withC).includes(job.crisis) ? edited(withC, { kind: 'remove-crisis', type: job.crisis }) : { skipped: 'not held' };
          row.added = !crisisTypes(without).includes(job.crisis) ? edited(without, { kind: 'add-crisis', type: job.crisis }) : { skipped: 'held' };
        }
        row.ms2 = Date.now() - t0;
        appendFileSync(file, JSON.stringify(row) + '\n');
      }
    } catch (e) {
      appendFileSync(file, JSON.stringify({ ...job, failed: String(e?.message || e).slice(0, 200) }) + '\n');
    }
  }
}

// ── THE REPORT ──────────────────────────────────────────────────────────────────────────────────────────────────

/** The three families of rule, by the governing name (the chair's first reading; a name none places is listed). */
export function familyOf(name) {
  const n = String(name || '');
  if (/royal|noble|ducal|feudal|headman|temple council|military council|monarch|crown|chief|lord/i.test(n)) return 'above';
  if (/merchant|oligarch|guild|consortium|arcane|senate|magocra|trade/i.test(n)) return 'one-kind';
  if (/democra|assembly|town council|city council|grand council|city-state|reeve|elder|household|village council|moot/i.test(n)) return 'representation';
  return 'UNPLACED';
}

const LABELS = ['Legitimacy Crisis', 'Contested', 'Tolerated', 'Approved', 'Endorsed'];
const TABLES = {
  today: null,
  gentle: [0, 2, 4, 7, 11, 16],
  chair: [0, 3, 6, 10, 15, 21],
  steep: [0, 4, 9, 15, 22, 30],
};
const cut = (table, place) => (table && place > 1 ? table[Math.min(place - 1, table.length - 1)] : 0);

/** The ruler's place among the open powers (not hidden, not criminal) with a near tie of `tie` points. */
function placeOf(r, tie) {
  const g = r.factions.find((f) => f.g);
  if (!g) return null;
  return 1 + r.factions.filter((f) => !f.g && f.n !== g.n && !f.h && f.a !== 'criminal' && f.p > g.p + tie).length;
}

function report() {
  const rows = readdirSync(outDir).filter((f) => /^rows-\d+\.jsonl$/.test(f))
    .flatMap((f) => readFileSync(join(outDir, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)));
  const failed = rows.filter((r) => r.failed);
  const natural = rows.filter((r) => r.kind === 'natural' && !r.failed);
  const pairs = rows.filter((r) => r.kind === 'pair' && !r.failed);
  const pct = (a, b) => (b ? ((100 * a) / b).toFixed(0).padStart(3) : '  -');
  const pad = (s, n) => String(s).padEnd(n);
  const out = [];
  const say = (s = '') => out.push(s);
  say(`POWER LAW 1 CORPUS: ${natural.length} natural towns, ${pairs.length} same-seed pairs, ${failed.length} failed`);

  // Crisis key of a natural town: its first crisis or 'none'.
  const keyOf = (r) => (r.crises.length ? r.crises[0] : 'none');
  const place3 = (r) => placeOf(r, 3);

  // (c) the ruler's place by size, crisis, family.
  const placeTable = (title, groups) => {
    say(`\n${title}\n${pad('', 26)}   n  1st  2nd  3rd  4th+  none`);
    for (const [k, rs] of groups) {
      const p = rs.map(place3);
      say(`${pad(k, 26)} ${String(rs.length).padStart(4)} ${pct(p.filter((x) => x === 1).length, rs.length)}  ${pct(p.filter((x) => x === 2).length, rs.length)}  ${pct(p.filter((x) => x === 3).length, rs.length)}  ${pct(p.filter((x) => x >= 4).length, rs.length)}   ${pct(p.filter((x) => x == null).length, rs.length)}`);
    }
  };
  const groupBy = (rs, f) => { const m = new Map(); for (const r of rs) { const k = f(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return [...m.entries()].sort((a, b) => String(a[0]).localeCompare(String(b[0]))); };
  placeTable('THE RULER\'S PLACE (near tie 3), natural towns, by size (percent of row)', TIERS.map((t) => [t, natural.filter((r) => r.tier === t)]));
  placeTable('by size, NO CRISIS', TIERS.map((t) => [t, natural.filter((r) => r.tier === t && !r.crises.length)]));
  placeTable('by first crisis (natural towns)', groupBy(natural, keyOf));
  const withRows = pairs.map((p) => ({ ...p.with, tier: p.tier, crisis: p.crisis }));
  placeTable('by crisis, towns made WITH the crisis (pairs)', groupBy(withRows, (r) => r.crisis));
  placeTable('by family of rule (natural towns)', groupBy(natural, (r) => familyOf(r.gov)));

  // The governing names and their families.
  say('\nGOVERNING NAMES (natural and pairs) with family');
  for (const [name, rs] of groupBy([...natural, ...withRows, ...pairs.map((p) => p.without)], (r) => r.gov)) say(`  ${String(rs.length).padStart(5)}  ${pad(familyOf(name), 15)} ${name}`);

  // Does the score equal what the fares give today?
  const off = natural.filter((r) => r.score !== r.fares).length;
  say(`\nscore equal to 50 + breakdown, clamped: ${natural.length - off} of ${natural.length} (off: ${off})`);

  // The spread of the five words under each table, with and without the near tie.
  const words = (rs, table, tie) => {
    const c = Object.fromEntries(LABELS.map((l) => [l, 0]));
    let fell = 0;
    for (const r of rs) {
      const p = placeOf(r, tie) ?? 1;
      const s = Math.max(0, r.score - cut(table, p));
      const l = legitimacyBandFor(s).label;
      c[l] = (c[l] || 0) + 1;
      if (l === 'Legitimacy Crisis' && r.label !== 'Legitimacy Crisis') fell += 1;
    }
    return { c, fell };
  };
  say(`\nTHE FIVE WORDS, natural towns (percent): ${LABELS.join(' / ')}; then towns newly at the lowest word`);
  for (const [tname, table] of Object.entries(TABLES)) for (const tie of table ? [3, 0] : [3]) {
    const { c, fell } = words(natural, table, tie);
    say(`  ${pad(tname + (table ? ` tie ${tie}` : ''), 14)} ${LABELS.map((l) => pct(c[l], natural.length)).join('  ')}   newly lowest ${pct(fell, natural.length)}%`);
  }
  say('\nNEWLY AT THE LOWEST WORD, by size (percent of the size): gentle3 chair3 steep3 chair0');
  for (const t of TIERS) {
    const rs = natural.filter((r) => r.tier === t);
    say(`  ${pad(t, 11)} today lowest ${pct(rs.filter((r) => r.label === 'Legitimacy Crisis').length, rs.length)}  ` + [['gentle', 3], ['chair', 3], ['steep', 3], ['chair', 0]].map(([n, tie]) => pct(words(rs, TABLES[n], tie).fell, rs.length)).join('  '));
  }
  say('\nLOWEST WORD by crisis, towns made with it (percent): today, gentle3, chair3, steep3, chair0');
  for (const [k, rs] of groupBy(withRows, (r) => r.crisis)) {
    const today = rs.filter((r) => r.label === 'Legitimacy Crisis').length;
    say(`  ${pad(k, 22)} ${String(rs.length).padStart(4)}  ${pct(today, rs.length)}  ` + [['gentle', 3], ['chair', 3], ['steep', 3], ['chair', 0]].map(([n, tie]) => pct(today + words(rs, TABLES[n], tie).fell, rs.length)).join('  '));
  }
  say('\nLOWEST WORD by family (natural, percent): today, chair3');
  for (const [k, rs] of groupBy(natural, (r) => familyOf(r.gov))) say(`  ${pad(k, 16)} ${String(rs.length).padStart(5)}  ${pct(rs.filter((r) => r.label === 'Legitimacy Crisis').length, rs.length)}  ${pct(rs.filter((r) => r.label === 'Legitimacy Crisis').length + words(rs, TABLES.chair, 3).fell, rs.length)}`);

  // The villages: who stands above the governing body.
  const villages = natural.filter((r) => r.tier === 'village');
  const aboveBy = new Map();
  for (const r of villages) {
    const g = r.factions.find((f) => f.g);
    if (!g) continue;
    for (const f of r.factions) if (!f.g && !f.h && f.a !== 'criminal' && f.p > g.p + 3) aboveBy.set(f.n, (aboveBy.get(f.n) || 0) + 1);
  }
  say(`\nVILLAGES (${villages.length}): powers above the governing body (count of villages)`);
  for (const [n, c] of [...aboveBy.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)) say(`  ${String(c).padStart(5)}  ${n}`);
  const vgov = villages.map((r) => r.factions.find((f) => f.g)?.p || 0);
  const vrel = villages.map((r) => r.factions.find((f) => f.a === 'religious')?.p || 0);
  say(`  mean share: governing ${(vgov.reduce((a, b) => a + b, 0) / villages.length).toFixed(1)}, religious ${(vrel.reduce((a, b) => a + b, 0) / villages.length).toFixed(1)}`);

  // The seat law: towns whose holder stands apart from the form.
  say(`\nholder apart from the form (seat law): ${natural.filter((r) => r.holderApart).length} of ${natural.length}`);

  // (h) houses not working.
  const st = {};
  const wk = { whole: 0, half: 0, nought: 0, gone: 0 };
  for (const r of [...natural, ...withRows]) { for (const [k, v] of Object.entries(r.statusCount)) st[k] = (st[k] || 0) + v; for (const k of Object.keys(wk)) wk[k] += r.working[k]; }
  say(`\n(h) HOUSES BY STATE over natural towns and pair towns made with a crisis: ${JSON.stringify(st)}`);
  say(`    by the working factor: ${JSON.stringify(wk)}`);

  // (f) the ledger by family and by crisis, today.
  const ledgerLine = (k, rs) => { const ds = rs.map((r) => r.ledger?.d).filter((x) => x != null); const rk = rs.map((r) => r.ledger?.r).filter((x) => x != null); say(`  ${pad(k, 22)} ${String(rs.length).padStart(5)}  gap ${(ds.reduce((a, b) => a + b, 0) / (ds.length || 1)).toFixed(1).padStart(5)}  rank ${(rk.reduce((a, b) => a + b, 0) / (rk.length || 1)).toFixed(2)}`); };
  say('\n(f) THE BALANCE LEDGER TODAY, by family (natural)');
  for (const [k, rs] of groupBy(natural, (r) => familyOf(r.gov))) ledgerLine(k, rs);
  say('    by crisis (made with it) and its pair made without');
  for (const [k, rs] of groupBy(pairs, (p) => p.crisis)) { ledgerLine(`${k} with`, rs.map((p) => p.with)); ledgerLine(`${k} without`, rs.map((p) => p.without)); }

  // (f) what a crisis changes in each kind's share at the making, same seeds.
  say('\n(f) SHARE BY KIND, mean points, made WITH minus WITHOUT the crisis (kinds that move 1 point or more)');
  for (const [k, ps] of groupBy(pairs, (p) => p.crisis)) {
    const d = new Map();
    for (const p of ps) {
      const sum = (r) => { const m = new Map(); for (const f of r.factions) m.set(f.g ? 'SEAT' : f.a, (m.get(f.g ? 'SEAT' : f.a) || 0) + f.p); return m; };
      const a = sum(p.with), b = sum(p.without);
      for (const key of new Set([...a.keys(), ...b.keys()])) d.set(key, (d.get(key) || 0) + ((a.get(key) || 0) - (b.get(key) || 0)));
    }
    const moved = [...d.entries()].map(([kk, v]) => [kk, v / ps.length]).filter(([, v]) => Math.abs(v) >= 1).sort((x, y) => y[1] - x[1]);
    say(`  ${pad(k, 22)} ${moved.map(([kk, v]) => `${kk} ${v > 0 ? '+' : ''}${v.toFixed(1)}`).join(', ')}`);
  }

  // (f) Edit mode: does lifting a crisis return the shares; does adding move them?
  const dist = (a, b) => { const m = new Map(a); const names = new Set([...a.map((x) => x[0]), ...b.map((x) => x[0])]); let s = 0; const mb = new Map(b); for (const n of names) s += Math.abs((m.get(n) || 0) - (mb.get(n) || 0)); return s / 2; };
  const sh = (r) => r.factions.map((f) => [f.n, f.p]);
  say('\n(f) EDIT MODE over the edited pairs: mean share distance (points of 100)');
  say(`  ${pad('crisis', 22)}   n  removed vs with  removed vs without  |  n  added vs without  added vs with  refusals`);
  for (const [k, ps] of groupBy(pairs.filter((p) => p.edit), (p) => p.crisis)) {
    const rm = ps.filter((p) => p.removed?.shares), ad = ps.filter((p) => p.added?.shares);
    const m = (xs) => (xs.length ? (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1).padStart(5) : '    -');
    const refused = ps.filter((p) => !p.removed?.shares || !p.added?.shares).map((p) => JSON.stringify(p.removed?.shares ? p.added : p.removed)).slice(0, 2).join(' ');
    say(`  ${pad(k, 22)} ${String(rm.length).padStart(3)}  ${m(rm.map((p) => dist(p.removed.shares, sh(p.with))))}            ${m(rm.map((p) => dist(p.removed.shares, sh(p.without))))}         | ${String(ad.length).padStart(3)}  ${m(ad.map((p) => dist(p.added.shares, sh(p.without))))}           ${m(ad.map((p) => dist(p.added.shares, sh(p.with))))}   ${refused}`);
  }
  const msN = natural.map((r) => r.ms2);
  say(`\ntime a natural town (ms): mean ${(msN.reduce((a, b) => a + b, 0) / (msN.length || 1)).toFixed(0)}`);
  console.log(out.join('\n'));
}

// The dispatch stands last, so that every table above is defined before it runs.
if (mode === 'shard') {
  const [index, count] = String(argOf('--shard', '0/1')).split('/').map(Number);
  runShard(index, count, { natural: Number(argOf('--natural', 1000)), pairs: Number(argOf('--pairs', 40)), edits: Number(argOf('--edits', 3)) });
} else if (mode === 'run') {
  mkdirSync(outDir, { recursive: true });
  for (const f of readdirSync(outDir)) if (/^rows-\d+\.jsonl$/.test(f)) writeFileSync(join(outDir, f), '');
  const jobs = Number(argOf('--jobs', 4));
  const pass = ['--natural', '--pairs', '--edits'].flatMap((f) => (args.includes(f) ? [f, argOf(f)] : []));
  const started = Date.now();
  await Promise.all(Array.from({ length: jobs }, (_, i) => new Promise((done, fail) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), 'shard', '--out', outDir, '--shard', `${i}/${jobs}`, ...pass], { stdio: 'inherit' });
    child.on('exit', (code) => (code === 0 ? done() : fail(new Error(`shard ${i} exit ${code}`))));
  })));
  console.log(`corpus made in ${Math.round((Date.now() - started) / 1000)} s; rows in ${outDir}`);
} else if (mode === 'report') {
  report();
} else {
  throw new Error('mode: run | shard | report');
}
