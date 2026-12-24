/**
 * institutionRename.test.js — THE INSTITUTION CASCADE DENOMINATOR PIN (design §22.1 ruling 7).
 *
 * SAVES, NOT SETTLEMENTS. Every fixture here is JSON round-tripped through
 * `reloaded()` before it is renamed. That is not a convenience clone: at
 * generation one NPC object is SHARED between `settlement.npcs[]` and
 * `settlement.factions[].members[]`, so an in-memory rename appears to move both
 * homes and every in-memory probe agrees. Serialization splits the alias, and the
 * member copies are the stale ones on every reloaded save. Testing the live
 * object would reproduce the exact blindness that let the faction bug ship.
 *
 * THE DENOMINATOR IS INDEPENDENT, AND IT HAS THREE ARMS. `walkNamePaths` walks
 * the WHOLE settlement blob and reports the path shape of every string value,
 * scoring each shape three ways: EXACT equality with a roster house name, and
 * two arms the exact walk is blind to BY CONSTRUCTION, because their paths hold
 * no exact name at all: CATALOGUE names and NORMALISED names. It never reads the
 * module's declarations for its denominator. A RED CONTROL runs the same two
 * arms against VERSION 2's lists and requires them to convict, because an arm
 * that cannot fail is not a guard.
 *
 * THE FLOORS ARE RAISE-ONLY: 40 shapes, 2,000 institutions, 1 catalogue path,
 * 4 normalised paths, 1 red-control finding. Lower one and this file stops
 * measuring the thing it was written to measure.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { goldenCorpus } from '../helpers/goldenMasterCorpus.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import {
  INSTITUTION_RENAME_SURFACES,
  LABEL_REWRITE,
  NON_CASCADED_SURFACES,
  SERVICE_PROVENANCE_SENTINELS,
  applyInstitutionRenameToSettlement,
  institutionRenameChanges,
  listOf,
  resolveSites,
  sitesOf,
} from '../../src/domain/institutionRename.js';

const NEW_NAME = 'The Amber Concord Hall';
/** The STRUCTURED SAMPLE: every eighth row of the golden corpus, the first 63, and every later such row of the largest tier.
 *  RE-AIMED 2026-12-22: the corpus grew by culture, so the first 63 had come to hold one metropolis alone. */
const SAMPLE_STEP = 8;
const SAMPLE_SIZE = 63;
const structuredSample = () => {
  const eighth = goldenCorpus().filter((_, index) => index % SAMPLE_STEP === 0);
  return [...eighth.slice(0, SAMPLE_SIZE), ...eighth.slice(SAMPLE_SIZE).filter((row) => row.settType === 'metropolis')];
};
const ROOT = join(import.meta.dirname, '../..');

/** A settlement as a RELOADED SAVE. See the file header. */
function reloaded(settlement) {
  return JSON.parse(JSON.stringify(settlement));
}

/** A declared cascade row by its path, so a row's `where` filter is read as the module reads it (RUNG1B-F7). */
const ROW_BY_PATH = new Map(INSTITUTION_RENAME_SURFACES.map((row) => [row.path, row]));

/** Resolve a DECLARED path against the data generically, returning every string leaf. */
function valuesAt(root, path) {
  const out = [];
  const row = ROW_BY_PATH.get(path);
  for (const site of row ? sitesOf(root, row) : resolveSites(root, path)) {
    const held = site.owner[site.key];
    if (site.isList) { for (const item of listOf(held) || []) if (typeof item === 'string') out.push(item); }
    else if (typeof held === 'string') out.push(held);
  }
  return out;
}

const normalise = (value) => value.toLowerCase().replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
const rosterOf = (save) => valuesAt(save, 'institutions[].name').map((value) => value.trim());

/** Every handle to `name` across the declared cascade rows, under each row's own match kind. */
function handleCount(save, name) {
  let total = 0;
  for (const row of INSTITUTION_RENAME_SURFACES) {
    for (const value of valuesAt(save, row.path)) {
      if (row.match === 'label' ? normalise(value) === normalise(name) : value.trim() === name) total += 1;
    }
  }
  return total;
}

/** The house carrying the most declared handles: the worst case a rename can meet. */
function worstCaseHouse(save) {
  let worst = null;
  let best = -1;
  for (const name of rosterOf(save)) {
    const count = handleCount(save, name);
    if (count > best) { best = count; worst = name; }
  }
  return { name: worst, handles: best };
}

/**
 * ⭐ THE TRUE REFERENCE SET. A dangling JOIN is a value that is SUPPOSED to name a
 * house and names none. Five declared `exact` rows are not references and are
 * named here with the reason each is excluded, because a denominator that counts
 * them reports thousands of false dangles and can never reach zero.
 */
const NOT_A_REFERENCE = Object.freeze({
  'institutions[].name': 'the roster itself: it IS the set a reference joins to',
  'economicState.activeChains[].label': 'a chain LABEL, present on every chain and report-only on removal',
  'spatialLayout.quarters[].landmarks[]': 'a HAYSTACK districtProfile stem-matches, mostly not house names',
  'npcs[].secondaryAffiliation': 'a FREE vocabulary shared with faction names, so a non-roster value is lawful',
  'factions[].members[].secondaryAffiliation': 'the member mirror of that same free vocabulary',
});
const REFERENCE_ROWS = INSTITUTION_RENAME_SURFACES
  .filter((row) => row.match === 'exact' && !Object.hasOwn(NOT_A_REFERENCE, row.path));
const SENTINELS = new Set(SERVICE_PROVENANCE_SENTINELS);

/** Values on the true reference set that name no surviving house and no declared sentinel. */
function danglingJoins(save) {
  const roster = new Set(rosterOf(save));
  let total = 0;
  for (const row of REFERENCE_ROWS) {
    for (const value of valuesAt(save, row.path)) {
      const held = value.trim();
      if (!held || SENTINELS.has(held) || roster.has(held)) continue;
      total += 1;
    }
  }
  return total;
}

/** Every key PATH a record carries, for the no-new-key comparison. */
function keySetOf(node, out = new Set(), prefix = '') {
  if (Array.isArray(node)) { for (const item of node) keySetOf(item, out, `${prefix}[]`); return out; }
  if (node && typeof node === 'object') {
    for (const key of Object.keys(node)) { out.add(`${prefix}.${key}`); keySetOf(node[key], out, `${prefix}.${key}`); }
  }
  return out;
}

/** The whole-blob walk: one row per PATH SHAPE, with its three scores. */
function walkNamePaths(node, shape, tally, roster, rosterNormal, catalogue) {
  if (typeof node === 'string') {
    const row = tally.get(shape) || { total: 0, exact: 0, catalogue: 0, normal: 0, sample: node };
    row.total += 1;
    const held = node.trim();
    if (roster.has(held)) { row.exact += 1; row.sample = node; }
    if (catalogue.has(held)) row.catalogue += 1;
    if (rosterNormal.has(normalise(held))) row.normal += 1;
    tally.set(shape, row);
    return;
  }
  if (Array.isArray(node)) { for (const item of node) walkNamePaths(item, `${shape}[]`, tally, roster, rosterNormal, catalogue); return; }
  if (node && typeof node === 'object') {
    for (const key of Object.keys(node)) walkNamePaths(node[key], shape ? `${shape}.${key}` : key, tally, roster, rosterNormal, catalogue);
  }
}

const CATALOGUE_NAMES = new Set();
for (const tier of Object.values(institutionalCatalog)) {
  for (const group of Object.values(tier || {})) for (const name of Object.keys(group || {})) CATALOGUE_NAMES.add(name);
}

/** @type {Array<{ key: string, save: any, worst: { name: string, handles: number } }>} */
const worlds = [];
/** @type {Map<string, { total: number, exact: number, catalogue: number, normal: number, sample: string }>} */
const shapes = new Map();
let institutionsSeen = 0;

beforeAll(() => {
  const rows = structuredSample();
  for (const row of rows) {
    const { _seed, ...config } = row;
    const save = reloaded(generateSettlementPipeline(config, null, { seed: _seed, customContent: {} }));
    const roster = rosterOf(save);
    if (!roster.length) continue;
    institutionsSeen += roster.length;
    const rosterSet = new Set(roster);
    walkNamePaths(save, '', shapes, rosterSet, new Set(roster.map(normalise)), CATALOGUE_NAMES);
    worlds.push({ key: `${config.settType}|${config.culture}|${config.terrainOverride}`, save, worst: worstCaseHouse(save) });
  }
}, 300000);

describe('institution rename: the declared cascade over real pipeline saves', () => {
  it('A1 the independent three-arm denominator declares every name-bearing path, and version 2 lists red', () => {
    expect(worlds.length, 'the sample generated no worlds at all').toBe(structuredSample().length);
    expect(worlds.length, 'the sample is at least the first 63').toBeGreaterThanOrEqual(SAMPLE_SIZE);
    expect(institutionsSeen, 'anti-vacuity: too few institutions to measure a cascade over').toBeGreaterThanOrEqual(2000);

    const exactShapes = [...shapes.entries()].filter(([, row]) => row.exact > 0).map(([shape]) => shape).sort();
    const catalogueShapes = [...shapes.entries()]
      .filter(([, row]) => row.exact === 0 && row.total > 0 && row.catalogue / row.total >= 0.5).map(([shape]) => shape).sort();
    const normalShapes = [...shapes.entries()]
      .filter(([, row]) => row.exact === 0 && row.total > 0 && row.normal / row.total >= 0.5).map(([shape]) => shape).sort();
    process.stdout.write(`\n[A1] exact shapes ${exactShapes.length}: ${exactShapes.join(', ')}\n`);
    process.stdout.write(`[A1] catalogue-majority ${catalogueShapes.length}: ${catalogueShapes.join(', ')}\n`);
    process.stdout.write(`[A1] normalised-majority ${normalShapes.length}: ${normalShapes.join(', ')}\n`);
    expect(exactShapes.length, 'anti-vacuity: the exact walk found almost no name-bearing paths').toBeGreaterThanOrEqual(40);
    expect(catalogueShapes.length, 'anti-vacuity: the catalogue arm is blind, so it proves nothing').toBeGreaterThanOrEqual(1);
    expect(normalShapes.length, 'anti-vacuity: the normalised arm is blind, so it proves nothing').toBeGreaterThanOrEqual(4);

    const declared = new Set([...INSTITUTION_RENAME_SURFACES.map((row) => row.path), ...NON_CASCADED_SURFACES.map((row) => row.path)]);
    const undeclared = [...new Set([...exactShapes, ...catalogueShapes, ...normalShapes])]
      .filter((shape) => !declared.has(shape))
      .map((shape) => `${shape}  e.g. ${JSON.stringify(String(shapes.get(shape).sample).slice(0, 60))}`).sort();
    expect(undeclared,
      '\nStored paths hold an institution name but appear in NEITHER INSTITUTION_RENAME_SURFACES'
      + ' nor NON_CASCADED_SURFACES. Either cascade the path or record why it must not move.'
      + '\nTWO SENTENCES A LATER READER WILL NEED. (a) A catalogId path crossing the 50 percent'
      + ' threshold is a CATALOGUE-SHAPE change, not a missing cascade row. (b) Aliased or'
      + ' duplicated stamps DECLARE ONCE PER PATH by design: the walk addresses by path, and a'
      + ` reloaded save has already split any alias.\n${undeclared.map((row) => `  ${row}`).join('\n')}\n`,
    ).toEqual([]);

    // ⛔ THE RED CONTROL. Version 2 cascaded four paths that are not references and ruled out
    // only five. Without this the two new arms are unfalsifiable.
    const version2 = new Set([
      ...INSTITUTION_RENAME_SURFACES.filter((row) => row.match !== 'label').map((row) => row.path),
      'economicState.activeChains[].processingInstitutions[]',
      'resourceAnalysis.resourceChains[].processingInstitutions[]',
      'resourceAnalysis.exploitation.fullyExploited[].processingInstitutions[]',
      'resourceAnalysis.exploitation.partiallyExploited[].processingInstitutions[]',
      'simulationTrace[].downstreamEffects[].target',
      'generationCoherenceReceipt.repairs[].subject',
      'availableServices.legal[].name',
      'resourceAnalysis.resourceConditions[].label',
      'economicState.activeChains[].resource',
    ]);
    const versionTwoMisses = [...new Set([...catalogueShapes, ...normalShapes])].filter((shape) => !version2.has(shape)).sort();
    process.stdout.write(`[A1] red control: version 2 misses ${versionTwoMisses.length}: ${versionTwoMisses.join(', ')}\n`);
    expect(versionTwoMisses.length,
      'THE RED CONTROL PASSED: version 2 lists survived the two new arms, so the arms convict nothing',
    ).toBeGreaterThanOrEqual(1);

    // (v) THE DISJOINTNESS ARM, RE-KEYED 2026-11-07 (PEOPLE-1 CAST, M-2): `secondaryAffiliation` is the card's SECOND
    // POWER, written by the shim from `memberships` (people/legacyShim.js) — a FACTION name by construction, the
    // faction ledger's, and no longer the criminal or civic HOUSE npcGenerator wrote (the handle row left this
    // ledger; the NON_CASCADED row names it). Where the power layer names a governing body after its house
    // ('Merchant oligarchy', 'Democratic assembly') the value is both a house and a faction name, which the old
    // exact guard could not tell apart and this ledger no longer reads. The arm now holds the shim's contract.
    const notAFaction = [];
    for (const world of worlds) {
      const factions = new Set((world.save.powerStructure?.factions || [])
        .map((record) => String(record?.faction || record?.name || '').trim()).filter(Boolean));
      for (const value of [...valuesAt(world.save, 'npcs[].secondaryAffiliation'), ...valuesAt(world.save, 'factions[].members[].secondaryAffiliation')]) {
        const held = value.trim();
        if (held && !factions.has(held)) notAFaction.push(`${world.key}: ${held}`);
      }
    }
    expect([...new Set(notAFaction)], 'a secondaryAffiliation value is not a roster faction: the shim writes the second power only').toEqual([]);

    // (vi) THE LABEL_REWRITE CLOSED-VOCABULARY PIN, in OrphanKind's exact shape.
    const forms = Object.keys(LABEL_REWRITE).sort();
    const labelRows = INSTITUTION_RENAME_SURFACES.filter((row) => row.match === 'label');
    const exactRows = INSTITUTION_RENAME_SURFACES.filter((row) => row.match === 'exact');
    expect(forms.length, 'anti-vacuity: the rewrite map is empty, so membership proves nothing').toBeGreaterThan(0);
    expect(labelRows.length, 'anti-vacuity: no label row exists, so the membership arm is empty').toBeGreaterThan(0);
    expect(forms, 'the rewrite vocabulary is CLOSED at two: a third form reds here, not on a DM screen').toEqual(['lower', 'verbatim']);
    expect(labelRows.map((row) => row.rewrite).sort(), 'every label row declares a form from that key set').toEqual(['lower', 'verbatim']);
    expect(exactRows.filter((row) => Object.hasOwn(row, 'rewrite')).map((row) => row.path),
      'an exact row carries no rewrite field: the match kind forbids the question').toEqual([]);
    // 34 the packet declared, plus the crisis cast's twelve (RUNG1B-F7: lever, house-kind id and name, at four homes).
    // 2026-11-07 PEOPLE-1 CAST (M-2): 46 -> 44 — the `secondaryAffiliation` handle row left this ledger at both homes (the
    // field is the shim's SECOND POWER now, a faction name); `institution.key` (kind: house) took the old `institution` row's place.
    // 2026-11-07 PEOPLE-5B (M-7): 44 -> 40 — the grouping's member copy left the record, so the four NPC handle rows
    // at the second home (`factions[].members[].{institution.key, corruptTies.thievesGuild, corruptTies.criminalInstitution,
    // linkedInstitutionIds[]}`) left with it (factionRename.js :: NPC_HOMES is ['npcs[]']).
    // 2026-11-08 ALLEGIANCE-CAR1: 40 -> 39 — the two `corruptTies.{thievesGuild, criminalInstitution}` rows left with the
    // retired mark; ONE `allegiance.house` row (the hidden allegiance's criminal house) took their place.
    // 2026-11-09 ALLEGIANCE-CAR4: 39 -> 41 — the keyed goal's two house targets (`goal.intent.{short,long}.target.id`
    // where `kind === 'house'`, generators/people/goals.js), a house's roster name as the simulation's join.
    // 2026-12-23 R128 (81215189b0): 41 -> 43 — the house's own answer to a crisis, moved (`powerStructure.crisisMoves[].house`) or held back (`crisisHolds[].house`).
    // 2026-12-24 the account of goods and services: 43 -> 45 — the house whose derived entry has a stored price (`economicState.offerSteps[].institution`), and the one that lacks a ware (`economicState.supplyMarks[].house`).
    expect(exactRows.length, 'the exact rows are the 45 the packet, RUNG1B-F7, PEOPLE-5B, ALLEGIANCE-CAR1, ALLEGIANCE-CAR4, R128 and the account of goods declare').toBe(45);
    expect(exactRows.map((row) => row.path), 'the keyed goal\'s house targets are declared').toEqual(expect.arrayContaining(['npcs[].goal.intent.short.target.id', 'npcs[].goal.intent.long.target.id']));
    expect(exactRows.map((row) => row.path), 'the allegiance\'s house is declared, the retired ties are not').toEqual(expect.arrayContaining(['npcs[].allegiance.house']));
    expect(exactRows.filter((row) => row.path.includes('corruptTies')).map((row) => row.path)).toEqual([]);

    // (vi)(d) BOTH MEMBERS OBSERVED FIRING through the cascade, never asserted from the declaration.
    const fired = new Set();
    // ALLEGIANCE-CAR1 (2026-11-08): the retired mark wrote a criminal house TWICE per corrupt card (`corruptTies.thievesGuild`
    // and `.criminalInstitution`) and its allegiance once, so the worst-case house no longer lands on a criminal house in the
    // sample and the `verbatim` row (`safetyProfile.criminalInstitutions[]`) is reached by none. Each world therefore also
    // renames its worst-case CRIMINAL house where it holds one, so both forms are still OBSERVED firing.
    for (const world of worlds) {
      const listed = new Set(valuesAt(world.save, 'economicState.safetyProfile.criminalInstitutions[]').map(normalise));
      const criminal = rosterOf(world.save).filter((name) => listed.has(normalise(name)))
        .sort((a, b) => handleCount(world.save, b) - handleCount(world.save, a))[0];
      for (const target of [world.worst.name, criminal].filter(Boolean)) {
        const save = reloaded(world.save);
        const before = new Map(labelRows.map((row) => [row.path, valuesAt(save, row.path).length]));
        applyInstitutionRenameToSettlement(save, target, NEW_NAME);
        for (const row of labelRows) {
          if (!before.get(row.path)) continue;
          if (valuesAt(save, row.path).includes(LABEL_REWRITE[row.rewrite](NEW_NAME))) fired.add(row.rewrite);
        }
      }
    }
    expect([...fired].sort(), 'a rewrite form never fired over the whole sample, so the vocabulary has a dead member').toEqual(['lower', 'verbatim']);
  });

  it('A2 the rename is total on real pipeline data: zero stale handles and zero new dangling joins', () => {
    const rows = [];
    const residue = new Map();
    let handlesBefore = 0;
    let staleAfter = 0;
    let newDangles = 0;
    let baselineDangles = 0;
    for (const world of worlds) {
      const save = reloaded(world.save);
      const before = handleCount(save, world.worst.name);
      const baseline = danglingJoins(save);
      baselineDangles += baseline;
      handlesBefore += before;
      const result = applyInstitutionRenameToSettlement(save, world.worst.name, NEW_NAME);
      const stale = handleCount(save, world.worst.name);
      staleAfter += stale;
      newDangles += Math.max(0, danglingJoins(save) - baseline);
      for (const row of NON_CASCADED_SURFACES) {
        const held = valuesAt(save, row.path)
          .filter((value) => value.trim() === world.worst.name || normalise(value) === normalise(world.worst.name)).length;
        if (held) residue.set(row.path, (residue.get(row.path) || 0) + held);
      }
      rows.push({ key: world.key, before, stale, changed: result.changed, touched: result.touched.length });
    }
    // GUARD THE GUARD: a rename that had nothing to move cannot prove totality.
    expect(handlesBefore, 'the sample carried no handles at all before the rename').toBeGreaterThan(0);
    expect(rows.filter((row) => !row.changed).map((row) => row.key), 'a world reported changed: false with handles to move').toEqual([]);
    process.stdout.write(`\n[A2] handles before ${handlesBefore} over ${rows.length} rows; stale after ${staleAfter}\n`);
    process.stdout.write(`[A2] declared NON_CASCADED residue: ${JSON.stringify([...residue.entries()].sort())}\n`);
    process.stdout.write(`[A2] reference-set dangles: baseline ${baselineDangles}, new ${newDangles}\n`);
    expect(rows.filter((row) => row.stale > 0).map((row) => `${row.key}: ${row.stale} stale`),
      'a declared cascade row still spells the old house name after the rename').toEqual([]);
    expect(newDangles, 'the rename minted a dangling reference join the record did not carry').toBe(0);
    expect(baselineDangles, 'the pre-existing reference-set dangle baseline is a finding: it is zero').toBe(0);
    const residuePaths = [...residue.keys()].sort();
    const declaredNonCascaded = new Set(NON_CASCADED_SURFACES.map((row) => row.path));
    expect(residuePaths.filter((path) => !declaredNonCascaded.has(path)),
      'the residue after a rename sits on a path no ledger declares').toEqual([]);
    expect(residuePaths.length, 'anti-vacuity: no residue at all means the walk found nothing').toBeGreaterThan(0);
  });

  // 2026-11-07 PEOPLE-5B (M-7): the SECOND HOME LEFT with the grouping. What this arm proved — the member copy moves
  // with the card — has no subject on a v2 record; what stands in its place is the card's HOUSE (its title source,
  // `institution.key` of a `kind: 'house'` face) moving under the rename, against a control that skips that one row.
  it('A3 a card\'s house follows the rename at its one home, proved against a control that skips the row', () => {
    const housed = (save, name) => (save.npcs || []).filter((npc) => npc?.institution?.kind === 'house' && npc.institution.key === name).length;
    let faces = 0;
    const controlRed = [];
    const cascadeRed = [];
    for (const world of worlds) {
      const base = reloaded(world.save);
      expect('factions' in base, `${world.key}: a v2 record carries no grouping`).toBe(false);
      const before = housed(base, world.worst.name);
      faces += before;
      if (!before) continue;
      const control = reloaded(world.save);
      for (const row of INSTITUTION_RENAME_SURFACES) {
        if (row.path === 'npcs[].institution.key') continue;
        for (const site of resolveSites(control, row.path)) {
          const value = site.owner[site.key];
          if (typeof value === 'string' && value.trim() === world.worst.name) site.owner[site.key] = NEW_NAME;
        }
      }
      if (housed(control, world.worst.name) > 0) controlRed.push(world.key);
      const renamed = reloaded(world.save);
      applyInstitutionRenameToSettlement(renamed, world.worst.name, NEW_NAME);
      if (housed(renamed, world.worst.name) > 0 || housed(renamed, NEW_NAME) !== before) cascadeRed.push(world.key);
    }
    process.stdout.write(`\n[A3] house faces of the renamed house ${faces}; control red ${controlRed.length}; cascade red ${cascadeRed.length}\n`);
    expect(faces, 'no card is the face of a renamed house in this sample, so the claim is vacuous').toBeGreaterThan(0);
    expect(controlRed.length, 'THE CONTROL PASSED: skipping the house row changed nothing, so this arm proves nothing').toBeGreaterThan(0);
    expect(cascadeRed, 'the cascade left a card the face of a house that no longer exists').toEqual([]);
  });

  it('A6 the rename touches nothing it must not touch', () => {
    const siblingMoved = [];
    const nonCascadedMoved = [];
    const keyGained = [];
    const noOpMoved = [];
    let bothRows = 0;
    let guildHandles = 0;
    let guildUntouched = 0;
    let legalEntries = 0;
    let legalNameEqualsInstitution = 0;
    let legalRosterNames = 0;
    let legalNamesDifferentHouse = 0;
    for (const world of worlds) {
      const base = reloaded(world.save);
      const save = reloaded(world.save);
      const beforeKeys = keySetOf(save);
      const sibling = rosterOf(base).find((name) => name !== world.worst.name) || null;
      applyInstitutionRenameToSettlement(save, world.worst.name, NEW_NAME);

      // (i) a sibling house keeps its name.
      if (sibling && !rosterOf(save).includes(sibling)) siblingMoved.push(`${world.key}: ${sibling}`);
      // (ii) every declared NON_CASCADED path is byte-identical.
      for (const row of NON_CASCADED_SURFACES) {
        if (JSON.stringify(valuesAt(save, row.path)) !== JSON.stringify(valuesAt(base, row.path))) nonCascadedMoved.push(`${world.key}: ${row.path}`);
      }
      // (iii) no record GAINS a key it did not carry.
      for (const key of keySetOf(save)) if (!beforeKeys.has(key)) keyGained.push(`${world.key}: ${key}`);
      // (iv) a no-op rename reports changed: false and mutates nothing.
      const noOp = reloaded(world.save);
      const noOpResult = applyInstitutionRenameToSettlement(noOp, world.worst.name, world.worst.name);
      if (noOpResult.changed || noOpResult.touched.length || JSON.stringify(noOp) !== JSON.stringify(base)) noOpMoved.push(world.key);

      // (v) THE FACTION-HANDLE PIN: a case near-miss must NOT follow an institution rename.
      // 2026-11-05 (LANDING-6, the chair's ruling: classify): the pin went VACUOUS, not red. X-46 car 1 (1264a8152, the
      // population bands) took "Thieves' guild chapter" out of the corpus entirely (12 cities carried it at 1264a8152^,
      // none from car 1 on; measured over all 525 rows, binary-searched over the window's first-parent steps); the only
      // thieves' house the corpus now builds is "Thieves' guild (powerful)" (47 metropolises). The near-miss the pin
      // guards is the same for either house (a house whose name opens "Thieves' guild" against the faction handle
      // "Thieves' Guild"), so the habitat is re-grounded on both, never the assertion widened.
      const guild = rosterOf(base).find((name) => name === "Thieves' guild chapter" || name === "Thieves' guild (powerful)");
      if (guild) {
        // 2026-11-07 PEOPLE-5B (M-7): the faction handle on a v2 card is its membership in the power.
        const handlesOf = (record) => valuesAt(record, 'npcs[].memberships[].power')
          .filter((value) => value.trim() === "Thieves' Guild").length;
        const before = handlesOf(base);
        if (before > 0) {
          bothRows += 1;
          guildHandles += before;
          const pinned = reloaded(world.save);
          applyInstitutionRenameToSettlement(pinned, guild, NEW_NAME);
          if (handlesOf(pinned) === before) guildUntouched += before;
        }
      }
      // (vi) the ledger's one prose-backed ruling, asserted directly.
      const houses = new Set(rosterOf(base));
      for (const entry of base.availableServices?.legal || []) {
        legalEntries += 1;
        const name = typeof entry?.name === 'string' ? entry.name.trim() : null;
        const institution = typeof entry?.institution === 'string' ? entry.institution.trim() : null;
        if (name && institution && name === institution) legalNameEqualsInstitution += 1;
        if (name && houses.has(name)) { legalRosterNames += 1; if (name !== institution) legalNamesDifferentHouse += 1; }
      }
    }
    process.stdout.write(`\n[A6] guild rows ${bothRows}, handles ${guildHandles}, untouched ${guildUntouched}\n`);
    process.stdout.write(`[A6] legal[].name entries ${legalEntries}, name===institution ${legalNameEqualsInstitution}, roster names ${legalRosterNames}, different house ${legalNamesDifferentHouse}\n`);
    expect(siblingMoved, 'renaming one house moved a sibling house').toEqual([]);
    expect(nonCascadedMoved, 'a declared NON_CASCADED path moved under a rename').toEqual([]);
    expect(keyGained, 'the rename minted a key the record did not carry').toEqual([]);
    expect(noOpMoved, 'a no-op rename reported a change or mutated the record').toEqual([]);
    expect(bothRows, 'no sample row carries both the guild house and the faction handle, so the pin is vacuous').toBeGreaterThan(0);
    expect(guildUntouched, 'a faction handle followed an INSTITUTION rename: the match is exact and must NOT be case-folded').toBe(guildHandles);
    expect(legalEntries, 'no legal service entries at all, so the ledger ruling is untested').toBeGreaterThan(0);
    expect(legalNameEqualsInstitution, 'a legal entry name equals its own institution, so the ruling that they differ is refuted').toBe(0);
    expect(legalNamesDifferentHouse, 'a legal entry name holds a roster house that is its own institution').toBe(legalRosterNames);
  });

  it('A7 the immutable rename form returns only touched buckets and never mutates its input', () => {
    const mutated = [];
    const touchedDiffer = [];
    const sharedBucket = [];
    for (const world of worlds) {
      const pristine = JSON.stringify(world.save);
      const inPlace = reloaded(world.save);
      const direct = applyInstitutionRenameToSettlement(inPlace, world.worst.name, NEW_NAME);
      const result = institutionRenameChanges(world.save, world.worst.name, NEW_NAME);
      if (JSON.stringify(world.save) !== pristine) mutated.push(world.key);
      if (JSON.stringify(result.touched) !== JSON.stringify(direct.touched)) touchedDiffer.push(world.key);
      for (const bucket of Object.keys(result.changes)) if (result.changes[bucket] === world.save[bucket]) sharedBucket.push(`${world.key}: ${bucket}`);
      expect(result.orphaned, 'a rename emits no orphan notes').toEqual([]);
    }
    expect(mutated, 'the immutable form mutated the settlement it was handed').toEqual([]);
    expect(touchedDiffer, 'the immutable form reports a different touched set from the in-place form').toEqual([]);
    expect(sharedBucket, 'a returned bucket is the caller own object rather than a clone').toEqual([]);
  });

  it('A8 the golden posture is unchanged: both fixture digests equal their frozen register rows', () => {
    const register = JSON.parse(readFileSync(join(ROOT, 'tests/fixtures/.golden-freeze-register.json'), 'utf8'));
    const wanted = ['tests/fixtures/generator-golden-master.json', 'tests/fixtures/dossier-prose-manifest-golden.json'];
    const frozen = new Map((register.surfaces || []).filter((row) => wanted.includes(row.path)).map((row) => [row.path, row.sha256]));
    expect([...frozen.keys()].sort(), 'the freeze register does not carry both fixture rows, so this arm compares nothing').toEqual([...wanted].sort());
    const drifted = wanted.filter((path) => createHash('sha256').update(readFileSync(join(ROOT, path))).digest('hex') !== frozen.get(path));
    expect(drifted, 'a golden fixture moved: a re-record is the owner decision, never a lane one').toEqual([]);
  });
});
