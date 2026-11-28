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
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { rulerKindOf } from '../../src/domain/facts/rulerKind.js';
import { rulingBodyOf } from '../../src/domain/facts/rulingBody.js';
import { factionArchetype } from '../../src/domain/factionArchetypes.js';
import { guardLineUnderTheLaw } from '../../src/domain/display/guardLineUnderTheLaw.js';
import { stressPowerRowOf } from '../../src/domain/people/stressPowerFaces.js';
import { governingFactionOf, nameOf, transferRulingPower } from '../../src/domain/rulingPower.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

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
      expect(JSON.stringify(kind), `${seed}: the kind holds no name`).not.toContain(old);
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
    let coups = 0;
    // seed-loop: collected — the store's rename is awaited: each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const { seed, rec } of births) try {
      const after = clone(await renameGoverning(storeWith(rec), NEW));
      const g = governingFactionOf(after);
      const rival = (after.powerStructure.factions || []).find((/** @type {any} */ f) => f && f !== g && !f.hidden && factionArchetype(f) !== factionArchetype(g));
      if (!rival) continue;
      const co = transferRulingPower(after, nameOf(rival), { cause: 'coup' });
      if (co.error) continue;
      coups += 1;
      const seat = governingFactionOf(co.settlement);
      expect(seat && 'kind' in seat ? seat.kind : undefined, `${seed}: the re-formed seat`).toBeUndefined();
      expect(rulerKindOf(co.settlement), `${seed}: the ruler kind`).toBe(rulerKindOf({ powerStructure: { government: co.settlement.powerStructure.government } }));
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures).toEqual([]);
    expect(coups, 'the arm met coups').toBeGreaterThan(0);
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
