/**
 * siegeLines.walker.test.js: A LINE THAT SAYS SOMEONE COMES OR GOES ANSWERS FOR THE SIEGE.
 *
 * While a settlement is besieged nobody comes in by road or water and nobody goes out. So every row of the pools named in POOLS,
 * and of the state-prose leaves, whose words match COMES_OR_GOES must say how it stands to a siege: it declares the crisis
 * `under_siege` (excluded, needed, or through a family that holds it), or it stands in ALLOWED with its reason.
 * RED FIRST BY A PLANT: a planted row that says carts come in and declares nothing is caught by name.
 * WHAT IT DOES NOT READ: a sentence a composer builds in code; tests/domain/siegeLinesCure.test.js holds those by example.
 */
import { describe, expect, test } from 'vitest';
import { variantFactDeclaration } from '../../src/domain/display/stateProse/stateProseKernel.js';
import { TITLE_LINE_DECLARATIONS } from '../../src/data/people/titleSecretsPresentations.js';
import { RUMOR_LINE_DECLARATIONS } from '../../src/data/rumors/rumorLineDeclarations.js';
import * as dawnWorkPool from '../../src/data/dailyLife/dawnWork.js';
import * as gatheringPlacesPool from '../../src/data/dailyLife/gatheringPlaces.js';
import * as childWarningsPool from '../../src/data/dailyLife/childWarnings.js';
import * as commonerResentmentsPool from '../../src/data/dailyLife/commonerResentments.js';
import * as commonerResentmentsDmPool from '../../src/data/dailyLife/commonerResentmentsDm.js';
import * as unspokenTopicsPool from '../../src/data/dailyLife/unspokenTopics.js';
import * as outsiderImpressionsPool from '../../src/data/dailyLife/outsiderImpressions.js';
import * as recentChangesPool from '../../src/data/dailyLife/recentChanges.js';
import * as troubleHooksPool from '../../src/data/troubleHooks.js';
import * as historyDataPool from '../../src/data/historyData.js';
import * as conflictIssuesPool from '../../src/generators/power/conflictIssues.js';
import * as rumorLinesPool from '../../src/data/rumors/rumorLines.js';
import * as arrivalProsePool from '../../src/data/arrivalProse.js';
import * as titleSecretsPresentationsPool from '../../src/data/people/titleSecretsPresentations.js';
import * as goalFamiliesPool from '../../src/data/people/goalFamilies.js';
import * as npcDataPool from '../../src/data/npcData.js';
import * as personHooksByTitlePool from '../../src/data/personHooksByTitle.js';
import * as governmentGridPool from '../../src/data/governmentGrid.js';
import * as governmentWhyLinesPool from '../../src/data/governmentWhyLines.js';
import * as outlookHookSiblingsPool from '../../src/generators/economy/outlookHookSiblings.js';
import * as powerSiblingsPool from '../../src/data/powerSiblings.js';
import * as foodwaysPrintSiblingsPool from '../../src/data/foodwaysPrintSiblings.js';
import * as institutionDescVariantsPool from '../../src/data/institutionDescVariants.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';
import { DOSSIER_STATE_PROSE_ECONOMY } from '../../src/data/dossierStateProse/economy.generated.js';
import { DOSSIER_STATE_PROSE_GENERAL } from '../../src/data/dossierStateProse/general.generated.js';
import { DOSSIER_STATE_PROSE_POWER } from '../../src/data/dossierStateProse/power.generated.js';
import { DOSSIER_STATE_PROSE_STRESSORS } from '../../src/data/dossierStateProse/stressors.generated.js';
import { DOSSIER_STATE_PROSE_WAR_FAITH } from '../../src/data/dossierStateProse/warFaith.generated.js';

const CORPORA = [DOSSIER_STATE_PROSE_DEFENSE, DOSSIER_STATE_PROSE_ECONOMY, DOSSIER_STATE_PROSE_GENERAL, DOSSIER_STATE_PROSE_POWER, DOSSIER_STATE_PROSE_STRESSORS, DOSSIER_STATE_PROSE_WAR_FAITH];

/** The hand-written pools the walker reads, each by its module (every export of it is walked). */
const POOLS = Object.freeze({
  'data/dailyLife/dawnWork.js': dawnWorkPool,
  'data/dailyLife/gatheringPlaces.js': gatheringPlacesPool,
  'data/dailyLife/childWarnings.js': childWarningsPool,
  'data/dailyLife/commonerResentments.js': commonerResentmentsPool,
  'data/dailyLife/commonerResentmentsDm.js': commonerResentmentsDmPool,
  'data/dailyLife/unspokenTopics.js': unspokenTopicsPool,
  'data/dailyLife/outsiderImpressions.js': outsiderImpressionsPool,
  'data/dailyLife/recentChanges.js': recentChangesPool,
  'data/troubleHooks.js': troubleHooksPool,
  'data/historyData.js': historyDataPool,
  'generators/power/conflictIssues.js': conflictIssuesPool,
  'data/rumors/rumorLines.js': rumorLinesPool,
  'data/arrivalProse.js': arrivalProsePool,
  'data/people/titleSecretsPresentations.js': titleSecretsPresentationsPool,
  'data/people/goalFamilies.js': goalFamiliesPool,
  'data/npcData.js': npcDataPool,
  'data/personHooksByTitle.js': personHooksByTitlePool,
  'data/governmentGrid.js': governmentGridPool,
  'data/governmentWhyLines.js': governmentWhyLinesPool,
  'generators/economy/outlookHookSiblings.js': outlookHookSiblingsPool,
  'data/powerSiblings.js': powerSiblingsPool,
  'data/foodwaysPrintSiblings.js': foodwaysPrintSiblingsPool,
  'data/institutionDescVariants.js': institutionDescVariantsPool,
});

/** Someone or something comes, goes, or is brought: the two halves of the reading. */
const COMES_OR_GOES = Object.freeze([
  /\b(?:boats?|carts?|carters?|caravans?|riders?|travellers?|pedlars?|visitors?|pilgrims?|strangers|merchants?|shipments?|rafts?|barges?|cargo)\b[^.;]*\b(?:comes?|coming|came|brings?|arrives?|arriving|pass(?:es)?|queues?|unload(?:s|ed|ing)?|walks? in|sails? in|sets? out)\b|\b(?:brings? in|comes? in|bought in|fetch(?:es)? [^.;]*from elsewhere|goes? out to|walk(?:s|ing)? out)\b|\bin the fields (?:by|at) first light\b|\bgates (?:are|is) opened\b|\bas the gates open\b|\bcome and go\b|\bcomings and goings\b|\bany ship can sail in\b|\bempty cart\b/i,
  /\b(?:boats?|ships?|barges?|carts?|caravans?|carters?|wagons?|riders?|traders?|merchants?|sellers?|travell?ers?|pilgrims?|visitors?|newcomers?|buyers)\b[^.;]{0,40}\b(?:com(?:e|es|ing)|arriv(?:e|es|ing)|pass(?:es|ing)? through|bring(?:s|ing)?|dock(?:s|ing)?|call(?:s|ing)? (?:at|in))\b|\b(?:brings?|comes?|flows?) in\b[^.;]{0,30}\b(?:road|river|port|sea|water|boat|cart|outside|elsewhere)\b|\b(?:goods|trade|cargo(?:es)?) (?:flows?|comes?|arrives?|passes)\b|\bfrom (?:outside|abroad|elsewhere)\b|\bnews of (?:the|every) road\b|\bsupply of [^.;]{0,30}should fail\b/i,
]);

/** The atoms that answer for the siege: the crisis itself, and the two families that hold it. */
const SIEGE_ATOM = /^(?:no )?crisis:.*\b(?:under_siege|siege|threat|hunger)\b/;
const says = (/** @type {string} */ text) => COMES_OR_GOES.some((re) => re.test(text));

/** @param {any} row @returns {boolean} does a row's own declaration answer for the siege? */
function answers(row) {
  const crisis = Array.isArray(row?.crisis) ? row.crisis.map((/** @type {string} */ k) => `crisis: ${k}`) : [];
  return [...(row?.needs || []), ...(row?.excludes || []), ...crisis].some((atom) => typeof atom === 'string' && SIEGE_ATOM.test(atom));
}

/** The keys of a row that are not words a page prints. */
const NOT_WORDS = new Set(['needs', 'excludes', 'crisis', 'twinOf', 'id', 'marks']);

/**
 * Every line of a hand-written pool that says someone comes or goes and answers for no siege. A line that stands both in the plain pool and
 * in a declared set answers by the set.
 * @param {string} name @param {any} exported @returns {string[]}
 */
function silentInPool(name, exported) {
  /** @type {Map<string, boolean>} */ const read = new Map();
  /** @param {any} value @param {boolean} answered */
  const walk = (value, answered) => {
    if (typeof value === 'string') {
      if (!says(value) || !value.includes(' ')) return;
      read.set(value, read.get(value) === true || answered);
      return;
    }
    if (typeof value === 'function') { walk(templateText(value), answered); return; }
    if (!value || typeof value !== 'object') return;
    const here = answered || answers(value) || answers(/** @type {any} */ (RUMOR_LINE_DECLARATIONS)[value.id])
      || answers(TITLE_LINE_DECLARATIONS.presentation[value.impression]) || answers(TITLE_LINE_DECLARATIONS.secret[value.secret]);
    for (const [key, inner] of Object.entries(value)) if (!NOT_WORDS.has(key)) walk(inner, here);
  };
  walk({ ...exported }, false);
  return [...read].filter(([, answered]) => !answered).map(([text]) => `${name} :: ${text}`);
}

/** @param {Function} template @returns {string|null} a templated line's own words, its blanks filled with a plain name */
function templateText(template) {
  try { const text = template('N', 'N'); return typeof text === 'string' ? text : null; } catch { return null; }
}

/**
 * Every state-prose line that says someone comes or goes and answers for no siege: neither by its own marks, nor its pool's, nor by a pool
 * that opted into the crises (a line with no crisis word there is told in none).
 * @param {ReadonlyArray<Record<string, any>>} corpora @returns {string[]}
 */
function silentInProse(corpora) {
  /** @type {string[]} */ const out = [];
  for (const corpus of corpora) for (const [block, entry] of Object.entries(corpus)) for (const [key, lines] of Object.entries(entry?.pools || {})) {
    const meta = entry?.poolMeta?.[key] || {};
    const pool = variantFactDeclaration({ vid: 0, text: '', marks: meta.declares || [] });
    for (const line of Array.isArray(lines) ? lines : []) {
      if (!line || typeof line.text !== 'string' || !says(line.text)) continue;
      const own = variantFactDeclaration(line);
      if (answers(own) || answers(pool)) continue;
      if (meta.crisisScoped === true && own.crisis.length === 0 && !(line.marks || []).includes('colour')) continue;
      out.push(`${block}::${key}#${line.vid}`);
    }
  }
  return out;
}

/** THE ALLOW-LIST, by reason: the lines that say someone comes or goes and are true, or never told, in a siege. A line leaves it when it declares. */
const ALLOWED = Object.freeze([
  Object.freeze({
    why: "the pool is keyed on the siege itself, and the line says what the siege has done",
    lines: Object.freeze([
      "DS-GEN-7::stress_economic: siege against trade income#2",
      "DS-STR-1::UNDER SIEGE#2",
      "DS-STR-1::UNDER SIEGE#4",
      "DS-STR-1::UNDER SIEGE#8",
      "DS-STR-1::UNDER SIEGE#9",
    ]),
  }),
  Object.freeze({
    why: "the pool is keyed on another crisis or on a change in the number of people, and the crisis tells its own lines",
    lines: Object.freeze([
      "DS-CND-1::DIRECTION: easing · CRISIS: plague_onset#2",
      "DS-CND-1::DIRECTION: worsening · CRISIS: monster_pressure#2",
      "DS-CND-1::DIRECTION: worsening · CRISIS: plague_onset#4",
      "DS-CND-1::DIRECTION: worsening · CRISIS: wartime#4",
      "DS-DEF-10::posture MIGRATION SURGE#1",
      "DS-DEF-10::posture QUARANTINE ACTIVE (plague onset)#2",
      "DS-DEF-8::override: MIGRATION, arrivals#3",
      "DS-DEF-8::override: QUARANTINE ACTIVE#5",
      "DS-POP-1::CANDIDATE KIND: growth#1",
      "DS-POP-1::RECEIPT: deficit01 positive#3",
      "DS-STR-1::BEAST & RAIDER THREAT#1",
      "DS-STR-1::MASS MIGRATION#8",
      "DS-STR-1::UNDER OCCUPATION#2",
    ]),
  }),
  Object.freeze({
    why: "says that something does not come, or has stopped coming, which a siege only makes truer",
    lines: Object.freeze([
      "DS-FTH-3::PILGRIM SEASON: suppressed by road danger#1",
      "DS-FTH-3::PILGRIM SEASON: thin#1",
      "DS-GEN-1::resource_scarcity#3",
      "DS-GEN-3::foodSecurity.label: Import-Dependent#7",
      "data/arrivalProse.js :: Few carts of rock come down from the workings now.",
      "data/arrivalProse.js :: People here still talk about the years when the caravans stopped coming.",
      "data/foodwaysPrintSiblings.js :: Water access and preservation skill decide how long local produce must last while no caravan can come.",
      "data/historyData.js :: Traders who fear the buyers will not come back",
      "data/npcData.js :: A pedlar who comes every spring did not come this year, and the goods everyone ordered were paid for in advance.",
      "data/institutionDescVariants.js :: Salted and dried fish is sold here, from an open stall or under a small roof. No fresh catch comes in.",
    ]),
  }),
  Object.freeze({
    why: "the words are about money, tithes, harvests or work coming in to the place from its own people",
    lines: Object.freeze([
      "DS-ECO-12::INCOME MIX: one source carries the town#6",
      "DS-ECO-8::FOOD AND PROSPERITY: full stores lift the town#6",
      "DS-ECO-8::POOR#4",
      "DS-ECO-8::WEALTHY#4",
      "DS-FTH-3::TEMPLE WEALTH: drawn down#1",
      "DS-GEN-11::viable: false: the arithmetic does not close#1",
      "DS-GEN-3::scores.economic: CRITICAL#1",
      "DS-POW-1::Endorsed#2",
      "DS-POW-6::capture pressure RECOVERING (strong security, prosperity)#3",
      "data/people/goalFamilies.js :: Let {house} grow only as fast as the money comes in, and no faster.",
    ]),
  }),
  Object.freeze({
    why: "the words are about what the place makes or owns, or what was brought in before, and no one is said to arrive now",
    lines: Object.freeze([
      "DS-ECO-12::TRADE PROFILE: exports and imports both present#4",
      "DS-ECO-4::MIXED: exports dear, imports cheap#3",
      "DS-SUP-2::CAPTURED#3",
      "data/arrivalProse.js :: Little cloth is made here, and the cloth that is sold was brought in from elsewhere.",
      "data/dailyLife/recentChanges.js :: A new main supplier is changing how goods come into the place.",
      "data/dailyLife/recentChanges.js :: Goods the place relies on from elsewhere have become hard to get.",
      "data/governmentGrid.js :: A trading company from elsewhere owns the city, and its steward answers only to the company.",
      "data/governmentGrid.js :: A trading company from elsewhere owns the place, and its steward runs it.",
      "data/governmentGrid.js :: A trading company from elsewhere owns the town, and its steward runs it for profit.",
      "data/governmentGrid.js :: The leading merchants govern together, and trade comes first in everything they decide.",
      "data/institutionDescVariants.js :: A cluster of apothecaries pressed close enough that competition drives them apart in trade, some to surgery, some to herb-work, some to medicines brought from abroad. Herbalism kits, medicinal herbs, surgical supplies, and basic antidotes are all to be had.",
      "data/institutionDescVariants.js :: A large walled compound built for desert traders: camel stabling, storage under lock, a well, and beds for fifty. Where caravans come, it is the desert settlement's economic heart.",
      "data/institutionDescVariants.js :: An independent state in its own right, governing both itself and its hinterland. No overlord above it, no charter granted from outside.",
      "data/institutionDescVariants.js :: An open stall or small roofed market for salted and dried fish, brought in from elsewhere. The catch is no longer landed here.",
      "data/institutionDescVariants.js :: Civic power belongs solely to the wealthy merchant families, and office is bought in all but name.",
      "data/institutionDescVariants.js :: Civic power rests with the wealthy merchant families, and office is bought in all but name.",
      "data/institutionDescVariants.js :: They change coin from abroad. Banking in its infancy.",
      "data/npcData.js :: They have seen the same unmarked cart pass their door three nights running, and have not wondered why.",
      "data/people/titleSecretsPresentations.js :: Has been selling pots bought in from another workshop as their own throwing, at their own prices",
    ]),
  }),
  Object.freeze({
    why: "the match is a way through, a danger or a person already inside the place, not an arrival by the road",
    lines: Object.freeze([
      "DS-DEF-2::Beasts & Monsters: plagued, NO perimeter and NO force#3",
      "DS-DEF-2::Beasts & Monsters: settled, nothing organized#3",
      "DS-DEF-5::watch PRESENT#1",
      "DS-DEF-6::Naval Defense: Port only#2",
      "DS-ECO-6::FACET: an underground house#2",
      "DS-ECO-9::HOW THE NEED IS MET: part of it by magic#3",
      "DS-GEN-11::criticalIssueCount: critical contradictions on the record#7",
      "DS-GEN-13::MARKET-NARROW#2",
      "DS-GEN-3::scores.military: CRITICAL#1",
      "DS-HK-1::category faction: the blocs are the opening#3",
      "data/dailyLife/outsiderImpressions.js :: Newcomers soon notice how often talk here comes round to {power}.",
      "data/dailyLife/outsiderImpressions.js :: The place has lost a leading figure, and visitors hear a good deal about who comes next.",
      "data/historyData.js :: Newcomers have come faster than they can be housed or given work, and the old families and the new now compete for the same jobs",
      "data/npcData.js :: They agreed to hold a parcel for a traveller, and two different people have since come to collect it.",
      "data/people/titleSecretsPresentations.js :: Discreet. Never looks directly at who comes in or with whom.",
      "data/people/titleSecretsPresentations.js :: If the market learns who has been talking, the marketeer will not walk out of it",
      "data/people/titleSecretsPresentations.js :: Ink to the elbows, careful and quiet. The press behind them is covered when you come in.",
      "data/people/titleSecretsPresentations.js :: Keeps a room for a guest who never signs the book and whose visitors come and go at night",
      "data/people/titleSecretsPresentations.js :: Polite and a little too careful with the till. Watches who comes in after you.",
      "data/people/titleSecretsPresentations.js :: Watches every face that comes in looking for work, and asks hard questions.",
      "data/people/titleSecretsPresentations.js :: Watchful and slow to trust anyone from outside the households.",
    ]),
  }),
  Object.freeze({
    why: "walking out, going out to be ground, or a phrase that only shares a word with coming and going",
    lines: Object.freeze([
      "DS-GEN-3::scores.magical: WEAK#2",
      "data/dailyLife/dawnWork.js :: The granary doors are opened at first light, and the first grain goes out to be ground.",
      "data/people/titleSecretsPresentations.js :: Black with soot to the elbows, eyes red from the smoke. Says little to people from outside the woods.",
      "data/people/titleSecretsPresentations.js :: The cast is close to walking out, and a theatre with no players closes",
      "data/people/titleSecretsPresentations.js :: The singers are close to walking out, and an opera house with no voices closes",
      "data/people/titleSecretsPresentations.js :: The workers are close to walking out, and they know the tanner cannot fill the orders without them",
      "data/people/titleSecretsPresentations.js :: The carriers are close to walking out, and they know where everything is",
      "data/people/titleSecretsPresentations.js :: Up a ladder or under a cart, and in no hurry to come out.",
    ]),
  }),
  Object.freeze({
    why: "told of the past, or of a fear or a hope, and nobody is said to come while the siege lasts",
    lines: Object.freeze([
      "DS-CND-1::FAMILY: regional transmission#2",
      "DS-GEN-9::event type: occupation_infiltration#5",
      "DS-STR-2::ORIGIN: foreign_sponsored#2",
      "DS-WAR-1::feasibility require_betrayal#1",
      "DS-WAR-2::sovereignty · strained#3",
      "data/dailyLife/recentChanges.js :: Disputes of faith from elsewhere have reached here.",
      "data/historyData.js :: A claimed miracle is splitting the settlement: some would proclaim it and welcome the pilgrims it could bring, others call it a fraud that will bring nothing but strangers",
      "data/people/goalFamilies.js :: Find one more way to get food in from outside, however hard the journey.",
      "data/people/titleSecretsPresentations.js :: Easy and talkative, proud of every boat on the river that came from the yard.",
      "data/people/titleSecretsPresentations.js :: Has been keeping the deposits of caravans that never came back and writing them down as forfeit",
      "data/people/titleSecretsPresentations.js :: Let a boat go out in weather they knew was coming, because its owner owed them money",
      "data/people/titleSecretsPresentations.js :: Let a prisoner walk out one night for a purse of gold and reported an escape the next morning",
      "data/people/titleSecretsPresentations.js :: No traveller would sleep under that roof again, and some of the people named in those letters would come looking",
      "data/people/titleSecretsPresentations.js :: One of the buyers has started weighing what arrives, and weighing it twice",
      "data/people/titleSecretsPresentations.js :: Talks about the horses in the yard and the roads their riders came by.",
      "data/people/titleSecretsPresentations.js :: The boat did not come back, and the dead man's widow has started asking who sent him out",
      "data/people/titleSecretsPresentations.js :: The family has learned the traveller did arrive, and wants to know what happened",
      "data/people/titleSecretsPresentations.js :: The other boats are starting to notice how full one family's nets come back",
      "data/people/titleSecretsPresentations.js :: The people who hunt those riders would come to the stable first",
      "data/people/titleSecretsPresentations.js :: The rider has recovered and has been asking around about where the horse came from",
      "data/personHooksByTitle.js :: Their hemp has come in short and poor two seasons running, from the same supplier.",
    ]),
  }),
  Object.freeze({
    why: "smuggling and hidden traffic: goods still get past besiegers by night",
    lines: Object.freeze([
      "data/institutionDescVariants.js :: Excavated ways running under walls and wards alike; whole shipments pass below the city without touching a street.",
      "data/people/titleSecretsPresentations.js :: Has been landing goods that are not fish, for buyers who come down to the shore at night",
      "data/people/titleSecretsPresentations.js :: Is paid by someone in authority to report who brings in what",
      "data/people/titleSecretsPresentations.js :: Lets cargo come ashore at night without the tally, for a share of its worth",
      "data/rumors/rumorLines.js :: Ask anyone at {where}: more comes in here than ever pays its way in.",
      "data/rumors/rumorLines.js :: People come and go near {where} without using any door you can see.",
    ]),
  }),
  Object.freeze({
    why: "how a merchant's rule or a foreign holder is met, not who arrives",
    lines: Object.freeze([
      "DS-ECO-6::FLAG: theocraticEconomy#3",
    ]),
  }),
  Object.freeze({
    why: "another branch holds the siege: a merchant town's dawn has its own besieged rows, drawn in place of these",
    lines: Object.freeze([
      "data/dailyLife/dawnWork.js :: Boats are loaded and unloaded at {docks} from first light, and the merchants are there to watch.",
      "data/dailyLife/dawnWork.js :: Traders are setting out their goods at {market} before light, and the first buyers come as it grows light.",
    ]),
  }),
  Object.freeze({
    why: "a rule made for an outbreak, told in the outbreak only",
    lines: Object.freeze([
      "data/governmentGrid.js :: Until the sickness passes, a few people decide who comes in and who goes out.",
    ]),
  }),
  Object.freeze({
    why: "the reason as it stood when the council was made; a siege tells it with the besieged reasons beside it in the same table",
    lines: Object.freeze([
      "data/governmentWhyLines.js :: the crossroads brings in too many interests for one ruler",
      "data/governmentWhyLines.js :: the port brings in more business than one ruler can judge",
    ]),
  }),
  Object.freeze({
    why: "the stall is described with its own doubt, whenever fish can be had",
    lines: Object.freeze([
      "data/institutionDescVariants.js :: A covered fish market under the market wardens. Salted, smoked and dried fish come in by cart whenever fish can be had, sold by weight and inspected for rot.",
    ]),
  }),
  Object.freeze({
    why: "the look stands, and under a siege the title's twin swaps what the holder does",
    lines: Object.freeze([
      "data/people/titleSecretsPresentations.js :: Cheerful and noisy, with news of every ship that has come and gone.",
    ]),
  }),
]);

const silent = () => [...Object.entries(POOLS).flatMap(([name, exported]) => silentInPool(name, exported)), ...silentInProse(CORPORA)].sort();

describe('a line that says someone comes or goes answers for the siege', () => {
  test('every such line declares the siege, or is allowed by name with its reason', () => {
    expect(silent()).toEqual(ALLOWED.flatMap((row) => row.lines).sort());
  });
  test('each reason is given in words, and no line is allowed twice', () => {
    const lines = ALLOWED.flatMap((row) => row.lines);
    expect(new Set(lines).size).toBe(lines.length);
    for (const row of ALLOWED) expect(row.why.length).toBeGreaterThan(20);
  });
  test('RED BY A PLANT: a planted row that says carts come in and declares nothing is caught by name', () => {
    const line = 'Carts come in at the north gate before the bells.';
    expect(silentInPool('a planted pool', { ROWS: [{ text: line }] })).toEqual([`a planted pool :: ${line}`]);
    expect(silentInPool('a planted pool', { ROWS: [{ text: line, excludes: ['crisis: under_siege'] }] })).toEqual([]);
    expect(silentInPool('a planted pool', { ROWS: [{ text: line, excludes: ['crisis: plague_onset'] }] })).toEqual([`a planted pool :: ${line}`]);
  });
  test('RED BY A PLANT: a planted state-prose line is caught the same way, by its own marks and by its pool', () => {
    const text = 'Boats bring the grain in to {settlement}.';
    const plant = (/** @type {any} */ meta) => [{ 'DS-PLANT-1': { pools: { planted: [{ vid: 1, text }, { vid: 2, text, marks: ['no crisis: under_siege'] }, { vid: 3, text, marks: ['crisis: any'] }] }, poolMeta: { planted: meta } } }];
    expect(silentInProse(plant({}))).toEqual(['DS-PLANT-1::planted#1', 'DS-PLANT-1::planted#3']);
    expect(silentInProse(plant({ crisisScoped: true }))).toEqual(['DS-PLANT-1::planted#3']);
    expect(silentInProse(plant({ declares: ['no crisis: threat'] }))).toEqual([]);
  });
});
