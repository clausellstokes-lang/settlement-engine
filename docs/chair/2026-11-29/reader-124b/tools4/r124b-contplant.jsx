// READER 124b 2: THE PLANT for rulingPowerCoup.js :: coupContenders (byWeightDescThenName: weight, then power, then the NAME), read at
// view time by the Power desk (powerStateProse.js: challengers[0]), derivePowerStrata (the top three), EngineSections and the print prose.
// Per plan row: the born town; THE PLANT = the two leading challengers made to tie (the second takes the first's category and power:
// a tie a birth can hold); P = the planted town; R = P with every power renamed through the store to ORDER-FLIPPING names.
// The contenders of P against R (names as roster tokens), and the owner's and shared pages of P against R.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { coupContenders } from 'TREE/src/domain/rulingPowerCoup.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const FLIP = ['Alder', 'Birch', 'Cedar', 'Damson', 'Elm', 'Fir', 'Gorse', 'Hawthorn', 'Ivy', 'Juniper', 'Larch', 'Maple', 'Nettle', 'Oak', 'Pine', 'Quince', 'Rowan', 'Spruce', 'Teasel', 'Yew'];
const flipNames = (names, WORDS, noun) => { const order = names.map((n, i) => [String(n ?? ''), i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])); const out = new Array(names.length); order.forEach(([, i], r) => { const k = names.length - 1 - r; out[i] = `The ${WORDS[k % WORDS.length]}${k >= WORDS.length ? ' Second' : ''} ${noun}`; }); return out; };
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(rec, names) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  for (let i = 0; i < names.length; i += 1) await store.getState().renameFaction(i, names[i]);
  return clone(store.getState().settlement);
}
const names = (rec) => (rec?.powerStructure?.factions || []).map((f) => nameOf(f));
const cont = (rec) => { const nm = names(rec); return (coupContenders(rec)?.challengers || []).map((c) => [nm.indexOf(c.name), c.weight, c.power]); };
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone, came }; } return d; }
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line = { seed: row.seed, size: row.size, bornContenders: cont(born) };
      if (line.bornContenders.length < 2) { line.none = 'fewer than two challengers'; }
      else {
        const P = clone(born); const [a, b] = line.bornContenders; const A = P.powerStructure.factions[a[0]]; const B = P.powerStructure.factions[b[0]];
        line.plant = { first: [a[0], A.category, A.power], second: [b[0], B.category, B.power] };
        B.category = A.category; B.power = A.power; if ('rawPower' in A) B.rawPower = A.rawPower; if ('powerLabel' in A) B.powerLabel = A.powerLabel;
        const olds = names(P); const NN = flipNames(olds, FLIP, 'Compact'); const R = await renameAll(P, NN);
        line.olds = olds; line.news = NN; line.contP = cont(P); line.contR = cont(R);
        line.contendersMove = JSON.stringify(line.contP.map((x) => x[0])) !== JSON.stringify(line.contR.map((x) => x[0]));
        const Po = await ownerPage(stamp(P)); const Ps = await sharePage(stamp(P)); const Ro = await ownerPage(stamp(R)); const Rs = await sharePage(stamp(R));
        line.owner = diffViews(Po.views, Ro.views); line.share = diffViews(Ps.views, Rs.views);
      }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
