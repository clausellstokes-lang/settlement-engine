/**
 * siegeLinesCure.test.js: WHAT A SETTLEMENT'S PAGES SAY FITS THE CRISIS IT IS IN.
 *
 * Three readings. (1) One line of each hand-written table: told in quiet times, not told in the crisis that makes it false. (2) The
 * sentences a composer builds in code, each asked in the crisis and out of it. (3) Settlements born under a siege, whose record and doors
 * hold no line of people or goods coming in. Its companion, tests/lint/siegeLines.walker.test.js, holds every line of the tables.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { declarationAdmits, declarationOf } from '../../src/domain/facts/factVocabulary.js';
import { variantFactDeclaration } from '../../src/domain/display/stateProse/stateProseKernel.js';
import * as arrivalProse from '../../src/data/arrivalProse.js';
import * as childWarnings from '../../src/data/dailyLife/childWarnings.js';
import * as commonerResentments from '../../src/data/dailyLife/commonerResentments.js';
import * as commonerResentmentsDm from '../../src/data/dailyLife/commonerResentmentsDm.js';
import * as dawnWork from '../../src/data/dailyLife/dawnWork.js';
import * as gatheringPlaces from '../../src/data/dailyLife/gatheringPlaces.js';
import * as outsiderImpressions from '../../src/data/dailyLife/outsiderImpressions.js';
import * as recentChanges from '../../src/data/dailyLife/recentChanges.js';
import * as unspokenTopics from '../../src/data/dailyLife/unspokenTopics.js';
import * as foodwaysPrintSiblings from '../../src/data/foodwaysPrintSiblings.js';
import * as historyData from '../../src/data/historyData.js';
import * as institutionDescVariants from '../../src/data/institutionDescVariants.js';
import * as npcData from '../../src/data/npcData.js';
import * as goalFamilies from '../../src/data/people/goalFamilies.js';
import * as personHooksByTitle from '../../src/data/personHooksByTitle.js';
import * as powerSiblings from '../../src/data/powerSiblings.js';
import * as troubleHooks from '../../src/data/troubleHooks.js';
import * as conflictIssues from '../../src/generators/power/conflictIssues.js';
import * as outlookHookSiblings from '../../src/generators/economy/outlookHookSiblings.js';
import { TITLE_LINE_DECLARATIONS } from '../../src/data/people/titleSecretsPresentations.js';
import * as governmentGrid from '../../src/data/governmentGrid.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';
import { DOSSIER_STATE_PROSE_ECONOMY } from '../../src/data/dossierStateProse/economy.generated.js';
import { DOSSIER_STATE_PROSE_GENERAL } from '../../src/data/dossierStateProse/general.generated.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import * as crisisHooks from '../../src/domain/crisis/crisisHooks.js';
import { buildThreatAssessment } from '../../src/domain/display/threatAssessment.js';
import { deriveSupportingCapabilities } from '../../src/domain/display/defenseDisplay.js';
import { deriveViability } from '../../src/domain/display/dossierViewModel.js';
import { foodwaysLineOf } from '../../src/domain/foodways.js';
import { describeTraditions } from '../../src/domain/traditions/traditionDescription.js';
import { whyLineOf } from '../../src/domain/seat/whyThisGovernment.js';
import { tensionByMemory } from '../../src/generators/history/tensionByMemory.js';
import { ORIGIN_POOLS, selectOriginBody } from '../../src/generators/narrative/settlementOriginProse.js';
import { forceLineOf } from '../../src/generators/power/militaryForceLine.js';
import { patrolCrisisOf, patrolTwin } from '../../src/generators/safetyLineTruth.js';

/** @typedef {{ needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string>, crisis?: ReadonlyArray<string> }} Declared */

/** The words of a row, whatever shape its table gives it. @param {any} row @returns {string} */
const wordsOf = (row) => {
  const words = typeof row === 'string' ? row : row?.text ?? row?.line ?? row?.issue;
  return typeof words === 'function' ? String(words('N', 'N')) : String(words ?? '');
};

/**
 * The row of a table whose words hold these, found anywhere among its exports; a declared row before a bare one.
 * @param {any} exported @param {string} opens @returns {any}
 */
function rowOf(exported, opens) {
  /** @type {any[]} */ const found = [];
  /** @param {any} value */ const walk = (value) => {
    if (typeof value === 'string') { if (value.includes(opens)) found.push(value); return; }
    if (!value || typeof value !== 'object') return;
    if (wordsOf(value).includes(opens)) { found.push(value); return; }
    Object.values(value).forEach(walk);
  };
  walk({ ...exported });
  return found.find((row) => typeof row === 'object') ?? found[0];
}

/** Is a declaration's word on the crisis kept in this crisis? Its other needs are left out. @param {Declared} declared @param {string | null} crisis */
function toldIn(declared, crisis) {
  const ofCrisis = (/** @type {ReadonlyArray<string> | undefined} */ atoms) => (atoms || []).filter((atom) => /^crisis/.test(atom));
  const read = declarationOf(/** @type {any} */ ({ text: 'x', needs: ofCrisis(declared?.needs), excludes: ofCrisis(declared?.excludes), ...(declared?.crisis?.length ? { crisis: declared.crisis } : {}) }));
  return declarationAdmits(read, /** @type {never} */ (factsOf(/** @type {never} */ ({ stress: crisis ? [{ type: crisis }] : [] })))).admitted;
}

/** @type {ReadonlyArray<readonly [string, any, string, string]>} the table, its exports, words of the line, the crisis that makes it false */
const LINES = Object.freeze([
  ['the dawn lines', dawnWork, 'Stalls go up at {market} at first light', 'under_siege'],
  ['the gathering places', gatheringPlaces, 'By midday there are people talking on the steps', 'under_siege'],
  ['the gathering places', gatheringPlaces, 'By midday there are people talking on the steps', 'plague_onset'],
  ['the warnings to children', childWarnings, 'the road past sundown', 'under_siege'],
  ['the resentments', commonerResentments, 'The common people have demands of {gov}', 'occupied'],
  ['the resentments the owner reads', commonerResentmentsDm, 'The smugglers pay no tax while honest carts queue', 'under_siege'],
  ['the topics left unspoken', unspokenTopics, 'Nobody here talks openly about whether to stand', 'under_siege'],
  ['the outsider\'s impressions', outsiderImpressions, 'Every traveller who arrives here', 'under_siege'],
  ['the recent changes', recentChanges, 'is overrun with beasts', 'under_siege'],
  ['the trouble hooks', troubleHooks, 'A carter offers to fetch what is short', 'under_siege'],
  ['the trouble hooks', troubleHooks, 'A carter offers to fetch what is short', 'plague_onset'],
  ['the history\'s tensions', historyData, 'An old trade route could be reopened', 'under_siege'],
  ['the quarrels', conflictIssues, 'Mooring rights at the quay', 'under_siege'],
  ['the arrival lines', arrivalProse, 'A poet is telling a long story to a small crowd by the well', 'plague_onset'],
  ['the wants', goalFamilies, 'Find a new supply for {house} before the season is out', 'under_siege'],
  ['the loyalty hooks', npcData, 'Someone under their command has been selling duty rosters', 'under_siege'],
  ['the title hooks', personHooksByTitle, 'The takings at the toll have risen', 'under_siege'],
  ['the powers\' cards', powerSiblings.FACTION_DESC_SIBLINGS, 'A small group of traders who come on market days', 'under_siege'],
  ['the Outlook\'s hooks', outlookHookSiblings, 'The timber rafts are a month late', 'under_siege'],
  ['the foodways', foodwaysPrintSiblings.FOODWAYS_PRINT_SIBLINGS, 'The staples are meat, milk, fermented drinks', 'under_siege'],
  ['the institutions\' descriptions', institutionDescVariants.DESC_VARIANT_SIBLINGS, 'Controlled entry points with gatekeepers.', 'under_siege'],
]);

/** @type {ReadonlyArray<readonly [Record<string, any>, string, string, number, string]>} the state-prose leaf, the block, the pool, the line's number, the crisis that makes it false */
const PROSE_LINES = Object.freeze([
  [DOSSIER_STATE_PROSE_ECONOMY, 'DS-ECO-9', 'HOW THE NEED IS MET: much of it brought in', 1, 'under_siege'],
  [DOSSIER_STATE_PROSE_GENERAL, 'DS-GEN-18', 'BOUGHT-IN', 3, 'under_siege'],
  [DOSSIER_STATE_PROSE_DEFENSE, 'DS-DEF-6', 'Logistics & Supply: No reserves, port open', 2, 'under_siege'],
]);

describe('a line of the tables is told in quiet times and not in the crisis that makes it false', () => {
  test('the hand-written tables, line by line', () => {
    const wrong = LINES.flatMap(([table, exported, opens, crisis]) => {
      const row = rowOf(exported, opens);
      if (!wordsOf(row).includes(opens)) return [`${table}: "${opens}" does not stand in its table`];
      return [...(toldIn(row, null) ? [] : [`${table}: "${opens}" is not told in quiet times`]), ...(toldIn(row, crisis) ? [`${table}: "${opens}" is told in ${crisis}`] : [])];
    });
    expect(wrong).toEqual([]);
  });
  test('the state prose, line by line', () => {
    const wrong = PROSE_LINES.flatMap(([corpus, block, pool, vid, crisis]) => {
      const at = `${block} ${pool} ${vid}`;
      const line = corpus[block].pools[pool].find((/** @type {any} */ l) => l.vid === vid);
      if (!line) return [`${at} does not stand in its pool`];
      const declared = variantFactDeclaration(line);
      return [...(toldIn(declared, null) ? [] : [`${at} is not told in quiet times`]), ...(toldIn(declared, crisis) ? [`${at} is told in ${crisis}`] : [])];
    });
    expect(wrong).toEqual([]);
  });
  test('a title\'s look and secret that name the traffic', () => {
    for (const row of [TITLE_LINE_DECLARATIONS.presentation['Weathered, loud and quick with figures. Has a berth and a fee for every ship.'], TITLE_LINE_DECLARATIONS.secret["Buys fish from boats that fished where they are forbidden to, and never asks where the catch came from"]]) {
      expect(toldIn(row, null)).toBe(true);
      expect(toldIn(row, 'under_siege')).toBe(false);
    }
  });
  test('a place held from afar tells no traffic of rents or orders, in any time', () => {
    const words = JSON.stringify(governmentGrid.GOVERNMENT_BOXES);
    expect(words).toContain("in the lord's name"); expect(words).toContain('An army based elsewhere owns the town');
    expect(words).not.toMatch(/sends the (?:rents|supplies) on/); // anchored: the line above
  });
});

describe('a sentence built in code reads the crisis', () => {
  test('the siege\'s note: a port still has its sea', () => {
    const note = STRESS_TYPE_MAP.under_siege.viabilityNote;
    // R1 CRISIS, class 16 (2026-12-25): the ways in that a line lists are the ways the place has, so gates are named only where a wall stands
    const at = (/** @type {string} */ route, /** @type {string[]} */ ...houses) => crisisHooks.crisisNoteFor?.({ config: { tradeRouteAccess: route }, institutions: houses.map((name) => ({ name })), stress: [{ type: 'under_siege' }] }, { viabilityNote: note });
    expect(at('river', 'City walls and gates')).toBe(note);
    expect(at('road')).toMatch(/^Nothing comes in or goes out, and only part/);
    expect(at('port', 'City walls and gates')).toMatch(/^Trade by road and gate has stopped, little comes in by sea/);
    expect(at('port')).toMatch(/^Trade by road has stopped, little comes in by sea/);
  });
  test('the reason for being here: no traffic told as flowing under a siege or in an outbreak', () => {
    const pool = ORIGIN_POOLS.crossroads;
    const told = (/** @type {Record<string, boolean>} */ state) => new Set(Array.from({ length: 60 }, (_, i) => selectOriginBody({ route: 'crossroads', seed: `s${i}`, hasDocks: false, ...state })));
    expect(told({}).has(pool[0])).toBe(true);
    expect(told({ plague: true }).has(pool[0])).toBe(false);
    expect(told({ siege: true }).has(pool[0])).toBe(false);
  });
  test('those who would take up arms have taken them up', () => {
    const line = 'Armed patrol of able-bodied residents; speaks for the settlement\'s defence.';
    expect(forceLineOf(line, {}, [])).toContain('would take up arms if trouble came');
    for (const crisis of ['under_siege', 'monster_pressure', 'wartime']) expect(forceLineOf(line, {}, [crisis])).toContain('taken up arms');
    expect(forceLineOf(line, {}, ['occupied', 'wartime'])).toContain('would take up arms if trouble came');
  });
  test('the watch in a revolt walks no old rounds', () => {
    for (const crisis of ['slave_revolt', 'insurgency']) {
      expect(patrolCrisisOf((type) => type === crisis)).toBe('unrest');
      expect(patrolTwin('town watch', patrolCrisisOf((type) => type === crisis))).toContain('kept busy by the unrest');
    }
    expect(patrolCrisisOf(() => false)).toBe(null);
  });
  test('the quarrel over trade: while a siege stands the trade has stopped already', () => {
    const template = Object.values(historyData).flatMap((v) => (Array.isArray(v) ? v : [])).find((t) => t?.type === 'trade_collapse' && t.byMemory);
    expect(String(tensionByMemory(template, []).description)).toContain('are going elsewhere');
    expect(String(tensionByMemory(template, [], true).description)).toContain('The siege cut off the trade there was');
  });
});

/** What no page of a besieged settlement says: people or goods coming in openly, or a trade told as running. */
const NEVER_UNDER_SIEGE = Object.freeze([
  /any ship can sail in/, /come on market days/, /the (?:port brings|crossroads brings) in/, /The timber (?:rafts|carts) stopped coming a month ago/,
  /The road trade is steady/, /Port trade is strong/, /sustained by strong \w+ trade/, /the people who buy from this place are going elsewhere/, /few would come this far|little here worth taking/, /* ROUND 1 (2026-12-25): the reason the record holds, for the line that is gone */ /held only by townsfolk who would/,
  /Mooring rights at the quay/, /The upkeep of the roads/, /International merchants\. Letters of credit accepted\./, /Merchants from abroad\. Letters of credit are honoured\./, /works? well enough: order kept and its own way paid/,
]);

describe('settlements born under a siege', () => {
  /** @type {Array<{ seed: string, siege: any, calm: any }>} */ const towns = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const born = (/** @type {string} */ seed, /** @type {string} */ settType, /** @type {string} */ tradeRouteAccess, /** @type {string[]} */ selectedStresses) => generateSettlementPipeline(
      birthConfig({ ...DEFAULT_CONFIG, settType, tradeRouteAccess, selectedStresses, selectedStressesRandom: false }), null, { seed, customContent: {} });
    for (const size of ['hamlet', 'village', 'town', 'city', 'metropolis']) for (const route of ['road', 'river', 'port', 'crossroads', 'isolated']) { // ROUND 1: an isolated place says that few would come this far
      const seed = `siege-lines-${size}-${route}`;
      towns.push({ seed, siege: born(seed, size, route, ['under_siege']), calm: born(seed, size, route, []) });
    }
  }, 240_000);

  /** The record, and what the doors that word it again print. @param {any} town @returns {string} */
  const printed = (town) => JSON.stringify([
    town.economicViability ?? town.viability, town.economicState?.warnings, town.powerStructure, town.history, town.institutions?.map((/** @type {any} */ i) => i.desc), town.plotHooks, town.conflicts,
    whyLineOf(town), buildThreatAssessment(town), deriveSupportingCapabilities(town), foodwaysLineOf(town), deriveViability(town), describeTraditions(town.traditions ?? [], town),
  ]);

  test('no page says that people or goods come in openly', () => {
    const said = towns.flatMap(({ seed, siege }) => NEVER_UNDER_SIEGE.filter((re) => re.test(printed(siege))).map((re) => `${seed}: ${re.source}`));
    expect(said).toEqual([]);
  });
  test('the same settlements in quiet times still say such things (the reading is not empty)', () => {
    const heard = NEVER_UNDER_SIEGE.filter((re) => towns.some(({ calm }) => re.test(printed(calm))));
    expect(heard.length).toBeGreaterThanOrEqual(5);
  });
});
