/**
 * domain/editKit/ready/quarrel.js: A QUARREL'S READY TEXTS (QUILLS 2, pools 1 and 4), its two powers kept.
 *   issue, stakes  every other issue open to the pair (power/conflicts.js :: issuesOpenTo) that the final record admits; a pick
 *                  lays the issue, its stakes and one of its own hooks together, for the three are one row
 *   plotHooks      the other hooks of the issue that stands; after them the house's own (data/readyLines/quarrelHooks.js), those of
 *                  the issue's families and those true of any quarrel, its two powers named in them
 */
import { QUARREL_HOOK_LINES } from '../../../data/readyLines/quarrelHooks.js';
import { buildConflictPlotHooks, issuesOpenTo, issueTemplatesOf, quarrelFlagsOf, quarrelPowersOf } from '../../../generators/power/conflicts.js';
import { getStressFlags } from '../../../generators/helpers.js';
import { createGenerationWorldLaw } from '../../../generators/generationContext.js';
import { factsOf } from '../../facts/factsOf.js';
import { drawDeclared } from '../../facts/drawDeclared.js';
import { guardPayOf } from '../../facts/guardPay.js';
import { cardAt, inPlaces } from './past.js';
import { asWords, linesHere, onReadyStream, saidOver, seedOf } from './handful.js';
import { withPowers } from './powerTie.js';

/**
 * The families of issue that have hooks of their own, each with its issues as the forge spells them (power/conflictIssues.js). An issue
 * may stand in two; one that stands in none has the hooks true of any quarrel.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const QUARREL_HOOK_FAMILIES = Object.freeze({
  money: Object.freeze([
    'An unpaid debt between the two powers', 'A loan called in early', 'Tithes owed on trade', 'Protection money taken from traders',
    'Payment for spellwork done and disputed', 'The cost of keeping the guard', 'Rents and dues owed on land', 'An account of public money',
    'The keeping of a fund the two hold in common', 'Wages held back from hired hands', 'A gaming debt that one side will not honour',
    'Repairs to the walls, and who must pay for them', 'The upkeep of the roads',
  ]),
  place: Object.freeze([
    'Church land claims on guild property', 'Ownership of a disputed building', 'A boundary between their holdings',
    'Use of a shared yard and cart-way', 'A right of way across private land',
  ]),
  trade: Object.freeze([
    'Weights and measures used in trade', 'Prices set on everyday goods', 'Who buys the raw materials first',
    'Rules of the trade, and who has broken them', 'Goods sold below the agreed price', 'Stolen goods sold openly',
    'Debased coin passed in trade', 'A craft secret carried from one shop to the other', 'Spoiled goods sold as sound',
    'Hoarding against a rise in price', "A maker's mark copied",
  ]),
  person: Object.freeze([
    'Jurisdiction over a disputed arrest', 'Punishment of a member who struck a local man', 'A member held by the other side',
    'Sanctuary given to a wanted person',
  ]),
  paper: Object.freeze([
    'Control of the market licensing process', 'A mercenary contract being disputed by both parties', 'Who keeps the register of births and deaths',
    'An account of public money', 'A ruling that one power refuses to obey', 'A contract awarded without open bidding',
    'A bequest left to both and worded badly', 'An inheritance with two claimants', 'A privilege that one side says has lapsed',
    'Rights to a lucrative war supply contract', 'Authority over military conscription lists',
    'Control of the documentation and registration process for new arrivals',
  ]),
  honour: Object.freeze([
    'Blame for a costly failure last season', 'Precedence at public gatherings', 'A broken promise of support', 'Who speaks for the place to outsiders',
    'Credit for a success both claim', 'An insult given in public and not withdrawn', 'Who is to host an important visitor',
    'An old feud between their founders', 'Rumours spread by one about the other', 'A broken betrothal',
  ]),
  arms: Object.freeze([
    'Who commands when danger comes', 'Arms kept by those with no right to bear them', 'Who holds the keys to the gate at night',
    'A curfew, and who is exempt from it',
  ]),
  faith: Object.freeze([
    'Church land claims on guild property', 'Trading on holy days', 'A preacher who denounces the other power', 'Rites refused to members of the other power',
    'The keeping of a holy thing', 'A burial ground that is nearly full', "Custody of the settlement's religious records and property",
    'Whether the governing authority should formally declare a religious allegiance',
  ]),
});

/** The house's own hooks for a quarrel, whatever became of its powers since. @param {any} settlement @param {any} quarrel @returns {string[]} */
function ownHooks(settlement, quarrel) {
  const [a, b] = quarrel.parties;
  if (quarrel.parties.length !== 2 || typeof a !== 'string' || typeof b !== 'string' || !a || !b) return [];
  const lines = /** @type {Readonly<Record<string, ReadonlyArray<string>>>} */ (QUARREL_HOOK_LINES);
  return [...Object.keys(QUARREL_HOOK_FAMILIES).filter((family) => QUARREL_HOOK_FAMILIES[family].includes(quarrel.issue)), 'any']
    .flatMap((key) => linesHere(settlement, lines[key], `quarrelHooks:${key}`)).map((line) => withPowers(line, { a, b }));
}

/** @param {import('./index.js').Asked} asked @returns {import('./handful.js').Ready[]} */
export function ready({ settlement, houses, address, field }) {
  const quarrel = cardAt(settlement.conflicts, 'conflict', address) ?? cardAt(settlement.powerStructure?.conflicts, 'conflict', address);
  if (!quarrel || !Array.isArray(quarrel.parties)) return [];
  const own = field[0] === 'plotHooks' ? asWords(field, ownHooks(settlement, quarrel)) : [];
  const config = settlement.config || {};
  const seat = settlement.powerStructure?.seat ?? null;
  const powers = quarrelPowersOf(settlement.powerStructure?.factions, seat);
  const [a, b] = quarrel.parties.map((/** @type {unknown} */ name) => powers.find((p) => p.name === name));
  if (!a || !b) return own;
  const facts = factsOf(settlement);
  const stressFlags = getStressFlags(config, houses);
  const issueTemplates = issueTemplatesOf(config.stressTypes || (config.stressType ? [config.stressType] : []));
  const key = `${seedOf(settlement)}::ready::${address}`;
  const instFlags = quarrelFlagsOf(config, houses, seat);
  const pay = guardPayOf({ institutions: houses, defenseProfile: settlement.defenseProfile });
  const hooksOf = (/** @type {any} */ issue) => buildConflictPlotHooks(a, b, issue, /** @type {any} */ (instFlags), stressFlags, /** @type {any} */ (facts), /** @type {any} */ (pay));
  if (field[0] === 'plotHooks') {
    const issue = issueTemplates.find((t) => t.issue === quarrel.issue);
    return [...(issue ? asWords(field, saidOver(key, 40, () => hooksOf(issue))) : []), ...own];
  }
  if (field[0] !== 'issue' && field[0] !== 'stakes') return [];
  const worldLaw = createGenerationWorldLaw(config, { tradeRoute: config.tradeRouteAccess, terrainType: config.terrainType });
  const held = new Set([...(settlement.conflicts || []), ...(settlement.powerStructure?.conflicts || [])].map((c) => c.issue));
  return issuesOpenTo(a, b, { issueTemplates, stressFlags, worldLaw }).offered
    .filter((row) => !held.has(row.issue) && drawDeclared([row], { facts, key: `${seedOf(settlement)}::ready::${address}`, poolId: 'conflicts:ISSUES', surface: 'power', draw: () => row, drawKind: 'H' }).line === row)
    .map((row) => ({
      lay: [{ field: ['issue'], words: row.issue }, { field: ['stakes'], words: row.stakes, stands: true },
        ...inPlaces('plotHooks', quarrel.plotHooks, onReadyStream(`${key}::hook`, () => hooksOf(row)))],
      words: `${row.issue}: ${row.stakes}`,
      lead: row.issue,
    }));
}
