/**
 * tests/domain/powerRenameWritesOnce.test.js — POINT 124e U1 (THE DOUBLING; READER 124d's T3, the thirteenth chair's ruling):
 * A POWER's RENAME WRITES EACH FORM OF THE OLD NAME ONCE.
 *
 * `factionRename.js :: substituteName` ran its forms in sequence over one text (the article inside a sentence, the article at
 * a sentence's head, the whole stored name, the said form), each finding the old name inside what the last one wrote: "Elder
 * Council" renamed "Old Elder Council" wrote "…in the Old Old Elder Council…"; "The Elder Council" wrote "in the The Elder
 * Council"; "Military/Guard" to "Military/Guard II" and back left "The Guard/Guard" in the tension's party roster. Each form is
 * now rewritten once, in one pass over the text as it stood.
 *
 * Every rename here is the store's own action (`renameFaction`, the DM's road), on corpus births (plan C of the proof corpora):
 *   (a) the four containing shapes ("Old P", "P II", "The P", "P of T") on every power of three births: no doubled form is
 *       written, every leaf equals the same rename to a neutral name with that name's printed forms swapped for the new
 *       one's (the oracle), and the rename back is byte for byte (the stored kind of 124b set aside; the earlier names of
 *       SERVER-VEIL 18 hold exactly the name it went through, and are then set aside);
 *   (b) READER 124d's witnesses, word for word (C dp-hamlet-0's goal; C dp-town-14's party roster on the way back);
 *   (c) a power born with its article ("The Highborn Circle", C dp-thorp-14): its head form is written once.
 *
 * THE OLD LABEL ON A TOWN STORED BEFORE (the chair's ruling of 2026-12-21, O labels): a birth now writes the simpler name
 * "Military", never the label "Military/Guard", so (b)'s roster witness is C dp-town-14 read as the town stored before the
 * simpler names (`asStoredBefore`): born now, its simpler names written back as the old names, and the birth's close run
 * on it as it ran. The label stays readable, and renamable, for a town born before.
 */
import { describe, test, expect, beforeAll } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { BASE_POWER_RENAMES } from '../../src/data/basePowerNames.js';
import { resolveFactionLabelsAtClose } from '../../src/generators/power/factionLabelClose.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';

const HEAVY = 600_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** the string leaves of a record, path and text, in order @param {unknown} v @param {string} [p] @param {Array<[string, string]>} [out] @returns {Array<[string, string]>} */
const leaves = (v, p = '', out = []) => {
  if (typeof v === 'string') out.push([p, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${p}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, `${p}.${k}`, out);
  return out;
};
/** the record with 124b's stored kind set aside (a rename writes it down for good) @param {any} r */
const noKind = (r) => { const x = clone(r); for (const f of x?.powerStructure?.factions || []) delete f.kind; return x; };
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
/** The DM's rename through the store's own action. @param {any} store @param {number} index @param {string} to */
async function rename(store, index, to) {
  await store.getState().renameFaction(index, to);
  return clone(store.getState().settlement);
}

const NEUTRAL = 'Zyx Quorum';
/** a plain power name (no slash or bracket: its said form is itself) @param {string} n */
const plain = (n) => !/[/()]/.test(n);
/** the name after its article, as a sentence prints it after "the" @param {string} n */
const bodyOf = (n) => n.replace(/^the\s+(?=\S)/i, '');
/** the neutral rename's text, its printed forms swapped for the new name's @param {string} t @param {string} to */
const swapped = (t, to) => t.split(`the ${NEUTRAL}`).join(`the ${bodyOf(to)}`).split(`The ${NEUTRAL}`).join(`The ${bodyOf(to)}`).split(NEUTRAL).join(to);
/** the four containing shapes of a power P of town T, each with the doubled form it must never write @param {string} p @param {string} t */
const shapesOf = (p, t) => [
  [`Old ${p}`, /Old Old /],
  [`${p} II`, / II II/],
  [`${p} of ${t}`, new RegExp(` of ${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} of `)],
  ...(/^The /i.test(p) ? [] : [[`The ${p}`, /[Tt]he The /]]),
].map(([to, twice]) => /** @type {[string, RegExp]} */ ([String(to), /** @type {RegExp} */ (twice)]));

/**
 * A town as one stored before the simpler names: born now, then each simpler base name written back as the old name the
 * birth wrote for it (BASE_POWER_RENAMES read in reverse; "Nobility" by the town's size; "Military" as the declared label
 * "Military/Guard") through the converged rename cascade (`applyFactionRenameToSettlement`), so every copy of the name and
 * its sentence form reads as the birth wrote it ("the Guard"), and the birth's close run as it ran
 * (`resolveFactionLabelsAtClose`: the label kept where a guard stands, its twin "Military Party" where none does).
 * @param {any} rec @returns {any}
 */
const asStoredBefore = (rec) => {
  const back = Object.fromEntries(Object.entries(BASE_POWER_RENAMES)
    .filter(([old]) => old !== 'Military Party' && old !== (rec.tier === 'metropolis' ? 'Noble Families' : 'Noble Houses'))
    .map(([old, now]) => [now, old]));
  const stored = clone(rec);
  for (const now of (stored.powerStructure?.factions || []).map((/** @type {any} */ f) => String(f.faction))) {
    if (Object.hasOwn(back, now)) applyFactionRenameToSettlement(stored, now, back[now]);
  }
  resolveFactionLabelsAtClose(stored);
  return stored;
};

/** @type {Record<string, any>} */
const born = {};
/** @type {any} C dp-town-14 as stored before the simpler names */
let storedTown14;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, settType] of [['dp-hamlet-0', 'hamlet'], ['dp-hamlet-25', 'hamlet'], ['dp-thorp-14', 'thorp'], ['dp-town-14', 'town']]) {
    born[seed] = generateSettlementPipeline({ ...birthConfig({ settType }), _seatLawVersion: 2 }, null, { seed, customContent: {} }); // its rule belongs to the seat law before the grid's
  }
  storedTown14 = asStoredBefore(born['dp-town-14']);
}, HEAVY);

describe('(a) the four containing shapes, every power of three corpus births, through the store', () => {
  test('no doubled form; every leaf as the oracle; the rename back byte for byte', async () => {
    /** @type {string[]} */ const failures = [];
    let renames = 0; let sentencesMoved = 0;
    for (const [seed, rec] of Object.entries(born)) {
      const town = String(rec.name);
      const powers = (rec.powerStructure?.factions || []).map((/** @type {any} */ f) => String(f.faction ?? f.name ?? ''));
      for (const [index, p] of powers.entries()) {
        const oracle = leaves(noKind(await rename(storeWith(rec), index, NEUTRAL)));
        for (const [to, twice] of shapesOf(p, town)) {
          renames += 1;
          const store = storeWith(rec);
          const after = await rename(store, index, to);
          const got = leaves(noKind(after));
          const before = new Map(leaves(rec));
          for (const [q, t] of got) if (twice.test(t) && !twice.test(before.get(q) ?? '')) failures.push(`${seed} ${p} -> ${to}: written twice at ${q}: ${t.slice(0, 160)}`);
          if (plain(p)) {
            if (got.length !== oracle.length) failures.push(`${seed} ${p} -> ${to}: ${got.length} leaves, the oracle ${oracle.length}`);
            else got.forEach(([q, t], k) => { if (swapped(oracle[k][1], to) !== t) failures.push(`${seed} ${p} -> ${to}: ${q}: ${t.slice(0, 160)}`); });
          }
          sentencesMoved += got.filter(([q, t]) => before.get(q) !== t && t !== to).length;
          const back = await rename(store, index, p);
          // SERVER-VEIL 18 (FORMER; the chair's E-60 point 5): the rename back keeps the name it went through, and that alone
          const kept = back.powerStructure?.factions?.[index]?.formerNames;
          if (JSON.stringify(kept) !== JSON.stringify([to])) failures.push(`${seed} ${p} -> ${to} -> back: the earlier names ${JSON.stringify(kept)}`);
          if (back.powerStructure?.factions?.[index]) delete back.powerStructure.factions[index].formerNames;
          if (JSON.stringify(noKind(back)) !== JSON.stringify(noKind(rec))) {
            const b = leaves(noKind(back)); const r = leaves(noKind(rec));
            const moved = r.filter(([, t], k) => b[k]?.[1] !== t).map(([q], k) => q).slice(0, 2);
            failures.push(`${seed} ${p} -> ${to} -> back: not byte for byte (${moved.join(', ') || 'shape'})`);
          }
        }
      }
    }
    expect(failures).toEqual([]);
    // anchored: the shapes ran, and each moved sentences (a rename that wrote nothing would pass vacuously)
    expect(renames).toBeGreaterThanOrEqual(20);
    expect(sentencesMoved).toBeGreaterThan(100);
  }, HEAVY);
});

describe('(b) READER 124d\'s witnesses, word for word', () => {
  // RE-KEYED 2026-12-23 (RUN 20; the forge's figures set for the opening): was dp-hamlet-0 (the goal of Ulita Alexeyeva's name), where no Elder
  // Council stands now; the lowest plan-C hamlet where a goal wins people in the Elder Council
  // RE-AIMED 2026-12-24 (RANKS: the goals of rank follow the final places): was dp-hamlet-97, whose goal is another line now, and the family's search found that line on no Elder Council;
  // the lowest whose goal names the Elder Council, on another line of the same pool
  test('C dp-hamlet-25: "Elder Council" in a goal, under each shape', async () => {
    const rec = born['dp-hamlet-25'];
    const index = rec.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'Elder Council');
    expect(index).toBeGreaterThanOrEqual(0);
    const goalOf = (/** @type {any} */ r) => r.npcs.map((/** @type {any} */ n) => n.goal?.short).find((/** @type {any} */ g) => typeof g === 'string' && g.startsWith('Bring the '));
    // RE-AIMED (NAMES 2, the twenty-fifth chair's naming of 02:09 UTC on 2026-12-21, the owner's signing of 19:28:49 UTC on
    // 2026-12-20): the same card the goal names (`npc_dairy_farmer`), its name now drawn by the Slavic-inspired row's block (was
    // Hristina Lebedev)
    expect(goalOf(rec)).toBe('Bring the Elder Council a piece of news before anyone else does.');
    const want = {
      'Old Elder Council': 'Bring the Old Elder Council a piece of news before anyone else does.',
      'Elder Council II': 'Bring the Elder Council II a piece of news before anyone else does.',
      [`Elder Council of ${rec.name}`]: `Bring the Elder Council of ${rec.name} a piece of news before anyone else does.`,
      'The Elder Council': 'Bring the Elder Council a piece of news before anyone else does.',
    };
    for (const [to, sentence] of Object.entries(want)) expect(goalOf(await rename(storeWith(rec), index, to)), to).toBe(sentence);
  }, HEAVY);

  test('C dp-town-14: "Military/Guard" to "Military/Guard II" and back leaves the party roster as born', async () => {
    const rec = storedTown14; // stored before the simpler names (the chair's ruling of 2026-12-21, O labels)
    const index = rec.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'Military/Guard');
    expect(index).toBeGreaterThanOrEqual(0);
    const roster = (/** @type {any} */ r) => (r.history?.currentTensions || []).flatMap((/** @type {any} */ t) => t.factions || []);
    expect(roster(rec)).toContain('Military/Guard');
    const store = storeWith(rec);
    expect(roster(await rename(store, index, 'Military/Guard II'))).toContain('Military/Guard II');
    const back = roster(await rename(store, index, 'Military/Guard'));
    expect(back).toEqual(roster(rec));
    // anchored: the line above asserts the whole born roster (which holds 'Military/Guard'), so the collection cannot have drifted
    expect(back.join('|')).not.toContain('Guard/Guard');
  }, HEAVY);
});

describe('(c) a power born with its article: its head form is written once', () => {
  test('C dp-thorp-14: "The Highborn Circle" renamed "The Highborn Circle II" and "Old The Highborn Circle"', async () => {
    const rec = born['dp-thorp-14'];
    const index = rec.powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'The Highborn Circle');
    expect(index).toBeGreaterThanOrEqual(0);
    const narrative = (/** @type {any} */ r) => r.powerStructure.factionRelationships.map((/** @type {any} */ x) => x.narrative).find((/** @type {any} */ t) => /^The .*Highborn Circle.* holds old rights /.test(t));
    expect(narrative(rec)).toMatch(/^The Highborn Circle holds old rights /);
    expect(narrative(await rename(storeWith(rec), index, 'The Highborn Circle II'))).toMatch(/^The Highborn Circle II holds old rights /);
    expect(narrative(await rename(storeWith(rec), index, 'Old The Highborn Circle'))).toMatch(/^The Old The Highborn Circle holds old rights /);
  }, HEAVY);
});
