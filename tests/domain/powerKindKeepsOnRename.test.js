/**
 * tests/domain/powerKindKeepsOnRename.test.js — POINT 124b, unit K3 (the chair's ruling K3-2, on the ruling reader's report
 * `rename/RULING-READER-K3.md`): A POWER's KIND DOES NOT HANG ON ITS NAME.
 *
 * A power's rename re-classed the place: the ruler kind is read off `powerStructure.government`, which the rename rewrites
 * (elder -> council on 16 | 19 of 30 small places), the families test reads the powers' names, the archetype falls to the
 * name where the category is unmapped (a village's "Elected Reeve"), and the crisis faces match a power by name. The DM's
 * rename now writes down the KIND (never the name) at the first rename, and the classifiers read it where they read the name:
 *   (a) after the DM's rename of the governing power (the store's `renameFaction`), every classifier's verdict is the born
 *       one: on the owner's record AND on the served record (the kind travels; the old name does not);
 *   (b) a second rename keeps the first kind; a rename back keeps it, and the verdicts are the born ones;
 *   (c) births carry no kind (A2: the writer the birth calls at close writes none);
 *   (d) a coup drops the kind from the re-formed seat: the ruler kind then follows the new government (A3).
 */
import { describe, test, expect, beforeAll } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { rulerKindOf } from '../../src/domain/facts/rulerKind.js';
import { rulingBodyOf } from '../../src/domain/facts/rulingBody.js';
import { factionArchetype } from '../../src/domain/factionArchetypes.js';
import { guardLineUnderTheLaw } from '../../src/domain/display/guardLineUnderTheLaw.js';
import { stressPowerRowOf } from '../../src/domain/people/stressPowerFaces.js';
import { governingFactionOf, nameOf, transferRulingPower } from '../../src/domain/rulingPower.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { expectAbsentWithAnchor, expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const SEEDS_PER_SIZE = 3;
const NEW = 'The Ashen Compact';
const AGAIN = 'The Quiet Hand';
const HEAVY = 600_000;
/** @param {unknown} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
const FAMILIES_LINE = 'There is no watch. The old families keep the peace, and anyone who breaks it answers to all the neighbours at once; when the families fall out among themselves, nobody keeps it.';
/** @param {any} s */ const served = (s) => projectShareVeil(toPublicSafe(s, { full: false, memberOverrides: null }), writeShareVeil(null, []));

/** Every classifier's verdict on a record (the governing power's, and the place's). @param {any} s */
const verdicts = (s) => {
  const g = governingFactionOf(s);
  return {
    ruler: rulerKindOf(s),
    body: rulingBodyOf(s),
    archetype: g ? factionArchetype(g) : null,
    families: guardLineUnderTheLaw(FAMILIES_LINE, s),
    faces: (s.powerStructure?.factions || []).map((/** @type {any} */ f) => stressPowerRowOf(s, f)?.stress ?? null),
  };
};

const stubSlice = () => ({
  auth: { user: null, tier: 'free', loading: false },
  config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
/** A store holding `rec` as an unsaved draft. @param {any} rec */
function storeWith(rec) {
  const store = create(immer((/** @type {any[]} */ ...a) => ({ ...stubSlice(), .../** @type {any} */ (createSettlementSlice)(...a) })));
  store.setState((/** @type {any} */ s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  return store;
}
/** The DM's rename of the governing power, through the store's own action. @param {any} store @param {string} to */
async function renameGoverning(store, to) {
  const s = store.getState().settlement;
  const g = governingFactionOf(s);
  const index = (s.powerStructure.factions || []).indexOf(g);
  await store.getState().renameFaction(index, to);
  return store.getState().settlement;
}

/** @type {Array<{ seed: string, rec: any }>} */
const births = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const size of SIZES) for (let k = 0; k < SEEDS_PER_SIZE; k += 1) {
    const seed = `power-kind-keeps-${size}-${k}`;
    births.push({ seed, rec: generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size }), null, { seed, customContent: {} }) });
  }
}, HEAVY);

describe('(a) the DM\'s rename of the governing power keeps every classifier\'s verdict, on the owner\'s and the served record', () => {
  test('the born verdicts, the kind beside the new name, the old name nowhere in what travels', async () => {
    /** @type {string[]} */ const failures = [];
    let kindMoved = 0;
    // seed-loop: collected — the store's rename is awaited, so the helper (synchronous only) cannot hold it: each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const { seed, rec } of births) try {
      const old = nameOf(governingFactionOf(rec));
      const after = await renameGoverning(storeWith(rec), NEW);
      expect(nameOf(governingFactionOf(after)), seed).toBe(NEW);
      if (JSON.stringify(verdicts({ ...clone(rec), powerStructure: { ...rec.powerStructure, government: NEW } })) !== JSON.stringify(verdicts(rec))) kindMoved += 1;
      expect(verdicts(after), `${seed}: the owner's record`).toEqual(verdicts(rec));
      expect(verdicts(served(after)), `${seed}: the served record`).toEqual(verdicts(served(rec)));
      const kind = governingFactionOf(served(after))?.kind;
      expect(kind, `${seed}: the kind travels`).toBeTruthy();
      expectAbsentWithAnchor(JSON.stringify(kind), old, '"families":', `${seed}: the kind holds no name`);
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures).toEqual([]);
    // anchored: the born verdicts DO move when the government label alone is the new name (the fault the cure keeps off)
    expect(kindMoved).toBeGreaterThan(0);
  }, HEAVY);
});

describe('(b) a second rename keeps the first kind; a rename back keeps it, the verdicts the born ones', () => {
  test('the first kind stands through a second rename and a rename back', async () => {
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — the store's rename is awaited: each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const { seed, rec } of births) try {
      const old = nameOf(governingFactionOf(rec));
      const store = storeWith(rec);
      const first = await renameGoverning(store, NEW);
      const kind = clone(governingFactionOf(first)?.kind ?? null);
      expect(kind, seed).toBeTruthy();
      const second = await renameGoverning(store, AGAIN);
      expect(governingFactionOf(second)?.kind, `${seed}: a second rename`).toEqual(kind);
      expect(verdicts(second), `${seed}: a second rename`).toEqual(verdicts(rec));
      const back = await renameGoverning(store, old);
      expect(governingFactionOf(back)?.kind, `${seed}: a rename back`).toEqual(kind);
      expect(verdicts(back), `${seed}: a rename back`).toEqual(verdicts(rec));
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures).toEqual([]);
  }, HEAVY);
});

describe('(c) a birth carries no kind', () => {
  test('no born power holds `kind` (the birth\'s own rename at close writes none)', () => {
    const held = births.flatMap(({ seed, rec }) => (rec.powerStructure?.factions || []).filter((/** @type {any} */ f) => f && 'kind' in f).map(() => seed));
    expect(held).toEqual([]);
    // anchored: the births hold powers to look at
    expect(births.reduce((n, { rec }) => n + (rec.powerStructure?.factions || []).length, 0)).toBeGreaterThan(births.length);
  });
});

describe('(d) a coup drops the kind from the re-formed seat', () => {
  test('after a coup on a renamed town the seat holds no kind and the ruler kind follows the new government', async () => {
    /** @type {string[]} */ const failures = [];
    let coups = 0; let kept = 0;
    // seed-loop: collected — the store's rename is awaited: each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const { seed, rec } of births) try {
      const after = clone(await renameGoverning(storeWith(rec), NEW));
      const g = governingFactionOf(after);
      const rival = (after.powerStructure.factions || []).find((/** @type {any} */ f) => f && f !== g && !f.hidden && factionArchetype(f) !== factionArchetype(g));
      if (!rival) continue;
      const co = transferRulingPower(after, nameOf(rival), { cause: 'coup' });
      if (co.error) continue;
      const seat = governingFactionOf(co.settlement);
      // R5 (20:35 UTC on 2026-11-29): the coup reads the renamed seat's stored form, so it may now KEEP it (A3: the kept form keeps
      // its kind); a re-formed seat drops it and reads the new government
      if (nameOf(seat) === NEW) { kept += 1; expect(seat?.kind, `${seed}: the kept seat`).toEqual(g.kind); continue; }
      coups += 1;
      expect(seat && 'kind' in seat ? seat.kind : undefined, `${seed}: the re-formed seat`).toBeUndefined();
      expect(rulerKindOf(co.settlement), `${seed}: the ruler kind`).toBe(rulerKindOf({ powerStructure: { government: co.settlement.powerStructure.government } }));
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures).toEqual([]);
    expect(coups, 'the arm met coups that re-form the seat').toBeGreaterThan(0);
    expect(kept, 'the arm met coups that keep the renamed form').toBeGreaterThan(0);
  }, HEAVY);
});

// ── (e) THE BODY (the chair's ruling K3-2, build judgement (1), as corrected at 22:31 UTC on 2026-11-28) ──────────────────
// `kind.body` is the fifth verdict: the ruling body is read off the same government label as the ruler kind. A case where
// the body verdict FLIPS under the new label alone, each way: a seat that is no body renamed to a council's name, and a body
// renamed to a lord's. ("An Elder Council renamed The Ashen Compact" cannot show it: both labels read as a body.)
// "Elder Consensus" (the ruling's first town) is born by no hamlet of 200 probed seeds; "Headman's Authority" is the born seat
// of the same kind: an elder, no body.
import { settlementHookFacts } from '../../src/domain/coherence/hookTruth.js';

describe('(e) the body verdict keeps through a rename that would flip it', () => {
  const CASES = /** @type {const} */ ([
    { seed: 'power-kind-body-hamlet-0', size: 'hamlet', form: "Headman's Authority", to: 'The Ashen Compact', body: false },
    { seed: 'power-kind-body-hamlet-2', size: 'hamlet', form: 'Elder Council', to: 'The Harbour Lord', body: true },
  ]);
  test('a seat that is no body renamed to a council\'s name, and a body renamed to a lord\'s: the body and the hook verdict are the born ones, owner\'s and served', async () => {
    for (const c of CASES) {
      const rec = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: c.size }), null, { seed: c.seed, customContent: {} });
      expect(nameOf(governingFactionOf(rec)), `${c.seed}: the born seat`).toBe(c.form);
      expect(rulingBodyOf(rec), `${c.seed}: born`).toBe(c.body);
      // anchored: the new label alone flips the body verdict (the fault `kind.body` keeps off)
      expect(rulingBodyOf({ ...clone(rec), powerStructure: { ...rec.powerStructure, government: c.to } }), `${c.seed}: the label alone`).toBe(!c.body);
      const after = await renameGoverning(storeWith(rec), c.to);
      expect(nameOf(governingFactionOf(after)), c.seed).toBe(c.to);
      expect(governingFactionOf(after)?.kind?.body, `${c.seed}: the stored body`).toBe(c.body);
      expect(rulingBodyOf(after), `${c.seed}: the owner's record`).toBe(c.body);
      expect(rulingBodyOf(served(after)), `${c.seed}: the served record`).toBe(c.body);
      expect(settlementHookFacts(after).ruledByCouncil, `${c.seed}: the hook verdict`).toBe(c.body);
      expect(settlementHookFacts(served(after)).ruledByCouncil, `${c.seed}: the served hook verdict`).toBe(c.body);
    }
  }, HEAVY);
});

// ── (f) THE OFFICE (the chair's ruling K3-3, 18:39 UTC): a sixth verdict ─────────────────────────────────────────────────────
// `facts/officeForms.js :: officesOf` read the governing ROW's name as a whole-match form key of SEAT_TABLE, so a rename
// dropped the office and every `office:` line of Daily Life re-dealt (7 of the K3 proof's first 43 C thorps). The rename now
// stores the office keys the old name held (`kind.office`), and `officesOf` reads them first. Red first: the proof's seven.
import { officesOf } from '../../src/domain/facts/officeForms.js';

describe('(f) the office verdict keeps through the DM\'s rename of the governing power', () => {
  const SEVEN = ['dp-thorp-2', 'dp-thorp-9', 'dp-thorp-14', 'dp-thorp-18', 'dp-thorp-28', 'dp-thorp-30', 'dp-thorp-32'];
  test('the K3 proof\'s seven C thorps: the office keys are the born ones, on the owner\'s and the served record; the kind holds them', async () => {
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — the store's rename is awaited: each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const seed of SEVEN) try {
      const rec = generateSettlementPipeline(birthConfig({ settType: 'thorp' }), null, { seed, customContent: {} });
      const born = officesOf(rec);
      expect(Object.values(born).some(Boolean), `${seed}: the born town holds an office (not vacuous)`).toBe(true);
      // anchored: the governing row under the new name alone holds no office (the fault the kind keeps off)
      const g = governingFactionOf(rec);
      const renamedRowOnly = { ...clone(rec), powerStructure: { ...rec.powerStructure, factions: rec.powerStructure.factions.map((/** @type {any} */ f) => (f === g ? { ...f, faction: NEW } : f)) } };
      expect(Object.values(officesOf(renamedRowOnly)).some(Boolean), `${seed}: the name alone`).toBe(false);
      const after = await renameGoverning(storeWith(rec), NEW);
      expect(officesOf(after), `${seed}: the owner's record`).toEqual(born);
      expect(officesOf(served(after)), `${seed}: the served record`).toEqual(officesOf(served(rec)));
      expect(governingFactionOf(after)?.kind?.office, `${seed}: the stored office keys`).toEqual(Object.keys(born).filter((k) => born[k]));
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures).toEqual([]);
  }, HEAVY);
});

// ── (g) THE NEW VERDICTS craft, occupier, creditor (the chair's ruling on K3-2 (4), 01:13 UTC on 2026-11-29) ──────────────
// Measured (K3c8-MEASURE.md): with every power renamed, the craft read of powerSupport and seatTable moved on 128 | 207
// powers, the occupation read of crisisCast and powerStrata on 12 | 9, the creditor read of seatCircumstances on 6 | 14:
// each on every power it fired on. They are read on the shared page too, so the three verdicts travel.
import { backingArchetypeOf } from '../../src/domain/dossier/powerSupport.js';
import { ownKindOf } from '../../src/domain/seat/seatTable.js';
import { deciderOf } from '../../src/domain/dossier/powerStrata.js';
import { deriveStakes, STAKE_REASONS } from '../../src/domain/crisis/crisisCast.js';
import { seatCircumstancesOf } from '../../src/domain/seat/seatCircumstances.js';

describe('(g) craft, occupier and creditor keep through the DM\'s rename', () => {
  /** a born town of the C corpus, and the index of its first power the name reads as `named` @param {string} seed @param {string} size @param {RegExp} named */
  const bornWith = (seed, size, named) => {
    const rec = generateSettlementPipeline(birthConfig({ settType: size }), null, { seed, customContent: {} });
    const index = (rec.powerStructure?.factions || []).findIndex((/** @type {any} */ f) => named.test(nameOf(f) || ''));
    return { rec, index };
  };
  /** the DM's rename of power `index`, by the store's own action @param {any} rec @param {number} index @param {string} to */
  const renamed = async (rec, index, to) => { const store = storeWith(rec); await store.getState().renameFaction(index, to); return store.getState().settlement; };

  test('craft: C dp-town-16\'s Craft Guilds renamed: the backing archetype and the seat table\'s own kind stay craft', async () => {
    const { rec, index } = bornWith('dp-town-16', 'town', /craft|artisan/i);
    expect(index, 'the born town holds a craft power').toBeGreaterThanOrEqual(0);
    const f = rec.powerStructure.factions[index];
    expect(backingArchetypeOf(f)).toBe('craft');
    expect(ownKindOf(f)).toBe('craft');
    // anchored: the new name alone reads otherwise
    expect(backingArchetypeOf({ ...f, faction: NEW })).not.toBe('craft');
    const after = await renamed(rec, index, NEW);
    const g = after.powerStructure.factions[index];
    expect(nameOf(g)).toBe(NEW);
    for (const row of [g, served(after).powerStructure.factions.find((/** @type {any} */ x) => nameOf(x) === NEW)]) {
      expect(backingArchetypeOf(row), 'powerSupport').toBe('craft');
      expect(ownKindOf(row), 'seatTable').toBe('craft');
    }
  }, HEAVY);

  test('occupier: C dp-thorp-1\'s Occupation Authority renamed: the crisis cast\'s stake and the Power desk\'s decider are the born ones', async () => {
    const { rec, index } = bornWith('dp-thorp-1', 'thorp', /occupation/i);
    expect(index, 'the born town holds an occupier').toBeGreaterThanOrEqual(0);
    const old = nameOf(rec.powerStructure.factions[index]);
    // a stake is addressed by the power's NAME (its `factionId` holds the name), so it is found by the name; its reason is the verdict
    const stakeOf = (/** @type {any} */ s, /** @type {string} */ name) => deriveStakes(s, 'occupied').find((/** @type {any} */ x) => x.factionId === name) ?? null;
    const bornStake = stakeOf(rec, old);
    expect(bornStake, 'the occupier holds a stake').toBeTruthy();
    expect(bornStake?.reason, 'the occupier\'s own reason (not vacuous)').toBe(STAKE_REASONS.gainsOccupier);
    const after = await renamed(rec, index, NEW);
    expect(stakeOf(after, NEW)?.reason, 'crisisCast').toBe(bornStake?.reason);
    expect(stakeOf(after, NEW)?.stake, 'crisisCast').toBe(bornStake?.stake);
    expect(deciderOf(after) === NEW ? old : deciderOf(after), 'powerStrata, the owner\'s').toBe(deciderOf(rec));
    // R3 (the chair, about 19:35 UTC on 2026-11-29, amending 06:17): `kind.dmOccupier` WITHDRAWN: the born shared page states the
    // occupier's nature by its name (governanceAccount.js, case (n)), so the verdict TRAVELS as `kind.occupier`
    const row = after.powerStructure.factions[index];
    expect(row.kind?.occupier, 'the stored verdict').toBe(true);
    expect(row.kind && 'dmOccupier' in row.kind, 'no owner-only twin').toBe(false);
    const srow = served(after).powerStructure.factions.find((/** @type {any} */ x) => nameOf(x) === NEW);
    expect(srow?.kind?.occupier, 'the served kind holds it').toBe(true);
  }, HEAVY);

  test('creditor: C dp-village-39\'s Creditor\'s Representative renamed: the seat circumstances hold outside debt as born', async () => {
    // THE PLANT: the town's own `indebted` stress also holds outside debt (in every born town that holds a creditor, by the
    // measure), so it is taken off: the creditor's name is then the circumstance's only ground, as for a DM-made creditor
    const born = bornWith('dp-village-39', 'village', /creditor/i);
    const index = born.index;
    expect(index, 'the born town holds a creditor').toBeGreaterThanOrEqual(0);
    const notIndebted = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((e) => e?.type !== 'indebted') : v && typeof v === 'object' && /** @type {any} */ (v).type === 'indebted' ? null : v);
    const rec = { ...born.rec, stress: notIndebted(born.rec.stress), stressors: notIndebted(born.rec.stressors), config: { ...born.rec.config, stressTypes: (born.rec.config?.stressTypes || []).filter((/** @type {string} */ t) => t !== 'indebted') } };
    expect(seatCircumstancesOf(rec)).toContain('outside_debt');
    // anchored: the new name alone holds no outside debt
    expect(seatCircumstancesOf({ ...rec, powerStructure: { ...rec.powerStructure, factions: rec.powerStructure.factions.map((/** @type {any} */ f, /** @type {number} */ i) => (i === index ? { ...f, faction: NEW } : f)) } })).not.toContain('outside_debt');
    const after = await renamed(rec, index, NEW);
    expect(seatCircumstancesOf(after), 'the owner\'s').toEqual(seatCircumstancesOf(rec));
    // K3-2 (7) (the chair's ruling of 06:17 UTC): no shared surface prints the creditor's nature (0 lines on every town of C and V
    // holding it), so the verdict is OWNER-ONLY, `kind.dmCreditor`; the served record holds no creditor verdict (the served seat
    // circumstances, printed by no shared line, then read the new name: RE-POINTED from "as born", said in the commit)
    const row = after.powerStructure.factions[index];
    expect(row.kind?.dmCreditor, 'owner-only').toBe(true);
    expect(row.kind && 'creditor' in row.kind, 'never the travelling key').toBe(false);
    const srow = served(after).powerStructure.factions.find((/** @type {any} */ x) => nameOf(x) === NEW);
    expectPresentThenAbsent(JSON.stringify(row.kind), JSON.stringify(srow?.kind ?? {}), 'reditor', 'the served kind');
  }, HEAVY);
});

// ── (h) THE OWNER-ONLY VERDICTS guild AND thievesGuild, under `dmKind` (the chair's rulings K3-2 (5) and (6), 02:16 and 03:00 UTC) ──
// The world pulse's guild read (thievesGuild.js :: isGuildRow) and the NPC reroll's (crimeSignal.js :: crimeHasThievesGuild,
// npcGenerator) read a criminal power's NAME, so a rename changed what the pulse takes the power for and what a reroll's
// secrets say (58 -> 44 | 11 -> 0 by the reroll measure). No reader-surface code reads either verdict, so they are stored
// INSIDE the kind as `dm` keys, `kind.dmGuild` and `kind.dmThievesGuild` (the chair's shape of 03:26 UTC: first written as
// `power.dmKind`, which the shrink-only observed-shape register refuses as a new identity), which the public roads strip
// (tests/security/powerDmKindNeverServed.pglite.test.js).
import { isGuildRow } from '../../src/domain/worldPulse/thievesGuild.js';
import { crimeSignalOf, crimeHasThievesGuild } from '../../src/domain/crimeSignal.js';

describe('(h) the guild verdicts keep through the DM\'s rename, and never reach a public road', () => {
  test('C dp-metropolis-59\'s Thieves\' Guild renamed: the world pulse\'s guild read and the reroll\'s thieves\' guild read are the born ones', async () => {
    const rec = generateSettlementPipeline({ ...birthConfig({ settType: 'metropolis' }), _seatLawVersion: 2 }, null, { seed: 'dp-metropolis-59', customContent: {} }); // its rule belongs to the seat law before the grid's
    const index = (rec.powerStructure?.factions || []).findIndex((/** @type {any} */ f) => /thieves/i.test(nameOf(f) || ''));
    expect(index, 'the born town holds a thieves\' guild').toBeGreaterThanOrEqual(0);
    const crime = (/** @type {any} */ s) => crimeHasThievesGuild(crimeSignalOf({ seats: s.powerStructure.factions, estate: s.institutions || [] }));
    expect(isGuildRow(rec.powerStructure.factions[index])).toBe(true);
    expect(crime(rec)).toBe(true);
    // anchored: the new name alone reads as no guild
    expect(isGuildRow({ ...rec.powerStructure.factions[index], faction: NEW })).toBe(false);
    const store = storeWith(rec); await store.getState().renameFaction(index, NEW);
    const after = store.getState().settlement;
    const row = after.powerStructure.factions[index];
    expect(nameOf(row)).toBe(NEW);
    expect([row.kind?.dmGuild, row.kind?.dmThievesGuild], 'stored inside the kind, as dm keys').toEqual([true, true]);
    expect(isGuildRow(row), 'the world pulse').toBe(true);
    expect(crime(after), 'the reroll').toBe(true);
    // the public road strips it (the full DM share keeps it: the owner-opted DM layer, the chair's ruling (a))
    for (const key of ['"dmGuild":', '"dmThievesGuild":']) expectPresentThenAbsent(JSON.stringify(after), JSON.stringify(served(after)), key, 'the public road');
  }, HEAVY);
});

// ── (i) THE KIND's KEYS (the chair's condition (2) of 03:26 UTC): every key of a stored kind is a NAMED travelling verdict
// (facts/powerKind.js :: TRAVELLING_KIND_KEYS) or begins `dm` (owner-only: the public roads strip it). A new key that is
// neither fails here, so nobody adds a plain key for an owner-only verdict, or a `dm` key for one that must travel.
import { TRAVELLING_KIND_KEYS, GOVERNING_VERDICTS } from '../../src/domain/facts/powerKind.js';

describe('(i) a stored kind holds only named travelling verdicts and dm (owner-only) keys', () => {
  test('every power renamed in every birth of this file: each kind key is listed or begins dm; the owner-only keys never travel', async () => {
    /** @type {string[]} */ const strays = [];
    let kinds = 0;
    // seed-loop: collected — the store's rename is awaited: each seed's checks run in a try and push into `strays`, asserted once after the loop
    for (const { seed, rec } of births) try {
      const store = storeWith(rec);
      for (let i = 0; i < (rec.powerStructure?.factions || []).length; i += 1) await store.getState().renameFaction(i, `The Ashen Compact ${i}`);
      const after = store.getState().settlement;
      for (const f of after.powerStructure.factions || []) {
        if (!f?.kind) continue;
        kinds += 1;
        for (const k of Object.keys(f.kind)) if (!TRAVELLING_KIND_KEYS.includes(k) && !/^dm/.test(k)) strays.push(`${seed}: ${k}`);
      }
      // every dm key the owner's record holds is gone from the served record (the owner's record is the anchor)
      const owner = JSON.stringify(after);
      const dmKeys = [...new Set([...owner.matchAll(/"dm[A-Z][A-Za-z]*":/g)].map((m) => m[0]))];
      expect(dmKeys.length, `${seed}: the owner's record holds dm keys (not vacuous)`).toBeGreaterThan(0);
      for (const key of dmKeys) expectPresentThenAbsent(owner, JSON.stringify(served(after)), key, `${seed}: the served record`);
    } catch (e) { strays.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(strays).toEqual([]);
    expect(kinds, 'the guard read kinds (not vacuous)').toBeGreaterThan(births.length);
  }, HEAVY);
});

// (i3) THE GUARD's REACH (the chair's ruling (2) of 20:40 UTC on 2026-11-29, on READER 124b's plant P2): (i) reads the keys its 18
// births write, so a plain key the writer emits only for a power none of them holds (`kind.occupiedBy`, an occupier's alone)
// passed it and travelled on both public roads. The guard now decides by EVERY key the WRITER can emit: a static listing of
// facts/powerKind.js :: kindFromName (each `kind.<key> =` and each key of the object it starts from); a computed key reds.
import { readFileSync } from 'node:fs';
import { codeOnly } from '../helpers/codeOnlySource.js';

/** The keys kindFromName can write, read off its source. @param {string} source @returns {{ keys: string[], computed: boolean }} */
function writerKeysOf(source) {
  const code = codeOnly(source);
  const at = code.indexOf('export function kindFromName(');
  if (at < 0) return { keys: [], computed: true };
  const end = code.indexOf('\n}', at);
  const body = code.slice(at, end < 0 ? code.length : end);
  const keys = new Set([...body.matchAll(/\bkind\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)].map((m) => m[1]));
  const start = body.indexOf('const kind');
  const decl = start < 0 ? '' : body.slice(start, body.indexOf(';', start));
  for (const m of decl.matchAll(/[{,]\s*([A-Za-z_$][\w$]*)\s*:/g)) keys.add(m[1]);
  // READER 124b's stopper (2): the governing verdicts are written through the ONE list (governingVerdictsOf, spread into `kind`)
  if (/\.\.\.governingVerdictsOf\(at\)/.test(decl)) for (const k of GOVERNING_VERDICTS) keys.add(k);
  return { keys: [...keys].sort(), computed: /\bkind\s*\[/.test(body) };
}
/** The keys governingVerdictsOf computes, read off its source (its `verdicts` literal). @param {string} source @returns {string[]} */
function governingLiteralKeysOf(source) {
  const code = codeOnly(source);
  const at = code.indexOf('function governingVerdictsOf(');
  const lit = at < 0 ? '' : code.slice(code.indexOf('const verdicts', at), code.indexOf('};', code.indexOf('const verdicts', at)));
  return [...lit.matchAll(/^\s*([A-Za-z_$][\w$]*)\s*:/gm)].map((m) => m[1]);
}

describe('(i3) the guard reaches every key the writer can emit', () => {
  const SOURCE = readFileSync(new URL('../../src/domain/facts/powerKind.js', import.meta.url), 'utf8');
  test('each key kindFromName can write is a named travelling key or begins dm; none is computed', () => {
    const { keys, computed } = writerKeysOf(SOURCE);
    expect(keys.length, 'the listing reads the writer (not vacuous)').toBeGreaterThan(10);
    expect(keys, 'the listing holds a governing-only key and an owner-only key (not vacuous)').toEqual(expect.arrayContaining(['ruler', 'dmFace', 'families']));
    expect(computed, 'a computed kind key').toBe(false);
    expect(keys.filter((k) => !TRAVELLING_KIND_KEYS.includes(k) && !/^dm/.test(k))).toEqual([]);
  });
  test('the governing verdicts the writer computes are exactly the ONE list (READER 124b\'s stopper (2))', () => {
    expect(governingLiteralKeysOf(SOURCE)).toEqual([...GOVERNING_VERDICTS]);
    expect(GOVERNING_VERDICTS, 'the list holds the seat\'s form (not vacuous)').toEqual(['ruler', 'body', 'office', 'form']);
  });
  test('the guard can fail: READER 124b\'s plant (a plain key written for occupiers alone) and a computed key are seen', () => {
    const planted = SOURCE.replace('  kind.occupier = OCCUPIER_NAMED.test(named);', "  kind.occupier = OCCUPIER_NAMED.test(named);\n  if (kind.occupier) kind.occupiedBy = 'occupier';");
    expect(planted, 'the plant landed').not.toBe(SOURCE);
    expect(writerKeysOf(planted).keys.filter((k) => !TRAVELLING_KIND_KEYS.includes(k) && !/^dm/.test(k))).toEqual(['occupiedBy']);
    expect(writerKeysOf(SOURCE.replace('  kind.occupier = OCCUPIER_NAMED.test(named);', '  kind.occupier = OCCUPIER_NAMED.test(named);\n  kind[String(named)] = true;')).computed).toBe(true);
  });
});

// (i4) ONE WRITER (READER 124b's stopper (1) on b0df67792; the chair's ruling of 04:50 UTC on 2026-11-30): kind keys were written
// at TWO sites, facts/powerKind.js :: kindFromName and factionRename.js (kind.dmGuild, kind.dmThievesGuild), and (i3) read the
// first alone, so the reader's plant P4 at the second (`if (kind && kind.occupier) kind.occupiedBy = 'occupier'`) passed and
// travelled. Every assignment to a kind key in src (`kind.<key> =`, `.kind.<key> =`, `kind[...] =`) must stand inside the ONE
// declared writer, kindFromName; anywhere else reds.
import { readdirSync, statSync } from 'node:fs';

/** The declared writer(s) of kind keys: file and function. */
const KIND_WRITERS = Object.freeze([{ file: 'src/domain/facts/powerKind.js', fn: 'export function kindFromName(' }]);
/** Every kind-key assignment in a source text, by line, outside the declared writer's body. @param {string} rel @param {string} source */
function strayKindWrites(rel, source) {
  const code = codeOnly(source);
  /** @type {Array<[number, number]>} */ const spans = [];
  for (const w of KIND_WRITERS.filter((x) => x.file === rel)) {
    const at = code.indexOf(w.fn);
    if (at >= 0) spans.push([at, code.indexOf('\n}', at)]);
  }
  /** @type {string[]} */ const out = [];
  for (const m of code.matchAll(/(?<![\w$])kind\s*(?:\.\s*[A-Za-z_$][\w$]*|\[[^\]]*\])\s*(?:[-+*/%&|^]|\?\?|&&|\|\|)?=(?!=)/g)) {
    const i = /** @type {number} */ (m.index);
    if (spans.some(([s, e]) => i > s && i < e)) continue;
    out.push(`${rel}:${code.slice(0, i).split('\n').length}`);
  }
  return out;
}
/** @param {string} dir @param {string[]} [acc] @returns {string[]} */
const sourcesUnder = (dir, acc = []) => {
  for (const e of readdirSync(dir)) { const p = `${dir}/${e}`; if (statSync(p).isDirectory()) sourcesUnder(p, acc); else if (/\.(js|jsx|mjs)$/.test(e)) acc.push(p); }
  return acc;
};

describe('(i4) one writer writes every kind key', () => {
  const ROOT = new URL('../../', import.meta.url).pathname;
  const FILES = sourcesUnder(`${ROOT}src`).map((p) => p.slice(ROOT.length));
  test('no assignment to a kind key in src stands outside facts/powerKind.js :: kindFromName', () => {
    expect(FILES.length, 'the scan reads src (not vacuous)').toBeGreaterThan(500);
    const writer = readFileSync(`${ROOT}src/domain/facts/powerKind.js`, 'utf8');
    expect(strayKindWrites('src/domain/facts/powerKind.js', writer.replace('export function kindFromName(', 'export function notTheWriter(')).length, 'the writer\'s own writes are seen (not vacuous)').toBeGreaterThan(10);
    expect(FILES.flatMap((rel) => strayKindWrites(rel, readFileSync(`${ROOT}${rel}`, 'utf8')))).toEqual([]);
  });
  test('the scan can fail: READER 124b\'s plant P4 in factionRename.js and a computed write are seen', () => {
    const rel = 'src/domain/factionRename.js';
    const SOURCE = readFileSync(`${ROOT}${rel}`, 'utf8');
    const planted = SOURCE.replace('    if (kind) record.kind = kind;', "    if (kind && kind.occupier) kind.occupiedBy = 'occupier';\n    if (kind) record.kind = kind;");
    expect(planted, 'the plant landed').not.toBe(SOURCE);
    expect(strayKindWrites(rel, planted).length).toBeGreaterThan(0);
    expect(strayKindWrites(rel, `${SOURCE}\nconst kind = {}; kind[String(1)] = true;\n`).length).toBeGreaterThan(0);
  });
});

// (i5) THE WRITER's EVERY KIND (READER 124b's read of the cures at 89830a326; the chair's ruling (1) of 06:08 UTC on 2026-11-30):
// (i4) is syntactic, and five other spellings of one plain key passed it and travelled (an object spread over record.kind, an
// alias of `kind`, Object.assign, the writer's own return, a nested verdict in formVerdicts). (i4) stays as the tripwire; this is
// the BEHAVIOURAL guard: (i)'s every-key check over births that together hold one power of EVERY kind the writer tells apart
// (occupier, creditor, craft, guild, thieves' guild, claimant, crown, household), every power renamed through the store, and
// kind.form's keys pinned to its eight named verdicts (seat/formVerdicts.js).
/** The visitor plan's config at a size (docs/chair/2026-11-20/content/kinds/out/k5/plan-visitor.json). @param {string} settType */
const visitorConfig = (settType) => ({ settType, population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
/** One birth per kind the writer tells apart (the smallest the R4 corpus holds; V dp-metropolis-128 was the corpus's one
 * claimant). RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): no metropolis of 0 to 399 of the plan is born with
 * a claimant now, so the claimant's birth is the plan's config with the succession crisis chosen ('VS'): dp-metropolis-3, both lines */
const EVERY_KIND = Object.freeze(/** @type {const} */ ([
  ['C', 'thorp', 'dp-thorp-1', 'occupier'], ['V', 'hamlet', 'dp-hamlet-136', 'creditor'], ['V', 'village', 'dp-village-58', 'craft'],
  ['C', 'hamlet', 'dp-hamlet-54', 'guild'], ['V', 'hamlet', 'dp-hamlet-141', 'thievesGuild'], ['VS', 'metropolis', 'dp-metropolis-3', 'claimant'],
  ['C', 'city', 'dp-city-46', 'crown'], ['C', 'thorp', 'dp-thorp-28', 'household'],
]));
/** @type {Record<string, (k: any) => boolean>} */
const HOLDS_KIND = { occupier: (k) => k.occupier === true, creditor: (k) => k.dmCreditor === true, craft: (k) => k.craftPower === true,
  guild: (k) => k.commerceGuild === true || k.dmGuild === true, thievesGuild: (k) => k.dmThievesGuild === true, claimant: (k) => k.claimant === true,
  crown: (k) => k.form?.crown === true, household: (k) => k.form?.household === true };
const FORM_KEYS = Object.freeze(['crown', 'faith', 'family', 'household', 'order', 'pairs', 'row', 'war']);
// K8-14 (1) (the chair's ruling of 10:49 UTC on 2026-11-30, on READER 124b 2's mutants N_faith and N_pairs): the form's two nested
// objects pinned too, each to its exact key set (faith: law, mandate, rule; pairs: one entry per holder kind, HOLDER_KINDS).
const FAITH_KEYS = Object.freeze(['law', 'mandate', 'rule']);
/** The stray keys inside a stored form's nested objects. @param {any} form @returns {string[]} */
const nestedStraysOf = (form) => {
  const faith = Object.keys(form?.faith || {}).sort(); const pairs = Object.keys(form?.pairs || {}).sort();
  return [
    ...(JSON.stringify(faith) === JSON.stringify(FAITH_KEYS) ? [] : [`form.faith ${faith.join(',')}`]),
    ...(JSON.stringify(pairs) === JSON.stringify([...HOLDER_KINDS].sort()) ? [] : [`form.pairs ${pairs.join(',')}`]),
  ];
};

describe('(i5) the writer\'s every kind: each stored key is a named travelling verdict or a dm key, and the form holds its eight', () => {
  test('one birth per kind, every power renamed: no stray key on the owner\'s record or the served one; kind.form pinned', async () => {
    /** @type {string[]} */ const strays = [];
    /** @type {Set<string>} */ const held = new Set();
    for (const [plan, size, seed, kind] of EVERY_KIND) {
      const rec = generateSettlementPipeline(birthConfig(plan === 'C' ? { settType: size } : { ...visitorConfig(size), ...(plan === 'VS' ? { selectedStresses: ['succession_void'], selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} });
      const store = storeWith(rec);
      for (let i = 0; i < (rec.powerStructure?.factions || []).length; i += 1) await store.getState().renameFaction(i, `The Ashen Compact ${i}`);
      const after = store.getState().settlement;
      for (const [where, s] of [['owner', after], ['served', served(after)]]) {
        for (const f of s.powerStructure?.factions || []) {
          if (!f?.kind || typeof f.kind !== 'object') continue;
          for (const k of Object.keys(f.kind)) if (!TRAVELLING_KIND_KEYS.includes(k) && !/^dm/.test(k)) strays.push(`${plan} ${seed} (${where}): ${k}`);
          if (f.kind.form !== undefined) {
            const keys = Object.keys(f.kind.form || {}).sort();
            if (JSON.stringify(keys) !== JSON.stringify(FORM_KEYS)) strays.push(`${plan} ${seed} (${where}): form ${keys.join(',')}`);
            for (const stray of nestedStraysOf(f.kind.form)) strays.push(`${plan} ${seed} (${where}): ${stray}`); // K8-14 (1)
          }
        }
      }
      if ((after.powerStructure?.factions || []).some((/** @type {any} */ f) => f?.kind && HOLDS_KIND[kind](f.kind))) held.add(kind);
    }
    expect(strays).toEqual([]);
    expect([...held].sort(), 'every kind the writer tells apart is held by a renamed power (not vacuous)').toEqual(EVERY_KIND.map((x) => x[3]).sort());
  }, HEAVY);
});

// ── (j) THE CRISIS FACE NEVER SERVES THE BORN NAME (the chair's ruling K3-2 (7), 04:18 UTC, as ruled again at 05:34 UTC on
// 2026-11-29, on K3-2-7-MEASURE.md): the face's POSITIONS in the faces table are keyed by power names ([6,8,22] is Quarantine
// Council's alone), so a served `kind.face` gave a renamed stress power's born name away. The positions are stored as
// `kind.dmFace`, OWNER-ONLY (the mint, the cast's faces, the leaderless line and its pointer read them on the owner's record).
// The SHARED page then prints no leaderless line under a renamed stress power (the chair: the surveyor knows what is not
// hidden; how a body runs itself inside is the DM's knowledge). A kind holding a bare `face` is not a shape the product reads.
import { leaderlessLineOf, faceRowsOfName } from '../../src/domain/people/stressPowerFaces.js';

describe('(j) a renamed stress power\'s served kind holds no position of the faces table', () => {
  // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): was dp-village-5; the one C village of 0 to 199 whose Quarantine Council stands
  test('C dp-village-111\'s Quarantine Council renamed: the owner keeps the positions under dmFace and its line; the served kind holds none, the shared page no line', async () => {
    const rec = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'dp-village-111', customContent: {} });
    const index = (rec.powerStructure?.factions || []).findIndex((/** @type {any} */ f) => nameOf(f) === 'Quarantine Council');
    expect(index, 'the born town holds the Quarantine Council').toBeGreaterThanOrEqual(0);
    const bornLine = leaderlessLineOf(rec, 'Quarantine Council');
    expect(bornLine, 'the born page\'s leaderless line (not vacuous)').toBe('It has no one head: the households of each street keep the quarantine among themselves.');
    const store = storeWith(rec); await store.getState().renameFaction(index, NEW);
    const after = store.getState().settlement;
    const row = after.powerStructure.factions[index];
    expect(nameOf(row)).toBe(NEW);
    // the owner's record: the positions, owner-only; the face's row and the line are the born ones
    expect(row.kind?.dmFace, 'the positions under dmFace').toEqual([...faceRowsOfName('Quarantine Council')]);
    expect(row.kind && 'face' in row.kind, 'no travelling positions').toBe(false);
    expect(stressPowerRowOf(after, row)?.power, 'the owner\'s face row').toBe('Quarantine Council');
    expect(leaderlessLineOf(after, NEW), 'the owner\'s page\'s leaderless line').toBe(bornLine);
    // the served record: no position at any key, no line
    const srow = served(after).powerStructure.factions.find((/** @type {any} */ x) => nameOf(x) === NEW);
    expect(srow?.kind, 'the travelling kind is served').toBeTruthy();
    expect(Object.keys(srow.kind).filter((k) => !TRAVELLING_KIND_KEYS.includes(k)), 'only travelling keys served').toEqual([]);
    expect(Object.values(srow.kind).some((v) => Array.isArray(v) && v.some((x) => typeof x === 'number')), 'no array of positions served').toBe(false);
    expect(stressPowerRowOf(served(after), srow), 'the served record answers no face row').toBe(null);
    expect(leaderlessLineOf(served(after), NEW), 'the shared page prints no leaderless line').toBe('');
  }, HEAVY);

  test('THE PLANT: a kind holding a bare `face` is not read (the positions are read from dmFace alone)', async () => {
    const rec = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'dp-village-111', customContent: {} });
    const index = (rec.powerStructure?.factions || []).findIndex((/** @type {any} */ f) => nameOf(f) === 'Quarantine Council');
    const store = storeWith(rec); await store.getState().renameFaction(index, NEW);
    const after = clone(store.getState().settlement);
    const row = after.powerStructure.factions[index];
    expect(stressPowerRowOf(after, row)?.power).toBe('Quarantine Council');
    row.kind.face = [...faceRowsOfName('Quarantine Council')]; delete row.kind.dmFace;
    expect(stressPowerRowOf(after, row), 'a bare face answers nothing').toBe(null);
    expect(leaderlessLineOf(after, NEW)).toBe('');
  }, HEAVY);
});

// ── (k) A STORED ARCHETYPE THAT WOULD SAY "criminal" IS OWNER-ONLY (the chair's ruling K3-2 (7), 04:18 UTC): where the category
// does not decide the archetype and the old name reads as criminal, the writer stores `kind.dmArchetype`, never
// `kind.archetype` (0 | 0 such powers in the measure's corpora: THE PLANT is a criminal name under an unmapped category).
describe('(k) a criminal archetype the category does not say is stored owner-only', () => {
  test('a planted "Smugglers\' Ring" of an unmapped category renamed: the owner reads criminal; the served kind holds no archetype', async () => {
    const born = births.find(({ rec }) => (rec.powerStructure?.factions || []).length >= 2)?.rec;
    expect(born, 'a birth with two powers').toBeTruthy();
    const rec = clone(born);
    const index = rec.powerStructure.factions.findIndex((/** @type {any} */ f) => f.isGoverning !== true);
    rec.powerStructure.factions[index] = { ...rec.powerStructure.factions[index], faction: 'The Smugglers\' Ring', category: 'brotherhood' };
    delete rec.powerStructure.factions[index].name;
    const planted = rec.powerStructure.factions[index];
    expect(categoryArchetypeOf(planted), 'the category does not decide').toBe(null);
    expect(factionArchetype(planted), 'the old name reads as criminal').toBe('criminal');
    const store = storeWith(rec); await store.getState().renameFaction(index, NEW);
    const after = store.getState().settlement;
    const row = after.powerStructure.factions[index];
    expect(row.kind?.dmArchetype, 'owner-only').toBe('criminal');
    expect(row.kind && 'archetype' in row.kind, 'never the travelling key').toBe(false);
    expect(factionArchetype(row), 'the owner\'s archetype is the born one').toBe('criminal');
    const srow = served(after).powerStructure.factions.find((/** @type {any} */ x) => nameOf(x) === NEW);
    expectPresentThenAbsent(JSON.stringify(row.kind), JSON.stringify(srow.kind || {}), 'criminal', 'the served kind');
  }, HEAVY);

  test('a non-criminal stored archetype still travels (C dp-village-90\'s Elected Reeve: "government", the label the page prints)', async () => {
    const rec = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'dp-village-90', customContent: {} });
    const g = governingFactionOf(rec);
    expect(nameOf(g)).toBe('Elected Reeve');
    const after = await renameGoverning(storeWith(rec), NEW);
    const srow = governingFactionOf(served(after));
    expect(srow?.kind?.archetype).toBe('government');
    expect(factionArchetype(srow)).toBe(factionArchetype(g));
  }, HEAVY);
});
import { categoryArchetypeOf } from '../../src/domain/factionArchetypes.js';

describe('(i2) the kind\'s travelling keys after K3-2 (7)', () => {
  test('`face` (positions) does not travel; the travelling keys are the named list', () => {
    // creditor left (06:17 UTC); occupier came back and commerceGuild and estate came (R1, R3, about 19:35 UTC); form and sovereign came (R2, 20:17 UTC); claimant came (R6, 20:40 UTC)
    expect([...TRAVELLING_KIND_KEYS].sort()).toEqual(['archetype', 'body', 'claimant', 'commerceGuild', 'craftPower', 'estate', 'families', 'form', 'occupier', 'office', 'ruler', 'sovereign']);
  });
});

// ── (l) THE GOVERNING-ONLY VERDICTS (the chair's ruling K3-2 (7), 06:21 UTC on 2026-11-29): `ruler`, `body` and `office` are read
// on the GOVERNING row alone (rulerKindOf, rulingBodyOf, officesOf), so the writer stores them on the governing power alone: on any
// other power they were a value no reader reads, served as a label no page states (a renamed church's "priest", a renamed
// occupier's "occupier", a Feudal Stewardship's office).
describe('(l) ruler, body and office are stored on the governing power alone', () => {
  test('every power renamed in every birth of this file: the governing power\'s kind holds them; no other power\'s does, owner\'s or served', async () => {
    /** @type {string[]} */ const strays = [];
    let governing = 0;
    for (const { seed, rec } of births) {
      const store = storeWith(rec);
      for (let i = 0; i < (rec.powerStructure?.factions || []).length; i += 1) await store.getState().renameFaction(i, `The Ashen Compact ${i}`);
      const after = store.getState().settlement;
      const g = governingFactionOf(after);
      for (const s of [after, served(after)]) {
        for (const f of s.powerStructure?.factions || []) {
          if (!f?.kind) continue;
          const held = ['ruler', 'body', 'office'].filter((k) => k in f.kind);
          if (nameOf(f) === nameOf(g)) { governing += 1; if (!held.includes('ruler')) strays.push(`${seed}: the governing power holds no ruler`); } else if (held.length) strays.push(`${seed}: ${nameOf(f)} holds ${held.join(', ')}`);
        }
      }
    }
    expect(strays).toEqual([]);
    expect(governing, 'the governing kinds read (not vacuous)').toBeGreaterThanOrEqual(births.length);
  }, HEAVY);
});

// ── (m) THE UNSEATED HOUSE (the chair's ruling K3-2 (7), 06:28 UTC on 2026-11-29): a coup that demotes the incumbent builds the
// house's NEW row from the old governing row's own fields, so it copied the kind WHOLE: `ruler`, `body` and `office` stood on a
// row that no longer governs (read by no reader, served). Predates the governing-only writer (identical on 88d1f69b3). The house
// keeps what a non-governing power holds: its identity verdicts and its dm keys.
import { DEPOSED_MODIFIER } from '../../src/domain/rulingPower.js';

describe('(m) a renamed governing power unseated by a coup serves no governing verdict (ruler, body, office, form)', () => {
  test('every birth of this file whose renamed seat falls to a coup that demotes it: the unseated house\'s kind', async () => {
    /** @type {string[]} */ const strays = [];
    let unseated = 0;
    for (const { seed, rec } of births) {
      const after = clone(await renameGoverning(storeWith(rec), NEW));
      const g = governingFactionOf(after);
      const rival = (after.powerStructure.factions || []).find((/** @type {any} */ f) => f && f !== g && !f.hidden && factionArchetype(f) !== factionArchetype(g));
      if (!rival) continue;
      const co = transferRulingPower(after, nameOf(rival), { cause: 'coup', demoteIncumbent: true });
      if (co.error) continue;
      const house = (co.settlement.powerStructure.factions || []).find((/** @type {any} */ f) => (f?.modifiers || []).includes(DEPOSED_MODIFIER));
      if (!house?.kind) continue;
      unseated += 1;
      for (const [where, row] of [['owner', house], ['served', served(co.settlement).powerStructure.factions.find((/** @type {any} */ f) => nameOf(f) === nameOf(house) && f.isGoverning !== true)]]) {
        // READER 124b's stopper (2) (the chair's ruling of 04:50 UTC on 2026-11-30): the WHOLE list, kind.form included
        const held = GOVERNING_VERDICTS.filter((k) => row?.kind && k in row.kind);
        if (held.length) strays.push(`${seed} (${where}): ${held.join(', ')}`);
      }
      if (typeof house.kind.families !== 'boolean') strays.push(`${seed}: the house lost its families verdict`);
      if (house.kind.dmFace === undefined) strays.push(`${seed}: the house lost its dm keys`);
    }
    expect(strays).toEqual([]);
    expect(unseated, 'the arm met unseated houses (not vacuous)').toBeGreaterThan(0);
  }, HEAVY);
});

// ── (n) EVERY POWER RENAMED (READER 124b's stopper; the chair's rulings R1 and R3, about 19:35 UTC on 2026-11-29): three readers
// decided from a power's NAME and moved owner and shared lines when a NON-governing power was renamed:
//   - display/governanceAccount.js: the occupier's line (`e.name === 'Occupation Authority'`): "is at odds with" became "takes
//     the hall's orders no longer" (C dp-thorp-1, -81, -87, dp-hamlet-12);
//   - facts/guild.js :: guildOf: the guild presence off the powers' names (C dp-hamlet-54, dp-village-8: the town lost its guild);
//   - summary/settlementQuickGuide.js :: powersNamed: the guild clause (V dp-town-49: its only guild power is Suppressed, so
//     "under the temple"; renamed, "under temple and guild").
// Each now reads the power's STORED kind (`occupier`, `commerceGuild`, `estate`), which travels: the shared page states them.
import { governanceAccountOf } from '../../src/domain/display/governanceAccount.js';
import { guildOf } from '../../src/domain/facts/guild.js';
import { composeSettlementQuickGuide } from '../../src/domain/summary/settlementQuickGuide.js';

/** The DM's rename of EVERY power, by the store's own action. @param {any} rec */
const renameEvery = async (rec) => {
  const store = storeWith(rec);
  for (let i = 0; i < (rec.powerStructure?.factions || []).length; i += 1) await store.getState().renameFaction(i, `The Ashen Compact ${i}`);
  return store.getState().settlement;
};
/** How often each phrase stands in a text. @param {unknown} v @param {string[]} phrases */
const counts = (v, phrases) => { const t = JSON.stringify(v); return phrases.map((p) => t.split(p).length - 1); };

describe('(n) every power renamed: the occupier\'s line, the guild presence and the quick guide\'s guild clause are the born ones', () => {
  const ACCOUNT = ['at odds with', "the hall's orders", 'until the occupiers have approved it'];
  test('the governance account: the occupier stays at odds with the hall (C dp-thorp-1, -81, -87, dp-hamlet-12)', async () => {
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — the store's rename is awaited: each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const [seed, size] of [['dp-thorp-1', 'thorp'], ['dp-thorp-81', 'thorp'], ['dp-thorp-87', 'thorp'], ['dp-hamlet-12', 'hamlet']]) try {
      const rec = generateSettlementPipeline(birthConfig({ settType: size }), null, { seed, customContent: {} });
      const born = counts(governanceAccountOf(rec), ACCOUNT);
      expect(born[0], `${seed}: the born account sets the occupier at odds with the hall (not vacuous)`).toBeGreaterThan(0);
      const after = await renameEvery(rec);
      expect(counts(governanceAccountOf(after), ACCOUNT), `${seed}: the owner's`).toEqual(born);
      expect(counts(governanceAccountOf(served(after)), ACCOUNT), `${seed}: the served`).toEqual(counts(governanceAccountOf(served(rec)), ACCOUNT));
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures).toEqual([]);
  }, HEAVY);

  test('the guild presence: the town keeps its guild (C dp-hamlet-54, dp-village-8)', async () => {
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — the store's rename is awaited: each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const [seed, size] of [['dp-hamlet-54', 'hamlet'], ['dp-village-8', 'village']]) try {
      const rec = generateSettlementPipeline(birthConfig({ settType: size }), null, { seed, customContent: {} });
      expect(guildOf(rec), `${seed}: the born town holds a guild (not vacuous)`).toBe(true);
      const after = await renameEvery(rec);
      expect(guildOf(after), `${seed}: the owner's`).toBe(true);
      expect(guildOf(served(after)), `${seed}: the served`).toBe(guildOf(served(rec)));
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures).toEqual([]);
  }, HEAVY);

  test('the quick guide\'s guild clause: a Suppressed guild power still strikes "guild" (V dp-town-49)', async () => {
    const config = { settType: 'town', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true };
    const rec = generateSettlementPipeline(birthConfig(config), null, { seed: 'dp-town-49', customContent: {} });
    const CLAUSE = ['under temple and guild', 'under the temple', 'run by guild and estate', 'run by its estates'];
    const born = counts(composeSettlementQuickGuide(rec), CLAUSE);
    expect(born[1], 'the born guide strikes the guild (not vacuous)').toBeGreaterThan(0);
    const after = await renameEvery(rec);
    expect(counts(composeSettlementQuickGuide(after), CLAUSE), 'the owner\'s').toEqual(born);
    expect(counts(composeSettlementQuickGuide(served(after)), CLAUSE), 'the served').toEqual(counts(composeSettlementQuickGuide(served(rec)), CLAUSE));
  }, HEAVY);
});

// (o) R2 (the chair, 19:31 UTC on 2026-11-29; the sweep): display/guardLineUnderTheLaw.js :: familiesHeldOf read every power's
// CURRENT name before its stored kind (`NOBLE_NAMES.has(name)`, then `FAMILIES_NAMED` over the names and the prose that
// carries them), so a power the DM renamed TO a families' name made the town's families its own. A renamed power answers by
// its stored `kind.families` alone; its new name is read nowhere in the test.
describe('(o) a power renamed to a families\' name keeps the families verdict its old name read', () => {
  test('a birth that holds no families, every power renamed to a noble name: the guard line is the born one, owner\'s and served', async () => {
    const pick = births.find(({ rec }) => guardLineUnderTheLaw(FAMILIES_LINE, rec) !== FAMILIES_LINE);
    expect(pick, 'a birth of this file holds no families (not vacuous)').toBeTruthy();
    const rec = /** @type {{ seed: string, rec: any }} */ (pick).rec;
    const store = storeWith(rec);
    const NOBLE = ['Noble Houses', 'The Old Families', 'Landed Gentry', 'The Elders of the Vale'];
    for (let i = 0; i < (rec.powerStructure?.factions || []).length; i += 1) await store.getState().renameFaction(i, `${NOBLE[i % NOBLE.length]}${i >= NOBLE.length ? ` ${i}` : ''}`);
    const after = store.getState().settlement;
    expect(nameOf(after.powerStructure.factions[0]), 'the rename landed (not vacuous)').toBe('Noble Houses');
    expect(guardLineUnderTheLaw(FAMILIES_LINE, after), 'the owner\'s').toBe(guardLineUnderTheLaw(FAMILIES_LINE, rec));
    expect(guardLineUnderTheLaw(FAMILIES_LINE, served(after)), 'the served').toBe(guardLineUnderTheLaw(FAMILIES_LINE, served(rec)));
  }, HEAVY);
});

// (p) R2 (the chair's ruling (1), 20:17 UTC on 2026-11-29: `kind.form`): seat/holderOfSeat.js :: holderOf read the seat's FORM
// (the governing power's name) as a key of the seat table: `formKindOf(form)` for the office's kind, and APPOINTED_SEAT_FORMS
// for R5 (a seat sent by another). Renamed, a Feudal Stewardship read as no form: its office kind fell to the power's own
// (noble -> government) and its rule from R5 to R4 (every Feudal Stewardship town, owner's and served). The governing power's
// stored `kind.form` ({ row, family }: classes, never the name) answers first; it travels.
import { holderOf } from '../../src/domain/seat/holderOfSeat.js';

describe('(p) the seat\'s form keeps through the DM\'s rename of the governing power', () => {
  test('C dp-thorp-21\'s Feudal Stewardship renamed: the seat holder\'s rule and office kind are the born ones, owner\'s and served', async () => {
    const rec = generateSettlementPipeline(birthConfig({ settType: 'thorp' }), null, { seed: 'dp-thorp-21', customContent: {} });
    expect(nameOf(governingFactionOf(rec)), 'the born seat is a Feudal Stewardship (not vacuous)').toBe('Feudal Stewardship');
    const seat = (/** @type {any} */ s, /** @type {'owner'|'reader'} */ audience) => { const h = holderOf(s, { audience }); return [h.rule, h.kind]; };
    expect(seat(rec, 'owner'), 'the born holding (not vacuous)').toEqual(['R5', 'noble']);
    const after = await renameEvery(rec);
    expect(seat(after, 'owner'), 'the owner\'s').toEqual(seat(rec, 'owner'));
    expect(seat(after, 'reader'), 'the reader\'s').toEqual(seat(rec, 'reader'));
    expect(seat(served(after), 'reader'), 'the served').toEqual(seat(served(rec), 'reader'));
  }, HEAVY);
});

// (q) R5 (READER 124b's list; the chair's rulings of 20:12 and 20:35 UTC on 2026-11-29): rulingPower.js :: keepsForm read the
// incumbent's NAME as the seat table's form key (`pairLicense(contestKindOf(winner), fromGovernment)`), at the world pulse's
// coup, after a rename can exist: a renamed seat was never kept (C: born keeps the form on 381 of 647 coup towns, renamed on 0).
// The governing row's stored `kind.form.pairs` (the pair for each holder kind, as classes) answers first.

describe('(q) the coup keeps the seat\'s form through the DM\'s rename', () => {
  test('a birth whose born coup keeps the form, every power renamed: the world pulse\'s coup keeps it too', async () => {
    /** @param {any} s */
    const coup = (s) => {
      const g = governingFactionOf(s);
      const rival = (s.powerStructure?.factions || []).filter((/** @type {any} */ f) => f !== g && f?.isGoverning !== true && !f?.hidden)
        .sort((/** @type {any} */ a, /** @type {any} */ b) => Number(b.power) - Number(a.power))[0];
      if (!rival || !g) return null;
      const handed = clone(s);
      const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
      return co.error ? null : nameOf(governingFactionOf(co.settlement)) === nameOf(g);
    };
    const pick = births.find(({ rec }) => coup(rec) === true);
    expect(pick, 'a birth of this file whose born coup keeps the form (not vacuous)').toBeTruthy();
    const after = await renameEvery(/** @type {{ seed: string, rec: any }} */ (pick).rec);
    expect(coup(after), `${/** @type {{ seed: string }} */ (pick).seed}: the renamed seat is kept`).toBe(true);
  }, HEAVY);
});

// (r) R2 (the chair's ruling of 20:35 UTC on 2026-11-29: kind.form's `crown`): seat/holderOfSeat.js :: isCrownedForm read the
// seat's form by name ("Royal Authority", the sovereign's own seat), so a renamed crown taken in a kept coup was no crown: its
// taker's keeper could hold it. The stored `kind.form.crown` answers the form's half first (the size's crown word is read as before).
import { contestKindOf } from '../../src/domain/seat/seatTable.js';

describe('(r) a crown keeps its crown through the DM\'s rename', () => {
  test('C dp-city-45\'s Royal Authority, every power renamed, taken by a merchant on trade wealth: the person rule is the crown\'s', async () => {
    const rec = generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed: 'dp-city-45', customContent: {} });
    expect(nameOf(governingFactionOf(rec)), 'the born seat is the crown (not vacuous)').toBe('Royal Authority');
    /** @param {any} s */
    const takenRule = (s) => {
      const g = governingFactionOf(s);
      const merchant = (s.powerStructure.factions || []).find((/** @type {any} */ f) => f !== g && !f.hidden && contestKindOf(f) === 'merchant');
      if (!merchant) return 'no merchant';
      const co = transferRulingPower(clone(s), nameOf(merchant), { cause: 'coup', seatCircumstances: () => ['trade_wealth'] });
      if (co.error) return co.error;
      return [nameOf(governingFactionOf(co.settlement)) === nameOf(g), holderOf(co.settlement, { audience: 'owner' }).personRule];
    };
    expect(takenRule(rec), 'the born crown is kept and read as a crown (not vacuous)').toEqual([true, 'crown']);
    const after = await renameEvery(rec);
    expect(takenRule(after), 'the owner\'s').toEqual(takenRule(rec));
    expect(takenRule(served(after)), 'the served').toEqual(takenRule(served(rec)));
  }, HEAVY);
});

// (s) R2 (the chair's ruling of 20:35 UTC on 2026-11-29: kind.form's `household`): people/cardPowers.js :: caretakerFormOf read
// the governing power's NAME (`government === 'Household Council'`) for the eldest keeper's caretaker word, so a renamed
// Household Council's keeper turned from "Acting Household Elder" to "Acting Elder". The stored `kind.form.household` answers first.
import { keeperFormOf } from '../../src/domain/people/seatKeeper.js';

describe('(s) the household\'s keeper keeps the household\'s word through the DM\'s rename', () => {
  test('a Household Council standing empty whose keeper is the eldest: the "Acting Household Elder", owner\'s and served', async () => {
    // hh-thorp-38: the one empty Household Council of 3,000 probed small births whose keeper's word is the eldest's honorific
    // (V dp-village-10's keeper holds "Household Elder" as its own office, so it never reads the name)
    const rec = generateSettlementPipeline(birthConfig({ settType: 'thorp' }), null, { seed: 'hh-thorp-38', customContent: {} });
    expect(keeperFormOf(rec), 'the born keeper (not vacuous)').toBe('Acting Household Elder');
    const after = await renameEvery(rec);
    expect(keeperFormOf(after), 'the owner\'s').toBe(keeperFormOf(rec));
    expect(keeperFormOf(served(after)), 'the served').toBe(keeperFormOf(served(rec)));
  }, HEAVY);
});

// (t) R8 (READER 124b's final; the chair's ruling (3) of 20:17 and of 20:35 UTC on 2026-11-29): causalState.js :: deriveLawOrder
// read the government LABEL by LAWFUL_ / ANARCHIC_GOVERNMENT_PATTERN (+8 / -8), at view and at the pulse: a rename moved a
// simulation number (V dp-metropolis-74's order Surplus -> Adequate). The governing row's stored `kind.form.order` answers first.
import { deriveSystemVariable } from '../../src/domain/causalState.js';

describe('(t) law and order keeps through the DM\'s rename', () => {
  test('V dp-town-48, whose government lifts law and order, every power renamed: the score is the born one, owner\'s and served', async () => {
    const config = { settType: 'town', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true };
    const rec = generateSettlementPipeline(birthConfig(config), null, { seed: 'dp-town-48', customContent: {} });
    /** @param {any} s */
    const order = (s) => deriveSystemVariable('law_order', s);
    expect(JSON.stringify(order(rec)?.contributors), 'the born government moves law and order (not vacuous)').toContain('powerStructure.government');
    const after = await renameEvery(rec);
    expect(order(after)?.score, 'the owner\'s').toBe(order(rec)?.score);
    expect(order(served(after))?.score, 'the served').toBe(order(served(rec))?.score);
  }, HEAVY);
});

// (u) the chair's ruling (3) of 20:35 UTC on 2026-11-29 (a rename may not move a simulation number; not A5):
// worldPulse/militaryStrength.js read the government LABEL by MARTIAL_ / PACIFIST_GOVERNMENT_PATTERN (war will +14 / -10). The
// governing row's stored `kind.form.war` answers first.
import { deriveMilitaryCapacity } from '../../src/domain/worldPulse/militaryStrength.js';

describe('(u) war will keeps through the DM\'s rename', () => {
  test('V dp-town-48, whose government is built for war, every power renamed: the war will is the born one, owner\'s and served', async () => {
    const config = { settType: 'town', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true };
    const rec = generateSettlementPipeline(birthConfig(config), null, { seed: 'dp-town-48', customContent: {} });
    /** @param {any} s */
    const will = (s) => /** @type {any} */ (deriveMilitaryCapacity(s))?.facets?.will;
    expect(JSON.stringify(deriveMilitaryCapacity(rec)), 'the born government moves war will (not vacuous)').toContain('powerStructure.government');
    const after = await renameEvery(rec);
    expect(will(after), 'the owner\'s').toBe(will(rec));
    expect(will(served(after)), 'the served').toBe(will(served(rec)));
  }, HEAVY);
});

// (v) the chair's rulings (3) of 20:35 and (1) of 20:41 UTC on 2026-11-29 (kind.form.faith): the religion modules read the
// government LABEL by their own regex tables (religionState.js :: mandateGovWeight and mandateAlignmentFit; religionLegitimacy.js
// :: governmentLawAffinity and governmentLawFit; religiousContest.js's sites), so a renamed Feudal Stewardship lost its royal
// mandate: the divine mandate's status, a simulation term, went away. The stored `kind.form.faith` answers first.
import { divineMandateStatus } from '../../src/domain/worldPulse/religionState.js';

describe('(v) the government\'s faith keeps through the DM\'s rename', () => {
  test('C dp-thorp-21\'s Feudal Stewardship (a royal mandate), every power renamed: the divine mandate\'s status is the born one', async () => {
    const rec = generateSettlementPipeline(birthConfig({ settType: 'thorp' }), null, { seed: 'dp-thorp-21', customContent: {} });
    // the world pulse projects `config.faithProfile` at a tick (religionState.js :: projectReligionStateOntoSettlement); a birth
    // holds none, so the test hands the two fields the status reads, the same on the born and the renamed town
    /** @param {any} s */
    const ticked = (s) => ({ ...s, config: { ...s.config, faithProfile: { patronSecurity: 0.9, contested: false } } });
    expect(divineMandateStatus(ticked(rec)), 'the born seat holds a divine mandate (not vacuous)').not.toBeNull();
    const after = await renameEvery(rec);
    expect(divineMandateStatus(ticked(after)), 'the owner\'s').toEqual(divineMandateStatus(ticked(rec)));
    expect(divineMandateStatus(ticked(served(after))), 'the served').toEqual(divineMandateStatus(ticked(served(rec))));
  }, HEAVY);
});

// (w) R2 (the chair's ruling (2) of 20:17 UTC on 2026-11-29: `kind.sovereign`, per power): facts/sovereign.js :: sovereignOf
// read SOVEREIGN_WORDS over the government label, the governing name and EVERY power's name, so a renamed power took the
// town's overlord with it (C dp-city-54's Merchant Guild Council: true -> false). Each renamed power answers by its stored
// `kind.sovereign` (the old name's verdict, which travels); its new name is read nowhere in the fact.
import { sovereignOf } from '../../src/domain/facts/sovereign.js';

describe('(w) the town\'s sovereign keeps through the DM\'s rename', () => {
  test('C dp-city-54, every power renamed: the sovereign fact is the born one, owner\'s and served', async () => {
    const rec = generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed: 'dp-city-54', customContent: {} });
    expect(sovereignOf(rec), 'the born town answers to a sovereign (not vacuous)').toBe(true);
    const after = await renameEvery(rec);
    expect(sovereignOf(after), 'the owner\'s').toBe(sovereignOf(rec));
    expect(sovereignOf(served(after)), 'the served').toBe(sovereignOf(served(rec)));
  }, HEAVY);
});

// (x) R6 (READER 124b's list; the chair's ruling of 20:40 UTC on 2026-11-29: `kind.claimant`, travelling): dossier/powerStrata.js
// found a vacant seat's claimants by `/claimant/i` on each power's NAME, so renamed claimants vanished from the governance
// account ("The Senior Line and the Reform Line contend for it.", V dp-metropolis-128 then).
// RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): read on V dp-metropolis-3 with the succession crisis chosen, whose
// account says the same sentence; no metropolis of the plan is born with a claimant unasked.
// Each power's stored `kind.claimant` answers first.
describe('(x) a vacant seat\'s claimants keep through the DM\'s rename', () => {
  test('V dp-metropolis-3 (the succession crisis chosen), every power renamed: the claimants still contend for the seat, owner\'s and served', async () => {
    const config = { settType: 'metropolis', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true };
    const rec = generateSettlementPipeline(birthConfig({ ...config, selectedStresses: ['succession_void'], selectedStressesRandom: false }), null, { seed: 'dp-metropolis-3', customContent: {} });
    const CONTEND = ['contend for it', 'contends for it'];
    const born = counts(governanceAccountOf(rec), CONTEND);
    expect(born[0] + born[1], 'the born account names the claimants (not vacuous)').toBeGreaterThan(0);
    const after = await renameEvery(rec);
    expect(counts(governanceAccountOf(after), CONTEND), 'the owner\'s').toEqual(born);
    expect(counts(governanceAccountOf(served(after)), CONTEND), 'the served').toEqual(counts(governanceAccountOf(served(rec)), CONTEND));
  }, HEAVY);
});

// (y) R2, THE REGEN (the chair's ruling (4) of 20:17 UTC on 2026-11-29: route the regen's readers an existing key or kind.form
// answers): the NPC regen re-runs the cast on the saved record. representatives.js :: dualHatHouseOf read APPOINTED_GOVERNMENTS
// over the governing NAME (a seat sent by another has no dual-hat house), and rareSecrets.js read `lordly` off the government
// LABEL. A renamed seat answers by its stored kind.form.family and kind.ruler.
import { dualHatHouseOf } from '../../src/generators/people/representatives.js';
import { lordlyOf } from '../../src/generators/people/rareSecrets.js';

describe('(y) the regen\'s seat readers keep through the DM\'s rename', () => {
  test('C dp-thorp-21\'s Feudal Stewardship renamed: no dual-hat house (an appointed seat), and the place is still lordly', async () => {
    const rec = generateSettlementPipeline(birthConfig({ settType: 'thorp' }), null, { seed: 'dp-thorp-21', customContent: {} });
    expect(dualHatHouseOf(rec.institutions, governingFactionOf(rec)), 'the born appointed seat has no dual-hat house').toBeNull();
    expect(lordlyOf(rec), 'the born place is lordly (not vacuous)').toBe(true);
    const after = await renameEvery(rec);
    expect(dualHatHouseOf(after.institutions, governingFactionOf(after)), 'the dual hat').toBeNull();
    expect(lordlyOf(after), 'lordly').toBe(true);
  }, HEAVY);
});

// (z) THE COUP ARM (the chair's conditions of 20:41 and 22:39 UTC on 2026-11-29): after a coup, the transfer's own sentences name
// the seat's form ("Newcomers' Settlement is the power behind the elder council."), and seat/holderOfSeat.js :: transferTakerOf
// (R1) matches them against the seat's CURRENT name. The rename's cascade left that wording, so a renamed re-formed seat lost
// its taker ("Seat held by Newcomers' Settlement" gone). ONE formatter now renders the {form} slot for the coup's writer, R1's
// matcher and the cascade's rewrite of the transfer's wordings (a table form in today's lower case; an owner's name with its
// capitals). Transfer takers are matched by wording until W-10's ids.
describe('(z) a coup\'s taker keeps the seat through the DM\'s renames of the re-formed seat', () => {
  test('C dp-hamlet-122: coup, then the seat renamed twice by the store: R1\'s taker is the coup-only town\'s', async () => {
    const rec = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-122', customContent: {} });
    const g = governingFactionOf(rec);
    const rival = (rec.powerStructure.factions || []).filter((/** @type {any} */ f) => f !== g && !f.hidden).sort((/** @type {any} */ a, /** @type {any} */ b) => Number(b.power) - Number(a.power))[0];
    const handed = clone(rec);
    const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
    expect(co.error, 'the coup lands').toBeNull();
    /** @param {any} s */
    const held = (s) => { const h = holderOf(s, { audience: 'owner' }); return [h.rule, h.holderName]; };
    const coupOnly = held(co.settlement);
    expect(coupOnly, 'the coup-only seat is held by its taker (not vacuous)').toEqual(['R1', nameOf(rival)]);
    const store = storeWith(co.settlement);
    for (const to of ['The Quiet Lantern', 'The Grey Lantern']) {
      const s = store.getState().settlement;
      await store.getState().renameFaction((s.powerStructure.factions || []).indexOf(governingFactionOf(s)), to);
      expect(held(store.getState().settlement), `renamed ${to}: the owner's`).toEqual(coupOnly);
      expect(held(served(store.getState().settlement)), `renamed ${to}: the served`).toEqual(held(served(co.settlement)));
    }
  }, HEAVY);
});

// ── (z2) A TIE AMONG POWERS BREAKS ON BORN POSITION, NEVER ON THE NAME (READER 124b's STOPPER 2; the chair's ruling of 05:23 UTC on
// 2026-11-30): traditionDescription.js :: powerFor and holderOfSeat.js :: holderOf's R3 broke an equal-power tie BY NAME, so a
// rename that flips the alphabetical order moved the pick (C dp-city-126: a coup's +6 makes 24 vs 18 + 6, and "in the keeping of
// the Merchant Guild Council" became "in the keeping of the Garnet Accord", owner's and shared). No power stores an id; its BORN
// POSITION in the roster is the key a rename (in place), a coup (rows mapped in place, a demoted house appended) and the pulse
// (rows mapped, a new power appended) keep, in relative order. Each plant: a rename that flips the alphabetical order of the tied
// powers must not move the pick.
import { describeTraditions } from '../../src/domain/traditions/traditionDescription.js';
import { descriptionSetOf } from '../../src/domain/traditions/shownTraditions.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';

/** The world pulse's coup (applyWorldPulse's options) by the strongest open power, as R4's coup arm takes it. @param {any} rec */
const coupByStrongest = (rec) => {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((/** @type {any} */ f) => f && f !== g && f.isGoverning !== true && !f.hidden).sort((/** @type {any} */ a, /** @type {any} */ b) => Number(b.power) - Number(a.power))[0];
  const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
  return co.settlement;
};

describe('(z2) a tie among powers breaks on born position, never on the name', () => {
  test('powerFor: C dp-city-126 after the coup, the tied merchant powers renamed so their alphabetical order flips: the traditions keep the same power, owner\'s and shared', async () => {
    const co = coupByStrongest(generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed: 'dp-city-126', customContent: {} }));
    const rows = (co.powerStructure.factions || []).map((/** @type {any} */ f, /** @type {number} */ at) => ({ f, at }));
    const merchants = rows.filter(({ f }) => ['merchant', 'craft'].includes(factionArchetype(f)) && !f.hidden);
    const top = Math.max(...merchants.map(({ f }) => Number(f.power) || 0));
    const tied = merchants.filter(({ f }) => (Number(f.power) || 0) === top);
    expect(tied.length, 'the coup makes a tie among the merchant powers (not vacuous)').toBeGreaterThan(1);
    // the new names reverse the tied powers' alphabetical order; every other power keeps its name
    const byName = [...tied].sort((a, b) => (nameOf(a.f) < nameOf(b.f) ? -1 : 1));
    const NEW = byName.map((_, i) => `The ${String.fromCharCode(90 - i)}ircon Accord`); // Z..., Y..., so the first by name sorts last
    let after = clone(co);
    byName.forEach(({ f }, i) => { applyFactionRenameToSettlement(after, nameOf(f), NEW[i], { storeKind: true }); });
    for (const audience of ['owner', 'reader']) {
      const named = (/** @type {any} */ s, /** @type {string[]} */ names) => {
        const text = JSON.stringify(describeTraditions(descriptionSetOf(s, audience), s, { audience }));
        return names.map((n) => text.includes(String(n).replace(/^The /, '')));
      };
      const before = named(co, byName.map(({ f }) => nameOf(f)));
      expect(before.some(Boolean), `${audience}: the traditions name a tied merchant power (not vacuous)`).toBe(true);
      expect(named(after, NEW), `${audience}: the same power, under its new name`).toEqual(before);
    }
  }, HEAVY);

  test('the key holds: a power keeps its born position through the rename of every power and through the coup (C dp-city-126)', async () => {
    const born = generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed: 'dp-city-126', customContent: {} });
    const sig = (/** @type {any} */ f) => JSON.stringify([f.category, f.powerLabel, f.rawPower, f.desc && f.desc.length]);
    const before = (born.powerStructure.factions || []).map(sig);
    const store = storeWith(born);
    for (let i = 0; i < before.length; i += 1) await store.getState().renameFaction(i, `The Ashen Compact ${i}`);
    const renamed = store.getState().settlement.powerStructure.factions.map((/** @type {any} */ f) => [f.category, f.powerLabel, f.rawPower]);
    expect(renamed, 'the rename moves no row').toEqual(before.map((s) => JSON.parse(s).slice(0, 3)));
    const g = governingFactionOf(born);
    const co = coupByStrongest(born);
    const after = co.powerStructure.factions;
    expect(after.length, 'the coup keeps every row in its place (a demoted house would be appended)').toBeGreaterThanOrEqual(before.length);
    // ENGINE-CURE 21: a power is known by its category and its born figure (`rawPower`); its word follows its share, which the
    // coup now takes to a hundred, so the word is no mark of the row
    const moved = born.powerStructure.factions.map((/** @type {any} */ f, /** @type {number} */ i) => (f === g ? null : (after[i]?.category === f.category && after[i]?.rawPower === f.rawPower ? null : i))).filter((/** @type {any} */ i) => i !== null);
    expect(moved, 'each power but the re-formed seat stands where it was born').toEqual([]);
    expect(after.findIndex((/** @type {any} */ f) => f?.isGoverning), 'the seat stands in the governing row\'s place').toBe(born.powerStructure.factions.indexOf(g));
  }, HEAVY);

  test('holderOf R3: two merchant powers tied under a merchant seat, the first by name renamed to sort last: the holder is the same row', () => {
    const s = { powerStructure: { government: 'Merchant Council', governingName: 'Merchant Council', factions: [
      { faction: 'Merchant Council', isGoverning: true, category: 'government', power: 60 },
      { faction: 'Amber Traders', category: 'merchant', power: 30 },
      { faction: 'Zinc Traders', category: 'merchant', power: 30 },
    ] } };
    for (const audience of ['owner', 'reader']) {
      const born = holderOf(/** @type {any} */ (s), { audience });
      expect(born.rule, `${audience}: R3 answers (not vacuous)`).toBe('R3');
      expect(born.holderName, `${audience}: the born pick (the first by position, and by name)`).toBe('Amber Traders');
      const after = clone(s);
      applyFactionRenameToSettlement(after, 'Amber Traders', 'Zircon Compact', { storeKind: true });
      expect(holderOf(/** @type {any} */ (after), { audience }).holderName, `${audience}: the same row, renamed`).toBe('Zircon Compact');
    }
  });
});

// ── (z3) THE COUP FIELD's TIE BREAKS ON BORN POSITION, NEVER ON THE NAME (READER 124b 2's stopper on 3095329bd; the chair's ruling
// K8-13 of 09:38 UTC on 2026-11-30): rulingPowerCoup.js :: coupContenders ranked challengers by weight, then power, then the NAME
// (byWeightDescThenName), and keeps the first three; the Power desk (powerStateProse.js: challengers[0]), derivePowerStrata,
// EngineSections and the print prose read it at view time. The reader's plant (C dp-metropolis-7, the two leading challengers made
// to tie, every power renamed to flip the alphabetical order) moved the named challenger on the owner's and the SHARED Power tab.
// The key is the one (z2) proved stable: the power's born position in the roster.
import { coupContenders } from '../../src/domain/rulingPowerCoup.js';

describe('(z3) the coup field\'s tie breaks on born position, never on the name', () => {
  test('two challengers tied in weight and power, the first by name renamed to sort last: the field keeps the same rows in the same order', () => {
    const s = { powerStructure: { government: 'Elder Council', governingName: 'Elder Council', factions: [
      { faction: 'Elder Council', isGoverning: true, category: 'government', power: 40 },
      { faction: 'Amber Guard', category: 'military', power: 30 },
      { faction: 'Zinc Guard', category: 'military', power: 30 },
      { faction: 'Salt Traders', category: 'merchant', power: 10 },
    ] } };
    const born = coupContenders(/** @type {any} */ (s)).challengers.map((c) => c.name);
    expect(born, 'the tie is real and the born pick is the first by position, and by name (not vacuous)').toEqual(['Amber Guard', 'Zinc Guard', 'Salt Traders']);
    const after = clone(s);
    applyFactionRenameToSettlement(after, 'Amber Guard', 'Zircon Compact', { storeKind: true });
    expect(coupContenders(/** @type {any} */ (after)).challengers.map((c) => c.name), 'the same rows, the first renamed').toEqual(['Zircon Compact', 'Zinc Guard', 'Salt Traders']);
    expect(Object.keys(coupContenders(/** @type {any} */ (after)).challengers[0]).sort(), 'the born position ranks and is never returned').toEqual(['archetype', 'name', 'power', 'weight']);
  });

  test('the reader\'s plant, C dp-metropolis-7: the two leading challengers made to tie, every power renamed so the alphabetical order flips: the field names the same rows', async () => {
    const P = clone(generateSettlementPipeline(birthConfig({ settType: 'metropolis' }), null, { seed: 'dp-metropolis-7', customContent: {} }));
    const rowsOf = (/** @type {any} */ rec) => { const nm = (rec.powerStructure.factions || []).map((/** @type {any} */ f) => nameOf(f)); return coupContenders(rec).challengers.map((c) => nm.indexOf(c.name)); };
    const [a, b] = rowsOf(P);
    const A = P.powerStructure.factions[a]; const B = P.powerStructure.factions[b];
    B.category = A.category; B.power = A.power; if ('rawPower' in A) B.rawPower = A.rawPower; if ('powerLabel' in A) B.powerLabel = A.powerLabel;
    const planted = coupContenders(P).challengers;
    expect(planted[0].weight === planted[1].weight && planted[0].power === planted[1].power, 'the plant ties the two leaders (not vacuous)').toBe(true);
    const olds = (P.powerStructure.factions || []).map((/** @type {any} */ f) => String(nameOf(f) ?? ''));
    const byName = olds.map((n, i) => [n, i]).sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : Number(x[1]) - Number(y[1])));
    const NEW = new Array(olds.length); byName.forEach(([, i], r) => { NEW[Number(i)] = `The ${String.fromCharCode(90 - (r % 26))}${'x'.repeat(1 + Math.floor(r / 26))} Compact`; });
    expect(String(NEW[a]) > String(NEW[b]) === (olds[a] < olds[b]) || olds[a] === olds[b], 'the new names flip the tied pair\'s alphabetical order').toBe(true);
    const R = clone(P);
    olds.forEach((o, i) => { if (o) applyFactionRenameToSettlement(R, o, NEW[i], { storeKind: true }); });
    expect(rowsOf(R), 'the same challengers, row for row').toEqual(rowsOf(P));
  }, HEAVY);
});

// ── (i6) THE WRITER's KEYS, FORM BY FORM (the chair's ruling K8-14 (2) of 10:49 UTC on 2026-11-30, on READER 124b 2's four mutants):
// (i5)'s births hold no lawful, anarchic or martial government and no power whose archetype is criminal against its category, so a
// stray key written for those alone passed every guard and travelled. THE TABLE: every form of GOVERNMENT_FAMILY (61), and three
// labels the law reads as anarchic (no form of the table does), each as the governing power of a town whose other powers are one
// name per word class the writer tells apart (a criminal name under an unmapped category, a plain one under it, the guild, the
// thieves' guild, the creditor, the occupier, the craft, the claimant, the sovereign, the estate); every power renamed by the ONE
// writer (`factionRename.js :: applyFactionRenameToSettlement`, `storeKind`, the store's own call). The key set of each stored kind
// equals the PINNED set for its row, form by form; kind.form holds its eight, faith its three, pairs one per holder kind; and the
// public road and the DM-full share serve exactly the travelling keys (the public road no dm key).
import { GOVERNMENT_FAMILY } from '../../src/data/cultureOfficeTitles.js';
import { HOLDER_KINDS, formVerdicts } from '../../src/domain/seat/formVerdicts.js';

/** THE PINNED TABLE: the key set the writer writes, by row. */
const GOVERNING_KIND_KEYS = Object.freeze(['body', 'claimant', 'commerceGuild', 'craftPower', 'dmCreditor', 'dmFace', 'dmGuild', 'dmThievesGuild', 'estate', 'families', 'form', 'occupier', 'office', 'ruler', 'sovereign']);
const OTHER_KIND_KEYS = Object.freeze(['claimant', 'commerceGuild', 'craftPower', 'dmCreditor', 'dmFace', 'dmGuild', 'dmThievesGuild', 'estate', 'families', 'occupier', 'sovereign']);
/** Each word class's power, its category, and its pinned key set. */
const WORD_CLASSES = Object.freeze(/** @type {ReadonlyArray<readonly [string, string, readonly string[]]>} */ ([
  ['The Smugglers\' Ring', 'brotherhood', [...OTHER_KIND_KEYS, 'dmArchetype'].sort()], // a criminal archetype the category does not say
  ['The Lantern Society', 'brotherhood', [...OTHER_KIND_KEYS, 'archetype'].sort()], // an archetype the category does not say, plain
  ['Merchant Guild', 'merchant', OTHER_KIND_KEYS], ['Thieves\' Guild', 'criminal', OTHER_KIND_KEYS], ['Crown Creditors', 'noble', OTHER_KIND_KEYS],
  ['Occupation Authority', 'military', OTHER_KIND_KEYS], ['Craft Guilds', 'craft', OTHER_KIND_KEYS], ['The Pretender\'s Court', 'noble', OTHER_KIND_KEYS],
  ['Royal Crown', 'noble', OTHER_KIND_KEYS], ['Landed Estates', 'noble', OTHER_KIND_KEYS],
]));
const ANARCHIC_LABELS = Object.freeze(['Free Council', 'Peasant Commune', 'Warlord Rule']);

describe('(i6) the writer\'s keys, form by form: each stored kind holds exactly its pinned key set, and the roads serve exactly the travelling ones', () => {
  test('61 forms and 3 anarchic labels, each the governing power of a town of every word class, every power renamed', () => {
    const FORMS = [...Object.keys(GOVERNMENT_FAMILY), ...ANARCHIC_LABELS];
    expect(FORMS.length, 'the table\'s forms (GOVERNMENT_FAMILY holds 61)').toBe(64);
    /** @type {Set<string>} */ const seen = new Set();
    /** @type {string[]} */ const strays = [];
    const sorted = (/** @type {any} */ o) => Object.keys(o || {}).sort().join(',');
    for (const F of FORMS) {
      const v = formVerdicts(F); seen.add(`order:${v.order}`); seen.add(`war:${v.war}`); seen.add(`crown:${v.crown}`); seen.add(`household:${v.household}`);
      const s = { powerStructure: { government: F, governingName: F, factions: [{ faction: F, isGoverning: true, category: 'government', power: 60 },
        ...WORD_CLASSES.map(([faction, category]) => ({ faction, category, power: 20 }))] } };
      const olds = s.powerStructure.factions.map((f) => f.faction);
      olds.forEach((o, i) => applyFactionRenameToSettlement(s, o, `The Ashen Compact ${i}`, { storeKind: true }));
      const pinned = [GOVERNING_KIND_KEYS, ...WORD_CLASSES.map((w) => w[2])];
      const roads = { owner: s, public: served(s), full: toPublicSafe(s, { full: true, memberOverrides: null }) };
      for (const [road, rec] of Object.entries(roads)) {
        (/** @type {any} */ (rec).powerStructure.factions || []).forEach((/** @type {any} */ f, /** @type {number} */ i) => {
          const want = road === 'owner' ? [...pinned[i]].sort() : [...pinned[i]].filter((k) => TRAVELLING_KIND_KEYS.includes(k) || (road === 'full' && /^dm/.test(k))).sort();
          if (sorted(f.kind) !== want.join(',')) strays.push(`${F} (${road}) row ${i}: ${sorted(f.kind)}`);
          if (f.kind?.form !== undefined) {
            if (sorted(f.kind.form) !== [...FORM_KEYS].join(',')) strays.push(`${F} (${road}) row ${i}: form ${sorted(f.kind.form)}`);
            for (const stray of nestedStraysOf(f.kind.form)) strays.push(`${F} (${road}) row ${i}: ${stray}`);
          }
        });
      }
    }
    expect(strays).toEqual([]);
    for (const verdict of ['order:lawful', 'order:anarchic', 'order:none', 'war:martial', 'war:pacifist', 'war:none', 'crown:true', 'household:true']) {
      expect(seen.has(verdict), `the table holds a form whose verdict is ${verdict} (not vacuous)`).toBe(true);
    }
  });
});

// ── (z4) THE DEBT CRISIS's OWN POWER IS READ BY ITS STORED KIND (the chair's ruling K8-17 of 12:19 UTC on 2026-11-30, on READER 124b 2's
// find): facts/crisisBody.js :: crisisBodyOf found the debt crisis's power by its BORN NAME (NO_FACE: "Creditor's Representative")
// although kind.dmCreditor is stored. The voices ask "crisis body: indebted" at VIEW time (the crisis card's lines), so a renamed
// creditor turned the fact false and the crisis card's quote changed (all 1,800 measured: C dp-town-60, C dp-metropolis-0, V dp-city-86;
// the fact flipped on C 5 | V 14 debt towns). The crisis card's id is its page section's (crisis.<type>), never a power's name.
import { crisisBodyOf } from '../../src/domain/facts/crisisBody.js';
import { voicePlanOf } from '../../src/domain/voices/voicePlan.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

describe('(z4) the debt crisis\'s own power is read by its stored kind, never by its name alone', () => {
  // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): C dp-town-60 holds no creditor's power (nor does any C town 0 to
  // 199); dp-town-17 with the debt crisis chosen does, and its crisis card speaks
  test('C dp-town-17 (the debt crisis chosen), every power renamed through the store: "crisis body: indebted" stays true and the crisis card\'s quote does not move', async () => {
    const born = generateSettlementPipeline(birthConfig({ settType: 'town', selectedStresses: ['indebted'], selectedStressesRandom: false }), null, { seed: 'dp-town-17', customContent: {} });
    expect((born.powerStructure.factions || []).some((/** @type {any} */ f) => nameOf(f) === 'Creditor\'s Representative'), 'the debt crisis\'s own power stands (not vacuous)').toBe(true);
    expect(crisisBodyOf(born, 'indebted'), 'born: the fact holds').toBe(true);
    const store = storeWith(born);
    for (let i = 0; i < (born.powerStructure?.factions || []).length; i += 1) await store.getState().renameFaction(i, `The Ashen Compact ${i}`);
    const after = store.getState().settlement;
    expect(crisisBodyOf(after, 'indebted'), 'renamed: the stored kind keeps the fact').toBe(true);
    const crisisQuotes = (/** @type {any} */ rec) => [...voicePlanOf(rec, { audience: 'owner' }).quotes.values()].filter((q) => q.kind === 'crisis').map((q) => `${q.id}: ${q.text}`);
    expect(crisisQuotes(born).length, 'the crisis card speaks (not vacuous)').toBeGreaterThan(0);
    expect(crisisQuotes(after), 'the crisis card\'s quote').toEqual(crisisQuotes(born));
  }, HEAVY);

  test('a record that holds no kind keeps today\'s answer: the name, read as before', () => {
    const s = { powerStructure: { factions: [{ faction: 'Elder Council', isGoverning: true }, { faction: 'Creditor\'s Representative', category: 'merchant' }] } };
    expect(crisisBodyOf(/** @type {any} */ (s), 'indebted')).toBe(true);
    const renamedNoKind = clone(s); renamedNoKind.powerStructure.factions[1].faction = 'The Ashen Compact';
    expect(crisisBodyOf(/** @type {any} */ (renamedNoKind), 'indebted'), 'no kind stored: the name answers').toBe(false);
  });

  // K8-18 (the chair's ruling of 13:29 UTC on 2026-11-30, on READER 124b 2's mutants K17or and K17anykind): two holes in (z4)'s guard
  test('a stored kind that says NOT the creditor wins over a later name: renamed TO "Creditor\'s Representative", the power is not the debt body', () => {
    const s = { powerStructure: { factions: [{ faction: 'Elder Council', isGoverning: true }, { faction: 'Creditor\'s Representative', category: 'merchant', kind: { families: false, dmCreditor: false } }] } };
    expect(crisisBodyOf(/** @type {any} */ (s), 'indebted'), 'the stored verdict (dmCreditor: false) answers, not the name').toBe(false);
  });

  test('the stored creditor verdict answers the debt crisis alone: asked of religious_conversion, a stored dmCreditor: true does not answer', () => {
    const s = { stress: [{ type: 'religious_conversion' }], powerStructure: { factions: [{ faction: 'Elder Council', isGoverning: true }, { faction: 'The Ashen Compact', category: 'merchant', kind: { families: false, dmCreditor: true } }] } };
    expect(crisisBodyOf(/** @type {any} */ (s), 'religious_conversion'), 'no face row, no NO_FACE name: not the conversion\'s body').toBe(false);
    expect(crisisBodyOf(/** @type {any} */ (s), 'indebted'), 'the same power IS the debt body (not vacuous)').toBe(true);
  });
});
