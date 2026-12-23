/**
 * worldFactRederive.test.js — EM-B2b's ACCEPTANCE BATTERY (A1, A2, A3, A4, A5, A7).
 *
 * THE PROPERTY: a world fact the DM edits is ROUTED by its declaration's `provenance` into
 * `config′` and the settlement is RE-DERIVED from the changed world. Design §22.1 rules what the
 * DM is then shown: *"the consequence of an edit is the DIFFERENCE between two re-derivations"* —
 * so A1 measures that difference and asserts the DM's value AT THE FACT'S OWN DECLARED LEAF, the
 * one `GENERATION_TIER1`'s `recordPath` names. ⛔ Nothing here asserts that a record-built pin set
 * reproduces a record; that clause is refuted (the chair, judgment 33) and is not this car's
 * mechanism at all, because a world-fact root writes NO PIN.
 *
 * ⛔ THE MEASUREMENT THIS BATTERY EXISTS TO MOVE, reproduced at this branch's base before a line
 * was written: `applyEdit` stores a world-fact op in `roots` (`worldFacts` stays `{}` on all five
 * fields), `pinsFrom` PASS 1 then split `config.terrainType` into the collection `config`, no step
 * provides it, and the override was reported `unknown_key` — 63 of 63 census rows, for every one
 * of the five facts, pin bag empty 63/63, applied 0/63. The DM's word was ECHOED back onto
 * `record.config` while the fact she edited never moved. Every arm below is green only because
 * those numbers moved.
 *
 * ⭐ EVERY ASSERTED SET IS IMPORTED FROM ITS PRODUCER — the declaration table from EM-A1, the
 * record path from EM-R0a's register, the option-set roster and the five vocabularies from EM-P3's
 * own homes, the golden from its committed fixture. A re-typed set is how two instruments come to
 * disagree while both report green.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { EMPTY_DM_LAYER, applyEdit, pinsFrom, rederive } from '../../src/domain/edit/dmLayer.js';
import { FIELD_DECLARATIONS, declarationsFor, isEditableCard } from '../../src/domain/edit/fieldDeclarations.js';
import { GENERATION_TIER1 } from '../../src/domain/generation/generationForkRegistry.js';
import { deriveRegenerationDelta, regenerationDeltaSize } from '../../src/domain/regenerationDelta.js';
import { CULTURES, TERRAINS, WORLD_FACT_SOURCES } from '../../src/domain/worldFactOptions.js';
import { MONSTER_THREAT_TIERS } from '../../src/data/monsterThreat.js';
import { RESOURCE_DATA } from '../../src/data/resourceData.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { getStepMeta } from '../../src/generators/pipeline.js';
import { censusCorpus } from '../helpers/generationForkCensus.js';
import { goldenCorpus, keyOf } from '../helpers/goldenMasterCorpus.js';

const ROOT = process.cwd();
const GOLDEN = resolve(ROOT, 'tests', 'fixtures', 'generator-golden-master.json');
const PROSE_GOLDEN = resolve(ROOT, 'tests', 'fixtures', 'dossier-prose-manifest-golden.json');

const sha = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const shaOfFile = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

/** The injected handles, built the way the store's lazy seat builds them. */
const ENGINE = Object.freeze({ run: generateSettlementPipeline, getStepMeta });

/**
 * ⭐ EM-P3's CANONICAL SETS, ON THE CONSULT (judgment 241 ruling 3). This is the CALLER's adapter
 * and it is the one place the vocabularies are read; ⛔ `src/domain/edit/dmLayer.js` imports
 * `src/domain/worldFactOptions.js` NOWHERE, which is what keeps judgment 148's first-importer cost
 * at zero. Each value is IMPORTED from the home `WORLD_FACT_SOURCES` cites, never re-typed here.
 */
const OPTION_SETS = Object.freeze({
  terrain: TERRAINS,
  culture: CULTURES,
  monsterThreat: MONSTER_THREAT_TIERS,
  stressors: Object.keys(STRESS_TYPE_MAP),
  resources: Object.keys(RESOURCE_DATA),
});
const DECLARATIONS = Object.freeze({
  declarationsFor,
  worldFactOptions: (field) => OPTION_SETS[field] ?? [],
});

/** One world, and the config the save stored for it. */
function worldFor(row) {
  const { _seed: seed, ...config } = row;
  return { config, seed, record: generateSettlementPipeline(config, null, { seed, customContent: {} }) };
}

/** A layer holding exactly the overrides given, at EM-C4a's own root-key spelling. */
const layerOf = (pairs) => ({
  roots: Object.fromEntries(pairs), worldFacts: {}, minted: {}, phantoms: {},
});
const rootKey = (cardType, entityId, field) => `${cardType}:${entityId}:${field}`;

/** The DECLARED record leaf of one world fact, read from EM-R0a's register through the row's own tier1. */
function declaredLeafOf(field) {
  const row = FIELD_DECLARATIONS.worldFact.find((each) => each.field === field);
  const held = GENERATION_TIER1.find((each) => each.step === row.tier1.step && each.key === row.tier1.key);
  return held?.recordPath ?? null;
}

/** Read a `record.a.b` path off a settlement, own-keys only. */
function readAt(record, path) {
  let cursor = record;
  for (const segment of String(path).split('.').slice(1)) {
    if (!cursor || typeof cursor !== 'object' || !Object.hasOwn(cursor, segment)) return { found: false, value: undefined };
    cursor = cursor[segment];
  }
  return { found: true, value: cursor };
}

/** Every `.js` and `.jsx` under a directory, repo-relative and POSIX. */
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const abs = join(dir, entry);
    if (statSync(abs).isDirectory()) out.push(...walk(abs));
    else if (entry.endsWith('.js') || entry.endsWith('.jsx')) out.push(relative(ROOT, abs).split('\\').join('/'));
  }
  return out;
}

const census = censusCorpus();
const golden = goldenCorpus();
const manifest = JSON.parse(readFileSync(GOLDEN, 'utf-8'));
/** A fixed stride over a corpus, the estate's own sampling idiom. */
const stride = (rows, n) => rows.filter((_, index) => index % n === 0);

/**
 * ⭐ THE STATED BLAST RADIUS (A4), MEASURED AT THIS BRANCH'S BASE AND NOT INHERITED. Design §14
 * final rules a world-fact change's reach CONSEQUENCE BY DESIGN, so this packet may not BOUND it —
 * its duty is to keep it STATED. The roster is therefore EXACT in both directions and a new reader
 * REDS here rather than growing quietly.
 *
 * ⚠ TWENTY-TWO, NOT THE TWENTY-ONE THE PACKET COMPILED AT `1b073009f`. The twenty-second is
 * `src/generators/pipeline.js`, and it arrived with EM-R1c's own build commit — this branch's base
 * — as the record-path row `['culture', 'record.config.culture']`. It is a DECLARATION of where
 * the ctx key lands and not a step that shapes a world from the value, which is a distinction this
 * scan deliberately cannot draw: the scan reports every file that NAMES the fact, and the reading
 * of each name is the chair's. The row is reported as this lane's finding rather than filtered
 * away, because a filter is how a stated radius stops being stated.
 *
 * 2026-10-02, the Voice Program wave 3 (ODQ §934.88): TWENTY-THREE. `src/generators/narrative/arrivalScene.js`
 * reads the culture to choose the arrival scene's PEOPLE beat and its built detail, the reads that lived in
 * narrativeGenerator.js's retired tier template before it (narrativeGenerator.js still reads culture elsewhere).
 * A culture change re-composes the arrival paragraph, which is prose and moves no fact.
 *
 * 2026-11-04, lane CRISIS (CRISIS-1, composed on the window branch): TWENTY-FOUR.
 * `src/generators/steps/resolveCrisisCast.js` reads the culture to name the crisis car's rare
 * TEMPORARY person (`pickFirst(config.culture, …)`) when a required crisis role has no holder. A culture
 * change re-names that one person; CRISIS-1 omitted the row and the chair's ruling of 2026-11-04 adds it.
 *
 * 2026-11-07, LANDING-R2 (the pool census composed): TWENTY-THREE. `src/generators/npcStructure.js` leaves the set at
 * 73fa1a1e7 (reader-tonight-wants R11 unit 3, the 76 registry goals rewritten in the house register): its one
 * match was a goal STRING ("…the enforcement capacity and institutional culture that makes current stability
 * possible."), never a read of the fact, and the rewrite dropped the word. Measured: the file names `culture` once at
 * the merge base bf263a78d and at rung 1's final 1bff51c6d, zero times at the census side f5dc50c6b; `git log -S`
 * over the census range names 73fa1a1e7 alone. No reader was added or lost: a word left a sentence.
 */
const CULTURE_READERS = Object.freeze([
  // 2026-11-07 PEOPLE-1 CAST: the representative generator reads the culture for every card's name and title; the seam's
  // mint of the `other` powers' faces (castPowers.js) reads it for the same draw
  'src/generators/people/castPowers.js',
  'src/generators/people/representatives.js',
  'src/generators/aiLayer.js',
  'src/generators/computeActiveChains.js',
  'src/generators/demandProfile.js',
  // 2026-12-13 (STAPLE BUILD 5, U5's second cut): economy/economicState.js JOINED the set as a REAL reader: it hands a
  // blend's two culture keys (`cultureKeys`, the economy step's `culturalIdentity.sourceKeys`) to the food writer whose
  // record is stored, so a culture change moves the staple's mix there.
  'src/generators/economy/economicState.js',
  'src/generators/economy/foodBalance.js',
  // 2026-11-18 (CLOSE-SWEEP S4 item 1; DEBT-1 part C 4f57f0c46, JOIN-17 point 31): economy/foodBaseNumbers.js JOINED the set
  // through the word "agriculture" (`agricultureCapacity`, in grownShareOf's doc), its hunk moved verbatim out of
  // foodBalance.js under the line ceiling; it reads no culture (the foodLand.js precedent: reported, not filtered).
  // foodBalance.js stays a reader ("agriculture" in its own code). The re-derive runs the whole pipeline, which calls both
  // moved readers through foodBalance.js's re-export (foodGenerator.js, foodBalance.js).
  'src/generators/economy/foodBaseNumbers.js',
  // 2026-11-09 (STYLE-2 SW-7, 6f340466f): economy/prosperity.js LEFT the set. It was a "reader" only through the word
  // "agriculture" in one situation line ("efficient agriculture"), which the A2 rewrite replaced; it reads no culture.
  'src/generators/foodGenerator.js',
  // 2026-11-10 (GREEN-TIP b46048140, the foodGenerator <-> isolationSupport cycle cure): foodLand.js JOINED the set through
  // the word "agriculture" (`agricultureCapacity`, the terrain table's farming figure), moved verbatim with foodLandOf; it
  // reads no culture (the prosperity.js and pipeline.js precedents: reported, not filtered). foodGenerator.js stays a real
  // reader (CULTURE_PROFILES).
  'src/generators/foodLand.js',
  'src/generators/generateSettlementPipeline.js',
  'src/generators/generationCoherence.js',
  'src/generators/generationContext.js',
  'src/generators/institutionProbability.js',
  'src/generators/isolationGenerator.js',
  'src/generators/narrative/arrivalScene.js',
  'src/generators/narrativeGenerator.js',
  'src/generators/npc/generatedNpcTitle.js',
  'src/generators/npcGenerator.js',
  'src/generators/pipeline.js',
  // 2026-11-10 (STYLE-2-MERGE point 25, URBAN-FIX C-1 935c961fd): recordBatteryFindings.js JOINED the set through the word
  // "culture's" in one comment line beside the superseded foodways path; it reads no culture (the pipeline.js precedent:
  // reported, not filtered). Red on the lane's own tip 9ee7df1ba.
  'src/generators/recordBatteryFindings.js',
  // 2026-11-11 (COHERENCE-AGREE): resourceGenerator.js JOINED the set through the word "Agriculture", the riverside
  // terrain's strength as TERRAIN_DATA spells it, now a key of STRENGTH_SUPPORT; it reads no culture (the foodLand.js
  // precedent: reported, not filtered).
  'src/generators/resourceGenerator.js',
  // 2026-12-13 (STAPLE BUILD 1 U1, c139d6af47; E-155 point 4 (a)): stapleOf.js JOINED the set as a REAL reader: the staple's
  // leaning is read by culture key (`STAPLE_LEANINGS`, `stapleMixOf`), so a culture change moves the staple's leaning and
  // so its mix of bread grain, rice and maize.
  'src/generators/stapleOf.js',
  'src/generators/steps/assembleSettlement.js',
  'src/generators/steps/buildGenerationContext.js',
  'src/generators/steps/economyReconcilePass.js',
  'src/generators/steps/generatePopulation.js',
  'src/generators/steps/resolveConfig.js',
  'src/generators/steps/resolveCrisisCast.js',
  'src/generators/steps/stepMetadata.js',
  // 2026-11-30 (CULTURE-TRUE 127, U3 (i) and (ii); the thirteenth chair's 127-16): five files JOINED the set through the word
  // "culture" in the face-key door's NAME (`cultureTrueFaceOfRole` / `cultureTrueFaceOfTitle`, data/holderTitleForms.js, which
  // maps 127's printed holder forms back to their face). They read no culture: the door reads the card's role, title and
  // institution title alone (the foodLand.js precedent: reported, not filtered).
  'src/generators/factionRoles.js',
  'src/generators/npc/tieKind.js',
  'src/generators/npcStructure.js',
  'src/generators/people/rareSecrets.js',
  'src/generators/power/relationshipArchetypes.js',
  // 2026-12-22 (THE WHOLE COPY, DIAL 1): eight files JOINED the set. Five read the culture for a person's name by its own people's rule
  // (nameMaker.js, africanName.js, familyFirstName.js, ownNames.js, peopleKeyOf.js), the crisis's people read it for the same
  // draw, and the seat's decision reads the culture's leaning to a way of ruling; mintTitles.js through a module's name alone
  // (data/cultureOfficeTitles.js: the foodLand.js precedent: reported, not filtered).
  'src/generators/people/africanName.js',
  'src/generators/people/crisisPeople.js',
  'src/generators/people/familyFirstName.js',
  'src/generators/people/mintTitles.js',
  'src/generators/people/nameMaker.js',
  'src/generators/people/ownNames.js',
  'src/generators/people/peopleKeyOf.js',
  'src/generators/power/seatDecision.js',
]);

describe('EM-B2b — world facts by consequence: the route, the refusals and the stated radius', () => {
  it('A1 — THE DIFFERENCE BETWEEN TWO RE-DERIVATIONS: the DM\'s terrain stands at the fact\'s own declared leaf, and the world answers', () => {
    // ANTI-VACUITY FIRST. The leaf is read from EM-R0a's register through the row's own tier1
    // pointer; if either moved, every claim below would be green on nothing.
    const leaf = declaredLeafOf('terrain');
    expect(leaf, 'the terrain row\'s tier1 pair resolves on GENERATION_TIER1').toBe('record.config.terrainType');
    expect(census.length, 'the census corpus is live').toBe(63);
    expect(isEditableCard('worldFact'), 'the world-fact card is declared, or the layer below holds nothing').toBe(true);

    const layer = layerOf([[rootKey('worldFact', 'world', 'terrain'), 'coastal']]);
    const missed = [];
    const controlAlreadyCoastal = [];
    const unmovedWhereItShould = [];
    for (const row of census) {
      const { config, record } = worldFor(row);
      const control = rederive(record, config, EMPTY_DM_LAYER, ENGINE, DECLARATIONS);
      const moved = rederive(record, config, layer, ENGINE, DECLARATIONS);
      // ⛔ THE ASSERTION IS ON THE VALUE AT THE DECLARED LEAF, never on `unapplied === []`: the
      // measured defect this packet cures reported an EMPTY refusal list while the fact the DM
      // edited never moved, and `record.config` echoed her word back at her 63 times out of 63.
      const at = readAt(moved.record, leaf);
      if (!at.found || at.value !== 'coastal') missed.push(keyOf(row));
      const before = readAt(control.record, leaf);
      if (before.value === 'coastal') controlAlreadyCoastal.push(keyOf(row));
      else if (sha(control.record) === sha(moved.record)) unmovedWhereItShould.push(keyOf(row));
    }
    expect(missed, 'the DM\'s world fact stands at its OWN declared record leaf on every census row')
      .toEqual([]);
    expect(controlAlreadyCoastal.length, 'the corpus is not already all coastal, or the difference '
      + 'below would be vacuous').toBeLessThan(census.length);
    expect(unmovedWhereItShould, 'where the coast is NEW, the two re-derivations DIFFER: a world '
      + 'fact that changed nothing is the packet failing to do the one thing it claims').toEqual([]);

    // AND THE DIFFERENCE IS REPORTED, ENTITY BY ENTITY AND FIELD BY FIELD (design §22.1).
    const reported = [];
    for (const row of stride(census, 9)) {
      const { config, record } = worldFor(row);
      const control = rederive(record, config, EMPTY_DM_LAYER, ENGINE, DECLARATIONS);
      const moved = rederive(record, config, layer, ENGINE, DECLARATIONS);
      if (readAt(control.record, leaf).value === 'coastal') continue;
      reported.push(regenerationDeltaSize(deriveRegenerationDelta(control.record, moved.record, DECLARATIONS)));
    }
    expect(reported.length, 'the stride found no row whose coast is new, so the report below is vacuous')
      .toBeGreaterThan(0);
    expect(reported.filter((size) => size === 0), 'moving a settlement to the coast re-derives the '
      + 'world around it, and design §14 final rules that consequence by design rather than an error')
      .toEqual([]);
  }, 900_000);

  it('A2 — DORMANT AND ABSENT: no world-fact root re-derives exactly as today, and the inert worldFacts bag is read by nobody', () => {
    const { config, record } = worldFor(census[0]);
    const before = sha(record);

    // (1) NO WORLD-FACT ROOT: the config channel is never entered and `config′` IS `config`.
    const plain = layerOf([[rootKey('npc', record.npcs[0].id, 'role'), 'Warden']]);
    const dormant = rederive(record, config, EMPTY_DM_LAYER, ENGINE, DECLARATIONS);
    const rooted = rederive(record, config, plain, ENGINE, DECLARATIONS);
    expect(pinsFrom(record, EMPTY_DM_LAYER, DECLARATIONS, ENGINE).routed,
      'a dormant layer routes nothing').toEqual([]);
    expect(pinsFrom(record, plain, DECLARATIONS, ENGINE).routed,
      'a root of any other provenance takes the landed pin path and routes nothing').toEqual([]);
    expect(rooted.record.npcs.find((npc) => npc.id === record.npcs[0].id).role,
      'the plain root still lands, so unit A is invisible to every other card').toBe('Warden');

    // (2) THE INERT BAG. ⛔ Nobody writes `layer.worldFacts` — `applyEdit` stores a world-fact op
    // in `roots`, measured on all five fields — so a leaf that read it would report an empty
    // section for every edit a DM ever makes. A layer carrying a NON-EMPTY bag is byte-identical
    // to the same layer with an empty one, which is that inertness stated as a property.
    const withBag = { ...plain, worldFacts: { terrainOverride: 'desert', culture: 'norse' } };
    expect(sha(rederive(record, config, withBag, ENGINE, DECLARATIONS).record),
      'the inert bag reaches NOTHING: it is kept in the shipped shape because removing it is a '
      + 'persistence-shape change, and that is the owner\'s').toBe(sha(rooted.record));
    const bagOnly = { roots: {}, worldFacts: { terrainOverride: 'desert' }, minted: {}, phantoms: {} };
    expect(sha(rederive(record, config, bagOnly, ENGINE, DECLARATIONS).record))
      .toBe(sha(dormant.record));

    // (3) AND THE DELTA AGREES: no world-fact ROOT means no world-fact SECTION, whatever the bag holds.
    const delta = deriveRegenerationDelta(record, { ...record, dmLayer: withBag }, DECLARATIONS);
    expect(delta.dmFields.worldFacts, 'the section is built from roots and never from the bag').toEqual([]);
    expect(delta.dmFields.roots.map((entry) => entry.field), 'the plain root is still named').toEqual(['role']);
    expect(sha(record), 'the input record is byte-identical after every call').toBe(before);
  }, 300_000);

  it('A3 — NO SILENT FALLBACK, AND THE ENGINE WILL NOT HELP: an undeclared key, an out-of-set value and an unusable consult each REFUSE', () => {
    const { config, record } = worldFor(census[0]);
    const layer = layerOf([[rootKey('worldFact', 'world', 'culture'), 'dwarven']]);

    // ⛔ THE MEASUREMENT THAT MAKES THIS ARM THIS PACKET'S OWN: the ENGINE does not refuse a bad
    // world fact. `culture: 'dwarven'` resolves SILENTLY to 'mixed' — so an arm that passed
    // because the engine "handled" the value would have proved nothing at all.
    const normalised = generateSettlementPipeline({ ...config, culture: 'dwarven' }, null,
      { seed: record._seed, customContent: {} });
    expect(normalised.config.culture, 'the engine normalises an unknown culture instead of '
      + 'refusing it, which is why the throw below is this leaf\'s own').not.toBe('dwarven');
    expect(CULTURES.includes('dwarven'), 'the plant is outside EM-P3\'s canonical set').toBe(false);

    // (1) A VALUE OUTSIDE THE INJECTED OPTION SET: throws, naming the key and the accepted set.
    expect(() => rederive(record, config, layer, ENGINE, DECLARATIONS))
      .toThrow(/value_not_in_option_set/);
    expect(() => rederive(record, config, layer, ENGINE, DECLARATIONS)).toThrow(/config\.culture/);
    expect(() => rederive(record, config, layer, ENGINE, DECLARATIONS)).toThrow(/germanic/);

    // (2) A WORLD FACT WHOSE DECLARATION NAMES NO ENGINE KEY: throws. The stub consult declares a
    // world-fact row with no `inputKey`, which is the shape unit B's walker refuses on the real
    // table and which this leaf must refuse rather than guess a key for.
    const keyless = {
      declarationsFor: (cardType) => (cardType === 'worldFact'
        ? [{ card: 'worldFact', field: 'terrain', kind: 'pool', provenance: 'world-fact', outputKey: 'config.terrainType' }]
        : []),
      worldFactOptions: (field) => OPTION_SETS[field] ?? [],
    };
    expect(() => rederive(record, config, layerOf([[rootKey('worldFact', 'world', 'terrain'), 'coastal']]), ENGINE, keyless))
      .toThrow(/unknown_world_fact/);

    // (3) AN UNUSABLE INJECTED CONSULT: FAILS CLOSED, exactly as `usableDeclarations` already does
    // for a root. It validates nothing, so it REFUSES every world-fact root — including a
    // PERFECTLY VALID one — and the re-derivation is the one with no world fact in it at all.
    // ⛔ It can only shut the door, never widen it: nothing falls back to the stored value,
    // nothing is clamped, and no bad value continues into the engine.
    const leaf = declaredLeafOf('terrain');
    const valid = layerOf([[rootKey('worldFact', 'world', 'terrain'), 'coastal']]);
    expect(TERRAINS.includes('coastal'), 'the value is a real member, or arm (3) proves nothing').toBe(true);
    const adopted = rederive(record, config, valid, ENGINE, DECLARATIONS);
    expect(readAt(adopted.record, leaf).value, 'the same override lands with an ADOPTED consult, '
      + 'or the refusals below are indistinguishable from a channel that never worked').toBe('coastal');
    const shut = sha(rederive(record, config, EMPTY_DM_LAYER, ENGINE, DECLARATIONS).record);
    for (const notAdopted of [{ declarationsFor }, { declarationsFor, worldFactOptions: null }]) {
      const out = rederive(record, config, valid, ENGINE, notAdopted);
      expect(sha(out.record), 'a consult carrying no option-set member has not adopted the world-'
        + 'fact channel, so the door is SHUT and the run is the one with no world fact at all')
        .toBe(shut);
      expect(readAt(out.record, leaf).value, 'and the DM\'s value is NOT at the leaf').not.toBe('coastal');
      expect(out.unapplied.map((row) => row.key), '⛔ and it is not reported as a PIN refusal '
        + 'either: a routed world fact leaves the pin population entirely').toEqual([]);
    }
    // ⭐ NOT WIRED IS QUIET; WIRED AND WRONG IS LOUD. A consult that CARRIES the member and answers
    // nothing usable has adopted the channel and broken it, so it refuses by THROWING.
    expect(() => rederive(record, config, valid, ENGINE, { declarationsFor, worldFactOptions: () => 'not a set' }))
      .toThrow(/value_not_in_option_set/);

    // ⛔ AND NOTHING FELL BACK, CLAMPED OR WARNED: the record never moved.
    expect(sha(worldFor(census[0]).record)).toBe(sha(record));
  }, 300_000);

  it('A4 — THE STATED BLAST RADIUS IS COMPLETE: the culture reader set under src/generators is EXACT in both directions', () => {
    const files = walk(join(ROOT, 'src', 'generators'));
    expect(files.length, 'the src/generators walk found nothing, so the roster below is vacuous')
      .toBeGreaterThan(100);
    const readers = files.filter((rel) => readFileSync(resolve(ROOT, rel), 'utf-8').includes('culture')).sort();
    expect(
      readers,
      'the culture reader set under src/generators is EXACT in BOTH directions. An UNLISTED reader'
      + ' means the blast radius of a world-fact change grew without anybody saying so, which is'
      + ' what design §14 final\'s consequence-by-design ruling forbids this packet to let happen'
      + ' quietly; a MISSING listed one means the roster has aged instead of convicting. The set is'
      + ' STATED here and it is NOT bounded anywhere.',
    ).toEqual([...CULTURE_READERS].sort());
    // The two heads of the step graph are in it, which is the measured reason a culture change
    // re-derives essentially the whole world: both sit upstream of every chooser.
    expect(readers).toContain('src/generators/steps/resolveConfig.js');
    expect(readers).toContain('src/generators/steps/buildGenerationContext.js');
  });

  it('A5 — IDEMPOTENCY AND PURITY: three identical config\u2032 re-derives are byte-identical and nothing is mutated', () => {
    // \u26d4 THE SUBJECT MUST BE A RE-DERIVATION THAT ACTUALLY TOOK THE CONFIG CHANNEL. Without the
    // leaf clause below, this arm is green on a tree that REFUSES every world fact, because three
    // identical refusals are also byte-identical: a purity claim over a door that never opened.
    const leaf = declaredLeafOf('terrain');
    const verdicts = [];
    for (const row of stride(census, 13)) {
      const { config, record } = worldFor(row);
      const layer = layerOf([[rootKey('worldFact', 'world', 'terrain'), 'coastal']]);
      const recordBefore = sha(record);
      const configBefore = sha(config);
      const layerBefore = sha(layer);
      const runs = [0, 1, 2].map(() => rederive(record, config, layer, ENGINE, DECLARATIONS).record);
      verdicts.push(new Set(runs.map(sha)).size === 1
        && runs.every((each) => readAt(each, leaf).value === 'coastal')
        && sha(record) === recordBefore
        && sha(config) === configBefore
        && sha(layer) === layerBefore);
    }
    expect(verdicts.length, 'the stride is non-empty').toBeGreaterThan(0);
    expect(new Set(verdicts), 'same record, same config\u2032, same layer, same world, three times '
      + 'over, with the DM\'s fact standing at its declared leaf in all three; and the record, the '
      + 'stored config and the layer are all unmutated').toEqual(new Set([true]));
  }, 600_000);

  it('A7 — THE GOLDENS CANNOT SEE ANY OF IT: both fixtures are byte-identical and a no-layer re-derivation is still the committed golden', () => {
    // ⛔ BYTE-IDENTITY, BY SHA-256, AGAINST THE VALUES MEASURED AT THIS PACKET'S BASE. §11 makes a
    // single byte of movement a STOP, and a re-record is the chair's word and never a lane's.
    // 2026-10-01, the urban band (ODQ §934.86): both fixtures were re-recorded by the CHAIR through the signed door
    // (917834e22 generator master, 525 of 525 rows; 996063f9a dossier prose manifest, 980 of 1,050), so the two
    // digests below are the committed files' new bytes: 7177cd6e.. -> fd2cf1db.. and 88983938.. -> aefaf169... This
    // arm still asserts byte-identity against the committed value and still re-derives no-layer to the committed rows
    // (the stride loop below passed under the new master), which is the claim; a lane re-recording is still a STOP.
    // Then the druid rulings (ODQ §934.86 addendum 2), each through the door by the CHAIR: fd2cf1db.. -> 48f733d8.. (7c51ffec8)
    // -> bf978de7.. (72c97b788, J33) and aefaf169.. -> 8f02a2e6.. (baebe2cda) -> 7990bbfb.. (960d99a17, J33).
    // Then the Voice Program wave 2 (ODQ §934.88), through the door by the CHAIR: bf978de7.. -> 238a6374.. (a7202d720),
    // the arrival scene and the pressure sentence on their own streams; the prose manifest did not move.
    // Then wave 3, the arrival scene as a place: 238a6374.. -> 74a4c58d.. (dc8a022e1). Then wave 4 block 1, the hook's
    // structures: 74a4c58d.. -> f27114ca.. (6990709a0).
    // Then the UX consolidation (ODQ §934.101), each through the signed door, restated here by cure lane T11
    // (VERIFIER F10: this pin was the sixth the RS-21 shift did not restate): the generator master
    // f27114ca.. -> 3cc2b272.. (b16b40bb, service category fidelity RS-1..RS-13, 460 of 525 rows) and the prose
    // manifest 7990bbfb.. -> 7035dd43.. (2295930e, the same shift, 1,048 rows) -> 39f96324.. (8700be2c, T1-13's
    // no-market pool, 406 rows). No lane moved either file outside its door; the stride below still re-derives.
    // Then GS-2, one faction set (ODQ §934.101; docs/shift-records/2026-10-31-one-faction-set.json), lane G2: the
    // generator master 3cc2b272.. -> 590cb9ab.. (the GS-2 golden re-record, 525 of 525 rows) and the prose manifest
    // 39f96324.. -> aafa41e4.. (the GS-2 manifest re-record, 784 rows, every moved cell DS-GEN-2).
    // Then GS-1, tension variety (ODQ §934.101; docs/shift-records/2026-10-31-tension-variety.json), lane G3: the
    // generator master 590cb9ab.. -> 8355c460.. (the GS-1 golden re-record, 525 of 525 rows); the prose manifest
    // did not move.
    // Then FOOD-1 (ODQ §934.104; docs/shift-records/2026-11-03-food-1-one-food-record.json), lane DOORS: the generator
    // master 8355c460.. -> e9fe8b5b.. (525 of 525 rows) and the prose manifest aafa41e4.. -> f85bdd7a.. (222 rows).
    // Then FOOD-2 (ODQ §934.104; docs/shift-records/2026-11-03-food-2-food-base-numbers.json), lane DOORS: the generator
    // master e9fe8b5b.. -> 8d3ce803.. (525 of 525 rows) and the prose manifest f85bdd7a.. -> 74b3963f.. (978 rows).
    // Then FOOD-3 (ODQ §934.104; docs/shift-records/2026-11-03-food-3-food-diversity.json), lane DOORS: the generator
    // master 8d3ce803.. -> f1f24e86.. (525 of 525 rows) and the prose manifest 74b3963f.. -> aeee81fa.. (120 rows).
    // Then SIZE-2 (ODQ §934.104; docs/shift-records/2026-11-03-size-2-tier-noun-story-text.json), lane DOORS: the
    // generator master f1f24e86.. -> 1f402a82.. (192 of 525 rows); the prose manifest did not move.
    // Then SIZE-3 (ODQ §934.104; docs/shift-records/2026-11-03-size-3-guild-market.json), lane DOORS: the generator
    // master 1f402a82.. -> efa49945.. (191 of 525 rows) and the prose manifest aeee81fa.. -> cd112d2b.. (174 rows).
    // Then DEFENSE (ODQ §934.104; docs/shift-records/2026-11-03-defense-roster-pools.json), lane DOORS: the prose
    // manifest cd112d2b.. -> 5b26b0d4.. (1,018 rows); the generator master did not move.
    // Then X-49 (ODQ §934.104; docs/shift-records/2026-11-03-x49-stores-off-defense.json), lane DOORS: the prose
    // manifest 5b26b0d4.. -> 4b28e712.. (1,050 rows); the generator master did not move.
    // Then DEFENSE-2, the roster lines (ODQ §934.104; docs/shift-records/2026-11-03-defense-roster-lines.json), lane
    // DOORS: the generator master efa49945.. -> 7f1312d2.. (267 of 525 rows); the prose manifest did not move.
    // Then DEFENSE-2, the magic dependency (ODQ §934.104; docs/shift-records/2026-11-03-defense-magic-dependency.json),
    // lane DOORS: the generator master 7f1312d2.. -> 4c42885b.. (256 of 525 rows) and the prose manifest
    // 4b28e712.. -> 2865af22.. (512 rows).
    // Then FOOD-print (ODQ §934.104; docs/shift-records/2026-11-03-food-print-comfortable-pool.json), lane DOORS: the
    // prose manifest 2865af22.. -> 95ef4439.. (232 rows); the generator master did not move.
    // Then records 12–26 of the rung-1 landing (ODQ §934.105; docs/shift-records/2026-11-04-rung1-*.json, and
    // the window's earlier records under the same landing), re-keyed at the landed tip by LANDING-5 under the chair's
    // ruling 4 with no per-step census: the generator master 4c42885b.. -> e98702fe.. and the prose manifest
    // 95ef4439.. -> d43a3ae2.. . The stride below still re-derives every row to its committed digest.
    // Then record 28 of the rung-1 landing, THE V-SUMMARY-HOOKS CURE (ODQ §934.105;
    // docs/shift-records/2026-11-05-rung1-28-summary-hook-count.json), through the signed door at 0aea2b010: the
    // generator master e98702fe.. -> 26a02855.. (183 of 525 rows); the prose manifest did not move. That door act did
    // not restate this pin; restated here by LANDING-7 lane E (third seat), with the stride below re-deriving every
    // sampled row, no layer, to its committed digest at the restating tip.
    // Then record 34 of the rung-1 landing, THE FOOD PER CENT FROM THE POUNDS (ODQ §934.105;
    // docs/shift-records/2026-11-06-rung1-34-food-per-cent-from-pounds.json), through the signed door by LANDING-8 from
    // the stage at 18fd6b442: the generator master 26a02855.. -> e7e8a6ff.. (77 of 525 rows); restated in the same act.
    // The same record's second act: the prose manifest d43a3ae2.. -> 777e4b4b.. (24 of 1,050 rows, village|*|coastal|port).
    // Then WIRING-W0 record 02, ONE IMPORT SHARE (ODQ §934.105, the chair's R-W7 (c);
    // docs/shift-records/2026-11-07-w0-02-one-import-share.json), through the signed door from the stage at c99531cf9:
    // the generator master e7e8a6ff.. -> 1847e8b7.. (415 of 525 rows); the prose manifest did not move. Restated in the same act.
    // Then WIRING-W0 record 03, ONE FOOD-SOURCE COUNT (docs/shift-records/2026-11-07-w0-03-one-food-source-count.json), from
    // the stage at 3d1df12d7: the generator master 1847e8b7.. -> 8141a111.. (525 of 525 rows); the prose manifest did not move.
    // Then WIRING-W0 record 04, LEGACY ANNOTATIONS DATED AT BIRTH (docs/shift-records/2026-11-07-w0-04-legacy-annotations-dated.json),
    // from the stage at b893dcda1: the generator master 8141a111.. -> 98f99494.. (525 of 525 rows); the prose manifest did not move.
    // Then record 05, the annotation's date in one home (the asOf field withdrawn), from the stage at b79dfa98b:
    // 98f99494.. -> 06050f53.. (525 of 525 rows); the prose manifest did not move.
    // Then rung 2, THE POOL CENSUS COMPOSED (ODQ §934.105; docs/shift-records/2026-11-06-rung2-01-census-composed-generator-master.json,
    // 33 causes with their own-lineage rows inside, a ruled exception to one-cause-per-record — the chair, 2026-11-07),
    // through the signed door at the rung-2 landing's tip by LANDING-R2: the generator master e7e8a6ff.. -> d1429bcc..
    // (525 of 525 rows); restated in the same act. Its fourth record (docs/shift-records/2026-11-06-rung2-04-census-
    // composed-prose-manifest.json): the prose manifest 777e4b4b.. -> 373f2d55.. (1,050 of 1,050 rows); restated in that act.
    // Then the people car's landing (ODQ §934.105, 2026-11-07), one signed record per lane-cause, each written from its
    // stage with the door paths carried from the landing branch and restated here in the same act. Record 0a, the
    // review-intake lane (docs/shift-records/2026-11-07-people-land-0a-review-intake.json), from the stage at 5b444331a:
    // the generator master 06050f53.. -> b1be65e4.. (525 of 525 rows) and the prose manifest 777e4b4b.. -> 63c63a8b..
    // (8 of 1,050 rows). Record 0b, the W0 merge's composition over it (docs/shift-records/2026-11-07-people-land-0b-
    // w0-merge.json), from the stage at fc834a6bd: the generator master b1be65e4.. -> 6b0d226e.. (525 of 525 rows); the
    // prose manifest did not move.
    // Record 1, PEOPLE-1 CAST (docs/shift-records/2026-11-07-people-1-cast.json), from the stage at dc655f712: the
    // generator master 6b0d226e.. -> 58fb2164.. (525 of 525 rows) and the prose manifest 63c63a8b.. -> 22e1df2d..
    // (762 of 1,050 rows).
    // Record 2, PEOPLE-2 CAST-DERIVED (docs/shift-records/2026-11-07-people-2-cast-derived.json), from the stage at
    // 3aa160a70: the generator master 58fb2164.. -> 0e235c36.. (525 of 525 rows); the prose manifest did not move.
    // Record 3, PEOPLE-3 HOOKS (docs/shift-records/2026-11-07-people-3-hooks.json), from the stage at 0f930ce95: the
    // generator master 0e235c36.. -> bad219f2.. (525 of 525 rows) and the prose manifest 22e1df2d.. -> 4f4e6071..
    // (484 of 1,050 rows).
    // Record 4, PEOPLE-4 TIES (docs/shift-records/2026-11-07-people-4-ties.json), from the stage at c7d552370: the
    // generator master bad219f2.. -> 27de6ac3.. (525 of 525 (thorp 84, hamlet 84, village 84, town 105, city 84,
    // metropolis 84) rows); the prose manifest 4f4e6071.. -> ee573112.. (892 of 1,050 rows).
    // Record 5a, PEOPLE-5A DISPLAY (docs/shift-records/2026-11-07-people-5a-display.json), from the stage at
    // 053283dfd: the generator master 27de6ac3.. -> 47e48e47.. (172 of 525 (hamlet 84, village 72, city 12,
    // metropolis 4) rows); the prose manifest ee573112.. -> 86517b75.. (312 of 1,050 rows).
    // Record 5b, PEOPLE-5B EDIT (docs/shift-records/2026-11-07-people-5b-edit.json), from the stage at a725df7e4: the
    // generator master 47e48e47.. -> 8dc527fd.. (525 of 525 (thorp 84, hamlet 84, village 84, town 105, city 84,
    // metropolis 84) rows); the prose manifest did not move.
    // Record 6, PEOPLE-LAND SHIM OUT (docs/shift-records/2026-11-07-people-land-shim-out.json), from the stage at
    // 2981f23f6: the generator master 8dc527fd.. -> c7c11b0b.. (180 of 525 (thorp 12, hamlet 84, village 72, city 12)
    // rows); the prose manifest 86517b75.. -> ffc84348.. (312 of 1,050 rows).
    // Then the integration landing (MERGE-CAR, ODQ §934.105, 2026-11-08), the law of the chain: one record per first-parent
    // stage that moves a surface, restated here in the same act. Record A, the rung-2 landing's merge over the integration
    // branch (docs/shift-records/2026-11-08-merge-car-a-rung2-composition.json), from the stage at 572c15018: the generator
    // master c7c11b0b.. (carried, the car's) -> 6d651bde.. (525 of 525 rows) and the prose manifest ffc84348.. -> 1a6351f1..
    // (1,050 of 1,050 rows against record 0b's post-state). Record B, the people car's merge (docs/shift-records/2026-11-08-
    // merge-car-b-people-car-composition.json), from the stage at 8dff691f3: the generator master 6d651bde.. -> 9be37cae..
    // (525 of 525 rows) and the prose manifest 1a6351f1.. -> f2d3410b.. (832 of 1,050 rows).
    // Then the wave (MERGE-WAVE, ODQ §934.105, 2026-11-08), the same law: one record per moving first-parent merge point,
    // restated here in the same act; the prose manifest is signed ONCE at the wave's step 3.
    // Record 1, the W1 ECO merge (2026-11-08-merge-wave-1-w1-eco.json), from the stage at ea0e269a9:
    // the generator master 9be37cae.. -> 0580a38d.. (210 of 525 rows).
    // Record 2, the W2 DEF merge (2026-11-08-merge-wave-2-w2-def.json), from the stage at 82a4e2856:
    // the generator master 0580a38d.. -> 8e80cd6a.. (422 of 525 rows).
    // Record 3, the W3 POW merge (2026-11-08-merge-wave-3-w3-pow.json), from the stage at 1a160d599:
    // the generator master 8e80cd6a.. -> 20eca11e.. (525 of 525 rows).
    // Record 4, the W4 PEOPLE merge (2026-11-08-merge-wave-4-w4-people.json), from the stage at 66c23bfea:
    // the generator master 20eca11e.. -> 3873f90e.. (523 of 525 rows).
    // Record 5, the W5 HIS merge (2026-11-08-merge-wave-5-w5-his.json), from the stage at e510409b1:
    // the generator master 3873f90e.. -> 0fa3e014.. (525 of 525 rows).
    // Record 6, the W7 HOOKS merge (2026-11-08-merge-wave-6-w7-hooks.json), from the stage at 501c97412:
    // the generator master 0fa3e014.. -> ac300c3b.. (525 of 525 rows).
    // Record 7, the FIX-FOOD-ISOLATION merge (2026-11-08-merge-wave-7-food-isolation.json), from the stage at c6e8a4ad6:
    // the generator master ac300c3b.. -> 3c3ba783.. (73 of 525 rows).
    // Record 8, the FIX-PUBLIC-VEIL merge (2026-11-08-merge-wave-8-public-veil.json), from the stage at 7e65c7bec:
    // the generator master 3c3ba783.. -> b35d56c0.. (525 of 525 rows).
    // Record 10, the docks read (W5 HIS #10's gate; 2026-11-08-merge-wave-10-docks-read.json), from the stage at bcf3e7f8a:
    // the generator master b35d56c0.. -> 5f77f02f.. (37 of 525 rows).
    // Record 1 of the train, the ALLEGIANCE-CAR1 merge (2026-11-09-merge-train-1-car1.json), from the stage at e5f88930b:
    // the generator master 5f77f02f.. -> eb2db45f.. (525 of 525 rows).
    // Record 2 of the train, the ALLEGIANCE-CAR2 merge over the integration branch (2026-11-09-merge-train-2-car2.json), from the stage at f51058995:
    // the generator master eb2db45f.. -> 38229dd6.. (101 of 525 rows).
    // Record 3 of the train, the ALLEGIANCE-CAR3 merge over the integration branch (2026-11-09-merge-train-3-car3.json), from the stage at c6ded8e3a:
    // the generator master 38229dd6.. -> daedf3c6.. (170 of 525 rows).
    // Record 9 of the train, the ALLEGIANCE-CAR4 merge over the integration branch (2026-11-09-merge-train-9-car4.json), from the stage at 824a8ce2f:
    // the generator master daedf3c6.. -> e8901fee.. (525 of 525 rows).
    // Record 1 of the style wave's merge, the chair's words at SW-0's point (2026-11-09-style-2-merge-1-sw0.json), from the stage at ca15421ff:
    // the generator master e8901fee.. -> c46e7d69.. (1 of 525 rows).
    // Record 3 of the style wave's merge, the sw-2 institutions merge over the integration branch (2026-11-09-style-2-merge-3-sw2.json), from the stage at ef4645832:
    // the generator master c46e7d69.. -> 13d47ef6.. (369 of 525 rows).
    // Record 4 of the style wave's merge, the sw-3 realm-prose merge over the integration branch (2026-11-09-style-2-merge-4-sw3.json), from the stage at 1ef46ca30:
    // the generator master 13d47ef6.. -> 3bb1c433.. (34 of 525 rows).
    // Record 6 of the style wave's merge, the sw-5 crisis-vantages merge over the integration branch (2026-11-09-style-2-merge-6-sw5.json), from the stage at a7770ecfe:
    // the generator master 3bb1c433.. -> b9a9e693.. (192 of 525 rows).
    // Record 7 of the style wave's merge, the sw-b2 first-impressions merge over the integration branch (2026-11-09-style-2-merge-7-swb2.json), from the stage at 52da4542c:
    // the generator master b9a9e693.. -> ab57c9db.. (110 of 525 rows).
    // Record 9 of the style wave's merge, the sw-b5 frames merge over the integration branch (2026-11-09-style-2-merge-9-swb5.json), from the stage at 46e0121c2:
    // the generator master ab57c9db.. -> 3f587a09.. (524 of 525 rows).
    // Record 16 of the style wave's merge, the sw-7 power-side merge over the integration branch (2026-11-09-style-2-merge-16-sw7.json), from the stage at a3062d919:
    // the generator master 3f587a09.. -> 25824515.. (525 of 525 rows).
    // Record 17 of the style wave's merge, the sw-b1 contradictions merge over the integration branch (2026-11-09-style-2-merge-17-swb1.json), from the stage at 0f2cb865c:
    // the generator master 25824515.. -> 21b50e30.. (464 of 525 rows).
    // Record 19 of the style wave's merge, the sw-10 hooks merge over the integration branch (2026-11-09-style-2-merge-19-sw10.json), from the stage at 856de8427:
    // the generator master 21b50e30.. -> 16c01856.. (525 of 525 rows).
    // Record 22 of the style wave's merge, the sw-6 crisis-surfaces merge over the integration branch (2026-11-09-style-2-merge-22-sw6.json), from the stage at ac1442a3d:
    // the generator master 16c01856.. -> 2908b7a3.. (525 of 525 rows).
    // Record 24 of the style wave's merge, the sw-8 rename-powers merge over the integration branch (2026-11-10-style-2-merge-24-sw8.json), from the stage at c0433a1c7:
    // the generator master 2908b7a3.. -> 5020a5aa.. (525 of 525 rows).
    // Record 25 of the style wave's merge, the urban-fix merge over the integration branch (2026-11-10-style-2-merge-25-urban-fix.json), from the stage at fe81a843e:
    // the generator master 5020a5aa.. -> a1374044.. (387 of 525 rows).
    // Record 27 of the style wave's merge, the sw-9b-b merge over the integration branch (2026-11-10-style-2-merge-27-sw9b-b.json), from the stage at ee364b3ef:
    // the generator master a1374044.. -> 97936ac1.. (167 of 525 rows).
    // Record 42 of the style wave's merge, the coherence-quarrel merge over the integration branch (2026-11-12-style-2-merge-42-coherence-quarrel.json), from the stage at d4723749a:
    // the generator master 97936ac1.. -> 6f8317a8.. (476 of 525 rows).
    // Record 43 of the style wave's merge, the coherence-presume merge over the integration branch (2026-11-12-style-2-merge-43-coherence-presume.json), from the stage at f922124d0:
    // the generator master 6f8317a8.. -> 083542bb.. (505 of 525 rows).
    // Record 46 of the style wave's merge, the coherence-powers merge over the integration branch (2026-11-13-style-2-merge-46-coherence-powers.json), from the stage at 6aeaa4154:
    // the generator master 083542bb.. -> 5ef18089.. (393 of 525 rows).
    expect(shaOfFile(GOLDEN), 'tests/fixtures/generator-golden-master.json moved')
    // Record 47 of the style wave's merge, the coherence-agree merge over the integration branch (2026-11-13-style-2-merge-47-coherence-agree.json), from the stage at 9e2ae9035:
    // the generator master 5ef18089.. -> 7b7089fd.. (525 of 525 rows).
    // The close of the tail round (2026-11-15-the-close-of-the-tail-round.json, TAIL-CLOSE-DOORS-3), at the line's final tree (f76fe38fd; the doors at 752d74a15):
    // the generator master 7b7089fd.. -> e74b9398.. (525 of 525 rows).
    // The close of the round BAR2 (2026-11-15-the-close-of-the-round-bar2.json, BAR2-CLOSE-DOORS-2), at the joined line's 1011a8a91:
    // the generator master e74b9398.. -> 9fab7487.. (418 of 525 rows; the five builder branches' declared text cures).
    // The close of the round BAR3 (2026-11-16-the-close-of-the-round-bar3.json, BAR3-CLOSE-DOORS-2), at the doors' branch over fb59da43e and the second
    // repair seat's merge (b46b26d92): the generator master 9fab7487.. -> 6adede0d.. (521 of 525 rows; the round's declared text cures).
    // The close of the round BAR4 (2026-11-16-the-close-of-the-round-bar4.json, BAR4-CLOSE-DOORS-2), at the doors' branch e942f648 (it holds
    // Part 1's final tip 6483322cc): the generator master 6adede0d.. -> 03f9688f.. (390 of 525 rows; the round's declared cures, 1581ed12).
    // The close of the rounds BAR5 to BAR8 (2026-11-18-the-close-of-the-rounds-bar5-to-bar8.json, CLOSE-DOORS-2), at the doors' branch 2f4eb8acf (it
    // holds Part 1's final tip 0af60594a): the generator master 03f9688f.. -> d08ae44c.. (485 of 525 rows; the rounds' declared cures, b3cfdbcc3).
    // The last close before the deploy (2026-11-18-the-last-close-points-54-to-70.json, LASTCLOSE-SIGN), at lane/lastclose-sign-2026-11-18 over the
    // landings' tip cc11c9504 (points 54 to 70): the generator master d08ae44c.. -> 079bfce6.. (222 of 525 rows; the points' declared cures, a7a25bd39).
    // The whole copy of 2026-12-22 (2026-12-22-the-whole-copy-generator-golden-master.json, DIAL 1): the generator master 079bfce6.. -> 56e3f695..
    // (525 of 525 rows, and 84 more for the two new cultures; the record's causes).
    // The one recording after the last merges (2026-12-22-the-one-recording-generator-golden-master.json, DIAL 1): 56e3f695.. -> a8f15678.. (233 of 609 rows).
    // The one recording of 2026-12-23 (2026-12-22-the-powers-and-the-spelling-generator-golden-master.json, DIAL 1): a8f15678.. -> 0b058127.. (609 of 609 rows,
    // the pools' British spelling), then 2026-12-23-the-forge-stands-generator-golden-master.json, DIAL 2: 0b058127.. -> b7d6f552.. (241 of 609 rows, reworded lines).
    // The five cures of 2026-12-23 (2026-12-23-the-five-cures-generator-golden-master.json, DIAL 2): b7d6f552.. -> 134222df.. (172 of 609 rows, one tie line and one reason).
    // The second recording of 2026-12-23 (2026-12-23-the-second-recording-generator-golden-master.json, DIAL 5): 134222df.. -> 328d2278.. (609 of 609 rows,
    // the samples' cures and the tuning).
      .toBe('328d2278f63191b5f8d173696a2b020fb9d4e8d985179f38bb5975b4eee85fca');
    // Record 9, the composed-prose manifest signed ONCE at the wave's final tip (2026-11-08-merge-wave-9-composed-prose-
    // manifest.json), from the stage at 0c93f0ca0: the prose manifest f2d3410b.. -> 7bdc431e.. (1,050 of 1,050 rows).
    // Record 10 of the train, the composed-prose manifest signed ONCE at the train's final tip (2026-11-09-merge-train-10-
    // composed-prose-manifest.json), from the stage at 09c4435e0: the prose manifest 7bdc431e.. -> 083c8dd7.. (181 of 1,050 rows).
    // Closing act 2 of the style wave's merge, the composed-prose manifest signed ONCE at the final tip (2026-11-11-style-2-merge-
    // closing-2-composed-prose-manifest.json), from the stage at a3ea0d325: the prose manifest 083c8dd7.. -> 3b9ee8b6.. (1,050 of 1,050 rows).
    // The close of the round BAR2 (2026-11-15-the-close-of-the-round-bar2.json, BAR2-CLOSE-DOORS-2), at the joined line's 1011a8a91, the
    // surface left pending at the close of the tail round: the prose manifest 3b9ee8b6.. -> 551a5f5d.. (1,050 of 1,050 rows).
    // The close of the round BAR3 (2026-11-16-the-close-of-the-round-bar3.json, BAR3-CLOSE-DOORS-2), at the doors' branch over fb59da43e and the
    // second repair seat's merge: the prose manifest 551a5f5d.. -> be43267f.. (544 of 1,050 rows; the round's declared rewordings).
    // The close of the round BAR4 (2026-11-16-the-close-of-the-round-bar4.json, BAR4-CLOSE-DOORS-2), at the doors' branch over Part 1's final tip
    // 6483322cc, after the golden master and the fence: the prose manifest be43267f.. -> 99c8150a.. (734 of 1,050 rows; the round's declared cures).
    // The close of the rounds BAR5 to BAR8 (2026-11-18-the-close-of-the-rounds-bar5-to-bar8.json, CLOSE-DOORS-2), at the doors' branch over Part 1's
    // final tip 0af60594a, after the golden master and the fence: the prose manifest 99c8150a.. -> b0ec7651.. (704 of 1,050 rows; the rounds' declared cures).
    // The last close before the deploy (2026-11-18-the-last-close-points-54-to-70.json, LASTCLOSE-SIGN), on its branch over the landings' tip
    // cc11c9504, after the golden master and the fence: the prose manifest b0ec7651.. -> e4f5a46b.. (832 of 1,050 rows; the points' declared cures,
    // and the recorder's provenance moved by DESKS-2's A2).
    expect(shaOfFile(PROSE_GOLDEN), 'tests/fixtures/dossier-prose-manifest-golden.json moved')
    // The whole copy of 2026-12-22 (2026-12-22-the-whole-copy-dossier-prose-manifest.json, DIAL 1): the prose manifest e4f5a46b.. -> 5040647e..
    // (1,050 of 1,050 rows, and 168 more; the record's causes).
    // The one recording of 2026-12-23 (2026-12-23-the-forge-stands-dossier-prose-manifest.json, DIAL 2): 5040647e.. -> 9f3c2d72.. (766 of 1,218 rows,
    // the pools' British spelling).
    // The second recording of 2026-12-23 (2026-12-23-the-second-recording-dossier-prose-manifest.json, DIAL 5): 9f3c2d72.. -> 88808f8e.. (1,218 of 1,218 rows,
    // the towns' own facts; no written line changed).
      .toBe('88808f8edb14b6cce2d6b15a845b821d056186afbf3409c77b0b0d370da5df1b');

    // AND THE REASON THEY CANNOT MOVE: fresh generation passes no layer, so no world fact is ever
    // routed and `config′` is `config` itself. Measured against the committed manifest.
    expect(golden.length, 'the golden corpus is live').toBeGreaterThan(500);
    expect(Object.keys(manifest).length, 'the committed golden is live').toBe(golden.length);
    const misses = [];
    for (const row of stride(golden, 75)) {
      const { config, record } = worldFor(row);
      const out = rederive(record, config, EMPTY_DM_LAYER, ENGINE, DECLARATIONS);
      if (sha(out.record) !== manifest[keyOf(row)]) misses.push(keyOf(row));
    }
    expect(misses.length, 'the stride is non-empty, or the absence above is vacuous').toBe(0);
    expect(stride(golden, 75).length).toBeGreaterThan(0);

    // ⛔ AND `applyEdit`'s SHIPPED ENVELOPE IS UNTOUCHED: a world-fact op is still a `set-root`
    // into `roots`, with `worldFacts` empty, exactly as EM-B2a1 shipped it. EM-C4a's mutation-path
    // roster watches THIS function, and unit A did not move it.
    const applied = applyEdit(EMPTY_DM_LAYER, {
      kind: 'set-root', key: rootKey('worldFact', 'world', 'terrain'), cardType: 'worldFact', field: 'terrain', value: 'coastal',
    }, { isEditableCard, declarationsFor });
    expect(applied.ok).toBe(true);
    expect(Object.keys(applied.layer.roots)).toEqual(['worldFact:world:terrain']);
    expect(applied.layer.worldFacts, 'the bag stays empty: the DECLARATION routes a world fact, '
      + 'never its address in the layer').toEqual({});
    expect(Object.keys(WORLD_FACT_SOURCES), 'EM-P3\'s roster still carries every field this '
      + 'battery\'s adapter serves').toEqual(expect.arrayContaining(Object.keys(OPTION_SETS)));
  }, 900_000);

  it('A9 — THE ROUTE IS TOTAL OVER ALL FIVE FACTS (EM-B2b2): each DM word lands at its OWN declared outputKey, on three fixed rows', () => {
    // ⭐⭐ WHY THIS ARM EXISTS, AND WHY IT IS HERE RATHER THAN IN A FILE OF ITS OWN. A1 proves the
    // route for ONE fact, and a route proven on one member is a route measured on one member: the
    // gap it left was found by EM-R7's corpus ratchet and cured by EM-B2b2. MEASURED at
    // 795d2a582, with each fact's own in-set plant carried into `config′`:
    //
    //     terrain 3/3 · culture 3/3 · monsterThreat 3/3 · stressors 3/3 · resources 0/3
    //
    // `worldFact.resources` is the one fact whose declared `inputKey` is ALSO the key its producing
    // step WRITES BACK (`config.nearbyResources`), so the random branch re-rolled the roster and
    // the DM's word was gone on 62 of the 63 census rows. The totality below is the instrument that
    // would have said so at this packet's own landing, and it now covers every member in both
    // directions: a sixth fact joins it the day it joins the table.
    //
    // ⛔ IT READS `record.<outputKey>` AND NOT THE TIER-1 recordPath, deliberately. The tier-1 pair
    // is allowed to be a PREFIX of the landing address (the walker's own branch c), and for
    // `monsterThreat` it is exactly that — `record.config`, the WHOLE config. `outputKey` is the
    // one address that is EXACT for all five, which is what makes one loop able to hold all five.
    const PLANTS = Object.freeze({
      terrain: 'coastal',
      culture: 'norse',
      monsterThreat: MONSTER_THREAT_TIERS[MONSTER_THREAT_TIERS.length - 1],
      stressors: [Object.keys(STRESS_TYPE_MAP)[0]],
      resources: ['magical_node'],
    });
    const FIXED = [0, 21, 42];
    expect(FIELD_DECLARATIONS.worldFact.map((row) => row.field).sort(),
      'the five declared world facts, read from the table rather than re-typed here')
      .toEqual(Object.keys(PLANTS).sort());

    // ANTI-VACUITY, PER FACT AND IN BOTH DIRECTIONS: every plant is a member of the set the
    // consult serves (or the re-derivation would REFUSE rather than carry), and the world does not
    // already hold it on all three rows (or equality below would measure nothing).
    const outOfSet = Object.entries(PLANTS).filter(([field, value]) => {
      const members = OPTION_SETS[field] ?? [];
      return (Array.isArray(value) ? value : [value]).some((each) => !members.includes(each));
    });
    expect(outOfSet.map(([field]) => field), 'every plant is inside its own option set').toEqual([]);

    const landedAt = (record, row) => readAt(record, `record.${row.outputKey}`);
    const carried = {};
    const alreadyHeld = {};
    for (const row of FIELD_DECLARATIONS.worldFact) {
      carried[row.field] = 0;
      alreadyHeld[row.field] = 0;
      for (const index of FIXED) {
        const { config, record } = worldFor(census[index]);
        const control = rederive(record, config, EMPTY_DM_LAYER, ENGINE, DECLARATIONS);
        const layer = layerOf([[rootKey('worldFact', 'world', row.field), PLANTS[row.field]]]);
        const moved = rederive(record, config, layer, ENGINE, DECLARATIONS);
        if (sha(landedAt(control.record, row).value) === sha(PLANTS[row.field])) alreadyHeld[row.field] += 1;
        if (sha(landedAt(moved.record, row).value) === sha(PLANTS[row.field])) carried[row.field] += 1;
      }
    }
    expect(Object.entries(alreadyHeld).filter(([, held]) => held === FIXED.length).map(([field]) => field),
      'no fact is already at its plant on all three rows, or its carried count below is vacuous')
      .toEqual([]);
    expect(carried, 'EVERY declared world fact the DM edits stands at its OWN declared outputKey on '
      + 'every fixed row. A fact that carries on some rows and not others is the applied-looking-'
      + 'and-absent class, and it is the exact shape EM-B2b2 cured for `resources`.')
      .toEqual({ terrain: 3, culture: 3, monsterThreat: 3, stressors: 3, resources: 3 });
  }, 900_000);
});
