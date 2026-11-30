// READER 124b 2: WHY A CRISIS CARD's WORDS MOVE UNDER A POWER's RENAME WHEN THE POWER CARD's KEY IS HELD STILL (K8-16, the
// second cause). Per plan row: the crisis cards of the born town and of the town renamed through the store (the R4 sample's
// order-flipping names): each card's excluded people, slots, pools, tiers; the record's crisis sections (stakes and cast, the
// names they hold); and every atom the card's pools declare, as the record answers it born and renamed.
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { voicePlanOf } from 'TREE/src/domain/voices/voicePlan.js';
import { cardsOf } from 'TREE/src/domain/voices/cardsOf.js';
import { SAID_LINES } from 'TREE/src/data/voices/saidLines.js';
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
const names = (rec) => (rec.powerStructure?.factions || []).map((f) => nameOf(f));
const crisisSections = (rec) => { const out = []; const walk = (v, path) => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${path}[${i}]`)); return; } if (Array.isArray(v.stakes) && Array.isArray(v.cast)) out.push({ path, id: v.id, type: v.type, label: v.label, stakes: v.stakes, cast: v.cast.map((r) => ({ kind: r.kind, role: r.role, id: r.id, name: r.name })) }); for (const k of Object.keys(v)) walk(v[k], `${path}.${k}`); }; walk(rec, ''); return out; };
function view(rec) {
  const s = stamp(rec);
  const cards = cardsOf(s, {});
  const plan = voicePlanOf(s, { audience: 'owner' });
  const facts = factsOf(s);
  const crisis = [...cards].filter((c) => c.kind === 'crisis').map((c) => {
    const lines = c.pools.flatMap((p) => SAID_LINES[p] || []);
    const atoms = new Set(); const crisisVals = new Set();
    for (const l of lines) { for (const a of l.needs || []) atoms.add(a); for (const a of l.excludes || []) atoms.add(a); if ((l.crisis || []).length) crisisVals.add((l.crisis || []).join(','));
      for (const v of Object.values(l.versions || {})) { for (const a of v.needs || []) atoms.add(a); for (const a of v.excludes || []) atoms.add(a); if ((v.crisis || []).length) crisisVals.add(v.crisis.join(',')); } }
    const held = {}; for (const a of [...atoms].sort()) held[a] = atomHolds(a, facts);
    const cr = {}; for (const a of [...crisisVals].sort()) cr[a] = crisisAdmits(a.split(','), facts, {});
    const q = plan.quotes.get(`crisis:${c.id}`) || null;
    return { id: c.id, label: c.label, pools: c.pools, weight: c.weight, silent: c.silent, fill: c.fill, exclude: [...c.exclude].sort(), tiers: c.tiers.map((t) => t.map((n) => String(n.id))), outcome: plan.outcome.get(`crisis:${c.id}`), quote: q && [q.lineId, q.text, q.speaker.id, q.speaker.name], held, cr };
  });
  return { crisis, sections: crisisSections(rec), order: plan.order, npcs: (rec.npcs || []).map((n) => [String(n.id), n.name, JSON.stringify(n.memberships ?? n.factions ?? n.faction ?? null).slice(0, 200)]) };
}
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const olds = names(born); const NN = flipNames(olds, FLIP, 'Compact'); const R = await renameAll(born, NN);
      line = { seed: row.seed, size: row.size, olds, news: NN, born: view(born), renamed: view(R) };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1200) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
