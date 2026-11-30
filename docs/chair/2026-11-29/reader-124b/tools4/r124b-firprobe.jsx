// READER 124b 2: the one line of the R4 sample no ruled class held (C dp-city-126, shared World/Traditions: a rite's "in memory of
// the great fire" sentence gone). The probe: the reader's tradition text on the born town, on the town renamed with the sample's own
// names (one of them "The Fir Compact"), and on the town renamed with the same names but "Fir" spelled "Yew" (no word an event's
// name begins with). And holdsAName('the great fire', [name]) for each new name.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { describeTraditions, holdsAName } from 'TREE/src/domain/traditions/traditionDescription.js';
import { descriptionSetOf } from 'TREE/src/domain/traditions/shownTraditions.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const FLIP = ['Alder', 'Birch', 'Cedar', 'Damson', 'Elm', 'Fir', 'Gorse', 'Hawthorn', 'Ivy', 'Juniper', 'Larch', 'Maple', 'Nettle', 'Oak', 'Pine', 'Quince', 'Rowan', 'Spruce', 'Teasel', 'Yew'];
const flipNames = (names, WORDS, noun) => { const order = names.map((n, i) => [String(n ?? ''), i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])); const out = new Array(names.length); order.forEach(([, i], r) => { const k = names.length - 1 - r; out[i] = `The ${WORDS[k % WORDS.length]}${k >= WORDS.length ? ' Second' : ''} ${noun}`; }); return out; };
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(rec, names) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  for (let i = 0; i < names.length; i += 1) await store.getState().renameFaction(i, names[i]);
  return clone(store.getState().settlement);
}
const readerText = (rec) => { const pub = projectShareVeil(toPublicSafe(rec, { full: false, memberOverrides: null }), null); return JSON.stringify(describeTraditions(descriptionSetOf(pub, 'reader'), pub, { audience: 'reader' })); };
const ownerText = (rec) => JSON.stringify(describeTraditions(descriptionSetOf(rec, 'owner'), rec, { audience: 'owner' }));
const fire = (t) => (t.match(/[^.]*great fire[^.]*\./gi) || []);
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
    const NN = flipNames(olds, FLIP, 'Compact'); const NY = NN.map((n) => n.replace('Fir ', 'Yew '));
    const R1 = await renameAll(born, NN); const R2 = await renameAll(born, NY);
    appendFileSync(out, JSON.stringify({ seed: row.seed, olds, names: NN, held: NN.map((n) => holdsAName('the great fire', [n.toLowerCase()])), bornHeld: olds.map((n) => holdsAName('the great fire', [String(n).toLowerCase()])),
      reader: { born: fire(readerText(born)), withFir: fire(readerText(R1)), withYew: fire(readerText(R2)) }, owner: { born: fire(ownerText(born)), withFir: fire(ownerText(R1)), withYew: fire(ownerText(R2)) } }) + '\n');
  }
}
