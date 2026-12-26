/**
 * crimeLineDisqualifiers.test.js — the crime desk's lines, each struck only where the town makes it false
 * (W2-A-LEAVES-2, 2026-11-13; REVIEW-W2A F3; the chair's ruling: "each line of the crime desk carries the disqualifier
 * for the stored state that makes it false, and the true lines print again").
 */
import { describe, expect, test } from 'vitest';
import { DOSSIER_STATE_PROSE_POWER } from '../../src/data/dossierStateProse/power.generated.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';
import { CRIME_LINE_DISQUALIFIERS, corpusAdmittingCrimeLines, crimeLineFactsOf } from '../../src/domain/display/stateProse/crimeLineDisqualifiers.js';
import { officialsInCriminalPayOf } from '../../src/domain/facts/officialsInPay.js';
import { powerStateProse } from '../../src/domain/display/stateProse/powerStateProse.js';
import { defenseCriminalProse } from '../../src/domain/display/stateProse/defenseStateProse.js';
import { deriveCriminalStructure } from '../../src/domain/display/defenseDisplay.js';

const CORPORA = { 'DS-POW-6': DOSSIER_STATE_PROSE_POWER, 'DS-DEF-4': DOSSIER_STATE_PROSE_DEFENSE };
/** A card who answers to a criminal house through their office, and one who answers as a retainer. */
const OFFICIAL = { id: 'n1', name: 'Panayot Pavlov', allegiance: { house: 'Smuggling network', vector: 'greed', via: 'office' } };
const RETAINER = { id: 'n2', name: 'Vira Cvjetkovic', allegiance: { house: 'Smuggling network', vector: 'greed', via: 'retainer' } };
const vidsOf = (blockId, pool, facts) => corpusAdmittingCrimeLines(CORPORA[blockId], blockId, facts)[blockId].pools[pool].map((v) => v.vid);
const town = (state, npcs, legitimacy) => ({
  name: 'Thornwall', _seed: 'seed-pow6', tier: 'town', npcs, // a size, since the lines on officials' pay ask for one (R1 POWER)
  powerStructure: { publicLegitimacy: legitimacy, governingName: 'Merchant Council', government: 'Merchant Council', criminalCaptureState: state },
  economicState: { safetyProfile: { criminalInstitutions: [] } },
});
const BREAK = (b) => ({ score: 50, label: 'Tolerated', breakdown: { prosperity: 0, safety: 0, defense: 0, food: 0, ...b }, governanceFractured: false });

describe('the declarations are held to the corpus line by line', () => {
  test('every declared vid opens with the words its declaration names (a re-generated corpus cannot shift one)', () => {
    for (const [key, byVid] of Object.entries(CRIME_LINE_DISQUALIFIERS)) {
      const [blockId, pool] = [key.slice(0, key.indexOf('::')), key.slice(key.indexOf('::') + 2)];
      const variants = CORPORA[blockId][blockId].pools[pool];
      expect(variants, key).toBeTruthy();
      for (const [vid, d] of Object.entries(byVid)) {
        expect(variants.find((v) => v.vid === Number(vid))?.text.startsWith(d.opens), `${key} #${vid}`).toBe(true);
      }
    }
  });
});

describe('an official in a criminal\'s pay is the cast\'s fact (facts/officialsInPay.js)', () => {
  test('office, not retainer; no cast, no official', () => {
    expect(officialsInCriminalPayOf({ npcs: [OFFICIAL, RETAINER, { name: 'Plain' }] })).toEqual(['Panayot Pavlov']);
    expect(officialsInCriminalPayOf({ npcs: [RETAINER] })).toEqual([]);
    expect(officialsInCriminalPayOf(null)).toEqual([]);
  });
});

describe('each line struck only where its fact makes it false, and no case left dry', () => {
  const ADV = 'capture pressure ADVANCING (weak security, poor prosperity)';
  const REC = 'capture pressure RECOVERING (strong security, prosperity)';
  test('the pressure pools, every rung below corrupted with and without an official in pay', () => {
    const at = (captureState, officialsInPay) => ({ captureState, officialsInPay });
    // re-keyed by identity (TAIL-CLOSE-DISPLAY-1, the move 91592cbf: W2-WRITE round 1 re-said ADVANCING v1 and v3 as
    // officials who COULD be bought, and grew the pool to eleven): no ADVANCING line presumes either fact, so neither
    // strikes one; the pool draws whole with and without an official in pay
    // the twelfth line speaks of a place that pays nobody to rule, so it stands there alone (R1 POWER)
    const ADV_ALL = DOSSIER_STATE_PROSE_POWER['DS-POW-6'].pools[ADV].map((v) => v.vid).filter((vid) => vid !== 12);
    expect(vidsOf('DS-POW-6', ADV, { ...at('none', 0), unpaidRule: true })).toEqual([4, 12]);
    expect(ADV_ALL.length).toBeGreaterThan(1);
    expect(vidsOf('DS-POW-6', ADV, at('none', 0))).toEqual(ADV_ALL);
    expect(vidsOf('DS-POW-6', ADV, at('none', 1))).toEqual(ADV_ALL);
    // re-keyed by identity (the move a5e74f02: W2-WRITE-3 wrote RECOVERING v4 for the case left empty, "finds little
    // purchase", true where no official sold): it draws beside v2 wherever no official is in pay
    expect(vidsOf('DS-POW-6', REC, at('none', 0))).toEqual([2, 4]);
    expect(vidsOf('DS-POW-6', REC, at('none', 1))).toEqual([3]);
    expect(vidsOf('DS-POW-6', REC, at('adversarial', 0))).toEqual([2, 4]);
    expect(vidsOf('DS-POW-6', REC, at('adversarial', 1))).toEqual([3]);
    expect(vidsOf('DS-POW-6', REC, at('equilibrium', 0))).toEqual([1, 2, 4]);
    expect(vidsOf('DS-POW-6', REC, at('equilibrium', 1))).toEqual([1, 3]);
    for (const state of ['none', 'adversarial', 'equilibrium']) for (const n of [0, 1]) {
      expect(vidsOf('DS-POW-6', ADV, at(state, n)).length).toBeGreaterThan(0);
      expect(vidsOf('DS-POW-6', REC, at(state, n)).length).toBeGreaterThan(0);
      expect(vidsOf('DS-DEF-4', 'capture none', at(state, n)).length).toBeGreaterThan(0);
      expect(vidsOf('DS-DEF-4', 'capture equilibrium', at(state, n)).length).toBeGreaterThan(0);
    }
    // the Defense capture lens: "nothing is bought", "has not reached", "business with the hall is straight"
    expect(vidsOf('DS-DEF-4', 'capture equilibrium', at('equilibrium', 1))).toEqual([2, 3]);
    expect(vidsOf('DS-DEF-4', 'capture none', at('none', 1))).toEqual([1]);
    expect(vidsOf('DS-DEF-4', 'capture none', at('none', 0))).toEqual([1, 2, 3]);
  });
  test('the desks draw through the struck corpus', () => {
    /** @type {string[]} */ const wrong = [];
    for (let i = 0; i < 12; i += 1) {
      const free = powerStateProse(town('none', [], BREAK({ prosperity: -10, safety: -12 })), {}, { seed: `s${i}`, audience: 'dm' });
      // re-keyed by identity (the move 91592cbf): at none no ADVANCING line is struck, so the pressure pool speaks
      if (!free.captureReading?.sentence || free.captureReading.provenance?.poolKey !== ADV) wrong.push(`s${i} free: ${free.captureReading?.sentence}`);
      const bought = powerStateProse(town('none', [OFFICIAL], BREAK({ prosperity: 10, safety: 12 })), {}, { seed: `s${i}`, audience: 'dm' });
      if (!/still own a few officials/.test(bought.captureReading?.sentence ?? '')) wrong.push(`s${i} bought: ${bought.captureReading?.sentence}`);
      const def = defenseCriminalProse(town('equilibrium', [OFFICIAL]), 'organized', { seed: `s${i}`, audience: 'dm' });
      if (!def.capture?.sentence || /nothing is bought/.test(def.capture.sentence)) wrong.push(`s${i} defense: ${def.capture?.sentence}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe('F3b (the read of thirty): an official of the hall, and a hall the criminals hold, are officials in pay', () => {
  const MEMBER = { id: 'n3', name: 'Liliya Gusev', memberships: [{ power: 'Merchant Council', rank: 2 }], allegiance: { house: 'Smuggling network', vector: 'greed', via: 'retainer' } };
  const council = (state, npcs) => ({ _seed: 'a', npcs, institutions: [{ name: "Thieves' guild" }], powerStructure: { criminalCaptureState: state, factions: [{ faction: 'Merchant Council', name: 'Merchant Council', power: 60, isGoverning: true }] } });
  test('a member of the ruling power who answers to a criminal house is an official in pay', () => {
    expect(officialsInCriminalPayOf(council('none', [MEMBER]))).toEqual(['Liliya Gusev']);
    expect(crimeLineFactsOf(council('none', [MEMBER]), 'dm').officialsInPay).toBe(1);
  });
  test('at corrupted the criminals hold the hall: a line denying a bought official is struck for the DM', () => {
    const facts = crimeLineFactsOf(council('corrupted', []), 'dm');
    expect(facts.officialsInPay).toBe(0);
    expect(vidsOf('DS-DEF-4', 'capture none', facts)).toEqual([1]);
  });
});

describe('F3c: the organised ring\'s note reads nothing veiled and says what is true in every town', () => {
  // ROUND 1 (2026-12-25): the vantages speak of a law to fear, so the town keeps a watch
  const ring = (state, npcs, seed) => deriveCriminalStructure({ _seed: seed, npcs, institutions: [{ name: "Thieves' guild" }, { name: 'Town watch' }], powerStructure: { criminalCaptureState: state } });
  test('one note per vantage whatever the cast or the hall: "any official it can buy", never "bought officials"', () => {
    /** @type {string[]} */ const wrong = [];
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
      const free = ring('none', [], seed); const held = ring('corrupted', [OFFICIAL], seed);
      if (free.key !== 'organized' || free.note !== held.note) wrong.push(`${seed}: ${free.note} | ${held.note}`);
      if (/bought officials|the officials it pays|pays officials in turn|bribed officials/.test(free.note)) wrong.push(`${seed}: ${free.note}`);
      if (!/any official|whatever official/.test(free.note)) wrong.push(`${seed}: ${free.note}`);
    }
    expect(wrong).toEqual([]);
  });
  test('the desks read the cast and the hall for the DM only: for a player both are unknown and strike nothing', () => {
    // BAR3-LABELS-2 item 5 (2026-11-15): the third fact, the page's corrupt officials, is veiled the same way
    expect(crimeLineFactsOf(town('equilibrium', [OFFICIAL]), 'player')).toEqual({ officialsInPay: null, captureState: '', corruptOfficials: null, scandal: false, unpaidRule: false }); // the last two are printed to every reader (R1 POWER)
    expect(crimeLineFactsOf(town('equilibrium', [OFFICIAL]), 'dm')).toEqual({ officialsInPay: 1, captureState: 'equilibrium', corruptOfficials: 0, scandal: false, unpaidRule: false });
    expect(vidsOf('DS-DEF-4', 'capture equilibrium', crimeLineFactsOf(town('equilibrium', [OFFICIAL]), 'player'))).toEqual([1, 2, 3]);
  });
});
