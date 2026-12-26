/**
 * domain/editKit/ready/safety.js: PUBLIC ORDER, THE GUARD ASSESSMENT AND A HOOK OF DEFENCE (QUILLS 2, pools 1 and 5). The safety
 * profile's own writer (safetyProfile.js :: generateSafetyProfile) is asked again, and its words settled against the record as the
 * forge settles them. Where it no longer says the same of the place's safety, the record has moved on and the writer offers nothing.
 *
 * After them stand the house's own lines (data/readyLines: publicOrder, guard, defenseHooks). They are read off the label, the forces and
 * the hook that STAND in the record, so they are there where the record has moved on too.
 */
import { generateSafetyProfile, settleCrimeLinesToSignal } from '../../../generators/safetyProfile.js';
import { withGuardPaidFromDefence } from '../../../generators/economy/guardPaidFromDefence.js';
import { DEFENSE_HOOK_LINES } from '../../../data/readyLines/defenseHooks.js';
import { GUARD_LINES } from '../../../data/readyLines/guard.js';
import { ORDER_CRISIS_LINES, ORDER_LINES } from '../../../data/readyLines/publicOrder.js';
import { defenceOf } from '../../facts/defence.js';
import { defenseFactsOf } from '../../defense/defenseFacts.js';
import { deriveGuardAssessment, deriveSafetyLine } from '../../display/defenseDisplay.js';
import { itemAt } from './past.js';
import { asWords, linesHere, saidOver, seedOf } from './handful.js';

/** @typedef {Readonly<Record<string, ReadonlyArray<string | { text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }>>>} Table */

/** A key's lines that hold true here; none where the table has no such key. @param {any} settlement @param {Table} table @param {string} key @returns {string[]} */
const linesOf = (settlement, table, key) => (Object.hasOwn(table, key) ? linesHere(settlement, table[key], `safety:${key}`) : []);

/** The conditions of crisis a stored label holds, in its order ("Desperate, Active Siege + Famine Conditions" with its long dash). @param {string} label @returns {string[]} */
const conditionsOf = (label) => label.split(/ — | \+ /).filter((part) => Object.hasOwn(ORDER_CRISIS_LINES, part));

/**
 * Public order: the label's lines; under a crisis a line of each condition, in the label's order. The second condition's lines are gone
 * through at another step than the first's, so that two texts seldom share a sentence.
 * @param {any} settlement @param {string} label @returns {string[]}
 */
function orderLines(settlement, label) {
  const held = conditionsOf(label).map((key) => linesOf(settlement, ORDER_CRISIS_LINES, key)).filter((lines) => lines.length);
  if (!held.length) return linesOf(settlement, ORDER_LINES, label);
  if (held.length === 1) return held[0];
  return [0, 1, 2].flatMap((step) => held[0].map((first, i) => [first, ...held.slice(1).map((lines, k) => lines[(i + step * (k + 1) + k) % lines.length])].join(' ')));
}

/**
 * The guard assessment: by who keeps order, as the writer names the force, and by what the crisis in the label changes of it.
 * @param {any} settlement @param {any[]} houses @param {any} stands the safety profile that stands @returns {string[]}
 */
function guardLines(settlement, houses, stands) {
  const has = defenceOf({ institutions: houses });
  const label = String(stands.safetyLabel ?? '');
  const crisis = conditionsOf(label);
  const force = has.garrison ? (has.watch ? 'garrison and watch' : 'garrison') : has.watch ? 'watch' : has.militia ? 'militia'
    : has.mercenary ? 'mercenary' : defenseFactsOf({ institutions: houses }).hasCharter ? 'charter hall' : 'nobody'; // ROUND 2 (force, 7): walls or a hireling hall alone keep no guard
  const of = (/** @type {string} */ key) => linesOf(settlement, GUARD_LINES, key);
  if (crisis.includes('Occupation Curfew')) return of(force === 'nobody' ? 'nobody, occupied' : 'a force, occupied');
  if (force === 'nobody') return of(force);
  if (crisis.includes('Active Siege')) return of('a force, besieged');
  if (crisis.includes('Famine Conditions')) return of('a force, starving');
  if (has.garrison && (stands.flags?.stateCrime === true || label === 'Controlled — Authoritarian')) return of('a garrison that robs');
  return [...(stands.flags?.merchantArmy === true ? of('private companies') : []), ...of(force)];
}

/** The words a hook that stands is known by, and its cause; the writer's four hooks of smuggling share only their trade. */
const HOOK_CAUSES = /** @type {ReadonlyArray<readonly [RegExp, string]>} */ ([
  [/tax extortion/i, 'state predation'],
  [/legitimate authority to settle a dispute/i, 'criminal governance'],
  [/part from the wizard.s tower/i, 'forbidden magic'],
  [/paid a fortune for a holy relic/i, 'false relics'],
  [/guild merchant is paying outsiders/i, 'traders and thieves'],
  [/authorizing military action/i, 'a holy war'],
  [/private security force just detained/i, "the merchants' guards"],
  [/smuggl/i, 'smuggling'],
]);

/** A hook's own lines, by the cause it comes of. @param {any} settlement @param {unknown} hook @returns {string[]} */
const hookLines = (settlement, hook) => linesOf(settlement, DEFENSE_HOOK_LINES, HOOK_CAUSES.find(([words]) => words.test(String(hook)))?.[1] ?? '');

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, houses, address, id, field }) {
  const stands = settlement.economicState?.safetyProfile;
  if (!stands) return [];
  const hooks = Array.isArray(stands.plotHooks) ? stands.plotHooks : [];
  const place = id ? hooks.indexOf(itemAt(hooks, id, (/** @type {any} */ line) => line)) : -1;
  if (id && place < 0) return [];
  const lists = { seats: settlement.powerStructure?.factions, estate: houses, tensions: settlement.history?.currentTensions, services: settlement.availableServices };
  const said = saidOver(`${seedOf(settlement)}::ready::${address}`, id ? 24 : 40, () => {
    const fresh = /** @type {any} */ (generateSafetyProfile(settlement.config || {}, settlement.tier, houses));
    if (fresh.safetyLabel !== stands.safetyLabel) return null;
    if (id) return fresh.plotHooks.length === hooks.length ? fresh.plotHooks[place] : null;
    const { safetyProfile } = settleCrimeLinesToSignal(withGuardPaidFromDefence({ ...settlement, economicState: { ...settlement.economicState, safetyProfile: fresh } }), lists);
    // ROUND 2 (force): a line that is chosen is the maker's own from then on, so what is offered is what the maker's page would print, by the page's own two readers
    const here = { ...settlement, institutions: houses, economicState: { ...settlement.economicState, safetyProfile }, _userEdits: undefined };
    return address === 'part:defense.guard' ? deriveGuardAssessment(here, { audience: 'owner' }) : deriveSafetyLine(here, { audience: 'owner' });
  });
  const own = id ? hookLines(settlement, hooks[place]) : address === 'part:defense.guard' ? guardLines(settlement, houses, stands) : orderLines(settlement, String(stands.safetyLabel ?? ''));
  return asWords(field, [...said, ...own]);
}
