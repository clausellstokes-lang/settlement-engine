// READER 124b 2: THE RECORD FINGERPRINTS, every birth (no pages), so one tree's stored and served records can be laid against
// another's (the new key order of a stored governing kind: 2b3267b21 against the tip). Per birth: the born record; R = every power
// renamed through the store (order-flipping names); K = the world pulse's coup on R; D = a coup on R with demoteIncumbent: true.
// For each of R, K, D: sha1 of the record as stored (raw), with every object's keys sorted (canon), of the served record (public
// road) and the DM-full share with keys sorted; and with every `kind.form` of a row that does not govern removed (canonNF), so the
// unseated house's shed form (stopper (2)'s cure) is told apart from any other difference. The governing row's kind keys, in order.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex').slice(0, 14);
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const served = (t) => projectShareVeil(toPublicSafe(t, { full: false, memberOverrides: null }), null);
const dmFull = (t) => toPublicSafe(t, { full: true, memberOverrides: null });
const noForm = (rec) => { const c = clone(rec); for (const f of c.powerStructure?.factions || []) if (f && f.isGoverning !== true && f.kind && typeof f.kind === 'object') delete f.kind.form; return c; };
const FLIP = ['Alder', 'Birch', 'Cedar', 'Damson', 'Elm', 'Fir', 'Gorse', 'Hawthorn', 'Ivy', 'Juniper', 'Larch', 'Maple', 'Nettle', 'Oak', 'Pine', 'Quince', 'Rowan', 'Spruce', 'Teasel', 'Yew'];
const flipNames = (names, WORDS, noun) => { const order = names.map((n, i) => [String(n ?? ''), i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])); const out = new Array(names.length); order.forEach(([, i], r) => { const k = names.length - 1 - r; out[i] = `The ${WORDS[k % WORDS.length]}${k >= WORDS.length ? ' Second' : ''} ${noun}`; }); return out; };
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(rec, names) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  for (let i = 0; i < names.length; i += 1) await store.getState().renameFaction(i, names[i]);
  return clone(store.getState().settlement);
}
function coup(rec, demote) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return null;
  const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed), ...(demote ? { demoteIncumbent: true } : {}) });
  return co.error ? null : co.settlement;
}
const fp = (rec) => (rec ? { raw: sha(rec), canon: sha(sorted(rec)), canonNF: sha(sorted(noForm(rec))), served: sha(sorted(served(rec))), servedNF: sha(sorted(noForm(served(rec)))), dm: sha(sorted(dmFull(rec))), dmNF: sha(sorted(noForm(dmFull(rec)))) } : null);
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
      const R = await renameAll(born, flipNames(olds, FLIP, 'Compact'));
      const g = governingFactionOf(R);
      line = { seed: row.seed, size: row.size, born: sha(born), R: fp(R), K: fp(coup(R, false)), D: fp(coup(R, true)), govKeys: g && g.kind ? Object.keys(g.kind).join(',') : null, formKeys: g?.kind?.form ? Object.keys(g.kind.form).join(',') : null };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 800) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
