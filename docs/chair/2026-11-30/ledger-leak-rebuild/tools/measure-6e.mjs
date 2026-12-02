#!/usr/bin/env node
/**
 * 6e's MEASURE: THE SWITCH TICKED AND NOT SAVED, THEN "Refresh snapshot now".
 *
 *   TREE=<tree> TOWNS=24 node measure-6e.mjs <out.json>
 *   (results: tools/measure-6e.json: master, the 6d tip, and 6e)
 *
 * The refresh writes `writeShareVeil(memberOverrides, veil.deltas, modeRecord('snapshot'))` and
 * nothing else (`useGalleryShareControls.js :: handleRefreshSnapshot`); `modeRecord` freezes
 * `galleryPayloadFor(settlement, { shareDm, memberOverrides })`. Its `shareDm` is read out of the
 * tree's text below: the FORM's tick (`shareDm`) or the SAVED switch (`savedShareDm`). The row's
 * saved switch stays OFF (the refresh does not write it). Counted per birth (rd-<3+37k>):
 * `secret` keys and people's `goal` keys in the copy stored; what a non-owner is then served of
 * it after 204 (`clampHeldSnapshot(stored, false)`, the client twin of 204's read, proved equal
 * by unit 6); and the stored copy against a public freeze. Nothing here writes to the tree.
 */
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';

const TREE = process.env.TREE;
const TOWNS = Number(process.env.TOWNS || 24);
const out = process.argv[2] || 'measure-6e.json';
const load = (p) => import(pathToFileURL(`${TREE}/${p}`).href);
const V = await load('src/domain/display/galleryVeil.js');
const G = await load('src/generators/generateSettlementPipeline.js');
const hook = readFileSync(`${TREE}/src/hooks/useGalleryShareControls.js`, 'utf8');
const m = hook.match(/snapshot: nextMode === VEIL_MODES\[0\] && settlement \? galleryPayloadFor\(settlement, \{ shareDm(?:: (\w+))?, memberOverrides \}\)/);
if (!m) { console.error('modeRecord not found in the tree: re-point this measure'); process.exit(2); }
const freezesBy = m[1] || 'shareDm'; // `{ shareDm, ... }` is the form's tick
const sweepSrc = readFileSync(`${TREE}/scripts/deep-profile-generations.mjs`, 'utf8');
const configForIndex = new Function(`${sweepSrc.slice(sweepSrc.indexOf('const TIERS'), sweepSrc.indexOf('// ── numeric accumulator'))}; return configForIndex;`)();
const json = (v) => JSON.parse(JSON.stringify(v));
const keys = (doc, k) => (JSON.stringify(doc).match(new RegExp(`"${k}":`, 'g')) || []).length;

const R = { tree: TREE, freezesBy, towns: TOWNS, stored: { secret: 0, goal: 0 }, servedAfter204: { secret: 0, goal: 0 }, storedEqualsPublicFreeze: 0, servedEqualsPublicFreeze: 0 };
for (let k = 0; k < TOWNS; k += 1) {
  const i = 3 + 37 * k;
  const town = json(G.generateSettlementPipeline({ ...configForIndex(i) }, null, { seed: `rd-${i}`, customContent: {} }));
  const savedShareDm = false; const tick = true; // the row's switch OFF; the form ticked, not saved
  const dm = freezesBy === 'savedShareDm' || freezesBy === 'dm' ? savedShareDm : tick;
  const before = V.writeShareVeil({}, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: V.galleryPayloadFor(town, {}) });
  const stored = V.writeShareVeil(before, [], { mode: 'snapshot', at: '2026-11-30T00:00:00.000Z', snapshot: V.galleryPayloadFor(town, { shareDm: dm, memberOverrides: before }) });
  const served = V.clampHeldSnapshot ? V.clampHeldSnapshot(stored, false) : stored; // master: no 204, served as stored
  const pub = JSON.stringify(V.galleryPayloadFor(town, { memberOverrides: before }));
  const snap = (o) => V.readShareMode(o).snapshot;
  R.stored.secret += keys(snap(stored), 'secret'); R.stored.goal += keys(snap(stored), 'goal');
  R.servedAfter204.secret += keys(snap(served), 'secret'); R.servedAfter204.goal += keys(snap(served), 'goal');
  if (JSON.stringify(snap(stored)) === pub) R.storedEqualsPublicFreeze += 1;
  if (JSON.stringify(snap(served)) === pub) R.servedEqualsPublicFreeze += 1;
}
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R));
