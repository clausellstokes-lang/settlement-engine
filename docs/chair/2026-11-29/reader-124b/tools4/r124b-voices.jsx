// READER 124b 2: THE VOICES UNDER A POWER's RENAME (K8-16; no pages). Per plan row, with the R4 sample's own names (order-flipping):
// the owner's voice plan (voices/voicePlan.js :: voicePlanOf, audience 'owner') of the born town and of the town with every power
// renamed through the store; on rows with `coup`, of the coup-only town and of the town renamed twice after the coup (names A, B).
// For each plan: every line a card prints (CardVoice: “<text>” and the byline "<name>, <role>"), and each card's key, text and speaker,
// so the analyser can (1) check that a moved page line is one the voices print, and (2) say which KINDS of card a rename re-deals.
// Also the served record's plan (audience 'owner' on the public record, and the reader's audience): the shared page prints none.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { voicePlanOf } from 'TREE/src/domain/voices/voicePlan.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const FLIP = ['Alder', 'Birch', 'Cedar', 'Damson', 'Elm', 'Fir', 'Gorse', 'Hawthorn', 'Ivy', 'Juniper', 'Larch', 'Maple', 'Nettle', 'Oak', 'Pine', 'Quince', 'Rowan', 'Spruce', 'Teasel', 'Yew'];
const FLIP_B = ['Amber', 'Bronze', 'Copper', 'Dun', 'Ebony', 'Flint', 'Garnet', 'Hazel', 'Iron', 'Jet', 'Khaki', 'Lead', 'Mica', 'Nickel', 'Onyx', 'Pearl', 'Quartz', 'Rust', 'Slate', 'Tin'];
const flipNames = (names, WORDS, noun) => { const order = names.map((n, i) => [String(n ?? ''), i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])); const out = new Array(names.length); order.forEach(([, i], r) => { const k = names.length - 1 - r; out[i] = `The ${WORDS[k % WORDS.length]}${k >= WORDS.length ? ' Second' : ''} ${noun}`; }); return out; };
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(rec, names) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  for (let i = 0; i < names.length; i += 1) await store.getState().renameFaction(i, names[i]);
  return clone(store.getState().settlement);
}
function coup(rec) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return null;
  const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
  return co.error ? null : co.settlement;
}
const names = (rec) => (rec.powerStructure?.factions || []).map((f) => nameOf(f));
/** The plan as cards: [kind, id, text, speaker name, role, liar]. The record is stamped as the page's is. */
const cards = (rec, audience = 'owner') => [...voicePlanOf(stamp(rec), { audience }).quotes.values()].map((q) => [q.kind, q.id, q.text, q.speaker?.name ?? '', q.speaker?.role ?? '', !!q.liar]);
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const olds = names(born); const NN = flipNames(olds, FLIP, 'Compact'); const R = await renameAll(born, NN);
      const pub = projectShareVeil(toPublicSafe(stamp(R), { full: false, memberOverrides: null }), null);
      line = { seed: row.seed, size: row.size, olds, news: NN, born: cards(born), renamed: cards(R),
        served: { ownerAudience: [...voicePlanOf(pub, { audience: 'owner' }).quotes.values()].length, readerAudience: [...voicePlanOf(pub, { audience: 'reader' }).quotes.values()].length, readerOnOwnerRecord: [...voicePlanOf(stamp(R), { audience: 'reader' }).quotes.values()].length } };
      if (row.coup) { const c1 = coup(born); if (c1) { const cold = names(c1); const A = await renameAll(c1, flipNames(cold, FLIP, 'Compact')); const NB = flipNames(cold, FLIP_B, 'Accord'); const RR = await renameAll(A, NB); line.coup = { olds: cold, news: NB, born: cards(c1), renamed: cards(RR) }; } }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 800) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
