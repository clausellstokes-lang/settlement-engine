/**
 * fourPointsSweep.test.js: THE FOUR POINTS OF 2026-12-25 OVER FRESH BIRTHS (docs/chair/2026-12-25/slips/STATE-place.md, "The four points"),
 * born as the Forge button sends them and with each crisis chosen, read as the pages print them:
 *   1. a lasting effect claims an office, a council, a court, an archive, a law or a second congregation of today only where the record holds it;
 *   2. an event's sentence tells the event, at the moment its name and its years give it;
 *   3. the arrival scene, the sentence of character and Daily life keep to one side of one sense;
 * The words asked here are the test's own, not the tables' that cure them.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { deriveDailyLifeSlot } from '../../../src/domain/dailyLife.js';
import { churchLineShown } from '../../../src/domain/display/churchLinesElsewhere.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { courtHoldersOf } from '../../../src/domain/facts/defence.js';
import { guildOf } from '../../../src/domain/facts/guild.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

/** The Forge button's own config, every open choice left to the seed. */
const FORGE = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customInstitutions: [], customResources: [], customTradeRoutes: [],
});
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CRISES = ['under_siege', 'famine', 'occupied', 'politically_fractured', 'indebted', 'recently_betrayed', 'infiltrated', 'plague_onset', 'succession_void', 'monster_pressure', 'insurgency', 'mass_migration', 'wartime', 'religious_conversion', 'slave_revolt'];
const PLAN = [
  ...SIZES.flatMap((settType) => Array.from({ length: 9 }, (_, i) => ({ seed: `four-${settType}-${i}`, config: { ...FORGE, settType } }))),
  ...CRISES.map((c, i) => ({ seed: `four-${c}`, config: { ...FORGE, settType: SIZES[2 + (i % 3)], selectedStresses: [c], selectedStressesRandom: false } })),
];

/** @type {Array<{ seed: string, town: any, history: any, scene: string, visitor: string }>} */
const born = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const { seed, config } of PLAN) {
    const town = /** @type {any} */ (generateSettlementPipeline(birthConfig(/** @type {never} */ (config)), null, { seed, customContent: {} }));
    const shown = /** @type {any} */ (withHistoryShown(town));
    born.push({ seed, town, history: shown.history, scene: String(churchLineShown(town.arrivalScene, town) ?? ''), visitor: String(deriveDailyLifeSlot('outsider_impressions', shown)?.text ?? '') });
  }
}, 600000);

/** @param {(b: typeof born[number]) => string | null | undefined | false} fault */
const faults = (fault) => born.map((b) => { const f = fault(b); return f ? `${b.seed}: ${f}` : ''; }).filter(Boolean);
/** @param {any} history @returns {string[]} */
const left = (history) => [...(history?.historicalEvents || []), ...(history?.currentTensions || [])].flatMap((/** @type {any} */ e) => e.lastingEffects || []);

describe('the four points over fresh births', () => {
  test('at least sixty are read, of every size', () => {
    expect(born.length).toBeGreaterThanOrEqual(60);
    expect(new Set(born.map((b) => b.town.tier)).size).toBe(6);
  });
  test('nothing the past left claims a standing thing that the record does not hold', () => {
    const NEVER = /\b(?:security office|oversight office|office to regulate|council of arbitration|regency council|won an assembly|licence from|licensed ground|night curfew|vigilante bands are still|walled apart|resettlement compact|charter clause|governed by a charter|holds part of the authority|offices in the hall are now split|still in force|first call on)\b/i;
    expect(faults((b) => left(b.history).find((l) => NEVER.test(l)))).toEqual([]);
    expect(faults((b) => !courtHoldersOf(b.town).length && left(b.history).find((l) => /\bwith the court\b/.test(l)))).toEqual([]);
    expect(faults((b) => !guildOf(b.town) && left(b.history).find((l) => /\bguilds?\b/i.test(l)))).toEqual([]);
    expect(faults((b) => !b.town.institutions.some((/** @type {any} */ i) => /council|hall|administration|government|palace|library/i.test(i.name)) && left(b.history).find((l) => /\barchive\b/.test(l)))).toEqual([]);
  });
  test('two congregations are said to divide the faithful only where a page of today divides them', () => {
    const SPLIT = /rival congregations|Two congregations|still divided over how|never came back together|two sides have claimed the same ones/;
    const divided = (/** @type {any} */ t) => (t.history.currentTensions || []).some((/** @type {any} */ x) => /religious_tension|heresy_trial/.test(x.type)) || [t.stress].flat().some((x) => x?.type === 'religious_conversion');
    expect(faults((b) => !divided(b.town) && ([...left(b.history), b.scene, String(b.history.historicalCharacter)].find((l) => SPLIT.test(l))))).toEqual([]);
  });
  test('an event is told at its own moment', () => {
    const ANOTHER = /^(?:Years after|The occupiers left|The last occupiers left|An earlier occupation ended|There are still traces|The matter of|The commons and the ruling powers still|The \w+ has been careful|Newcomers and .* (?:fell into small quarrels|disliked each other)|There was steady friction|Rivals were getting ready)/;
    const NEWS = /^(?:News of approaching danger|When word came of an enemy|People quarrelled over how to meet the danger)[^.]*\.?$/;
    expect(faults((b) => (b.history.historicalEvents || []).map((/** @type {any} */ e) => e.description).find((/** @type {string} */ d) => ANOTHER.test(d) || NEWS.test(d) || /\bthe current authority\b/.test(d)))).toEqual([]);
    expect(faults((b) => (b.history.historicalEvents || []).find((/** @type {any} */ e) => e.yearsAgo < 25 && /\bfor a generation\b/.test(e.description))?.description)).toEqual([]);
  });
  test('a place is loud or quiet, open or closed, clean or foul, and not both', () => {
    const LOUD = /argue (?:politics )?in the open, loudly|all talking at once|broker shouts|loudly enough|whole room, loudly|noise of the market|loud with|noisy|all voices and animals|calls out a family|Hammering|anvils ring all day|call greetings/;
    const QUIET = /quiet and ordinary|streets are quiet|left the place quiet|speak low|silent crowd|quieter than it should be|quiet and hungry|lower their voices as you pass/;
    const KIND = /offered water before|feeding passing travellers|A guest is handed a cup/;
    const WARY = /do not stop to talk to anyone|watch anyone they do not know|polite distance|slow to trust a newcomer|strangers are watched/;
    const both = (/** @type {RegExp} */ one, /** @type {RegExp} */ other) => faults((b) => { const page = `${b.scene} ${b.visitor}`; return one.test(page) && other.test(page) && `${one.exec(page)?.[0]} / ${other.exec(page)?.[0]}`; });
    expect(both(LOUD, QUIET)).toEqual([]);
    expect(both(KIND, WARY)).toEqual([]);
    expect(both(/Doorsteps are swept/, /hoofprints and dung|settles on every doorstep|dust of fired clay|pens stink|reek/)).toEqual([]);
    expect(both(/People walk quickly/, /in no hurry/)).toEqual([]);
    expect(faults((b) => ['city', 'metropolis'].includes(b.town.tier) && /quiet and ordinary|streets are quiet/.exec(b.visitor)?.[0])).toEqual([]);
    expect(faults((b) => [b.town.stress].flat().some((x) => x?.type === 'occupied' || x?.type === 'famine') && /ordinary/.exec(b.visitor)?.[0])).toEqual([]);
    expect(faults((b) => /People argue politics/.test(b.scene) && 'the politics nobody speaks of')).toEqual([]);
  });
});
