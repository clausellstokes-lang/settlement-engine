/**
 * tests/domain/nameHoldsItsRole.test.js — POINT 124c, unit K10 (the twelfth chair's ruling of 05:13 UTC on 2026-11-29; the
 * measure `docs/chair/2026-11-28/twelfth/rename-tail/K10-MEASURE.md`).
 *
 * A NAME THAT ALREADY HOLDS ITS ROLE IS NOT FOLLOWED BY IT AGAIN. The generator tells two people of one name apart by a born
 * name that holds the role in brackets ("Senggum Chagatai (the senior guild master)"), and four view-time composers then
 * printed the role a second time right after it: "Its seat is held by Senggum Chagatai (the senior guild master), the senior
 * guild master and First Magnate" (C 17 lines on 8 towns, V 42 on 12, by render). One helper now answers "does this name
 * already hold this role" (`domain/people/nameHoldsRole.js`, lifted from `seatKeeper.js` and `seatKeeperDisplay.js`), and:
 *   - the seat's hats (`cardPowers.js :: cardHatsOf`: the Power tab's seat row and the governance account's seat sentence);
 *   - the PDF's NPC headline (`pdf/lib/headlines.js :: npcsHeadline`, which Foundry's quick reference reuses);
 *   - the six tradition frames "{person}, {title}" (`traditions/traditionDescription.js`);
 * leave out a role the name already holds. The born name is not rewritten; no record moves.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { rulingChainOf } from '../../src/domain/dossier/powerStrata.js';
import { governanceAccountOf } from '../../src/domain/display/governanceAccount.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { npcsHeadline } from '../../src/pdf/lib/headlines.js';
import { describeTraditions } from '../../src/domain/traditions/traditionDescription.js';
import { descriptionSetOf } from '../../src/domain/traditions/shownTraditions.js';
import { savedBeforeSteppeV21 } from '../helpers/savedBeforeSteppeV21.js';

const HEAVY = 120_000;
const V_CONFIG = Object.freeze({ settType: 'city', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
/** The corpus towns the measure found doubled (plan-C and plan-V rows; the V rows carry the wizard's full config). */
const TOWNS = Object.freeze({
  'C dp-village-63': { seed: 'dp-village-63', config: { settType: 'village' } },
  'C dp-metropolis-98': { seed: 'dp-metropolis-98', config: { settType: 'metropolis' } },
  'V dp-city-21': { seed: 'dp-city-21', config: V_CONFIG },
  'V dp-city-5': { seed: 'dp-city-5', config: V_CONFIG },
});
/** @type {Record<string, any>} */ const born = {};
/**
 * RE-AIMED 2026-12-22: no birth of the three C/V towns below holds a bracketed name now (no whole name is drawn twice in a town),
 * so each is read as a town saved before holds it: the named person's stored name carries the word the line would append.
 * @param {any} t @param {string} name @param {string} word
 */
const bracketedAsSaved = (t, name, word) => JSON.parse(JSON.stringify(t).split(name).join(`${name} (${word})`));
/** The person of a role in today's birth, by name. @param {any} t @param {string} role */
const holderOf = (t, role) => String((t.npcs || []).find((/** @type {any} */ n) => n.role === role)?.name || `NO CARD OF ${role}`);
/** the first person of V dp-city-21, told apart by the bracket as a town saved before holds them */ let FIRST = '';
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [k, { seed, config }] of Object.entries(TOWNS)) born[k] = generateSettlementPipeline(birthConfig(config), null, { seed, customContent: {} });
  // AS SAVED BEFORE THE STEPPE-INSPIRED ROW (2026-12-14, NAME FORMS C 5; N-137 point 3 (a)): the row draws no whole name twice in a
  // town, so the seat holder's bracket no longer stands; the record's source moves, the assertions are unchanged
  // RE-KEYED BY IDENTITY 2026-12-23 (RUN 20; the forge's figures set for the opening): the seat and the page's first person
  // are two people in today's birth, so the headline's case reads the first person bracketed as the saved town had them
  const first = holderOf(born['V dp-city-21'], 'the senior guild master');
  FIRST = `${first} (the senior guild master)`;
  born['V dp-city-21, its first person bracketed'] = bracketedAsSaved(born['V dp-city-21'], first, 'the senior guild master');
  born['V dp-city-21'] = savedBeforeSteppeV21(born['V dp-city-21']);
  born['C dp-metropolis-98'] = bracketedAsSaved(born['C dp-metropolis-98'], 'Thorfid Kárason', 'the senior craft-guild master'); // the seat's person, his house's title
  born['C dp-village-63'] = bracketedAsSaved(born['C dp-village-63'], 'Bian Jing', 'the miller'); // a rite's presider
  born['V dp-city-5'] = bracketedAsSaved(born['V dp-city-5'], 'Grania Sabinilla', 'the grove elder'); // a rite's presider
}, HEAVY);

/** Every bracketed person of a town: their born name and the role it holds. @param {any} s */
const bracketed = (s) => (s.npcs || []).map((n) => String(n?.name || '')).map((name) => ({ name, role: (name.match(/\(([^)]+)\)\s*$/) || [])[1] || '' })).filter((p) => p.role);
/** The doubled lines in some strings: the full name followed at once by the role it holds. @param {any} s @param {string[]} texts */
const doubledIn = (s, texts) => texts.filter((t) => bracketed(s).some((p) => t.includes(`${p.name}, ${p.role}`) || t.includes(`${p.name} ${p.role}`)));
/** @param {unknown} v @returns {string[]} */
const stringsOf = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(stringsOf) : v && typeof v === 'object' ? Object.values(v).flatMap(stringsOf) : []);

describe('K10: a name that already holds its role is not followed by it again', () => {
  it('the seat: the Power row and the governance account (C dp-metropolis-98, V dp-city-21)', () => {
    for (const k of ['C dp-metropolis-98', 'V dp-city-21']) {
      const s = born[k];
      const chain = rulingChainOf(s);
      expect(chain?.npc && /\(.+\)/.test(chain.npc.name), `${k}: the premise: the seat's person holds a role in brackets`).toBe(true);
      const row = `${chain.npc.name}${chain.npc.role ? `, ${chain.npc.role}` : ''}`;
      const account = stringsOf(governanceAccountOf(s));
      expect(account.some((t) => t.includes(chain.npc.name)), `${k}: the premise: the account names the seat's person`).toBe(true);
      expect(doubledIn(s, [row, ...account]), `${k}: the seat row and the account`).toEqual([]);
    }
  });
  it('the PDF\'s NPC headline, which Foundry reuses (V dp-city-21)', () => {
    const s = born['V dp-city-21, its first person bracketed'];
    const vm = buildViewModel({ settlement: normalizeSettlement(s), aiSettlement: null, aiDailyLife: null, narrativeMode: false, systemState: null, eventLog: [], phase: 'draft', campaign: null });
    const line = npcsHeadline(vm.npcs);
    expect(line, 'the premise: the headline names the bracketed person').toContain(FIRST);
    expect(doubledIn(s, [line])).toEqual([]);
  });
  it('the tradition frames "{person}, {title}" (C dp-village-63, V dp-city-5)', () => {
    for (const k of ['C dp-village-63', 'V dp-city-5']) {
      const s = born[k];
      const texts = stringsOf(describeTraditions(descriptionSetOf(s, 'owner'), s, { audience: 'owner' }));
      expect(texts.some((t) => bracketed(s).some((p) => t.includes(p.name))), `${k}: the premise: a rite names a bracketed person`).toBe(true);
      expect(doubledIn(s, texts), k).toEqual([]);
    }
  });
});
