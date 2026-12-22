/** @vitest-environment jsdom */
/**
 * tests/store/personRenameGuard.test.js — POINT 124d, CUT-3 (the owner's word of about 02:15 UTC on 2026-12-02: "do what you
 * recomend", the fourteenth chair's road B) and K12-S21 (the chair's ruling of 02:31 UTC: the guard IS the rule's own null set).
 *
 * THE GUARD AT THE RENAME's DOOR. A person's rename is REFUSED, the record untouched, where the NEW name is a name another entity
 * of the town already goes by, in any printed form the product itself uses for it: another person's full name ("x", with its
 * bracket), another person's bare base ("b": a bracket dropped while a namesake remains), another person's first name or surname
 * standing alone, a stripped possessive, a house's, a power's or a quarter's name, a power's label or article forms, the town's
 * own name. The guard reads the sentence rule's own shields (`personRename.js :: personShieldsOf`), so where it refuses, the rule
 * would have gone null (by construction; asserted below over every name a town closes). NOT refused: a name no one else goes by;
 * the person's own born name put back; a bracket dropped where no namesake remains.
 * Every door a DM drives passes it: the store's `renameNPC` (the card editor's free-cascade field, a staged 'rename-npc'), the
 * library's `npcRenameChanges` (the "Edit names" panel). The editor's refusal word is `name_taken`, carrying whom the name names.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
import { useStore } from '../../src/store/index.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { npcRenameChanges, personRenameCollision } from '../../src/domain/factionRename.js';
import { personNameRewrite } from '../../src/domain/personRename.js';
import { otherNamesOf, printedFormsOf } from '../../src/domain/townRename.js';
import { withNpcRenamed } from '../../src/components/settlements/helpers.js';
import { makeOp } from '../../src/domain/edit/operations.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { applyPlainEditToDraft, PLAIN_EDIT_REFUSALS, rootKeyFor } from '../../src/store/editSlice.js';

const V_CONFIG = (settType) => ({ settType, population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
/**
 * V dp-city-5 AS SAVED BEFORE THE LATIN-INSPIRED ROW (2026-12-14, NAME FORMS BUILD 10, by the chair's ruling of 12:17 UTC: a premise
 * no birth holds any more is kept as the record saved before the row, as N-137 point 3 ruled `savedBeforeNorseM98`; the record's
 * source moves, the assertions are unchanged). The row draws no whole name twice in a town, so the grove elder bears no bracket;
 * a town saved before the row (the birth at `a62be841be2e`) holds the four cards' names and the grove elder's two ties' lines
 * below (the same ids, types and ends).
 * @param {any} t @returns {any}
 */
function savedBeforeLatinCity5(t) {
  const named = { npc_elder_grove_council: 'Messalina Ravilla (the grove elder)', npc_veiled_a75712c890571338: 'Messalina Ravilla the Younger', npc_mercenary_quarter: 'Gratus Rutilius', npc_veiled_b7c180a9c1161677: 'Lucia Celer' };
  for (const c of t.npcs) if (c.id in named) c.name = named[/** @type {keyof typeof named} */ (c.id)];
  const lines = {
    tie_npc_elder_grove_council: {
      description: 'Gratus Rutilius took Messalina Ravilla (the grove elder) under their wing early and taught them the customs, the clients, and the names worth knowing.',
      tension: 'Messalina Ravilla (the grove elder) has taken on a client Gratus Rutilius turned away on principle.',
      npc1Name: 'Messalina Ravilla (the grove elder)', npc2Name: 'Gratus Rutilius',
    },
    tie_npc_veiled_b7c180a9c1161677: {
      description: "Lucia Celer's money goes into Messalina Ravilla the grove elder's alms box and comes out clean, and nobody checks the grove elder's accounts.",
      tension: "A visiting cleric has asked to audit the shrine's books. Lucia Celer has offered to handle it.",
      npc1Name: 'Lucia Celer', npc2Name: 'Messalina Ravilla (the grove elder)',
    },
  };
  for (const r of t.relationships) if (r.id in lines) Object.assign(r, lines[/** @type {keyof typeof lines} */ (r.id)]);
  return t;
}
/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born.hamlet139 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-139', customContent: {} });
  born.town2 = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
  born.city5 = savedBeforeLatinCity5(generateSettlementPipeline(birthConfig(V_CONFIG('city')), null, { seed: 'dp-city-5', customContent: {} })); // as saved before the Latin-inspired row
}, 120_000);

/** @param {any} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
const S = () => useStore.getState();
const SAVE = 'save-cut3';
/** @param {any} rec */
function open(rec) {
  const entry = { id: SAVE, name: rec.name, tier: rec.tier, settlement: clone(rec), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' };
  useStore.setState((s) => { s.savedSettlements = [entry]; });
  S().hydrateFromSave(entry);
}
/** @param {any} rec @param {string} name */ const idx = (rec, name) => (rec.npcs || []).findIndex((/** @type {any} */ n) => n.name === name);
const DAIRY = 'Fang Sun (the dairy farmer)';
const STABLE = 'Fang Sun (the stable keeper)';

describe('CUT-3: the store refuses a name another entity of the town goes by; the record untouched', () => {
  it('C dp-hamlet-139: x, b, a first name alone, a surname alone, a house\'s, a power\'s and the town\'s own name are each refused, the record byte for byte as before, nothing persisted or sent to the AI copy', async () => {
    const rec = born.hamlet139;
    expect(idx(rec, DAIRY) >= 0 && idx(rec, STABLE) >= 0 && idx(rec, 'Peiyun Yang') >= 0, 'the premise: the two Fang Suns and Peiyun Yang').toBe(true);
    const inst = rec.institutions.find((/** @type {any} */ i) => typeof i?.name === 'string' && i.name.trim()).name.trim();
    const power = rec.powerStructure.factions.find((/** @type {any} */ f) => typeof f?.faction === 'string' && f.faction.trim()).faction.trim();
    const cases = [
      [STABLE, 'person', STABLE, true], ['Fang Sun', 'person', STABLE, false], ['Peiyun', 'person', 'Peiyun Yang', false],
      ['Yang', 'person', 'Peiyun Yang', false], [`  ${STABLE}  `, 'person', STABLE, true],
      [inst, 'institution', inst, true], [power, 'power', power, true], [rec.name, 'town', rec.name, true],
    ];
    for (const [to, kind, holder, held] of cases) {
      open(rec);
      const before = JSON.stringify(S().settlement);
      const persist = vi.fn(); const cosmetic = vi.fn();
      useStore.setState((s) => { s.persistActiveSaveEdit = persist; s.applyCosmeticRename = cosmetic; });
      const out = await S().renameNPC(idx(S().settlement, DAIRY), to);
      expect(out, `"${to}" refused`).toEqual({ refused: { name: to.trim(), held, holder, kind } });
      expect(JSON.stringify(S().settlement), `"${to}": the record untouched`).toBe(before);
      expect(persist).toHaveBeenCalledTimes(0);
      expect(cosmetic).toHaveBeenCalledTimes(0);
    }
  });

  it('a quarter\'s name is refused (C dp-town-2, the first quarter)', async () => {
    const rec = born.town2;
    const quarter = (rec.spatialLayout?.quarters || []).map((/** @type {any} */ q) => (typeof q?.name === 'string' ? q.name.trim() : '')).find(Boolean);
    expect(quarter, 'the premise: a named quarter').toBeTruthy();
    open(rec);
    const before = JSON.stringify(S().settlement);
    const out = await S().renameNPC(0, quarter);
    expect(out?.refused?.name).toBe(quarter);
    expect(JSON.stringify(S().settlement)).toBe(before);
  });

  it('NOT refused: a name no one else goes by; the born name put back; a bracket dropped where no namesake remains (V dp-city-5)', async () => {
    open(born.hamlet139);
    expect(await S().renameNPC(idx(S().settlement, DAIRY), 'Odalric Venn')).toBe(true);
    expect(await S().renameNPC(idx(S().settlement, 'Odalric Venn'), DAIRY)).toBe(true);
    expect(idx(S().settlement, DAIRY) >= 0).toBe(true);
    const grove = 'Messalina Ravilla (the grove elder)';
    open(born.city5);
    expect(idx(S().settlement, grove) >= 0, 'the premise: the grove elder, no namesake').toBe(true);
    expect(await S().renameNPC(idx(S().settlement, grove), 'Messalina Ravilla')).toBe(true);
    expect(idx(S().settlement, 'Messalina Ravilla') >= 0).toBe(true);
  });

  it('after a free name, the person\'s OLD name is free again: no one else goes by it, so it is not refused', async () => {
    open(born.hamlet139);
    expect(await S().renameNPC(idx(S().settlement, STABLE), 'Odalric Venn')).toBe(true);
    // with the stable keeper renamed, the dairy farmer's bracket may drop: no namesake remains
    expect(await S().renameNPC(idx(S().settlement, DAIRY), 'Fang Sun')).toBe(true);
  });
});

describe('CUT-3: the library\'s "Edit names" lane refuses by the same guard', () => {
  it('x and b: the save comes back as the same reference (nothing persisted), npcRenameChanges says why; a free name moves', () => {
    const save = { id: 'lib-1', settlement: clone(born.hamlet139) };
    for (const [to, held] of [[STABLE, true], ['Fang Sun', false], ['Peiyun', false]]) {
      expect(withNpcRenamed(save, true, born.hamlet139.name, DAIRY, to), `"${to}"`).toBe(save);
      expect(npcRenameChanges(save.settlement, DAIRY, to).refused).toMatchObject({ name: to, held, kind: 'person' });
    }
    expect(withNpcRenamed(save, true, born.hamlet139.name, DAIRY, 'Odalric Venn')).not.toBe(save);
  });
});

describe('CUT-3 (K12-S21): the guard IS the rule\'s null set for a colliding new name, by construction', () => {
  it('over the first twelve people and every bracketed one of three towns and every name the town goes by (stored names and printed forms): where the guard refuses, the sentence rule is null; a free name is refused nowhere', () => {
    for (const rec of [born.hamlet139, born.town2, born.city5]) {
      const people = rec.npcs.map((/** @type {any} */ n) => (typeof n?.name === 'string' ? n.name.trim() : '')).filter(Boolean).filter((n, i) => i < 12 || n.includes('(')); // the first twelve and every bracketed person
      const { people: pf, powers } = printedFormsOf(rec);
      const candidates = [...new Set([...otherNamesOf(rec), ...pf, ...powers, String(rec.name).trim()])].filter(Boolean);
      let refused = 0;
      for (const from of people) {
        expect(personRenameCollision(rec, from, 'Odalric Venn'), `${rec.name}: "${from}" to a free name`).toBe(null);
        for (const to of candidates) {
          if (to === from) continue;
          const c = personRenameCollision(rec, from, to);
          if (!c) continue;
          refused += 1;
          expect(personNameRewrite(rec, from, to), `${rec.name}: "${from}" to "${to}" refused, so the rule is null`).toBe(null);
        }
      }
      expect(refused, `${rec.name}: the walk is live`).toBeGreaterThan(people.length);
    }
    // compared as the record compares: trimmed on both sides, case kept (the domain's own, whatever its caller trimmed)
    expect(personRenameCollision(born.hamlet139, `  ${DAIRY} `, '  Fang Sun  ')).toMatchObject({ name: 'Fang Sun', held: false, holder: STABLE });
    expect(personRenameCollision(born.hamlet139, DAIRY, 'fang sun')).toBe(null);
  }, 300_000);
});

describe('CUT-3: the card editor\'s free-cascade field says the refusal by its own word', () => {
  const SAVE_ID = 'save-1'; const NPC_ID = 'npc.varn';
  const fixture = () => ({
    id: 'town.ashford', tier: 'town', name: 'Ashford', population: 1500, config: { monsterThreat: 'safe', tradeRouteAccess: 'road' },
    npcs: [{ id: NPC_ID, name: 'Lord Varn', role: 'Reeve', status: 'active' }, { id: 'npc.mira', name: 'Mira Holt (the smith)', role: 'Smith', status: 'active' }],
    institutions: [{ id: 'inst.market', name: 'Market' }],
    powerStructure: { factions: [{ id: 'fac.guild', faction: 'Merchant Guild', power: 40 }], conflicts: [] },
  });
  const stub = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' }, customContent: {}, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
  const makeStore = () => {
    const store = create(immer((...a) => ({ ...stub(), ...createSettlementSlice(...a) })));
    store.setState((state) => {
      state.settlement = clone(fixture());
      state.savedSettlements = [{ id: SAVE_ID, name: 'Ashford', tier: 'town', settlement: clone(fixture()), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
      state.activeSaveId = SAVE_ID; state.phase = 'draft';
    });
    return store;
  };
  const request = (value) => ({ saveId: SAVE_ID, op: makeOp('set-field', { kind: 'npc', id: NPC_ID }, { field: 'name', value }), rootKey: rootKeyFor('npc', NPC_ID, 'name').key, value });
  it('`name_taken` is a member of the closed set, and carries what the name collides with; the record and the layer untouched', async () => {
    expect(PLAIN_EDIT_REFUSALS.includes('name_taken')).toBe(true);
    for (const [to, held, holder, kind] of [['Mira Holt (the smith)', true, 'Mira Holt (the smith)', 'person'], ['Mira Holt', false, 'Mira Holt (the smith)', 'person'], ['Holt', false, 'Mira Holt (the smith)', 'person'], ['Market', true, 'Market', 'institution'], ['the Merchant Guild', true, 'Merchant Guild', 'power'], ['Ashford', true, 'Ashford', 'town']]) {
      const store = makeStore();
      const before = JSON.stringify(store.getState().settlement);
      const out = await applyPlainEditToDraft(store.getState, store.setState, request(to));
      expect(out, `"${to}"`).toEqual({ ok: false, reason: 'name_taken', collision: { name: to, held, holder, kind } });
      expect(JSON.stringify(store.getState().settlement)).toBe(before);
    }
    const store = makeStore();
    expect((await applyPlainEditToDraft(store.getState, store.setState, request('Lady Varn'))).ok).toBe(true);
  });
});
