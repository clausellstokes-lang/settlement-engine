// TOWN FIT 3, THE MEASURE OF THE KINDS TO COME: WHICH STEP FIRST WRITES EACH DIFFERENCE. Two workings of one town (the
// crises as held, and one change) are watched step by step; for every key of the run's context (and, once the record is
// assembled, every part of it) the first step after which the two differ is counted.
// Run: node docs/chair/2026-12-18/twenty-third/town-fit/scripts/k-steps.mjs crisis|export|import [out.json]
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { AMEND_TOWNS, forge, work, entriesOf, shapeOf } from './kinds-lib.mjs';
import { crisisFit } from '../../../../../../src/domain/townEdit/crisisFit.js';
import { buildStressEntry } from '../../../../../../src/generators/stressGenerator.js';
import { STRESS_TYPE_MAP } from '../../../../../../src/data/stressTypes.js';
import { goodChoices } from '../../../../../../src/domain/townEdit/goodFit.js';
import { importFit } from '../../../../../../src/domain/townEdit/importFit.js';
import { goodsUniverse } from '../../../../../../src/domain/townEdit/goodFit.js';

const mode = process.argv[2] || 'crisis';
const h = (v) => { try { return createHash('sha1').update(JSON.stringify(v) ?? 'u').digest('hex'); } catch { return 'x'; } };
const SKIP = new Set(['__pins', 'simulationTrace', '_traces', 'rng']);

function watch() {
  const steps = [];
  return {
    steps,
    onStep: (name, ctx) => {
      const keys = {};
      for (const k of Object.keys(ctx)) if (!SKIP.has(k)) keys[k] = h(ctx[k]);
      if (ctx.settlement && typeof ctx.settlement === 'object') for (const k of Object.keys(ctx.settlement)) if (!SKIP.has(k)) keys[`settlement.${k}`] = h(ctx.settlement[k]);
      if (ctx.economicState && typeof ctx.economicState === 'object') for (const k of Object.keys(ctx.economicState)) keys[`economicState.${k}`] = h(ctx.economicState[k]);
      steps.push({ name, keys });
    },
  };
}

export function firstDivergence(a, b) {
  const first = {};
  for (let i = 0; i < Math.min(a.steps.length, b.steps.length); i++) {
    const ka = a.steps[i].keys, kb = b.steps[i].keys;
    for (const k of new Set([...Object.keys(ka), ...Object.keys(kb)])) if (ka[k] !== kb[k] && !first[k]) first[k] = a.steps[i].name;
  }
  return first;
}

const agg = {};
const perTown = [];
for (const [i, t] of AMEND_TOWNS.entries()) {
  const r = forge(t);
  const held = entriesOf(r.stress);
  const types = held.map((e) => e.type);
  const w0 = watch();
  const w1 = watch();
  let label;
  if (mode === 'crisis') {
    const fits = Object.keys(STRESS_TYPE_MAP).filter((k) => k !== 'wartime' && !types.includes(k) && crisisFit(r, k).fits);
    const plusType = fits[i % fits.length];
    label = plusType;
    const entry = { ...buildStressEntry('', plusType, STRESS_TYPE_MAP[plusType]), source: 'forced', forcedByConfig: true };
    work(r, { onStep: w0.onStep });
    work(r, { stress: shapeOf([...held, entry]), onStep: w1.onStep });
  } else {
    // the maker's good through the record's own channel for an authored good, `config.customTradeGoods`
    let good;
    if (mode === 'export') {
      const rows = goodChoices(r).groups.flatMap((g) => g.rows).filter((x) => x.fit.fits);
      good = rows[i % Math.max(rows.length, 1)]?.label;
    } else {
      const rows = goodsUniverse().map((g) => g.label).filter((l) => importFit(r, l).fits && !(r.economicState.primaryImports || []).includes(l));
      good = rows[i % Math.max(rows.length, 1)];
    }
    label = good ?? null;
    work(r, { onStep: w0.onStep });
    if (good) {
      const r2 = { ...r, config: { ...r.config, customTradeGoods: { [mode === 'export' ? 'exports' : 'imports']: [good] } } };
      work(r2, { onStep: w1.onStep });
    } else continue;
  }
  const first = firstDivergence(w0, w1);
  perTown.push({ i, label, first });
  for (const [k, s] of Object.entries(first)) { agg[`${s} -> ${k}`] = (agg[`${s} -> ${k}`] || 0) + 1; }
  console.error(`town ${i} ${r.tier} ${mode} ${label} keys=${Object.keys(first).length}`);
}
const file = process.argv[3] || '/dev/stdout';
writeFileSync(file, JSON.stringify({ mode, agg, perTown }, null, 1));
