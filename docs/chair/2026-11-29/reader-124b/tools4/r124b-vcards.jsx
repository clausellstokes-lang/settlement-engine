// READER 124b 2: THE VOICES' CARDS THEMSELVES, born against renamed (the inputs of the draw, not the draw): for every card of
// `voices/cardsOf.js :: cardsOf` of the born record and of the record with every power renamed through the store (order-flipping
// names), paired by roster position for a power card and by its key for every other: state, pools, silent, weight, body, archetype,
// governments, band, the tiers and the excluded people (ids, in order), house, catalogId, keeperTier0, and the slots with the names
// folded. Per plan row: the cards whose fields differ, with both values; and the count of power cards and of those that are no body.
// (K8-16 / K8-17 / 8a147b654: is anything in a card but its key and its name hung on a power's name?)
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { cardsOf } from 'TREE/src/domain/voices/cardsOf.js';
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
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function view(rec, names, canon) {
  const out = new Map();
  for (const c of cardsOf(stamp(rec), {})) {
    const pos = c.kind === 'power' ? names.indexOf(String(c.label)) : -1;
    const key = c.kind === 'power' ? `power@${pos >= 0 ? pos : `?${c.label}`}` : `${c.kind}:${c.id}`;
    out.set(key, { state: c.state, pools: c.pools, silent: c.silent, weight: c.weight, body: c.body, archetype: c.archetype, governments: c.governments, band: c.band,
      tiers: c.tiers.map((t) => t.map((n) => String(n.id))), exclude: [...c.exclude].sort(), house: c.house, catalogId: c.catalogId, keeperTier0: c.keeperTier0,
      fill: Object.fromEntries(Object.entries(c.fill || {}).map(([k, v]) => [k, canon(String(v))])), label: c.kind === 'power' ? '(the name)' : canon(String(c.label)), power: c.power ? '(a name)' : null, npc: c.npc ? String(c.npc.id) : null });
  }
  return out;
}
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f)); const NN = flipNames(olds, FLIP, 'Compact'); const R = await renameAll(born, NN);
      const pairs = []; olds.forEach((o, i) => { if (o) pairs.push([o, i]); pairs.push([NN[i], i]); }); pairs.sort((a, b) => b[0].length - a[0].length);
      const canon = (t) => { let s = t; for (const [n, i] of pairs) { const bare = n.replace(/^the\s+/i, ''); s = s.replace(new RegExp(`(?:[Tt]he\\s+)?${esc(bare)}`, 'g'), `§P${i}`); } return s; };
      const B = view(born, olds, canon); const A = view(R, NN, canon); const diff = [];
      for (const k of new Set([...B.keys(), ...A.keys()])) { const b = B.get(k); const a = A.get(k); if (!b || !a) { diff.push([k, b ? 'card gone' : 'card came']); continue; } for (const f of Object.keys(b)) if (JSON.stringify(b[f]) !== JSON.stringify(a[f])) diff.push([k, f, JSON.stringify(b[f]).slice(0, 160), JSON.stringify(a[f]).slice(0, 160)]); }
      const powers = [...B.entries()].filter(([k]) => k.startsWith('power@'));
      line = { seed: row.seed, size: row.size, cards: B.size, powerCards: powers.length, notABody: powers.filter(([, c]) => c.body === false).length, diff, olds: diff.length ? olds : undefined };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 800) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
