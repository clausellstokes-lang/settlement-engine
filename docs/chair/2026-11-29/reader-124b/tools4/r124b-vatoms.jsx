// READER 124b 2: EVERY FACT THE VOICES' LINES ASK OF THE RECORD AT VIEW TIME, BORN AGAINST RENAMED (K8-16's second cause, whole).
// The voices draw at view time, so every atom a said or liar line declares (`needs`, `excludes`, the line's and each version's)
// and every crisis declaration is now asked of the record as it stands after a DM's rename. Per plan row: the atoms whose answer
// differs between the born record and the record with every power renamed through the store (the R4 sample's order-flipping names),
// each with its two answers. No pages.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { SAID_LINES } from 'TREE/src/data/voices/saidLines.js';
import { LIAR_LINES } from 'TREE/src/data/voices/liarLines.js';
import { factsOf } from 'TREE/src/domain/facts/factsOf.js';
import { atomHolds, crisisAdmits } from 'TREE/src/domain/facts/factVocabulary.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const FLIP = ['Alder', 'Birch', 'Cedar', 'Damson', 'Elm', 'Fir', 'Gorse', 'Hawthorn', 'Ivy', 'Juniper', 'Larch', 'Maple', 'Nettle', 'Oak', 'Pine', 'Quince', 'Rowan', 'Spruce', 'Teasel', 'Yew'];
const flipNames = (names, WORDS, noun) => { const order = names.map((n, i) => [String(n ?? ''), i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])); const out = new Array(names.length); order.forEach(([, i], r) => { const k = names.length - 1 - r; out[i] = `The ${WORDS[k % WORDS.length]}${k >= WORDS.length ? ' Second' : ''} ${noun}`; }); return out; };
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 99, hasFeature: () => true });
async function renameAll(rec, names) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  for (let i = 0; i < names.length; i += 1) await store.getState().renameFaction(i, names[i]);
  return clone(store.getState().settlement);
}
const ATOMS = new Set(); const CRISES = new Set();
for (const table of [SAID_LINES, LIAR_LINES]) for (const lines of Object.values(table)) for (const l of lines) {
  for (const d of [l, ...Object.values(l.versions || {})]) { for (const a of d.needs || []) ATOMS.add(a); for (const a of d.excludes || []) ATOMS.add(a); if ((d.crisis || []).length) CRISES.add(d.crisis.join(',')); } }
const answers = (rec) => { const f = factsOf(stamp(rec)); const out = {}; for (const a of ATOMS) { let v; try { v = atomHolds(a, f); } catch (e) { v = `THROW ${String(e).slice(0, 60)}`; } out[a] = v === undefined ? 'unanswered' : v; } for (const c of CRISES) { let v; try { v = crisisAdmits(c.split(','), f, {}); } catch (e) { v = `THROW ${String(e).slice(0, 60)}`; } out[`crisis: ${c}`] = v === undefined ? 'unanswered' : v; } return out; };
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f)); const NN = flipNames(olds, FLIP, 'Compact'); const R = await renameAll(born, NN);
      const b = answers(born); const r = answers(R); const diff = Object.keys(b).filter((k) => b[k] !== r[k]).map((k) => [k, b[k], r[k]]);
      line = { seed: row.seed, size: row.size, atoms: ATOMS.size, crises: CRISES.size, diff, olds: diff.length ? olds : undefined, news: diff.length ? NN : undefined };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 800) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
