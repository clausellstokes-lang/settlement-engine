/** @vitest-environment jsdom */
/**
 * ENGINE-CURE 20, UNIT 2's MEASURE (and THE SHARES' TOTAL beside it): A CHANGE OF RULING POWER, as a person makes it. Each town
 * is made by the store's own generate action (the Create page's, through `birthConfig`), held in the settlement slice as the
 * reader's roads probe holds it (ENGINE-CURE CHECK 1, `tools/roads.probe.mjs`, copied: the real slice, its companion slices
 * stubbed), and the event is applied by the store's own `applyEvent` for every target the composer offers
 * (`AFFORDANCE_MANIFEST.CHANGE_RULING_POWER.targetOptions`), under both causes the reader walked (coup, election). After the
 * event, on the stored roster:
 *   K1  a word off the band of its share (the one table, the one-Dominant rule after)
 *   K2  a commanding claim beside Minor or Suppressed (powerDescClaimLabel's CLAIMS)
 *   K4  a line of little say beside Significant or above (claimStanding's own lines)
 *   K5  the underworld's line against the seat's word, both ways
 *   K6  the clergy's two lines against the tail settler's own predicate, both ways
 *   law1c and law1d over the record's printed lines, as bar5PowersStanding reads them
 * and the shares: the total before and after, and which row is kept, added or dropped. Then the undo road: the event applied
 * and taken back (`undoLastEvent`), the roster against the roster before, whole. Not a test.
 *   MEASURE=rulingEvent.measure.mjs OUT=<file.json> npx vitest run --config <this folder>/vitest.tools.config.mjs
 */
import { describe, it, beforeAll, vi } from 'vitest';

vi.mock('../../../../../../src/lib/saves.js', () => ({ saves: { save: vi.fn(() => Promise.resolve('new-save-id')), update: vi.fn(() => Promise.resolve()), delete: vi.fn(() => Promise.resolve()), isConfigured: false } }));
vi.mock('../../../../../../src/lib/gallery.js', () => ({ fetchDossierForImport: vi.fn() }));
vi.mock('../../../../../../src/lib/analytics.js', () => ({ track: vi.fn(), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import { writeFileSync } from 'node:fs';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../../../../../src/store/settlementSlice.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { powerLabelOf, keepOneDominant } from '../../../../../../src/domain/factions/powerBands.js';
import { AFFORDANCE_MANIFEST } from '../../../../../../src/domain/events/affordanceManifest.js';
import { cardStandingLine } from '../../../../../../src/domain/display/cardStandingRead.js';
import { law1c, law1d } from '../../../../../../tests/helpers/pageLaws/law1.mjs';

const TOWNS = [
  { size: 'town', culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road' },
  { size: 'city', culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road' },
  { size: 'metropolis', culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road' },
];
const SEED = 'golden-master-v3';
const stubSlice = (cfg) => () => ({
  auth: { user: { id: 'u1' }, tier: 'premium', loading: false }, canCustomizePreGeneration: () => true, config: cfg, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, setCampaignRegionalGraph: () => {}, isTierAllowed: () => true,
  canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
const makeStore = (cfg) => create(immer((...a) => ({ ...stubSlice(cfg)(...a), ...createSettlementSlice(...a) })));
const clone = (x) => JSON.parse(JSON.stringify(x));

const RANK = { Suppressed: 0, Minor: 1, Significant: 2, Strong: 3, Dominant: 4 };
// claimStanding.js's own lines (copied: the module keeps them private), as the reader's sentences probe copies them
const UNDERWORLD_CLAIM = 'Underworld effectively controls vice, smuggling, and key officials; the nominal government tolerates this because it cannot currently change it.';
const UNDERWORLD_UNDER_STRONGER_SEAT = 'Underworld effectively controls vice and key officials; the seat is stronger, but has not moved to break its hold.';
const CLERGY_AT_MARGINS = 'Clergy are present but operate at the margins of civic life; their moral authority is real but their political leverage is limited.';
const CLERGY_WITH_WEIGHT = 'The faith holds no office in the hall, but its moral authority is real and its word carries political weight here.';
const LITTLE_SAY = {
  'Merchants with local reach; a consistent civic presence, though other powers set the course here.': 'LEADING_LOCAL_MERCHANTS',
  'Merchants with local reach; they trade here, but have little say in how the place is run.': 'MERCHANTS_AT_MARGINS',
  'The trades regulate their own production and apprenticeships, but carry little weight beyond the workshops.': 'CRAFT_AT_MARGINS',
  'Minor landed families with limited political reach; present in civic life but rarely decisive.': 'LESSER_LANDED',
  'Hereditary landowners with genuine but not dominant feudal claims; they shape decisions at the margins more than they command them.': 'NOBLE_AT_MARGINS',
  'Noble families with residual feudal claims; the formal obligations are real, but other powers set the practical agenda day to day.': 'NOBLE_RESIDUAL',
  [CLERGY_AT_MARGINS]: 'CLERGY_AT_MARGINS',
};
const CLAIMS = [/^International merchant houses controlling/, /^Dominant commercial class/, /^Church institutions hold direct temporal power/,
  /^Church holds substantial temporal power/, /^Arcane institutions hold substantial political leverage/, /^Wizard towers and mage guilds hold genuine political weight/,
  /^Underworld effectively controls/, /^Criminal organisations have captured significant influence/,
  /^Hereditary landowners whose land rights and military obligations are structurally embedded/, /^Landed noble families whose hereditary rights/];
const recordTabs = (s) => ({
  'Systems/Power': (s?.powerStructure?.factions || []).map((f) => String(f?.desc || '')),
  'Summary/People': (s?.npcs || []).flatMap((n) => { const st = cardStandingLine(n, s); return [`${n.name} ●`, String(n.structuralPosition || ''), ...(st ? [`Standing ${st}`] : [])]; }),
});

/** every row, the sum, and the kinds, on the stored roster */
function readTown(s) {
  const rows = (s?.powerStructure?.factions || []).map((f) => ({ faction: f.faction ?? f.name, share: f.power, word: f.powerLabel, gov: f.isGoverning === true, desc: typeof f.desc === 'string' ? f.desc : '' }));
  const want = rows.map((r) => ({ power: r.share, powerLabel: powerLabelOf(r.share) })); keepOneDominant(want);
  const K = { K1: [], K2: [], K4: [], K5: [], K6: [], law1: [] };
  const seat = rows.find((r) => r.gov);
  rows.forEach((r, i) => {
    if (r.word !== want[i].powerLabel) K.K1.push(`${r.faction} ${r.share} ${r.word} (band ${want[i].powerLabel})`);
    if ((r.word === 'Minor' || r.word === 'Suppressed') && CLAIMS.some((re) => re.test(r.desc))) K.K2.push(`${r.faction} ${r.share} ${r.word}: ${r.desc.slice(0, 90)}`);
    for (const [line, name] of Object.entries(LITTLE_SAY)) if (r.desc.includes(line) && RANK[r.word] >= RANK.Significant && !(name === 'CLERGY_AT_MARGINS' && r.gov)) K.K4.push(`${r.faction} ${r.share} ${r.word}: ${name}`);
    if (!r.gov && seat) {
      const seatAbove = (RANK[seat.word] ?? -1) > (RANK[r.word] ?? 99);
      if (r.desc.startsWith(UNDERWORLD_CLAIM) && seatAbove) K.K5.push(`${r.faction} ${r.word}: cannot change it, seat ${seat.word}`);
      if (r.desc.startsWith(UNDERWORLD_UNDER_STRONGER_SEAT) && !seatAbove) K.K5.push(`${r.faction} ${r.word}: seat stronger, seat ${seat.word}`);
      const weighty = (RANK[r.word] ?? 0) >= RANK.Significant || Number(r.share || 0) >= Number(seat.share || 0);
      if (r.desc.includes(CLERGY_AT_MARGINS) && weighty) K.K6.push(`${r.faction} ${r.share} ${r.word}: margins beside weight`);
      if (r.desc.includes(CLERGY_WITH_WEIGHT) && !weighty) K.K6.push(`${r.faction} ${r.share} ${r.word}: weight beside none`);
    }
  });
  for (const x of [...law1c({ record: s, tabs: recordTabs(s), town: 't' }), ...law1d({ record: s, tabs: recordTabs(s), town: 't' })]) K.law1.push(`${x.law}: ${String(x.line?.line || x.line || '').slice(0, 100)}`);
  return { rows, sum: rows.reduce((a, r) => a + (Number(r.share) || 0), 0), K };
}
/** kept, added, dropped, and what moved on each kept row */
function compare(before, after) {
  const out = [];
  const names = new Set([...before.rows.map((r) => r.faction), ...after.rows.map((r) => r.faction)]);
  for (const n of names) {
    const a = before.rows.find((r) => r.faction === n); const b = after.rows.find((r) => r.faction === n);
    if (!a) { out.push({ faction: n, row: 'added', share: b.share, word: b.word ?? null }); continue; }
    if (!b) { out.push({ faction: n, row: 'dropped', share: a.share, word: a.word ?? null }); continue; }
    const c = [];
    if (a.share !== b.share) c.push(`share ${a.share} -> ${b.share}`);
    if (a.word !== b.word) c.push(`word ${a.word} -> ${b.word}`);
    if (a.gov !== b.gov) c.push(`seat ${a.gov} -> ${b.gov}`);
    if (a.desc !== b.desc) c.push(`desc "${a.desc.slice(0, 400)}" -> "${b.desc.slice(0, 400)}"`);
    out.push({ faction: n, row: 'kept', ...(c.length ? { moved: c } : {}) });
  }
  return out;
}

describe('ENGINE-CURE 20: a change of ruling power, as a person makes it', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180000);
  it('walks', async () => {
    const out = { walks: [], undo: [] };
    for (const t of TOWNS) {
      const cfg = { ...DEFAULT_CONFIG, settType: t.size, culture: t.culture, terrainOverride: t.terrainOverride, tradeRouteAccess: t.tradeRouteAccess, monsterThreat: 'civilized' };
      const st0 = makeStore(cfg); await st0.getState().generateSettlement(SEED);
      const town = clone(st0.getState().settlement);
      const R0 = readTown(town);
      out.walks.push({ size: t.size, road: 'create', sum: R0.sum, rows: R0.rows.map((r) => `${r.faction} ${r.share} ${r.word}${r.gov ? ' (seat)' : ''}`), K: R0.K });
      const targets = AFFORDANCE_MANIFEST.CHANGE_RULING_POWER.targetOptions(town) || [];
      const idOf = (x) => (typeof x === 'string' ? x : x?.value ?? x?.id ?? x?.name ?? x?.faction);
      for (const cause of ['coup', 'election']) for (const tg of targets) {
        const st = makeStore(cfg); st.setState((s) => { s.settlement = clone(town); });
        const r = st.getState().applyEvent({ id: `ev-${cause}`, type: 'CHANGE_RULING_POWER', targetId: idOf(tg), payload: { cause }, cause: 'player_action' });
        const R1 = readTown(st.getState().settlement);
        out.walks.push({ size: t.size, road: `event ${cause}`, target: idOf(tg), ok: r && typeof r === 'object' ? r.ok : r, sumBefore: R0.sum, sumAfter: R1.sum, rows: compare(R0, R1), K: R1.K });
      }
      // UNDO, in canon (canonized first, as the reader's road): the event applied and taken back, every target, the coup
      for (const tg of targets) {
        const st = makeStore(cfg); st.setState((s) => { s.settlement = clone(town); }); st.getState().canonize();
        st.getState().applyEvent({ id: 'ev-undo', type: 'CHANGE_RULING_POWER', targetId: idOf(tg), payload: { cause: 'coup' }, cause: 'player_action' });
        st.getState().undoLastEvent();
        const back = st.getState().settlement;
        const was = town.powerStructure?.factions || []; const now = back?.powerStructure?.factions || [];
        const diffs = [];
        if (was.length !== now.length) diffs.push(`rows ${was.length} -> ${now.length}`);
        was.forEach((f, i) => { for (const k of new Set([...Object.keys(f || {}), ...Object.keys(now[i] || {})])) if (JSON.stringify(f?.[k]) !== JSON.stringify(now[i]?.[k])) diffs.push(`${f?.faction}.${k}`); });
        out.undo.push({ size: t.size, target: idOf(tg), rosterWhole: diffs.length === 0, diffs });
      }
    }
    writeFileSync(process.env.OUT || '/dev/stdout', JSON.stringify(out, null, 1));
  }, 1800000);
});
