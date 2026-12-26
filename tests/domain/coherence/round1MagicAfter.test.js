/**
 * round1MagicAfter.test.js: MAGIC IS TOLD ONE WAY AFTER A CHANGE TOO (docs/chair/2026-12-25/round-1/magic.md, the second reading).
 * Settlements of every size are born as the Forge button sends them; then every house of magic and every person who works it is taken
 * out through the editor's own door, and the same rules are asked of both.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { magicOf, roleLinesOf } from '../../../src/components/new/tabs/magicView.js';
import { outlookOf } from '../../../src/components/new/tabs/viabilityView.js';
import { ARRIVAL_SENSES } from '../../../src/data/arrivalProse.js';
import { buildBandLadders } from '../../../src/domain/compendium/bandLadders.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { arrivalSceneShown, WHERE_NOBODY_WORKS_IT } from '../../../src/domain/display/arrivalSceneShown.js';
import { relianceShownOf } from '../../../src/domain/display/magicProvisionShown.js';
import { outlookItemShown } from '../../../src/domain/display/outlookShown.js';
import { declarationAdmits, declarationOf } from '../../../src/domain/facts/factVocabulary.js';
import { enchantingOfferedOf } from '../../../src/domain/facts/sceneSupply.js';
import { textOf } from '../../../src/domain/facts/textOf.js';
import { tradeAtWorkOf } from '../../../src/domain/facts/tradeAtWork.js';
import { casterHere } from '../../../src/domain/magicAtHand.js';
import { controlHeldBy, deriveMagicProfile } from '../../../src/domain/magicProfile.js';
import { foodMagicShare, incomeByMagicShare, isPractisingNpc, magicPractitioners, practisingInstitutions } from '../../../src/domain/magicReliance.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { clearActiveRng, setActiveRng } from '../../../src/kernel/rngContext.js';
import { createPRNG } from '../../../src/kernel/prng.js';
import { composeArrivalScene } from '../../../src/generators/narrative/arrivalScene.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

/** The sizes, and how many of each: a change in a large place works the whole of it again, so there are fewer of those. */
const SIZES = /** @type {const} */ ([['thorp', 14], ['hamlet', 14], ['village', 14], ['town', 12], ['city', 5], ['metropolis', 3]]);
/** What the Forge button sends, with one thing changed. @param {string} settType @param {Record<string, unknown>} [more] */
const button = (settType, more = {}) => ({
  settType, tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded',
  settlementAgeMode: 'auto', settlementAgeYears: 0, priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50,
  priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null,
  nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [],
  customResources: [], customTradeRoutes: [], ...more,
});
const STRONG = { priorityMagic: 90, _randomizePriorities: false };
/** Two villages of strong magic whose one worker of it is a healer of the faith. */
const HEALERS = ['m2-village-s29', 'm2-village-s33'];

/** The same settlement with every worker of magic taken out, one change at a time, by the editor's own door. @param {any} settlement */
function emptied(settlement) {
  /** @type {any} */ let row = { id: 's1', name: settlement.name, settlement };
  const kept = new Set();
  for (let step = 0; step < 60; step += 1) {
    const s = row.settlement;
    const house = practisingInstitutions(s).find((i) => !kept.has(i.name));
    const person = s.npcs.find((/** @type {any} */ n) => isPractisingNpc(n) && !kept.has(n.id));
    if (!house && !person) break;
    const done = applyTownChange(row, house ? { kind: 'remove-institution', name: String(house.name) } : { kind: 'remove-person', id: person.id });
    if (done.ok) row = done.town; else kept.add(house ? house.name : person.id);
  }
  return row.settlement;
}

/** @type {Array<[string, any]>} */ let BORN;
/** @type {Array<[string, any]>} */ let AFTER;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const born = (/** @type {string} */ seed, /** @type {string} */ size, /** @type {Record<string, unknown>} */ more) => /** @type {[string, any]} */ ([seed, generateSettlementPipeline(birthConfig(button(size, more)), null, { seed, customContent: {} })]);
  BORN = [...SIZES.flatMap(([size, count]) => [...Array(count).keys()].map((k) => born(`m2-${size}-${k}`, size, k % 3 < 2 ? {} : STRONG))), ...HEALERS.map((seed) => born(seed, 'village', STRONG))];
  AFTER = BORN.map(([seed, s]) => [`${seed}, emptied`, emptied(s)]);
}, 300000);
/** The settlements on which a rule fails, by seed. @param {(s: any) => unknown} wrong @param {(s: any) => unknown} [of] */
const failing = (wrong, of = () => true) => [...BORN, ...AFTER].filter(([, s]) => of(s) && wrong(s)).map(([seed]) => seed);
const clone = (/** @type {any} */ s) => structuredClone(s);

/** Every line of an arrival scene that shows somebody's magic. */
const WORKED = /glows faintly, even at midday|burns without oil|spellwork is done here that the air|in a colour no lamp gives|Some of them work|chalked circle|talk about spells|mentions a spell|worked inside its own houses|Magic is (?:still )?a trade in|A single sign offers|Little spellwork|doors where magic is worked|used to be worked/;

test('the change is a real one: many settlements are left with nobody who works magic', () => {
  expect(AFTER.length).toBeGreaterThanOrEqual(60);
  expect(AFTER.filter(([, s]) => casterHere(s) === false).length).toBeGreaterThan(50);
  expect(BORN.filter(([, s]) => casterHere(s) === true).length).toBeGreaterThan(20);
});

describe('Integral is a weight, on every page', () => {
  const weighs = (/** @type {any} */ s) => foodMagicShare(s) >= 0.15 || incomeByMagicShare(s) >= 0.15;
  test('fifteen in the hundred with somebody who works magic is Integral, and less is not', () => {
    expect(failing((s) => (relianceShownOf(s) === 'integral') !== (magicPractitioners(s).length > 0 && weighs(s)))).toEqual([]);
    expect(BORN.filter(([, s]) => relianceShownOf(s) === 'integral').length).toBeGreaterThan(0);
  });
  test('a tower whose spells make a fifth of the income, and one whose spells make a tenth', () => {
    const tower = (/** @type {number} */ percentage) => ({ tier: 'town', institutions: [{ name: "Wizard's tower" }], npcs: [], config: { magicExists: true, priorityMagic: 40 },
      economicState: { incomeSources: [{ source: 'Spellcasting Services', percentage }], activeChains: [{ chainId: 'spellcasting', label: 'Spellcasting' }] } });
    expect(relianceShownOf(tower(20))).toBe('integral');
    expect(relianceShownOf(tower(15))).toBe('integral');
    expect(relianceShownOf(tower(10))).toBe('relied-upon');
    expect(relianceShownOf({ ...tower(20), institutions: [{ name: 'Mill' }] })).not.toBe('integral');
  });
});

describe('who lives by magic, and who sells it', () => {
  test('no outlook denies the healer who sells healing spells', () => {
    const outlook = (/** @type {any} */ s) => JSON.stringify(outlookOf(s, s.economicViability || {}, false));
    expect(failing((s) => /nobody lives by it|nobody here sells magic/.test(outlook(s)))).toEqual([]);
    expect(BORN.some(([, s]) => /too small for an arcane house\./.test(outlook(s)) && s.institutions.some((/** @type {any} */ i) => /^Healer \(divine/.test(i.name)))).toBe(true);
  });
  test('the two notes on strong magic', () => {
    const small = outlookItemShown({ title: 'Strong Magic: Informal Practice', description: 'Magic runs strong here, but a village is too small for formal arcane houses. Practice is local.' });
    expect(small.description).toBe('A village is too small for an arcane house.'); // round 3, copies: the note answers what was wished for, and little magic may stand here
    expect(outlookItemShown({ title: 'Strong Magic Without Arcane Houses', description: 'As stored.', impact: 'As stored.' }).impact).toBe('no mage keeps a shop here.');
  });
});

describe('the law on magic', () => {
  const PATRONS = [{ name: 'A patron', rankAxis: 'major', alignmentAxis: 'good' }, { name: 'A warlike patron', rankAxis: 'major', alignmentAxis: 'evil' }];
  test('mages who hold the seat are neither forbidden nor restricted, whoever the patron is', () => {
    const seated = (/** @type {any} */ s, /** @type {any} */ patron) => {
      const own = clone(s);
      own.powerStructure.factions = own.powerStructure.factions.map((/** @type {any} */ f, /** @type {number} */ i) => ({ ...f, isGoverning: i === 0, ...(i === 0 ? { category: 'magic' } : {}) }));
      own.config.primaryDeitySnapshot = patron;
      return deriveMagicProfile(own);
    };
    for (const patron of PATRONS) {
      expect(failing((s) => ['forbidden', 'restricted'].includes(String(seated(s, patron)?.legality))), patron.name).toEqual([]);
      const legality = (/** @type {any} */ s) => deriveMagicProfile({ ...s, config: { ...s.config, primaryDeitySnapshot: patron } })?.legality;
      expect(BORN.some(([, s]) => ['forbidden', 'restricted'].includes(String(legality(s)))), `${patron.name} still tightens the law elsewhere`).toBe(true);
    }
  });
  test('a small place where nobody works magic lets it be, and celebrates nothing', () => {
    const small = (/** @type {any} */ s) => ['thorp', 'hamlet'].includes(s.tier) && magicPractitioners(s).length === 0;
    const withMages = (/** @type {any} */ s) => { const own = clone(s); own.powerStructure.factions.push({ faction: 'The old circle', category: 'magic', archetype: 'arcane', power: 45 }); return own; };
    expect(failing((s) => deriveMagicProfile(s)?.legality === 'celebrated', small)).toEqual([]);
    expect(failing((s) => { const m = deriveMagicProfile(withMages(s)); return m?.legality === 'celebrated' && controlHeldBy(m) === 'unregulated'; }, small)).toEqual([]);
    expect([...BORN, ...AFTER].filter(([, s]) => small(s) && deriveMagicProfile(s)?.legality === 'tolerated').length).toBeGreaterThan(10);
  });
  test('the Compendium says so', () => {
    const law = buildBandLadders().find((ladder) => ladder.id === 'magic-legality');
    expect(law?.levels.find((l) => l.name === 'Tolerated')?.reading).toBe('Magic is allowed, and no law stands in its way.');
    expect(law?.blurb).toContain('In a thorp or hamlet where nobody works magic, it reads Tolerated unless a faith rules on it.');
  });
});

describe('an arrival line that shows magic at work asks for somebody who works it', () => {
  test('at the birth, and in the stored scene after the last worker was taken out', () => {
    expect(failing((s) => WORKED.test(String(arrivalSceneShown(s.arrivalScene, s))), (s) => casterHere(s) === false)).toEqual([]);
    expect(BORN.filter(([, s]) => casterHere(s) === false && WORKED.test(String(s.arrivalScene))).map(([seed]) => seed)).toEqual([]);
  });
  test('every such line of the table, stored in every emptied settlement', () => {
    const sense = ARRIVAL_SENSES.find((x) => x.key === 'arcane');
    const lines = [...(sense?.lines ?? []), ...(sense?.dominant ?? [])].map((l) => String(/** @type {any} */ (textOf(l))('Oakford'))).filter((l) => WORKED.test(l));
    expect(lines.length).toBe(16);
    const nobody = AFTER.filter(([, s]) => casterHere(s) === false).map(([, s]) => s);
    for (const line of lines) expect(nobody.filter((s) => WORKED.test(String(arrivalSceneShown(line, { ...s, arrivalScene: line })))).length, line).toBe(0);
  });
  test('an alchemist alone: the table answers with a line that names no magic, and the print has the same words', () => {
    const table = (ARRIVAL_SENSES.find((x) => x.key === 'arcane'));
    const plain = [...(table?.lines ?? []), ...(table?.dominant ?? [])].filter((l) => /** @type {any} */ (l).excludes?.includes('caster')).map((l) => String(/** @type {any} */ (textOf(l))('X')));
    for (const [, said] of WHERE_NOBODY_WORKS_IT) if (said) expect(plain).toContain(said);
    const alchemist = (/** @type {number} */ k) => ({ name: 'Oakford', tier: 'village', _seed: `alone-${k}`, institutions: [{ name: 'Alchemist shop' }], npcs: [], config: { magicExists: true, priorityMagic: 60, magicLevel: 'medium' },
      availableServices: { magic: [{ name: 'Component identification', institution: 'Alchemist shop' }] }, economicState: { primaryExports: k % 2 ? ['Potions and elixirs'] : [], activeChains: [{ chainId: 'alchemy', label: 'Alchemy', status: 'running', processingInstitutions: ['Alchemist shop'] }] } });
    expect(casterHere(alchemist(0))).toBe(false);
    const sceneOf = (/** @type {any} */ town, /** @type {number} */ k) => { setActiveRng(createPRNG(`alone-${k}`).fork('arrival-scene')); try { return String(composeArrivalScene(town)); } finally { clearActiveRng(); } };
    const short = (/** @type {number} */ k) => { const town = alchemist(k); return { ...town, economicState: { ...town.economicState, supplyMarks: [{ house: 'Alchemist shop', state: 'short', wares: ['reagents'] }] } }; };
    expect([tradeAtWorkOf(alchemist(0), 'arcane'), tradeAtWorkOf(short(0), 'arcane')]).toEqual([true, false]);
    /** a house of the maker's own beside it, which sells enchanting */
    const makers = (/** @type {number} */ k) => ({ ...alchemist(k), availableServices: { magic: [{ name: 'Enchanting', institution: 'The Blue Door', custom: true }] } });
    expect([casterHere(makers(0)), enchantingOfferedOf(makers(0))]).toEqual([false, true]);
    const scenes = Array.from({ length: 300 }, (_, k) => [sceneOf(alchemist(k), k), sceneOf(short(k), k), sceneOf(makers(k), k)]).flat();
    expect(Array.from({ length: 300 }, (_, k) => sceneOf(makers(k), k)).filter((scene) => /No sign in/.test(scene))).toEqual([]);
    expect(scenes.filter((scene) => WORKED.test(scene))).toEqual([]);
    const said = plain.map((line) => line.replace(/\bX\b/, 'Oakford'));
    expect(said.filter((line) => !scenes.some((scene) => scene.includes(line)))).toEqual([]); // each of them is reached
  });
  test('a name with a full stop, beside a sentence that starts the same way', () => {
    const sense = ARRIVAL_SENSES.find((x) => x.key === 'arcane');
    const name = 'St. Albans-under-Hill';
    const lines = [...(sense?.lines ?? []), ...(sense?.dominant ?? [])].map((l) => String(/** @type {any} */ (textOf(l))(name))).filter((l) => WORKED.test(l) && l.includes(name));
    expect(lines.length).toBeGreaterThanOrEqual(6);
    const town = { name, tier: 'town', institutions: [{ name: 'Mill' }], npcs: [], config: { magicExists: true }, availableServices: {} };
    const before = `People in ${name} nod to each other.`;
    for (const line of lines) {
      const scene = `${before} ${line} Rain is coming.`;
      const shown = String(arrivalSceneShown(scene, { ...town, arrivalScene: scene }));
      expect(shown, line).not.toMatch(WORKED);
      expect(shown.startsWith(`${before} `) && shown.endsWith(' Rain is coming.'), shown).toBe(true);
    }
    const plenty = `${before} People in the lanes of ${name} talk about spells as plainly as about the weather.`;
    expect(arrivalSceneShown(plenty, { ...town, institutions: [{ name: 'Hedge wizard' }], arrivalScene: plenty })).toBe(`${before} Sigils are scratched into door frames here and there. Some of them work.`);
  });
  test('a house of the maker’s own that sells enchanting is not denied', () => {
    const town = { name: 'Oakford', tier: 'town', institutions: [{ name: 'The Blue Door', custom: true }], npcs: [], config: { magicExists: true }, availableServices: { magic: [{ name: 'Enchanting', institution: 'The Blue Door', custom: true }] } };
    for (const line of ['A single sign offers enchanting by the hour.', 'No sign in Oakford offers enchanting by the hour.', 'No sign in Oakford offers enchanting by the hour. What magic is worked here is worked inside its own houses.']) {
      expect(arrivalSceneShown(line, { ...town, arrivalScene: line })).toBe('The signs over the doors say what is sold inside, and no more.');
    }
  });
  test('in every state one line keeps each slot, and where nobody works magic it shows none', () => {
    const table = ARRIVAL_SENSES.find((x) => x.key === 'arcane');
    const said = (/** @type {any} */ l) => { const t = /** @type {any} */ (textOf(l)); return typeof t === 'function' ? t('{name}') : t; };
    let asked = 0;
    for (const pool of [table?.lines ?? [], table?.dominant ?? []]) for (const line of pool.filter((l) => typeof /** @type {any} */ (l).twinOf !== 'string')) {
      const slot = [line, ...pool.filter((l) => /** @type {any} */ (l).twinOf === said(line))];
      const shortToo = slot.some((l) => /** @type {any} */ (l).twinOf && /** @type {any} */ (l).excludes?.includes('trade at work: arcane'));
      for (const caster of [true, false]) for (const enchanting of [true, false]) for (const atWork of shortToo ? [true, false] : [true]) for (const magicAtHand of ['little', 'some', 'plenty']) {
        const facts = /** @type {any} */ ({ caster, enchanting, magicAtHand, tradeAtWork: () => atWork });
        const stand = slot.filter((l) => declarationAdmits(declarationOf(l), facts, {}).admitted).map((l) => String(said(l)));
        const state = `${said(line)} ${JSON.stringify({ caster, enchanting, atWork, magicAtHand })}`;
        expect(stand, state).toHaveLength(1);
        if (!caster) expect(stand[0], state).not.toMatch(WORKED);
        asked += 1;
      }
    }
    expect(asked).toBeGreaterThan(100);
  });
  test('an alchemist who identifies substances sells no enchanting', () => {
    const sells = (/** @type {string} */ name) => enchantingOfferedOf({ availableServices: { magic: [{ name }] } });
    expect([sells('Component identification'), sells('Arcane identification'), sells('Enchantment')]).toEqual([false, true, true]);
    expect(failing((s) => enchantingOfferedOf(s) && !Object.values(s.availableServices).flat().some((/** @type {any} */ r) => /enchant|identif/i.test(r?.name) && r.name !== 'Component identification'))).toEqual([]);
  });
  test('where somebody works magic the line stands', () => {
    const line = 'Sigils are scratched into door frames here and there. Some of them work.';
    expect(arrivalSceneShown(line, { arrivalScene: line, tier: 'village', institutions: [{ name: 'Hedge wizard' }], npcs: [], config: { magicExists: true } })).toBe(line);
  });
});

test('where the settlement’s own magic stands at nought, no use of it is said', () => {
  const zero = { tier: 'town', institutions: [{ name: 'Alchemist shop' }], npcs: [], config: { magicExists: true, priorityMagic: 0, magicLevel: 'none' }, powerStructure: { factions: [] },
    availableServices: { healing: [{ name: 'Healing potions', desc: 'Potions for sale.', institution: 'Alchemist shop' }] },
    economicState: { incomeSources: [{ source: 'Alchemical trade (potions, reagents)', percentage: 10 }], primaryExports: ['Potions and elixirs'], activeChains: [] } };
  const page = magicOf(/** @type {any} */ (zero), { publicDossier: false, playerView: false });
  expect(page.posture.availability).toBe('absent');
  expect(roleLinesOf(/** @type {any} */ (zero), page.posture).filter((r) => !/^absent$/i.test(String(r.value)))).toEqual([]);
});
