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
 * RE-AIMED 2026-12-22 (the grid's law): today's birth holds the nobles' card as npc_power_nobility (was npc_power_noble_families)
 * and three of the saved ties run to other people; a town saved before the row holds the ids `savedBeforeSteppeV21` names.
 * @param {any} born
 */
function heldAsSaved(born) {
  // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): the same seed; the house of the red light district has its keeper under another id now, and the nobles' tie runs to other people
  const t = JSON.parse(JSON.stringify(born).split('npc_power_nobility').join('npc_power_noble_families').split('npc_brothel_red_light_district').join('npc_red_light_district'));
  for (const [from, to] of [['npc_merchant_guilds_15_40', 'npc_red_light_district'], ['npc_veiled_c253182cd2c83fa3', 'npc_cobbler_s_guild'], ['npc_cobbler_s_guild', 'npc_weavers_textile_workers'], ['npc_power_noble_families', 'npc_merchant_guilds_15_40']]) {
    t.relationships.find((/** @type {any} */ r) => r.id === `tie_${from}` && r.from === from).to = to;
  }
  // the crafts' power rules it today (3d53e4737e, 3d544685b9); a town saved before is ruled by its merchants, as that birth held it
  for (const f of t.powerStructure.factions) f.isGoverning = f.faction === 'Merchants';
  Object.assign(t.powerStructure, { governingName: 'Merchants', government: 'Merchant Council' });
  return t;
}
/**
 * RE-AIMED 2026-12-22: no birth of the three C/V towns below holds a bracketed name now (no whole name is drawn twice in a town),
 * so each is read as a town saved before holds it: the named person's stored name carries the word the line would append.
 * @param {any} t @param {string} name @param {string} word
 */
const bracketedAsSaved = (t, name, word) => JSON.parse(JSON.stringify(t).split(name).join(`${name} (${word})`));
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [k, { seed, config }] of Object.entries(TOWNS)) born[k] = generateSettlementPipeline(birthConfig(config), null, { seed, customContent: {} });
  // AS SAVED BEFORE THE STEPPE-INSPIRED ROW (2026-12-14, NAME FORMS C 5; N-137 point 3 (a)): the row draws no whole name twice in a
  // town, so the seat holder's bracket no longer stands; the record's source moves, the assertions are unchanged
  born['V dp-city-21'] = savedBeforeSteppeV21(heldAsSaved(born['V dp-city-21']));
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
    const s = born['V dp-city-21'];
    const vm = buildViewModel({ settlement: normalizeSettlement(s), aiSettlement: null, aiDailyLife: null, narrativeMode: false, systemState: null, eventLog: [], phase: 'draft', campaign: null });
    const line = npcsHeadline(vm.npcs);
    expect(line, 'the premise: the headline names the bracketed person').toContain('Senggum Chagatai (the senior guild master)');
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
