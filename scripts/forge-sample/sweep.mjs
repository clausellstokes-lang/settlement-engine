/**
 * forge-sample/sweep.mjs: each slider from 0 to 100 at the same seeds, all else as it was: what moves with it, and which way.
 *   node scripts/forge-sample/sweep.mjs --seeds 24 --jobs 4 --out sweep.json
 */
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const value = (/** @type {string} */ name, /** @type {any} */ or) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : process.argv[i + 1]; };
const STEPS = [0, 25, 50, 75, 100]; const KEYS = ['priorityEconomy', 'priorityMilitary', 'priorityMagic', 'priorityReligion', 'priorityCriminal']; const SIZES = ['hamlet', 'village', 'town', 'city'];
/** The figures that are a slider's own. */
const OWN = /** @type {Record<string, string[]>} */ ({ priorityEconomy: ['economy output', 'houses of the economy', 'prosperity'], priorityMilitary: ['military at work', 'houses of arms', 'military score'], priorityMagic: ['magic at work', 'houses of magic', 'magic score'], priorityReligion: ['religion at work', 'houses of religion'], priorityCriminal: ['crime at work', 'houses of crime'] });
if (process.send) {
  const say = process.send.bind(process); for (const k of /** @type {const} */ (['log', 'warn', 'info', 'debug'])) console[k] = () => {};
  const [{ openSite, get }, { clearPage, press }, { headline }] = await Promise.all([import('./site.mjs'), import('./forge.mjs'), import('./figures.mjs')]); await openSite();
  process.on('message', async (/** @type {any} */ { seed, key }) => {
    const size = SIZES[seed % SIZES.length]; const out = [];
    for (const at of STEPS) { clearPage(); get().updateConfig({ settType: size, tradeRouteAccess: 'crossroads', selectedStressesRandom: false, selectedStresses: [], magicExists: true }); get().setRandomSliderMode(false); get().updateConfig({ [key]: at });
      const made = await press({ row: seed, form: true }, { seed: `sweep-${seed}`, label: `sweep:${seed}` }); out.push(made.settlement ? headline(made.settlement) : null); }
    say({ seed, key, size, out });
  });
  say({ ready: true });
} else {
  const seeds = Number(value('seeds', 24)); const work = KEYS.flatMap((key) => Array.from({ length: seeds }, (_, seed) => ({ seed, key }))); /** @type {any[]} */ const got = [];
  await new Promise((/** @type {(v?: any) => void} */ over) => { let living = 0; for (let i = 0; i < Number(value('jobs', 4)); i += 1) { living += 1; const c = fork(fileURLToPath(import.meta.url), [], { execArgv: ['--max-old-space-size=3072'] }); c.on('message', (/** @type {any} */ m) => { if (m.key) got.push(m); const next = work.shift(); if (next) c.send(next); else c.kill(); }); c.on('exit', () => { living -= 1; if (!living) over(); }); } });
  const report = /** @type {any} */ ({});
  for (const key of KEYS) {
    const rows = got.filter((g) => g.key === key && g.out.every(Boolean)); const figures = /** @type {any} */ ({});
    for (const f of Object.keys(rows[0]?.out[0] ?? {})) { const mean = STEPS.map((_, i) => rows.reduce((n, r) => n + (Number(r.out[i][f]) || 0), 0) / rows.length); const up = rows.filter((r) => r.out[4][f] > r.out[0][f]).length; const down = rows.filter((r) => r.out[4][f] < r.out[0][f]).length;
      if (up || down || mean.some((m) => m !== mean[0])) figures[f] = { mean: mean.map((m) => Math.round(m * 100) / 100), up, down, back: mean.slice(1).filter((m, i) => (mean[4] - mean[0]) * (m - mean[i]) < 0).length }; }
    report[key] = { seeds: rows.length, own: OWN[key].map((f) => ({ figure: f, ...(figures[f] ?? { still: true }) })), others: Object.fromEntries(Object.entries(figures).filter(([f]) => !OWN[key].includes(f))) };
    for (const o of report[key].own) console.log(`${key}: ${o.figure}: ${o.still ? 'STANDS STILL' : `${o.mean.join(' ')}, up at ${o.up}, down at ${o.down} of ${rows.length} seeds, ${o.back} steps back`}`);
  }
  writeFileSync(value('out', 'sweep.json'), JSON.stringify(report, null, 1));
}
