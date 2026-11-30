// READER 124b 2: THE WORD RULE CONTROL for any town of the R4 sample that loses a line of the shared World/Traditions. The reader's
// tradition text on the born town; on the town renamed with the sample's own order-flipping tree names; and on the town renamed with
// names of the same shape and the same alphabetical order whose word no event's name can begin with ("The Zqa Compact", "The Zqb
// Compact", ...). A sentence lost under the first and kept under the second is the new name's own word under TRAD-4's word rule
// (traditionDescription.js :: holdsAName). Also which new names holdsAName answers true for against each event the owner's text names.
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
const NEUTRAL = FLIP.map((_, i) => `Zq${'abcdefghijklmnopqrst'[i]}`);
const flipNames = (names, WORDS, noun) => { const order = names.map((n, i) => [String(n ?? ''), i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])); const out = new Array(names.length); order.forEach(([, i], r) => { const k = names.length - 1 - r; out[i] = `The ${WORDS[k % WORDS.length]}${k >= WORDS.length ? ' Second' : ''} ${noun}`; }); return out; };
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(rec, names) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  for (let i = 0; i < names.length; i += 1) await store.getState().renameFaction(i, names[i]);
  return clone(store.getState().settlement);
}
const rows = (rec, audience) => { const s = audience === 'reader' ? projectShareVeil(toPublicSafe(rec, { full: false, memberOverrides: null }), null) : rec; return describeTraditions(descriptionSetOf(s, audience), s, { audience }); };
const sentences = (list, names) => { let t = list.map((r) => String(r?.text ?? '')).join(' ¶ '); names.forEach((n, i) => { const bare = String(n).replace(/^the\s+/i, ''); if (bare) t = t.split(`The ${bare}`).join(`§P${i}`).split(`the ${bare}`).join(`§P${i}`).split(bare).join(`§P${i}`); }); return t.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean); };
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
      const NN = flipNames(olds, FLIP, 'Compact'); const NZ = flipNames(olds, NEUTRAL, 'Compact');
      const R1 = await renameAll(born, NN); const R2 = await renameAll(born, NZ);
      const events = [...new Set(rows(born, 'owner').flatMap((r) => r?.named?.events || []))];
      const sb = new Set(sentences(rows(born, 'reader'), olds)); const s1 = new Set(sentences(rows(R1, 'reader'), NN)); const s2 = new Set(sentences(rows(R2, 'reader'), NZ));
      line = { seed: row.seed, size: row.size, events, heldByNewName: events.map((e) => [e, NN.filter((n) => holdsAName(String(e), [n.toLowerCase()]))]), heldByBornName: events.map((e) => [e, olds.filter((n) => holdsAName(String(e), [String(n).toLowerCase()]))]),
        lostWithTreeNames: [...sb].filter((x) => !s1.has(x)), cameWithTreeNames: [...s1].filter((x) => !sb.has(x)), lostWithNeutralNames: [...sb].filter((x) => !s2.has(x)), cameWithNeutralNames: [...s2].filter((x) => !sb.has(x)) };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 800) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
