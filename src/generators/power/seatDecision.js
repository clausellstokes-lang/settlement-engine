/**
 * power/seatDecision.js: THE GOVERNMENT OF A BIRTH, DECIDED ONCE (GOVERNMENT TWO 7; seat law 3). Called by the last power pass
 * (`steps/powerEconomyReconcilePass.js`) when the contest over the last economy is reckoned: the way of ruling is rolled for
 * the power that holds the standing seat, the crisis's government and the occupiers' stand in front of it, and the whole is
 * laid on the structure (`domain/seat/governmentRecord.js :: layGovernment`). Every later replay reads what is laid.
 *
 * @enforced-by tests/generators/seatDecidedAfterTheLastEconomy.test.js
 */
import { getInstFlags, getPriorities } from '../helpers.js';
import { rowNameOf } from './seatedRoster.js';
import { KIND_OF_POWER, WAYS, boxFor, folkBoxFor, governmentOfBox, governmentOfCrisis, wayRowOf } from '../../data/governmentGrid.js';
import { leaningsThatHold, wayOdds, wayOfABirth } from '../../domain/seat/wayOfRuling.js';
import { reasonsWorthNaming } from '../../domain/seat/whyThisGovernment.js';
import { houseThatGivesWay } from '../../domain/seat/houseThatFits.js';
import { layGovernment } from '../../domain/seat/governmentRecord.js';
import { withSeatTitle } from '../../data/seatTitles.js';
import { peopleKeyOf } from '../people/peopleKeyOf.js';
import { resolveCulture } from '../../domain/resolveCulture.js';
import { defenseFactsOf } from '../../domain/defense/defenseFacts.js';
import { nativeSemanticName } from '../../domain/content/customContentSemanticAuthority.js';

/** @typedef {import('./seatedRoster.js').SeatedRoster} SeatedRoster */
/** @typedef {import('../../domain/seat/governmentRecord.js').SeatDecision} SeatDecision */

/** What the grid's names ask of a place. @param {Array<any>} institutions @param {any} config @returns {import('../../data/governmentGrid.js').GridFacts} */
export function gridFactsOf(institutions, config) {
  const { inst } = getInstFlags(config, institutions);
  const garrison = inst.hasGarrison === true;
  return {
    garrison,
    watchAlone: inst.hasWatch === true && inst.hasMilitia !== true,
    cityState: institutions.some((i) => nativeSemanticName(i) === 'City-state government'),
    soldiers: garrison || defenseFactsOf({ institutions }).hasMercenary === true,
  };
}

/** What stands in a place and leans on the way. @param {{ institutions: Array<any>, config: any, economicState: any, crisis: string[] }} at
 *  @returns {import('../../domain/seat/wayOfRuling.js').WhatStands} */
export function whatStandsOf({ institutions, config, economicState, crisis }) {
  const { inst } = getInstFlags(config, institutions);
  const names = new Set(institutions.map((i) => nativeSemanticName(i)));
  const magic = getPriorities(config).magic > 0;
  const academy = names.has('Academy of magic') || names.has("Mages' district");
  return {
    walls: inst.hasWalls, garrison: inst.hasGarrison, port: inst.hasPort, citadel: names.has('Citadel'),
    monsters: config?.monsterThreat === 'plagued' || crisis.includes('monster_pressure'),
    crossroads: config?.tradeRouteAccess === 'crossroads',
    wealth: ['Prosperous', 'Wealthy'].includes(economicState?.prosperity),
    academy: magic && academy,
    loneTower: magic && !academy && !names.has("Mages' guild") && (names.has("Wizard's tower") || names.has('Hedge wizard')),
  };
}

/**
 * The decision, from what the contest told. One roll (`wayOfABirth`), for the standing seat, whatever stands in front of it.
 * @param {{ told: SeatedRoster, tier: string, seed: string|number, config: any, institutions: Array<any>, economicState: any, crisis: string[], past?: ReadonlyArray<import('../../domain/seat/wayOfRuling.js').Leaning> }} at
 * @returns {SeatDecision}
 */
export function decideTheSeat({ told, tier, seed, config, institutions, economicState, crisis, past = [] }) {
  const answer = /** @type {import('../../domain/seat/seatContest.js').SeatAnswer} */ (told.answer);
  const power = answer.standing;
  const kind = KIND_OF_POWER[power];
  const facts = gridFactsOf(institutions, config);
  const others = Object.entries(told.own).filter(([p]) => p !== power).map(([, weight]) => Number(weight));
  const leanings = leaningsThatHold({ kind, tier, seat: told.own[power] ?? 0, others, stands: whatStandsOf({ institutions, config, economicState, crisis }), past });
  const forced = institutions.filter((i) => i?.forcedByToggle === true).map((i) => nativeSemanticName(i));
  const rolled = wayOfABirth({ kind, tier, seed, leanings, forced, facts }) ?? { way: /** @type {const} */ ('council'), share: 0, sex: null, bound: true };
  const row = wayRowOf({ kind, tier, facts }) ?? [];
  const reasons = rolled.bound ? [] : reasonsWorthNaming({ way: rolled.way, holding: leanings, oddsOfTheWay: (holding) => wayOdds(row, holding)[WAYS.indexOf(rolled.way)] });
  const box = boxFor({ kind, tier, way: rolled.way, share: rolled.share, facts }) ?? folkBoxFor({ tier, way: rolled.way, share: rolled.share, facts });
  // the title the people here have for the one in the seat (`data/seatTitles.js`), stored with the rest
  const culture = resolveCulture(config);
  const people = peopleKeyOf(culture, seed);
  /** @param {Readonly<import('../../data/governmentGrid.js').GovernmentBox>} b @param {import('../../data/governmentGrid.js').RulerSex | null} sex */
  const titled = (b, sex) => withSeatTitle(governmentOfBox(b, { sex }), b, { tier, culture, people, sex });
  /** @param {ReturnType<typeof governmentOfBox>} g the crisis's words about whoever governs are the standing government's */
  const pressed = (g) => ({ ...g, desc: [g.desc, told.said.tail].filter(Boolean).join(' '), modifiers: [...told.said.modifiers] });
  const standing = pressed(titled(box, rolled.sex));
  const folk = pressed(titled(folkBoxFor({ tier, way: rolled.way, share: rolled.share, facts }), rolled.sex));
  const vacant = told.said.modifiers.includes('vacant');
  if (answer.power === 'occupiers') {
    const occupiers = titled(/** @type {NonNullable<ReturnType<typeof boxFor>>} */ (boxFor({ kind: 'occupation', tier, way: 'office' })), null);
    return {
      ...occupiers, from: 'born', power: rowNameOf('occupiers', tier), kind: KIND_OF_POWER.occupiers, sex: null, officePart: 0, crisis: null,
      standing: { power: rowNameOf(power, tier), kind, sex: rolled.sex, officePart: 0, government: standing, why: { seat: answer.standingWhy, way: reasons } },
      folk, why: { seat: 'occupied', way: [] }, vacant: false, captureState: null,
    };
  }
  const now = governmentOfCrisis(crisis, standing, kind);
  return {
    ...standing, from: 'born', power: rowNameOf(power, tier), kind, sex: rolled.sex, officePart: 0,
    crisis: now ? { kind: now.kind, part: 0, government: now.government } : null,
    standing: null, folk, why: { seat: answer.why, way: reasons }, vacant, captureState: null,
  };
}

/** The seat as the making's sentences are handed it: the standing government speaks, whatever stands in front of it.
 *  @param {SeatDecision} decision @returns {import('./seatedRoster.js').SeatHeld} */
export function heldSeatOf(decision) {
  const standing = decision.standing?.government ?? decision;
  return { power: decision.power, kind: decision.kind, name: standing.name, way: standing.way };
}

/**
 * Lay the decision on the structure the replay wrote, in place. The seat adds nothing to the holder's figure (its two parts are
 * 0), so the rows stand as the replay weighed them.
 * @param {any} powerStructure @param {SeatDecision} decision
 */
export function layTheSeat(powerStructure, decision) {
  Object.assign(powerStructure, layGovernment(powerStructure, decision));
}

/**
 * THE HOUSE THAT FITS (TWO 8): on the roster, in place, the government house whose words deny the standing government gives
 * way. The seat is laid before it: a Merchant King's new Royal seat must not hand the town to the Nobility.
 * @param {Array<any>} institutions the live roster @param {SeatDecision} decision @param {string} tier
 * @param {(house: { category: string, name: string }) => any} houseFrom the catalogue's row of a house, as this birth writes it, or null where the world's law refuses it
 * @param {(house: string) => boolean} [excluded] whether the maker keeps a house out
 * @returns {{ leaves: string, comes: string|null } | null} what changed
 */
export function fitTheHouse(institutions, decision, tier, houseFrom, excluded) {
  const standing = decision.standing ?? { kind: decision.kind, government: decision };
  const native = institutions.filter((i) => nativeSemanticName(i) !== '');
  const swap = houseThatGivesWay(native.map((i) => ({ name: nativeSemanticName(i), forced: i.forcedByToggle === true || i.source === 'forced' })),
    { name: standing.government.name, way: standing.government.way, kind: standing.kind }, tier, excluded);
  if (!swap) return null;
  const at = institutions.findIndex((i) => nativeSemanticName(i) === swap.leaves);
  const comes = swap.comes === null ? null : houseFrom({ category: 'Government', name: swap.comes });
  institutions.splice(at, 1, ...(comes ? [comes] : []));
  return { leaves: swap.leaves, comes: comes ? swap.comes : null };
}
