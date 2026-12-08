#!/usr/bin/env node
/**
 * typeFloor.guard.mjs: THE TEST THAT HOLDS WAVE 2, THE TYPE FLOOR AT DESK WIDTH (REBUILD-GUARD 4, part 3).
 *
 * ⛔ ITS KIND: E2E. It needs the two production builds of the proof tool and a browser, and one run
 * takes about five minutes (61 pages at 1440). IT IS RUN BY NAME, NEVER IN A WHOLE-DIRECTORY RUN:
 * it lives outside `tests/` and `e2e/` and has no `.test.` or `.spec.` in its name, so neither
 * vitest nor playwright collects it. The gate `npm run check` does not run it.
 *
 * WHAT IT HOLDS. Every run of text the census finds on a page of the proof tool's list at 1440 x 900
 * (`census.mjs :: collectRuns`, the classes of wave 2 in STATE.md) is counted when its size is under
 * its class's floor (FLOORS below, the chair's T-38 (5)). The figures are PAGE BY PAGE AND CLASS BY
 * CLASS, against the stored baseline (`typeFloor.baseline.json` beside this file), and EACH FIGURE
 * MAY ONLY FALL:
 *   - a figure that RISES is red: it names the page, the class, and each new run with the source
 *     line that sets its size (the census's trace on the dev server, for the pages that rose);
 *   - a figure that FALLS is green, and says the baseline may be lowered through the door below;
 *   - the zero is not demanded: the waves reach it page by page.
 * THE DOOR (`lower`) is the only writer of the baseline. It writes only when no figure rises; it
 * refuses otherwise and writes nothing. The baseline carries a digest the door computes, so a hand
 * edit of a figure is red at the next check ("edited by hand: restore it from git").
 *
 * RUN:
 *   T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs
 *   G=docs/chair/2026-12-08/seventeenth/rebuild-census/tools/typeFloor.guard.mjs
 *   node $T build --tree . --work <w>                        # the builds (about 4 minutes)
 *   node $G check --work <w> --chromium /opt/pw-browsers/chromium   # the test: exit 0 green, 1 red, 2 broken
 *   node $G lower --work <w> --chromium /opt/pw-browsers/chromium   # the door: lowers, or refuses (exit 1)
 * Options: --run <dir> reads a census take already made at 1440 instead of taking one; --only id,id
 * holds those pages alone; --baseline <file> another baseline (the plants); --tree <dir> the tree the
 * trace reads (default .); --no-trace names the new runs without their source line; lower --admit id,id
 * records pages new to the list as they stand; lower --init writes the first baseline; lower --record id
 * --ruling <the chair's ruling> records ONE page again as it stands, when a ruling has moved its runs
 * between classes (the ruling is written into the baseline's record of such recordings).
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLASSES, readRun, take, trace } from './census.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const BASELINE = join(HERE, 'typeFloor.baseline.json');
const WIDTH = 1440;
const log = (...a) => process.stdout.write(`${a.join(' ')}\n`);

/**
 * THE FLOORS AT DESK WIDTH, ONE TABLE (the chair's T-38 (5)): reading 16, working 14 (a control's
 * label is working text, (3)), marks and the shell 12 ((4)). A heading and the rule's leftover
 * (unclassed) are not ruled by T-38; they are held at the working floor until the chair rules them.
 */
export const FLOORS = Object.freeze({ reading: 16, working: 14, control: 14, heading: 14, mark: 12, shell: 12, unclassed: 14 });

const sigOf = (r) => createHash('sha1').update(`${r.cls}|${r.size}|${r.tag}|${r.text.slice(0, 40)}`).digest('hex').slice(0, 8);
const digestOf = (pages) => createHash('sha256').update(JSON.stringify(pages)).digest('hex');

/** The figures of one take: { page: { class: { n, sig: [sorted] } } }, and the runs under their floor. */
export function measure(runDir, only) {
  const R = readRun(runDir);
  const pages = {}; const under = {};
  for (const j of Object.values(R)) {
    if (j.width !== WIDTH || (only && !only.has(j.id))) continue;
    const u = j.runs.filter((r) => r.size < FLOORS[r.cls]);
    under[j.id] = u;
    const by = {};
    for (const c of CLASSES) {
      const rs = u.filter((r) => r.cls === c);
      if (rs.length) by[c] = { n: rs.length, sig: rs.map(sigOf).sort() };
    }
    pages[j.id] = by;
  }
  return { pages, under };
}

function readBaseline(file) {
  if (!existsSync(file)) return null;
  const b = JSON.parse(readFileSync(file, 'utf8'));
  return { ...b, handEdited: b.digest !== digestOf(b.pages) };
}

async function takeOnce(o, only) {
  if (o.run) return resolve(o.run);
  const out = mkdtempSync(join(tmpdir(), 'typefloor-'));
  const code = await take({ work: o.work, out, widths: String(WIDTH), only: only ? [...only].join(',') : undefined, chromium: o.chromium });
  if (code) throw new Error(`the census take failed on ${code === 1 ? 'one or more pages' : 'its start'}: the guard cannot judge an incomplete take (see the lines above)`);
  return out;
}

/** Each figure against the baseline: rises, falls, and the runs new to a page and class. */
function compare(base, meas, only) {
  const rises = []; const falls = [];
  const ids = new Set([...Object.keys(meas.pages), ...Object.keys(base.pages).filter((id) => !only || only.has(id))]);
  for (const id of ids) {
    const m = meas.pages[id]; const b = base.pages[id];
    if (!m) { rises.push({ id, gone: true }); continue; }
    for (const c of CLASSES) {
      const mn = m[c] ? m[c].n : 0; const bn = b && b[c] ? b[c].n : 0;
      if (mn > bn) {
        const left = new Map(); for (const s of (b && b[c] ? b[c].sig : [])) left.set(s, (left.get(s) || 0) + 1);
        const fresh = [];
        for (const r of meas.under[id].filter((x) => x.cls === c)) { const s = sigOf(r); if (left.get(s)) left.set(s, left.get(s) - 1); else fresh.push(r); }
        rises.push({ id, cls: c, from: bn, to: mn, fresh, newPage: !b });
      } else if (mn < bn) falls.push({ id, cls: c, from: bn, to: mn });
    }
  }
  return { rises, falls };
}

async function check(o) {
  const file = resolve(o.baseline || BASELINE);
  const base = readBaseline(file);
  if (!base) { log(`BROKEN: no baseline at ${file}; the door writes the first one (lower --init)`); return 2; }
  if (base.handEdited) { log(`RED: the baseline ${file} was EDITED BY HAND (its digest does not match its figures). Restore it from git; only the door writes it.`); return 1; }
  const only = o.only ? new Set(String(o.only).split(',')) : null;
  const meas = measure(await takeOnce(o, only), only);
  const { rises, falls } = compare(base, meas, only);
  if (rises.some((r) => r.fresh && r.fresh.length) && !o['no-trace']) {
    const ids = [...new Set(rises.filter((r) => r.fresh && r.fresh.length).map((r) => r.id))];
    const out = mkdtempSync(join(tmpdir(), 'typefloor-trace-'));
    log(`tracing ${ids.join(', ')} on the dev server for the source lines (about a minute a page)...`);
    await trace({ tree: o.tree || '.', out, only: ids.join(','), widths: String(WIDTH), chromium: o.chromium }).catch((e) => log(`  the trace failed: ${String(e).slice(0, 200)}`));
    const T = existsSync(out) ? readRun(out) : {};
    for (const r of rises.filter((x) => x.fresh)) {
      const t = T[`${r.id}@${WIDTH}`];
      for (const f of r.fresh) {
        const k = t ? t.runs.find((x) => x.cls === f.cls && x.size === f.size && x.tag === f.tag && x.text === f.text) : null;
        const s = k && t.sources ? t.sources[k.i] : null;
        f.source = !s ? 'untraced' : s.kind === 'inline' ? `${s.file}:${s.line} \`${s.set || s.value}\`` : s.kind === 'css' ? `${s.file}:${s.line} \`${s.selector}\`` : s.kind;
      }
    }
  }
  for (const r of rises) {
    if (r.gone) { log(`RED ${r.id}: the page is in the baseline and was not taken (moved or gone? the door retires it only with the list)`); continue; }
    log(`RED ${r.id} / ${r.cls} (floor ${FLOORS[r.cls]} px): ${r.from} -> ${r.to}${r.newPage ? ' (a page new to the baseline: lower --admit it, or cure it)' : ''}`);
    for (const f of r.fresh.slice(0, 12)) log(`    new run: ${f.size} px <${f.tag}> "${f.text.slice(0, 60)}"${f.testid ? ` [${f.testid}]` : ''} under "${f.heading.slice(0, 40)}"  SOURCE ${f.source || '(not traced)'}`);
    if (r.fresh.length > 12) log(`    ... and ${r.fresh.length - 12} more`);
  }
  for (const f of falls) log(`green ${f.id} / ${f.cls}: ${f.from} -> ${f.to} (fell: the baseline may be lowered through the door, \`lower\`)`);
  const n = Object.keys(meas.pages).length;
  log(rises.length ? `RED: ${rises.length} figure(s) rose over ${n} page(s)` : `GREEN: ${n} page(s), no figure rose${falls.length ? `; ${falls.length} fell (lower them through the door)` : ''}`);
  return rises.length ? 1 : 0;
}

async function lower(o) {
  const file = resolve(o.baseline || BASELINE);
  const base = readBaseline(file);
  const only = o.only ? new Set(String(o.only).split(',')) : null;
  if (!base && !o.init) { log(`REFUSED: no baseline at ${file}; the first is written by \`lower --init\``); return 1; }
  if (base && o.init) { log('REFUSED: a baseline exists; --init writes only the first'); return 1; }
  if (base && base.handEdited) { log(`REFUSED: the baseline ${file} was edited by hand; restore it from git first`); return 1; }
  const meas = measure(await takeOnce(o, only), only);
  if (o.init) {
    if (only) { log('REFUSED: the first baseline is taken over the whole list (no --only)'); return 1; }
    writeBaselineFile(file, meas.pages);
    log(`WROTE the first baseline: ${Object.keys(meas.pages).length} pages`); return 0;
  }
  if (o.record) {
    const id = String(o.record);
    if (!o.ruling || o.ruling === true || String(o.ruling).length < 8) { log('REFUSED: --record needs --ruling <the ruling that moved the page\'s classes>'); return 1; }
    if (!only || only.size !== 1 || !only.has(id)) { log('REFUSED: --record takes one page, and --only must name that page alone'); return 1; }
    if (!base.pages[id] || !meas.pages[id]) { log(`REFUSED: ${id} is not in both the baseline and the take`); return 1; }
    const before = base.pages[id];
    writeBaselineFile(file, { ...base.pages, [id]: meas.pages[id] }, [...(base.recorded || []), { page: id, ruling: String(o.ruling), at: new Date().toISOString().slice(0, 10) }]);
    const fig = (by) => CLASSES.filter((c) => by[c]).map((c) => `${c} ${by[c].n}`).join(', ') || 'none';
    log(`RECORDED AGAIN ${id} by "${o.ruling}": before ${fig(before)}; after ${fig(meas.pages[id])}`);
    return 0;
  }
  const admit = new Set(o.admit ? String(o.admit).split(',') : []);
  const { rises, falls } = compare(base, meas, only);
  const refused = rises.filter((r) => !(r.newPage && admit.has(r.id)));
  if (refused.length) {
    for (const r of refused) log(`REFUSED ${r.id}${r.cls ? ` / ${r.cls}: ${r.from} -> ${r.to}` : ': not taken'}: the door only lowers`);
    log('REFUSED: the baseline is unchanged'); return 1;
  }
  const pages = { ...base.pages };
  for (const id of Object.keys(meas.pages)) pages[id] = meas.pages[id];
  writeBaselineFile(file, pages, base.recorded);
  log(`LOWERED: ${falls.length} figure(s) fell${admit.size ? `; admitted ${[...admit].join(', ')}` : ''}`);
  return 0;
}

function writeBaselineFile(file, pages, recorded = []) {
  const sorted = Object.fromEntries(Object.keys(pages).sort().map((k) => [k, pages[k]]));
  const totals = {};
  for (const by of Object.values(sorted)) for (const [c, v] of Object.entries(by)) totals[c] = (totals[c] || 0) + v.n;
  writeFileSync(file, `${JSON.stringify({
    about: 'typeFloor.guard.mjs: runs under their class floor at 1440, page by page and class by class. WRITTEN ONLY BY THE DOOR (lower); a hand edit reds the check.',
    width: WIDTH, floors: FLOORS, totals, ...(recorded.length ? { recorded } : {}), digest: digestOf(sorted), pages: sorted,
  })}\n`);
}

function parseArgs(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i += 1) { if (argv[i].startsWith('--')) { const k = argv[i].slice(2); const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; a[k] = v; } else a._.push(argv[i]); }
  return a;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const a = parseArgs(process.argv.slice(2));
  try {
    if (a._[0] === 'check') process.exitCode = await check(a);
    else if (a._[0] === 'lower') process.exitCode = await lower(a);
    else { log('usage: typeFloor.guard.mjs check|lower --work <w> (see the header)'); process.exitCode = 2; }
  } catch (e) { log(`BROKEN: ${e.stack || e}`); process.exitCode = 2; }
}
