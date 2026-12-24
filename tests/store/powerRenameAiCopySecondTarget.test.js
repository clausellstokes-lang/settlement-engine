/**
 * tests/store/powerRenameAiCopySecondTarget.test.js — POINT 124e, READER 124e's F1 and F2 and its (3) (the thirteenth chair's
 * ruling 124e-7 (a)).
 *
 * THE AI COPY IS A SECOND TARGET OF THE RECORD's OWN POWER CASCADE. The copy is the record's deep clone with its prose refined
 * in place (measured: every keyed home equal, 40,945 / 39,086 leaves on C / V). 124e-2 ran the record's prose rule over EVERY
 * string of the copy, so the copy moved what the record never moves (a house's name, a receipt) and, on the way back,
 * "Military supply" became "The Guard supply" (C dp-town-4: "Military/Guard" renamed "Military/Guard II" and back). The copy
 * now takes the record's cascade on its own keys (`applyFactionRenameToSettlement`, the record's options), and only its OWN
 * prose (a leaf that is not the record's: refined, or the copy's alone) takes the record's prose rule.
 *   (a) C dp-town-4, "Military/Guard" renamed "Military/Guard II" and back, narrated: the copy back byte for byte; its
 *       "Military supply" never moves;
 *   (b) every power of C dp-town-4 and C dp-hamlet-66, renamed "Zyx Quorum" and "Ashen Hand" and back: every leaf of the copy
 *       the record also holds equals the record's, after the rename and after the back;
 *   (c) the copy's own prose follows by the record's prose rule, once: a refined blurb (a home of the cascade), a refined line
 *       at a path the cascade does not walk, and the daily life;
 *   (d) the narrative server's id tokens (`⟦entity:<id>|…⟧`) are held out of the prose rule: the power's own token (its id is
 *       name-derived, `faction.<snake name>`) moves to the new name's id, its shown text by the rule; another's stays as it stood.
 * RE-KEYED 2026-12-23 (RUN 25): dp-town-14 to dp-town-4. Since the houses of a place were tuned (3d53e4737e) dp-town-14 sells no
 * "Military supply"; dp-town-4 is the lowest dp-town with that service and a Military.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const HEAVY = 600_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const stub = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
const settle = () => new Promise((r) => setTimeout(r, 200));
/** the string leaves of a value @param {unknown} v @param {string} [p] @param {Array<[string, string]>} [out] @returns {Array<[string, string]>} */
const leaves = (v, p = '', out = []) => {
  if (typeof v === 'string') out.push([p, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${p}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, `${p}.${k}`, out);
  return out;
};
/** the record and the copy without the stored kind (the DM's rename writes it on both) @param {any} r */
const noKind = (r) => { const x = clone(r); for (const f of x?.powerStructure?.factions || []) delete f.kind; return x; };

/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, settType] of [['dp-town-4', 'town'], ['dp-hamlet-66', 'hamlet']]) born[seed] = generateSettlementPipeline({ ...birthConfig({ settType }), _seatLawVersion: 2 }, null, { seed, customContent: {} });
}, HEAVY);

/** a narrated save whose AI copy is the record (the narration starts from its deep clone) @param {any} rec @param {any} [copy] */
function narrated(rec, copy = clone(rec)) {
  const aiData = { aiSettlement: copy, aiDailyLife: { morning: 'The town wakes.' }, narrativeMode: 'narrated', narrativeGeneratedAt: '2020-01-01T00:00:00.000Z' };
  const st = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createAiSlice)(...a), .../** @type {any} */ (createSettlementSlice)(...a) })));
  st.setState((/** @type {any} */ s) => {
    s.settlement = clone(rec);
    s.savedSettlements = [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), aiData: clone(aiData), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
    s.activeSaveId = 'save-1'; s.phase = 'draft'; s.eventLog = []; s.systemState = {};
    s.aiSettlement = clone(aiData.aiSettlement); s.aiDailyLife = clone(aiData.aiDailyLife);
  });
  return { st, aiData };
}
/** @param {any} st @param {number} i @param {string} to */
const renameTo = async (st, i, to) => { await st.getState().renameFaction(i, to); await settle(); };
/** @param {any} st */ const copyOf = (st) => st.getState().savedSettlements[0].aiData;
/** the copy's leaves the record also holds, unequal to the record's (the stored kind included: the copy's rows are the record's) @param {any} st */
const unlikeRecord = (st) => {
  const rec = new Map(leaves(st.getState().settlement));
  const copy = leaves(copyOf(st).aiSettlement);
  const kinds = JSON.stringify(st.getState().settlement.powerStructure.factions.map((/** @type {any} */ f) => f.kind ?? null)) === JSON.stringify(copyOf(st).aiSettlement.powerStructure.factions.map((/** @type {any} */ f) => f.kind ?? null));
  return [...(kinds ? [] : ['the stored kinds differ']), ...copy.filter(([p, t]) => rec.has(p) && rec.get(p) !== t).map(([p, t]) => `${p}: ${t} | record ${rec.get(p)}`)];
};

describe('(a) the copy comes back byte for byte', () => {
  it('C dp-town-4: "Military/Guard" renamed "Military/Guard II" and back; "Military supply" never moves', async () => {
    const rec = born['dp-town-4'];
    const i = rec.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'Military');
    expect(i).toBeGreaterThanOrEqual(0);
    expect(JSON.stringify(rec), 'the service the reader saw').toContain('Military supply');
    const { st, aiData } = narrated(rec);
    await renameTo(st, i, 'Military II');
    expect(JSON.stringify(copyOf(st).aiSettlement)).toContain('Military supply');
    await renameTo(st, i, 'Military');
    expect(noKind(copyOf(st).aiSettlement)).toEqual(noKind(aiData.aiSettlement));
    expect(copyOf(st).aiDailyLife).toEqual(aiData.aiDailyLife);
  }, HEAVY);
});

describe('(b) every leaf of the copy the record holds equals the record\'s', () => {
  it('every power of C dp-town-4 and C dp-hamlet-66, renamed "Zyx Quorum" and "Ashen Hand", and back', async () => {
    /** @type {string[]} */ const failures = [];
    let renames = 0;
    for (const seed of ['dp-town-4', 'dp-hamlet-66']) {
      const rec = born[seed];
      for (const [i, f] of rec.powerStructure.factions.entries()) {
        for (const to of ['Zyx Quorum', 'Ashen Hand']) {
          const { st } = narrated(rec);
          renames += 1;
          await renameTo(st, i, to);
          for (const x of unlikeRecord(st).slice(0, 2)) failures.push(`${seed} ${f.faction} -> ${to}: ${x}`);
          await renameTo(st, i, f.faction);
          for (const x of unlikeRecord(st).slice(0, 2)) failures.push(`${seed} ${f.faction} -> ${to} -> back: ${x}`);
        }
      }
    }
    expect(failures).toEqual([]);
    expect(renames).toBeGreaterThanOrEqual(10);
  }, HEAVY);
});

describe('(c) the copy\'s own prose follows, once', () => {
  it('C dp-hamlet-66 "The Independent Bloc" renamed "Old Independent Bloc": a refined blurb, a refined line, the daily life', async () => {
    const rec = born['dp-hamlet-66'];
    const i = rec.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'The Independent Bloc');
    expect(i).toBeGreaterThanOrEqual(0);
    const copy = clone(rec);
    copy.powerStructure.factions[i].desc = 'Refined: the Independent Bloc holds the hall. The Independent Bloc answers to no one.';
    copy.arrivalScene = 'At the gate, the Independent Bloc takes its toll.';
    const { st } = narrated(rec, copy);
    st.setState((/** @type {any} */ s) => { s.savedSettlements[0].aiData.aiDailyLife = { morning: 'The Independent Bloc rings the bell.' }; });
    await renameTo(st, i, 'Old Independent Bloc');
    const got = copyOf(st);
    expect(got.aiSettlement.powerStructure.factions[i].faction).toBe('Old Independent Bloc');
    expect(got.aiSettlement.powerStructure.factions[i].desc).toBe('Refined: the Old Independent Bloc holds the hall. The Old Independent Bloc answers to no one.');
    expect(got.aiSettlement.arrivalScene).toBe('At the gate, the Old Independent Bloc takes its toll.');
    expect(got.aiDailyLife.morning).toBe('The Old Independent Bloc rings the bell.');
    await renameTo(st, i, 'The Independent Bloc');
    expect(copyOf(st).aiSettlement.powerStructure.factions[i].desc).toBe(copy.powerStructure.factions[i].desc);
    expect(copyOf(st).aiSettlement.arrivalScene).toBe(copy.arrivalScene);
  }, HEAVY);
});

describe('(c2) a refined home is written once', () => {
  it('C dp-hamlet-66: a power renamed "Old <name>": its refined blurb reads "Old <name>" once, never "Old Old"', async () => {
    const rec = born['dp-hamlet-66'];
    const i = rec.powerStructure.factions.findIndex((/** @type {any} */ f) => !/^The /.test(f.faction));
    expect(i).toBeGreaterThanOrEqual(0);
    const P = rec.powerStructure.factions[i].faction;
    const copy = clone(rec);
    copy.powerStructure.factions[i].desc = `Refined: ${P} keeps the ledgers.`;
    const { st } = narrated(rec, copy);
    await renameTo(st, i, `Old ${P}`);
    expect(copyOf(st).aiSettlement.powerStructure.factions[i].desc).toBe(`Refined: Old ${P} keeps the ledgers.`);
  }, HEAVY);
});

describe('(d) the id tokens', () => {
  it('C dp-hamlet-66 "The Independent Bloc" renamed "Ashen Hand": its own token moves by its key; a person\'s token stays', async () => {
    const rec = born['dp-hamlet-66'];
    const i = rec.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'The Independent Bloc');
    const copy = clone(rec);
    copy.thesis = '\u27E6entity:faction.the_independent_bloc|The Independent Bloc\u27E7 keeps the toll; \u27E6entity:npc_x|the Independent Bloc\'s clerk\u27E7 counts it for the Independent Bloc.';
    const { st } = narrated(rec, copy);
    await renameTo(st, i, 'Ashen Hand');
    expect(copyOf(st).aiSettlement.thesis).toBe('\u27E6entity:faction.ashen_hand|Ashen Hand\u27E7 keeps the toll; \u27E6entity:npc_x|the Independent Bloc\'s clerk\u27E7 counts it for the Ashen Hand.');
    await renameTo(st, i, 'The Independent Bloc');
    expect(copyOf(st).aiSettlement.thesis).toBe(copy.thesis);
  }, HEAVY);
});
