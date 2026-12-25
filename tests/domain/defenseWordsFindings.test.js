/**
 * Lane DEFENSE (2026-11-03): one set of defence facts, and the page checked against it.
 *
 * The corpus is 64 small places (thorp, hamlet, village in turn) born the way the app births
 * them: `birthConfig({ ...DEFAULT_CONFIG, settType })` after `loadGenerationLawPayloads()`,
 * seeds `defense-<tier>-<i>`. The text read is what the Defense tab renders from the writers
 * this lane owns: the five threat rows and their upkeep notes, the supporting-capability
 * rows the tab keeps, and every desk sentence the tab draws at its mounts.
 *
 * ⛔ The owner's word (2026-11-03, verbatim): "Do add storehouse months the economy tab." The
 * chair's ruling: the Defense tab prints NO stored food; its granary/stores row leaves the tab
 * entirely and the Economy tab prints the months once. `defenseFactsOf` keeps
 * `storedFoodMonths` for the certification check only.
 * ⭐ G6 #9 (WORDS-2, the tenth chair's ruling): where the beasts row already says the place has no wall, the unwalled
 * wall-rationale line (the second on the tab) yields at the two read sites (`defenseDeskRead.js`, `printProse.js`, through
 * `stateProse/wallYield.js`); red first by name on 0ec96f13d8 (V dp-hamlet-114, -115, -126).
 * ⭐ Since X-52 (lane DEFENSE-3) the tab carries ONE "Food endurance" line that reads the food
 * record for a siege and links to the Economy tab's stores row; the silence pin lifts it out.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { defenseFactsOf } from '../../src/domain/defense/defenseFacts.js';
import { defenseWordsFindings } from '../../src/domain/coherence/defenseWordsFindings.js';
import { buildThreatAssessment } from '../../src/domain/display/threatAssessment.js';
import { deriveDefenseReadiness, deriveSupportingCapabilities } from '../../src/domain/display/defenseDisplay.js';
import {
  defenseCriminalProse, defenseForcesProse, defenseMilitaryStatusProse, defensePostureProse,
  defenseStateProse, defenseSupportingProse, defenseThreatProse, defenseWallRationaleProse,
} from '../../src/domain/display/stateProse/defenseStateProse.js';
import { drawnAtMount } from '../../src/domain/display/stateProse/dossierMounts.js';
import { tierNounFor } from '../../src/domain/display/stateProse/weaveBlock.js';
import { deriveCriminalStructure } from '../../src/domain/display/defenseDisplay.js';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { defenseDeskRead } from '../../src/components/new/defenseDeskRead.js';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { pageTextsOf } from '../helpers/oppositeSentencePairs.mjs';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { pickKeyOf } from '../../src/domain/display/pickKey.js'; // point 124: the desks' seed is the town's pick key

const SMALL = ['thorp', 'hamlet', 'village'];

/** Any sentence about stored food or a granary: the Economy tab's fact, never the Defense tab's. */
const STORED_FOOD_RE = /\bgranar(?:y|ies)\b|\bfood (?:reserves|buffer|stored)\b|\b(?:household|common) stores\b|\bstored food\b|\bmonths? (?:of food|in store)\b|\bweeks of food\b|\bput by\b|\bLogistics & Supply\b|\bNo reserves\b/i;

/** @param {string} tier @param {number} i */
function born(tier, i) {
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed: `defense-${tier}-${i}` });
}

/**
 * The Defense tab's text from the writers this lane owns, drawn the way DefenseTab.jsx draws
 * it (same mounts, same lenses, the same Economic Backing fold).
 * @param {any} r
 * @returns {string[]}
 */
function ownedDefenseText(r) {
  const opts = { seed: String(pickKeyOf(r, r?._seed ?? '')), audience: 'dm', tierNoun: tierNounFor(r.tier) };
  /** @type {string[]} */
  const out = [];
  /** @param {string} mount @param {any} rung */
  const say = (mount, rung) => { const s = drawnAtMount(mount, rung)?.sentence; if (s) out.push(s); };
  const desk = defenseStateProse(r, opts);
  if (drawnAtMount('defense.publicOrder', desk.publicOrder?.rung)?.sentence) out.push(desk.publicOrder.beside);
  const posture = defensePostureProse(r, opts);
  if (drawnAtMount('defense.postureHeader', posture.posture?.rung)?.sentence) out.push(posture.posture.beside);
  const status = defenseMilitaryStatusProse(r, opts);
  for (const k of ['override', 'viability']) say('defense.militaryStatus', status[k]);
  const threat = defenseThreatProse(r, opts);
  for (const k of ['beasts', 'invasion', 'internal', 'economic', 'disaster']) say('defense.threatAssessment', threat[k]);
  const forces = defenseForcesProse(r, opts);
  for (const k of ['fortification', 'force', 'contracted', 'charter', 'arcane']) say('defense.armedForces', forces[k]);
  say('defense.wallRationale', defenseWallRationaleProse(r, opts).rationale);
  const supporting = defenseSupportingProse(r, opts);
  for (const k of ['logistics', 'naval']) say('defense.supportingCapabilities', supporting[k]);
  say('defense.criminalStructure', defenseCriminalProse(r, deriveCriminalStructure(r)?.key || null, opts).structure);
  for (const row of buildThreatAssessment(r)) out.push(row.assess);
  for (const row of deriveDefenseReadiness(r)) if (row.fundingNote) out.push(row.fundingNote);
  for (const cap of deriveSupportingCapabilities(r)) if (cap.label !== 'Economic Backing') out.push(`${cap.status}. ${cap.note}`);
  return out.filter(Boolean);
}

/** @type {Array<{ seed: string, settlement: any }>} */
const CORPUS = [];

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (let i = 0; i < 64; i += 1) {
    const tier = SMALL[i % 3];
    CORPUS.push({ seed: `defense-${tier}-${i}`, settlement: born(tier, i) });
  }
}, 120_000);

/** @param {string} seed */
const world = (seed) => {
  const hit = CORPUS.find((row) => row.seed === seed);
  if (!hit) throw new Error(`no corpus world ${seed}`);
  return hit.settlement;
};

describe('defenseFactsOf reads the roster and the engine\'s months', () => {
  it('a hamlet whose only defence is an adventurers\' hall has no garrison, no walls, and its months of food', () => {
    const s = world('defense-hamlet-1');
    const f = defenseFactsOf(s);
    expect(f.hasGarrison).toBe(false);
    expect(f.hasWalls).toBe(false);
    expect(f.hasCharter).toBe(true);
    expect(f.forceName).toBe("Adventurers' charter hall");
    expect(f.storedFoodMonths).toBe(s.economicState.foodSecurity.storageMonths);
    expect(f.storedFoodMonths).toBeGreaterThan(0);
  });

  it('a palisade is an enclosure of timber, not stone walls', () => {
    const f = defenseFactsOf(world('defense-thorp-3'));
    expect(f.hasWalls).toBe(true);
    expect(f.wallKind).toBe('palisade');
    expect(f.hasPalisade).toBe(true);
    expect(f.hasGarrison).toBe(false);
    expect(f.defenceNames).toEqual(['Palisade']);
  });

  // ⭐ RE-KEYED BY IDENTITY (LANDING-7 lane D, 2026-11-06): the healer's village was
  // defense-village-17; the X-46-3 institution budget (compose 90dc22f18) cut it to 8 houses at
  // 124 souls and the healer went with them, so the tab rightly reads "Clergy care". The first
  // village of this corpus that seats the same 'Healer (divine, 1st level)' and no hospital is 47.
  it('a 1st-level healer is a healer and not a hospital', () => {
    const f = defenseFactsOf(world('defense-village-47'));
    expect(f.hasHospital).toBe(false);
    expect(f.hasHealer).toBe(true);
    expect(f.healerName).toBe('Healer (divine, 1st level)');
  });

  it('a citizen militia is the force when nothing outranks it; a real hospital is a hospital', () => {
    const f = defenseFactsOf({ institutions: [{ name: 'Citizen militia' }, { name: 'Small hospital' }] });
    expect(f.hasMilitia).toBe(true);
    expect(f.forceName).toBe('Citizen militia');
    expect(f.hasHospital).toBe(true);
    expect(f.storedFoodMonths).toBeNull();
  });
});

describe('defenseWordsFindings', () => {
  it('a garrison sentence planted on a place with no garrison is found', () => {
    const s = world('defense-hamlet-1');
    const found = defenseWordsFindings(s, 'The garrison drills at dawn. The hall posts bounties.');
    expect(found.length).toBeGreaterThanOrEqual(1);
    expect(found[0].term).toBe('garrison');
  });

  it('a sentence that states the absence is not a finding', () => {
    const s = world('defense-hamlet-1');
    expect(defenseWordsFindings(s, 'No walls or garrison. Better than nothing, well short of a hospital.')).toEqual([]);
    expect(defenseWordsFindings(s, 'It could keep soldiers and does not.')).toEqual([]);
  });

  it('"no food reserves" is found while the engine holds months of food', () => {
    const s = world('defense-hamlet-1');
    expect(defenseWordsFindings(s, 'No food reserves. A crop failure causes immediate hardship.')
      .map((f) => f.term)).toEqual(['no food stored']);
  });
});

describe('the Defense tab says only what the place has', () => {
  // RE-PICKED BY THE PREMISE (THE FLIP, CLOSE-6 F-FORTUNE, 2026-11-23): lit, defense-hamlet-1 stands Prosperous and its purse
  // funds the hall in full, so no note is written. The case's own predicate (a charter hall, no walls and no garrison, and
  // the purse short, keepOfRecord(...).funded under 1) holds on no defense-hamlet of 1,000 lit (56 charter-only hamlets, every
  // one standing Comfortable or Prosperous) and no thorp of 400 seats a charter hall, so the row takes the next size up that
  // holds it: defense-village-16 (Moderate), the lowest of 400 (16 204), born here beside the corpus (was defense-hamlet-1)
  it('the charter-hall village (defense-village-16) no longer prints "garrison pay" beside "No walls or garrison"', () => {
    const s = born('village', 16);
    const row = deriveDefenseReadiness(s).find((r) => r.label === 'Invasion & War');
    // anchored: the next line pins the same note's whole text
    expect(row.fundingNote).not.toMatch(/garrison pay/);
    expect(row.fundingNote).toMatch(/^Money is short: the adventurers\u2019 charter hall gets \d+% of its upkeep\.$/);
  });

  // ⭐ RE-KEYED BY IDENTITY TO THE LABEL (COHERENCE-UPKEEP-4, the chair's ruling P1 of 2026-11-12):
  // the gate reads the prosperity label now (COHERENCE-UPKEEP 07ebe8bdc), and defense-thorp-3 is
  // Comfortable, so its gate stands at the identity and writes no note. The first place of this
  // corpus whose one defence is a palisade and whose label is below Comfortable is
  // defense-hamlet-13 (Struggling; its roster names it "Palisade or earthworks").
  // ⭐ RE-KEYED BY IDENTITY TO THE STANDING LABEL (COHERENCE-UPKEEP-5, the chair's R3): pay reads the label the
  // place had before its crisis, and defense-hamlet-13 was Comfortable before it (Struggling while it lasts),
  // so its gate stands at the identity and writes no note. No place of this corpus has a palisade for its one
  // defence below Comfortable standing; the first of its seed family that does is defense-thorp-20
  // (Moderate; its roster names it "Palisade"), born here beside the corpus.
  // RE-PICKED BY THE PREMISE (THE FLIP, CLOSE-6 F-FORTUNE, 2026-11-23): lit, defense-thorp-20 stands Comfortable, so its gate
  // stands at the identity. Re-scanned defense-thorp-0..199 lit for the case's own predicate (a palisade its one defence, and
  // the purse short, keepOfRecord(...).funded under 1): 35 144 154 168; 35 is the first (Moderate; was defense-thorp-20)
  it('a palisade never pays "garrison pay": the note names the palisade', () => {
    // ROUND 1, wealth (2026-12-25): the lead "Money is short" is said below Moderate alone, so the case is thorp 71 (Poor); 35 keeps the note without it
    for (const [i, note] of /** @type {Array<[number, RegExp]>} */ ([[71, /^Money is short: the palisade gets \d+% of its upkeep\.$/], [35, /^The palisade gets \d+% of its upkeep\.$/]])) {
      const thorp = born('thorp', i);
      const row = deriveDefenseReadiness(thorp).find((r) => r.label === 'Invasion & War');
      expect(defenseFactsOf(thorp).defenceNames, 'anchored: the palisade is its one defence').toEqual(['Palisade']);
      expect(row.fundingNote).toMatch(note);
    }
  });

  it('"Hospital present" only with a real hospital; a healer is named as a healer', () => {
    const s = world('defense-village-47'); // re-keyed from 17 with the arm above (X-46-3 budget)
    const med = deriveSupportingCapabilities(s).find((c) => c.label === 'Medical Readiness');
    expect(med.status).toBe('Healer');
    expect(med.note).toContain('Healer (divine, 1st level)');
    const disaster = buildThreatAssessment(s).find((r) => r.label === 'Disasters & Famine').assess;
    // anchored: the row was found by its label (a missing row throws on .assess) and the healer is named above
    expect(disaster).not.toMatch(/Hospital/);
  });

  it('the Defense tab\'s rendered text carries no stored-food or granary sentence except the one Food endurance line (the owner\'s words: stored food is the Economy tab\'s; its siege reading is Food endurance)', () => {
    // The tab's own markup (React SSR; collapsed rows are not in it) PLUS every row the tab
    // renders on expansion, drawn the way the tab draws it.
    // ⭐ X-52 (lane DEFENSE-3; the owner, 2026-11-03: "i think stored food should have a version
    // or reference in defense because that is a major compoenent of a siege warfare", then "call
    // it food endurance rather than siege endurance"): ONE line reads the food record for a
    // siege and is a door to the Economy tab's stores row (tests/domain/foodEnduranceLine.test.js
    // pins it). It is lifted out, once, and everything else stays silent about stored food.
    expectNoSeedFailures(collectSeedFailures(CORPUS, ({ seed, settlement }) => {
      const html = renderToStaticMarkup(React.createElement(DefenseTab, { settlement }));
      const enduranceLines = html.match(/<p data-testid="defense-food-endurance"[\s\S]*?<\/p>/g) || [];
      expect(enduranceLines, seed).toHaveLength(1);
      const markup = html.replace(enduranceLines[0], ' ')
        .replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
      const text = [markup, ...ownedDefenseText(settlement)].join('\n');
      expect(text, seed).toMatch(/\bDisasters and famine\b/);
      // anchored: the same text matched Disasters and famine on the line above
      expect(text, seed).not.toMatch(STORED_FOOD_RE);
    }), 'no stored-food sentence beside the one Food endurance line');
  });

  it('over 64 small places, no owned Defense sentence claims a defence, a hospital or an empty store the record lacks', () => {
    const offenders = CORPUS
      .map(({ seed, settlement }) => ({ seed, found: defenseWordsFindings(settlement, ownedDefenseText(settlement)) }))
      .filter((row) => row.found.length > 0)
      .map((row) => `${row.seed}: ${row.found.map((f) => `[${f.term}] ${f.sentence}`).join(' | ')}`);
    expect(offenders).toEqual([]);
  });
});

/**
 * MATCHER (PROSE-2, 2026-11-20; brief docs/chair/2026-11-20/content/prose/briefs/MATCHER.md, the chair's ruling of
 * 18:19 UTC): a walls, soldier or garrison term is a finding only when the sentence claims THIS PLACE has that defence.
 *
 * (a) THE FALSE MATCHES GO QUIET. Every distinct `defense-words` sentence the receipt's battery found at the 97
 * `needs_review` places with no critical issue among `hxd-<size>-0..49` (GEN11-FIELDS's 300; born as its census births,
 * no compose; exported per stored field at base b9ab84760). Each row: the term, the facts it was judged against (the
 * roster stub below rebuilds them, pinned first), the field(s) that held it, the findings it made, the sentence with the
 * place's own name masked as `#`. 38 rows (26 distinct sentences), 127 findings.
 *
 * (b) CONTROLS STAY RED. The claiming sentences already in the battery's own tests, plus this lane's own controls
 * written close to the excuses. They pass before AND after the rule.
 */
describe('MATCHER · a defence term is a finding only as a claim about this place', () => {
  /** @type {Record<string, Array<{ name: string }>>} one roster row per fact the measured places held */
  const ROW = { W: [{ name: 'Palisade' }], G: [{ name: 'Garrison' }], M: [{ name: 'Mercenary company' }], H: [{ name: 'Small hospital' }] };
  /** @param {string} key e.g. '-', 'W', 'GM' @returns {{ institutions: Array<{ name: string }> }} */
  const stubOf = (key) => ({ institutions: key === '-' ? [] : [...key].flatMap((k) => ROW[k]) });
  /** @type {Record<string, (f: any) => boolean>} the fact whose absence the term was judged against */
  const ABSENT = {
    walls: (f) => !f.hasWalls,
    soldiers: (f) => !f.hasGarrison && !f.hasMercenary,
    garrison: (f) => !f.hasGarrison,
    hospital: (f) => !f.hasHospital,
  };

  /** @type {ReadonlyArray<[string, string, string, number, string]>} [term, facts, field(s), findings, sentence] */
  const MEASURED = [
    ['garrison', 'M', 'availableServices.employment[].desc', 1, 'Hire trained soldiers for military campaigns, garrison duty, and escorts.'],
    ['garrison', 'M', 'institutions[].desc', 1, 'Offers caravan escort, garrison contracts, and short-term military hire at day-wage rates.'],
    ['hospital', '-', 'institutions[].desc', 1, 'It may keep a hospital or a school.'],
    ['hospital', 'W', 'institutions[].desc', 1, 'It may keep a hospital or a school.'],
    ['hospital', 'WGM', 'institutions[].desc', 1, 'It may keep a hospital or a school.'],
    ['hospital', '-', 'institutions[].desc', 2, 'May operate hospital/school.'],
    ['hospital', 'GM', 'institutions[].desc', 1, 'May operate hospital/school.'],
    ['hospital', 'W', 'institutions[].desc', 1, 'May operate hospital/school.'],
    ['soldiers', '-', 'history.founding.foundedBy', 14, 'a discharged soldier who liked the view and had nowhere better to be'],
    ['soldiers', 'W', 'history.founding.foundedBy', 3, 'a discharged soldier who liked the view and had nowhere better to be'],
    ['soldiers', 'W', 'institutions[].desc', 1, "A district of stables and horse dealers, with farriers among them. Anyone who needs a new mount can find one here."],
    ['soldiers', 'W', 'institutions[].desc', 1, 'A drinking hall where retired soldiers and mercenaries gather.'],
    ['soldiers', '-', 'history.founding.reason', 1, 'began when a failed soldier received a land grant and the soil turned out to be good'],
    ['soldiers', 'W', 'history.founding.reason', 1, 'began when a failed soldier received a land grant and the soil turned out to be good'],
    ['soldiers', 'W', 'availableServices.equipment[].desc', 3, 'Practical clothing for soldiers and servants.'],
    ['soldiers', '-', 'npcs[].physical.clothes', 4, "a soldier's plain clothes with an officer's badge"],
    ['soldiers', 'W', 'npcs[].physical.clothes', 4, "a soldier's plain clothes with an officer's badge"],
    ['soldiers', 'H', 'institutions[].desc', 1, 'Stabling, horse-dealing, and farriery, all in one quarter. Merchants, soldiers, and travellers look here for a fresh mount.'],
    ['soldiers', 'W', 'institutions[].desc', 3, 'Stabling, horse-dealing, and farriery, all in one quarter. Merchants, soldiers, and travellers look here for a fresh mount.'],
    ['soldiers', 'W', 'institutions[].desc', 1, 'Where retired soldiers and sellswords do their drinking.'],
    ['walls', '-', 'institutions[].desc', 1, 'A large walled compound built for desert traders: camel stabling, storage under lock, a well, and beds for fifty.'],
    ['walls', 'G', 'institutions[].desc', 1, 'A stout walled enclosure for desert merchants, with stabling for camels, locked stores, a well, and sleeping room for fifty.'],
    ['walls', '-', 'institutions[].desc', 2, 'A large walled compound for desert merchants: stabling for camels, locked storage, a well, and sleeping quarters for fifty.'],
    ['walls', 'H', 'institutions[].desc', 1, 'A large walled compound for desert merchants: stabling for camels, locked storage, a well, and sleeping quarters for fifty.'],
    ['walls', '-', 'institutions[].desc', 11, 'A walled plot at the edge of the settlement, gated against livestock and kept by the households in turn.'],
    ['walls', '-', 'institutions[].desc', 17, 'A walled plot gated against livestock, kept by the households in turn.'],
    ['walls', '-', 'institutions[].desc', 1, 'A walled waystation where merchants, their beasts, and their goods can spend a night in safety.'],
    ['walls', '-', 'culturalIdentity.architecturalDetail', 4, 'gates and low walls divide the planted courts from the lane'],
    ['walls', '-', 'arrivalScene', 3, 'Gates, low walls, and planted courtyards divide public from household space.'],
    ['walls', '-', 'spatialLayout.layout', 9, 'Stone-walled holdings climbing a south-facing hillside'],
    ['walls', 'GM', 'institutions[].desc', 1, 'Takes in abandoned infants and small children and keeps them in basic care until they are apprenticed, placed with families, or raised on within its walls.'],
    ['walls', '-', 'history.historicalEvents[].lastingEffects[] + history.currentTensions[].lastingEffects[]', 2, "The merchant quarter and the labourers' quarter remain walled apart"],
    ['walls', 'G', 'history.historicalEvents[].lastingEffects[]', 3, "The merchant quarter and the labourers' quarter remain walled apart"],
    ['walls', 'H', 'history.historicalEvents[].lastingEffects[] + history.currentTensions[].lastingEffects[]', 3, "The merchant quarter and the labourers' quarter remain walled apart"],
    ['walls', '-', 'npcs[].presentation.impression', 2, 'The walls are covered with charts weighted down by stones.'],
    ['walls', '-', 'culturalIdentity.builtForm + culturalNotes', 16, 'Each ward is laid out on straight streets, with shop houses, walled compounds, tiled roofs, and garden courts.'],
    ['walls', 'G', 'history.legacyAnnotations[].annotation', 3, "What it left behind (the merchant quarter and the labourers' quarter remain walled apart) is still part of the place."],
    ['walls', 'H', 'history.legacyAnnotations[].annotation', 1, "What it left behind (the merchant quarter and the labourers' quarter remain walled apart) is still part of the place."],
  ];
  /**
   * The measured sentences the rule does NOT excuse (they stay findings): the monastery's hospital lines are a REAL
   * fault where no hospital stands (the chair's ruling of 18:46): cured in the data rows by a later unit (WORDING-CURE),
   * never excused by the checker. The foundling home's "raised on within its walls" stood here too until 2026-12-25: the
   * children raised on there say whose walls they are, soakDefenceReach.test.js (F11) already read it so, and the staff's
   * page of broken settlements counts what is found. The same words of the place ("Its walls are kept by the households in
   * turn.") are a claim still.
   */
  const UNEXCUSED = new Set([
    'May operate hospital/school.',
    'It may keep a hospital or a school.',
  ]);

  it('the measured set: 38 rows, 26 distinct sentences, 127 findings; every row\'s facts lack its term', () => {
    expect(MEASURED).toHaveLength(38);
    expect(new Set(MEASURED.map((row) => row[4])).size).toBe(26);
    expect(MEASURED.reduce((n, row) => n + row[3], 0)).toBe(127);
    const wrong = MEASURED.filter(([term, key]) => {
      const f = defenseFactsOf(stubOf(key));
      const held = { W: f.hasWalls, G: f.hasGarrison, M: f.hasMercenary, H: f.hasHospital };
      const rebuilt = Object.entries(held).filter(([, v]) => v).map(([k]) => k).join('') || '-';
      return rebuilt !== key || !ABSENT[term](f);
    });
    expect(wrong).toEqual([]);
  });

  // One registered test per half (a loop of `it` would park this file in the sovereignty walker's census); each
  // failing row is named in the list the assertion prints.
  it('(a) every measured row the rule excuses is quiet (32 rows, 24 distinct sentences, 120 findings)', () => {
    const excused = MEASURED.filter((row) => !UNEXCUSED.has(row[4]));
    expect(excused).toHaveLength(32);
    expect(new Set(excused.map((row) => row[4])).size).toBe(24);
    expect(excused.reduce((n, row) => n + row[3], 0)).toBe(120);
    const stillFound = excused
      .filter(([, key, , , sentence]) => defenseWordsFindings(stubOf(key), sentence).length > 0)
      .map(([term, key, field, , sentence]) => `[${term} · ${key} · ${field}] ${sentence}`);
    expect(stillFound).toEqual([]);
  });

  it('(a) the measured rows the rule does not excuse stay findings (6 rows, 2 distinct sentences, 7 findings: the monastery\'s two hospital lines)', () => {
    const unexcused = MEASURED.filter((row) => UNEXCUSED.has(row[4]));
    expect(unexcused).toHaveLength(6);
    expect(new Set(unexcused.map((row) => row[4])).size).toBe(2);
    expect(unexcused.reduce((n, row) => n + row[3], 0)).toBe(7);
    for (const [term, key, , , sentence] of unexcused) {
      expect(defenseWordsFindings(stubOf(key), sentence).map((f) => f.term)).toEqual([term]);
    }
  });

  /**
   * The claiming sentences already in the battery's own tests that a bare roster must flag: this file's planted
   * garrison line, and the claims `tests/generators/soakDefenceReach.test.js` keeps red (its CLAIMS list, its
   * perimeter claims and the reserve line). `tests/generators/defenceTwinLines.test.js` pins its own ten declared
   * originals as findings on a bare place in its own run; this file's "no food reserves" line is pinned above.
   */
  /** @type {ReadonlyArray<[string, string]>} [term, sentence] */
  const BATTERY_CONTROLS = [
    ['garrison', 'The garrison drills at dawn. The hall posts bounties.'],
    ['walls', 'The population that now fills these walls is neither fixed nor familiar.'],
    ['garrison', 'Manouel Iasites has begun collecting a road toll for the garrison.'],
    ['walls', 'Stone-walled village on a south-facing slope, paths converging at the market cross'],
    ['soldiers', 'There are soldiers on Satyawadi\'s streets, but they move in pairs and do not linger.'],
    ['soldiers', "The flags above Ashby's gatehouse are not the settlement's own, and neither is the uniform of the two soldiers at the gate."],
    ['garrison', 'The garrison handles bodies, the clergy handles minds, and both would prefer the other operated at lower volume.'],
    ['hospital', 'Land grants, hospitals and moral authority give them a say in most public matters.'],
    ['walls', 'A walled plot by the church, and the walls of the town are thin.'],
    ['walls', 'Outside the walls, the camps grow by the week.'],
    ['walls', 'A walled town on the river.'],
    ['walls', "The town's walls are older than its charter."],
    ['walls', 'Ashby can put a real body of armed men on its walls.'],
    ['walls', 'The settlement keeps more in reserve than its size explains: granaries a little too large, walls a little too strong.'],
  ];
  /** This lane's own controls, each written to sit beside an excuse and still claim the place's defence. */
  /** @type {ReadonlyArray<[string, string]>} [term, sentence] */
  const NEW_CONTROLS = [
    ['walls', 'Its walls are kept by the households in turn.'],
    ['soldiers', 'Soldiers stand at the gate.'],
    ['garrison', 'The garrison drills in the square.'],
    ['walls', 'The village is walled against raiders.'],
    ['walls', 'A walled village of stone holdings climbs the hillside.'],
    ['walls', 'Low walls ring the village.'],
    ['walls', 'The walls are covered with moss and ivy.'],
    ['walls', 'The quarters were walled apart once, and the walls of the village still stand.'],
    ['garrison', 'Garrison duty falls to the young men of the village.'],
    ['soldiers', 'Retired from the field, the soldiers still stand watch at the gate.'],
    ['soldiers', 'Soldiers keep order among the merchants and travellers.'],
    ['soldiers', "The soldiers' barracks stand by the gate."],
    ['garrison', 'Discharged soldiers and the garrison share the square.'],
    ['hospital', 'The village keeps a hospital for the sick.'],
  ];
  const BARE = { institutions: [] };

  /**
   * 2026-12-25: what fresh settlements of every size still raised, and what a reading of every stored line of the houses adds: not one of
   * them says that this place has walls, soldiers or a garrison. Each has a claim beside it, close to its own words, that must stay a finding.
   */
  /** @type {ReadonlyArray<[string, string, string]>} [term, what claims nothing, what claims it] */
  const NAMED_LATER = [
    ['soldiers', 'A drinking hall for old soldiers and mercenaries put out to pasture.', 'Old soldiers and mercenaries hold the gate.'],
    ['soldiers', "Broad and scarred, with a soldier's handshake and a cup ready for anyone who has served.", "A soldier's hand is on every gate."],
    ['walls', 'Fires bricks short to save fuel, and the walls built with them crumble in a few hard winters', 'The walls built with them still keep raiders out.'],
    ['walls', 'The flood left a tidemark on the lower walls of the oldest houses.', 'The flood left a tidemark on the lower walls of the village.'],
    ['walls', 'Behind its walls, merchants shelter their animals and cargo overnight, and pay for water, fodder, and guard.', 'Behind its walls, the village waits.'],
    ['walls', 'An overnight stop behind walls for caravans and long-haul travellers, with stabling, a well, and basic supplies.', 'The village sleeps behind walls.'],
    ['walls', 'Conceal goods in false walls, underground caches, and decoy shipments.', 'Goods pass the walls in decoy shipments.'],
    ['garrison', 'Caravan escort, garrison work, and short-term hire go at day-wages here, which costs less than a standing army.', 'Garrison work falls to the young men of the village.'],
  ];

  it('(c) eight sentences that claim nothing are quiet, and the claim beside each is found', () => {
    expect(NAMED_LATER.filter(([, quiet]) => defenseWordsFindings(BARE, quiet).length > 0).map(([, quiet]) => quiet)).toEqual([]);
    expect(NAMED_LATER.filter(([term, , claim]) => !defenseWordsFindings(BARE, claim).some((f) => f.term === term)).map(([, , claim]) => claim)).toEqual([]);
  });

  it('(b) the battery\'s own claiming sentences stay findings on a bare roster', () => {
    const quiet = BATTERY_CONTROLS.filter(([term, sentence]) => !defenseWordsFindings(BARE, sentence).some((f) => f.term === term));
    expect(quiet).toEqual([]);
  });

  it('(b) this lane\'s controls (at least six) stay findings on a bare roster', () => {
    expect(NEW_CONTROLS.length).toBeGreaterThanOrEqual(6);
    const quiet = NEW_CONTROLS.filter(([term, sentence]) => !defenseWordsFindings(BARE, sentence).some((f) => f.term === term));
    expect(quiet).toEqual([]);
  });
});

describe('G6 #9: one no-wall line on the Defense tab (the second yields)', () => {
  const V = (/** @type {string} */ seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: seed.split('-')[1], _randomizePriorities: true }), null, { seed, customContent: {} });
  const C = (/** @type {string} */ seed) => generateSettlementPipeline(birthConfig({ settType: seed.split('-')[1] }), null, { seed, customContent: {} });
  const opts = (/** @type {any} */ s) => ({ seed: String(pickKeyOf(s, s?._seed ?? s?.id ?? '')), audience: 'dm', tierNoun: tierNounFor(s?.tier) }); // defenseDeskRead.js's option bag
  const noWall = (/** @type {unknown} */ t) => typeof t === 'string' && /has no wall/.test(t);
  it('V dp-hamlet-114, -115, -121: the beasts row says no wall, and the wall line is silent', async () => {
    await loadGenerationLawPayloads();
    // point 124 (the desks key on the town's id): -126's beasts row no longer draws a no-wall line; -121 does, so it stands in
    for (const seed of ['dp-hamlet-114', 'dp-hamlet-115', 'dp-hamlet-121']) {
      const s = V(seed);
      const desk = defenseDeskRead(s, { tier: s.tier });
      expect(noWall(desk.threat.beasts?.sentence), `${seed}: the beasts row says it`).toBe(true);
      expect(defenseWallRationaleProse(s, opts(s)).rationale?.sentence ?? null, `${seed}: the wall desk alone still draws its line`).not.toBe(null);
      expect(desk.wall.rationale?.sentence ?? null, `${seed}: the tab's wall line yields`).toBe(null);
      expect(pageTextsOf(buildPrintProse(s, {})).filter(noWall).length, `${seed}: the print desk says it once`).toBe(1);
    }
  }, 120_000);
  it('the control: an unwalled small place whose beasts row says nothing of a wall keeps its wall line', async () => {
    await loadGenerationLawPayloads();
    const kept = [];
    for (const seed of ['dp-hamlet-0', 'dp-hamlet-1', 'dp-thorp-0', 'dp-thorp-1', 'dp-village-0']) {
      const s = C(seed);
      const desk = defenseDeskRead(s, { tier: s.tier });
      if (!noWall(desk.threat.beasts?.sentence) && desk.wall.rationale?.sentence) kept.push(seed);
    }
    expect(kept.length).toBeGreaterThan(0);
  }, 120_000);
});
