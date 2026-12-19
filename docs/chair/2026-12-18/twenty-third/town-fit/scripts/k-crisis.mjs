// TOWN FIT 3, THE MEASURE OF THE KINDS TO COME, CRISES (c): the forge's own run from the record's settings, the roster,
// the people and the land held, three times on the fourteen towns: the crises as held, one more (one `crisisFit` says
// fits), one fewer. Run: node docs/chair/2026-12-18/twenty-third/town-fit/scripts/k-crisis.mjs [out.json]
import { writeFileSync } from 'node:fs';
import { AMEND_TOWNS, forge, work, entriesOf, shapeOf, diffPaths, tally, partsDiffering } from './kinds-lib.mjs';
import { crisisFit } from '../../../../../../src/domain/townEdit/crisisFit.js';
import { buildStressEntry } from '../../../../../../src/generators/stressGenerator.js';
import { STRESS_TYPE_MAP } from '../../../../../../src/data/stressTypes.js';

const out = { towns: [] };
const agg = { noise: {}, plus: {}, minus: {}, plusPaths: {}, minusPaths: {}, noisePaths: {} };
const bump = (m, keys) => { for (const k of keys) m[k] = (m[k] || 0) + 1; };
const npcDiff = (a, b) => {
  const byId = new Map((a || []).map((n) => [n.id, n]));
  const paths = [];
  for (const n of b || []) {
    const o = byId.get(n.id);
    if (!o) { paths.push('npcs:new'); continue; }
    paths.push(...diffPaths(o, n, 1).map((p) => `npcs.${p}`));
  }
  if ((a || []).length !== (b || []).length) paths.push(`npcs:count ${(a || []).length}->${(b || []).length}`);
  return paths;
};

for (const [i, t] of AMEND_TOWNS.entries()) {
  const r = forge(t);
  const held = entriesOf(r.stress);
  const types = held.map((e) => e.type);
  const w0 = work(r);
  const fits = Object.keys(STRESS_TYPE_MAP).filter((k) => k !== 'wartime' && !types.includes(k) && crisisFit(r, k).fits);
  const plusType = fits[i % fits.length];
  const entry = { ...buildStressEntry('', plusType, STRESS_TYPE_MAP[plusType]), source: 'forced', forcedByConfig: true };
  const wp = work(r, { stress: shapeOf([...held, entry]) });
  // one fewer: on a town that holds none, the same town forged with the crisis chosen in its settings, then taken off
  const rm = held.length ? r : forge({ seed: t.seed, config: { ...t.config, selectedStressesRandom: false, selectedStresses: [plusType] } });
  const heldM = entriesOf(rm.stress);
  const wm0 = held.length ? w0 : work(rm);
  const wm = work(rm, { stress: shapeOf(heldM.slice(1)) });
  const noise = partsDiffering(r, w0);
  const plus = partsDiffering(w0, wp);
  const minus = partsDiffering(wm0, wm);
  const pp = [...diffPaths(w0, wp, 2).filter((p) => !p.startsWith('npcs')), ...npcDiff(w0.npcs, wp.npcs)];
  const mp = [...diffPaths(wm0, wm, 2).filter((p) => !p.startsWith('npcs')), ...npcDiff(wm0.npcs, wm.npcs)];
  const np = [...diffPaths(r, w0, 2).filter((p) => !p.startsWith('npcs')), ...npcDiff(r.npcs, w0.npcs)];
  bump(agg.noise, noise); bump(agg.plus, plus); bump(agg.minus, minus);
  bump(agg.plusPaths, [...new Set(pp)]); bump(agg.minusPaths, [...new Set(mp)]); bump(agg.noisePaths, [...new Set(np)]);
  const addedOut = entriesOf(wp.stress).find((e) => e.type === plusType);
  out.towns.push({
    i, tier: r.tier, held: types, configStressTypes: r.config.stressTypes ?? null, intended: r.config.intendedStressTypes ?? null,
    heldSources: held.map((e) => e.source ?? null), plusType, minusType: heldM[0]?.type ?? null, minusOnChosen: !held.length,
    addedCast: addedOut?.cast ? { roles: addedOut.cast.roles.length, levers: (addedOut.cast.levers || []).length, absent: (addedOut.cast.absent || []).length } : null,
    tempPeople: (wp.npcs || []).filter((n) => n.temporary).length,
    noise, plus, minus, plusPaths: tally(pp), minusPaths: tally(mp), noisePaths: tally(np),
  });
  console.error(`town ${i} ${r.tier} held=[${types}] +${plusType} -${heldM[0]?.type} noise=${noise.length} plus=${plus.length} minus=${minus.length}`);
}
out.agg = agg;
const file = process.argv[2] || '/dev/stdout';
writeFileSync(file, JSON.stringify(out, null, 1));
