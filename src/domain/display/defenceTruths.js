/**
 * domain/display/defenceTruths.js: WHAT THE DEFENCE PAGE'S LINES PRESUME, READ ONCE (ROUND 1, defence, 2026-12-25;
 * docs/chair/2026-12-25/round-1/defence.md and the points D1 and D2 beside docs/chair/2026-12-25/slips/defence.md).
 *
 * A line that says "no court", "by the gates", "nobody on the way in" or "worth nothing to an army" asks one of these first. Each
 * reads the record as the page prints it (the live roster, the names the people of the place give their houses), and none is read
 * where a settlement is born: the forge's draws stay as they are.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round1Defence.test.js
 */
import { courtHoldersOf, defenceOf } from '../facts/defence.js';
import { crimeWaveStands } from '../facts/lawBand.js';
import { tradeRouteOf } from '../facts/terrain.js';
import { atomHolds } from '../facts/factVocabulary.js';
import { factsOf } from '../facts/factsOf.js';
import { orderForceOf } from '../facts/orderForce.js';
import { criminalStructureKeyOf, decidesOnCrime } from '../facts/criminalStructureKey.js';
import { isCriminalInstitution, rivalRingsOf } from '../corruption.js';
import { tollTakenHere } from '../facts/tollTaken.js';
import { strategicValueNamed } from './strategicValuePrinted.js';
import { weighedRecord } from '../seat/governmentRecord.js';
import { standingDefenseForces } from '../institutions/defenseInstitutionBuckets.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { institutionDisplayNameShownIn } from './institutionDisplayNameShown.js';
import { titleShownIn } from './churchLinesElsewhere.js';
import { quarrelJudgeOf } from './whoJudges.js';
import { supplyOfHouse } from './crisisStoppedRow.js';

/** @typedef {any} Rec a settlement as a page is handed it */

/** @param {Rec} r @returns {string[]} the stored names of the houses that stand */
const standing = (r) => liveInstitutions(r).map((i) => String(/** @type {{ name?: unknown } | null} */ (i)?.name ?? '')).filter(Boolean);
/** @param {Rec} r @param {string} atom @returns {boolean} */
const holds = (r, atom) => atomHolds(atom, /** @type {Parameters<typeof atomHolds>[1]} */ (factsOf(r))) === true;

// ── D1: WHO JUDGES HERE, BY THE NAMES THE PAGE PRINTS ──
/** A house whose head some peoples call a magistrate, by the title a card gives them. */
const HEAD_OF = Object.freeze({ "Lord's appointee": "the lord's appointee" });

/**
 * Who hears cases by the printed name alone, where no house drew a court: "Magistrates and council" (the Latin and the Greek name of
 * a mayor and council), or the east Asian county office, whose head prints as "the county magistrate". Null where a court sits, or
 * where no printed name says that anyone judges.
 * @param {Rec} r @returns {Readonly<{ who: string, word: string, many: boolean }> | null}
 */
export function judgesByNameOf(r) {
  if (courtHoldersOf(r).length > 0) return null;
  const names = standing(r);
  if (names.some((n) => /\bmagistrates\b/i.test(String(institutionDisplayNameShownIn(n, r) || n)))) return Object.freeze({ who: 'the magistrates', word: 'Magistrates', many: true });
  const head = Object.entries(HEAD_OF).find(([house]) => names.includes(house));
  const title = head ? String(titleShownIn(head[1], r) ?? '') : '';
  return /\bmagistrate$/i.test(title) ? Object.freeze({ who: title, word: 'Magistrate', many: false }) : null;
}
/** Whether the page says that cases are heard: a court sits, or a printed name says that somebody judges. @param {Rec} r @returns {boolean} */
export const casesHeardHere = (r) => courtHoldersOf(r).length > 0 || judgesByNameOf(r) !== null;

/** Whether a printed name says "temple" where no church of the place stands: a small hospital that some peoples call a healing temple. @param {Rec} r @returns {boolean} */
export const templeByName = (r) => standing(r).some((n) => /\btemple$/i.test(String(institutionDisplayNameShownIn(n, r) || n)) && !/^access to\b/i.test(n));

/**
 * "No court" is "no court of law" where a house prints as another kind of court (the Khan's court, the Sovereign's court, the merchants'
 * court) and nobody here hears cases. @template T @param {T} text @param {Rec} r @returns {T}
 */
export function courtOfLaw(text, r) {
  if (typeof text !== 'string' || !/\b(?:[Nn]o|[Ww]ithout a|keeps no) court\b(?! of law)/.test(text) || casesHeardHere(r)) return text;
  return standing(r).some((n) => /\bcourt$/i.test(String(institutionDisplayNameShownIn(n, r) || n)))
    ? /** @type {T} */ (/** @type {unknown} */ (text.replace(/\b([Nn]o|[Ww]ithout a) court\b(?! of law)/g, '$1 court of law'))) : text;
}

/** The stored sentences that deny a court, and what each says where the magistrates hear cases. @type {ReadonlyArray<readonly [string, string]>} */
const DENIES_A_COURT = Object.freeze([
  Object.freeze(/** @type {const} */ ([' Without a court or a prison, wrongdoers are fined, driven out or beaten.', ' {Who} {hear} cases, but there is nowhere to hold the guilty.'])),
  Object.freeze(/** @type {const} */ ([' Offenders can be jailed, but without a working court that happens on a whim.', ' {Who} {hear} cases, and the guilty can be jailed.'])),
  Object.freeze(/** @type {const} */ ([' With no court, quarrels are settled with fists and knives.', ' Quarrels are settled with fists and knives before {who} {hear} of them.'])),
  Object.freeze(/** @type {const} */ ([' There is no court to fear, so it hardly troubles to hide.', ' It fears {who} little, so it hardly troubles to hide.'])),
  Object.freeze(/** @type {const} */ ([' Offenders can be jailed, but with no court it seldom happens.', ' Offenders can be jailed, but few ever come before {who}.'])),
  Object.freeze(/** @type {const} */ ([' With no court or prison, a smuggler who is caught pays a fine at worst.', ' With no prison, a smuggler who is caught pays a fine at worst.'])),
  Object.freeze(/** @type {const} */ ([' Without a court, there is nowhere to settle a dispute peacefully.', ' Few disputes wait for {who}.'])),
  Object.freeze(/** @type {const} */ ([' There is no court or prison, and most offenders get away with it.', ' There is no prison, and most offenders get away with it.'])),
  Object.freeze(/** @type {const} */ ([' There is no court, and most offenders get away with it.', ' Few offenders come before {who}, and most get away with it.'])),
]);
/**
 * ROUND 2, force (2): the stored sentences that say nobody settles a quarrel, and what each says where the government, a house or a card
 * says who does (`whoJudges.js`); a third form where a gaol stands without a court.
 * @type {ReadonlyArray<readonly [string, string, string?]>}
 */
const NOBODY_JUDGES = Object.freeze([
  Object.freeze(/** @type {const} */ ([' With no court, quarrels are settled with fists and knives.', ' Quarrels go to {who}, but no court or gaol stands behind the judgement.', ' Quarrels go to {who}, but no court stands behind the judgement.'])),
  Object.freeze(/** @type {const} */ ([' Without a court, there is nowhere to settle a dispute peacefully.', ' A dispute can go to {who}, but no court stands behind the answer.'])),
  Object.freeze(/** @type {const} */ ([' Whoever is stronger wins a dispute, and people keep only what they can defend.', ' Not everyone waits for a judgement, and people keep only what they can defend.'])),
  Object.freeze(/** @type {const} */ (['When a quarrel turns violent, the neighbours or whoever is strongest nearby step in.', 'When a quarrel turns violent, the neighbours step in, and {who} {settle} it.'])),
  Object.freeze(/** @type {const} */ (['There is no watch and nobody in charge of order; people look after themselves and their own.', 'There is no watch. Quarrels go to {who}; for the rest, people look after themselves and their own.'])),
]);
/** The older words that hint at a court which is only unreliable, where none stands at all (ROUND 1, 1). @type {ReadonlyArray<readonly [string, string, string]>} */
const NO_RELIABLE_COURT = Object.freeze([
  Object.freeze(/** @type {const} */ ([' There is no reliable court to fear, so it hardly troubles to hide.', ' There is no court to fear, so it hardly troubles to hide.', ' There is no court to fear, so it hardly troubles to hide.'])),
  Object.freeze(/** @type {const} */ ([' Offenders can be jailed, but with no reliable court it seldom happens.', ' Offenders can be jailed, but with no court it seldom happens.', ' Offenders can be jailed, but with no court it seldom happens.'])),
  Object.freeze(/** @type {const} */ ([' There is no reliable court or prison, and most offenders get away with it.', ' There is no court or prison, and most offenders get away with it.', ' There is no court, and most offenders get away with it.'])),
]);

/**
 * A stored line of the safety profile as it says who judges: no court is only "unreliable" where none stands, and none is denied where
 * the printed names say that the magistrates hear cases.
 * @template T @param {T} text @param {Rec} r @returns {T}
 */
export function courtSaidByItsName(text, r) {
  if (typeof text !== 'string' || !/\bcourt\b|\bquarrel|\bdispute|in charge of order/.test(text)) return text;
  /** @type {string} */ let out = text;
  for (const [was, neither, gaolOnly] of NO_RELIABLE_COURT) if (out.includes(was)) out = out.replace(was, defenceOf(r).prison ? gaolOnly : neither);
  if (DENIES_A_COURT.some(([was]) => out.includes(was))) {
    const j = judgesByNameOf(r);
    if (j) for (const [was, is] of DENIES_A_COURT) out = out.replace(was, is.replace('{Who}', j.who.charAt(0).toUpperCase() + j.who.slice(1)).replace('{who}', j.who).replace('{hear}', j.many ? 'hear' : 'hears'));
  }
  if (NOBODY_JUDGES.some(([was]) => out.includes(was)) && !casesHeardHere(r)) { // ROUND 2 (2): the priest, the elders, the lord or an assembly settles quarrels with no court
    const j = quarrelJudgeOf(r);
    if (j) for (const [was, is, beside] of NOBODY_JUDGES) out = out.replace(was, (beside && defenceOf(r).prison ? beside : is).replaceAll('{who}', j.who).replaceAll('{settle}', j.many ? 'settle' : 'settles'));
  }
  return /** @type {T} */ (/** @type {unknown} */ (courtOfLaw(out, r)));
}
/** A drawn line (its `sentence`) with the court it denies named. @template {{ sentence?: unknown } | null} L @param {L} rung @param {Rec} r @returns {L} */
export function rungOfLaw(rung, r) {
  const said = courtOfLaw(rung?.sentence, r);
  return !rung || said === rung.sentence ? rung : Object.freeze({ ...rung, sentence: said });
}

// ── 1: IS THERE A LAW TO FEAR ──
/** A safety label under which violence is common, whatever a ring wants. */
const VIOLENT_LABEL = /^(?:Unsafe|Dangerous)\b/;
/**
 * Whether a ring here has a law to fear and quiet streets to show for it: somebody keeps order, or a court or a gaol stands; no crime
 * wave; and the page does not call the place Unsafe or Dangerous.
 * @param {Rec} r @returns {boolean}
 */
export function lawFearedHere(r) {
  const d = defenceOf(r);
  const law = d.watch || d.garrison || d.militia || d.mercenary || d.prison || casesHeardHere(r);
  return law && !crimeWaveStands(r) && !VIOLENT_LABEL.test(String(r?.economicState?.safetyProfile?.safetyLabel ?? ''));
}

// ── 2: A FEW DEALERS ARE NO GANG ──
/** A house of a gang or a guild of thieves, by its stored name; and one of smugglers, who work routes and hold no streets. */
const GANG = /\bgangs?\b|thieves|criminal factions|underground(?! network)|syndicate/i;
const SMUGGLERS = /smuggl|underground network/i;
/**
 * Whether the loose crime here is nobody's gang: the structure reads "semi-organized", no gang or guild stands, no two rings are rivals, and no
 * criminal power is strong enough to decide what crime goes on.
 * @param {Rec} r @returns {boolean}
 */
export function noGangHere(r) {
  if (criminalStructureKeyOf(r) !== 'semi-organized') return false;
  const seats = weighedRecord(r)?.powerStructure?.factions || [];
  return !standing(r).some((n) => GANG.test(n)) && !rivalRingsOf(seats, liveInstitutions(r)) && !seats.some(decidesOnCrime);
}
/** No gang, and smugglers. @param {Rec} r @returns {boolean} */
export const smugglersOnly = (r) => standing(r).some((n) => SMUGGLERS.test(n)) && noGangHere(r);
/** No gang and no smugglers: a few people's small dealing. @param {Rec} r @returns {boolean} */
export const smallDealingOnly = (r) => !standing(r).some((n) => SMUGGLERS.test(n)) && noGangHere(r);

/** A house, or a tie, that deals in goods. A smuggling house works routes (`SMUGGLERS`), so it is none of these. */
const DEALS_IN_GOODS = /\bfence\b|pawnbroker|bandit|black market/i;
const GAMBLING = /gambl/i;
/**
 * What the few people of a small dealing (`noGangHere`) do: they smuggle, they deal in goods, they live by gambling, or neither is all of it (houses of
 * several kinds, or of another kind, or none by name). @param {Rec} r @returns {'routes' | 'goods' | 'gambling' | 'other'}
 */
export function smallDealingKind(r) {
  if (standing(r).some((n) => SMUGGLERS.test(n))) return 'routes';
  const houses = liveInstitutions(r).map((i) => ({ name: String(i?.name ?? ''), crime: isCriminalInstitution(i) }))
    .filter(({ name, crime }) => crime || DEALS_IN_GOODS.test(name) || GAMBLING.test(name));
  if (!houses.length) return 'other';
  return houses.every(({ name }) => DEALS_IN_GOODS.test(name)) ? 'goods' : houses.every(({ name }) => GAMBLING.test(name)) ? 'gambling' : 'other';
}

// ── 3: THE WAY IN BY WATER ──
/** The two houses at the water that the institutions' home does not count among the docks. */
const AT_THE_WATER = /shipyard|landing/i;
const BY_WATER = Object.freeze(['route: port', 'route: river', 'institution: docks']);
/** Whether people and goods can come by water: the trade comes by a river or the sea, or a waterfront house stands. @param {Rec} r @returns {boolean} */
export function comesByWater(r) {
  if (BY_WATER.some((atom) => holds(r, atom))) return true;
  return standing(r).some((n) => AT_THE_WATER.test(n));
}
/** Whether the page says that any ship can sail in: a sea port with no ships of war (the Naval row's "Port only"). @param {Rec} r @returns {boolean} */
export function openHarbour(r) {
  const f = r?.economicState?.compound?.inst;
  return tradeRouteOf(r) === 'port' && Boolean(f?.hasPort) && !f?.hasNavy && r?.economicState?.foodSecurity?.stockpile?.blockaded !== true;
}

// ── 4: SOMEBODY ON THE WAY IN ──
const FARE_ASKED = /\bferry\b|harbou?r ?master/i;
// whether a toll or a duty is asked for: the one reader (`facts/tollTaken.js`). A ferry's fare and a harbour master's dues are none
export { tollTakenHere };
/** Whether whoever comes in meets somebody who asks for money: a toll, a duty, a fare or a due. @param {Rec} r @returns {boolean} */
export const someoneMetHere = (r) => tollTakenHere(r) || standing(r).some((n) => FARE_ASKED.test(n));

// ── 5: IS ANYBODY ARMED ──
/** Whether an armed body of any kind stands: a garrison, a watch, a militia, hired swords or a charter hall. @param {Rec} r @returns {boolean} */
export function someoneArmed(r) {
  const f = standingDefenseForces(r);
  return f.garrison.present || f.watch.present || f.militia.present || defenceOf(r).mercenary || f.charter.present;
}

// ── D2: WHY A PLACE IS LEFT ALONE, ONLY AS THE RECORD HOLDS IT ──
/** Whether nothing says that the place is a prize: neither Prosperous nor better. @param {Rec} r @returns {boolean} */
export const noPrizeHere = (r) => !holds(r, 'prosperity: \u2265 prosperous');
/** Whether the page calls the place Poor or worse; a record that holds no word for it is not called poor. @param {Rec} r @returns {boolean} */
export const poorHere = (r) => holds(r, 'prosperity: \u2264 poor');
/** The reason the record holds for an army to pass the place by, as a clause, or ''. @param {Rec} r @returns {string} */
export function whyPassedBy(r) {
  if (tradeRouteOf(r) === 'isolated') return ', but few would come this far';
  if (poorHere(r) && !groundWanted(r)) return ', but there is little here worth taking';
  return '';
}
/** Whether the Resources page says that others want the ground, by the reader that page asks. @param {Rec} r @returns {boolean} */
export const groundWanted = (r) => strategicValueNamed(r?.resourceAnalysis?.strategicValue);

// ── 6: IS THE MUSTER THINNING ──
/** Whether the page says that fewer turn out for the defences each season: works stand and their upkeep is not paid in full. @param {Rec} r @returns {boolean} */
export function musterThins(r) {
  const paid = r?.defenseProfile?.economicGates?.military;
  return defenceOf(r).walls && typeof paid === 'number' && Number.isFinite(paid) && paid < 1;
}

// ── R1 CRISIS (the chair's round 2, class 1; 2026-12-25): IS WHAT STANDS KEPT UP, AND IS THE FORCE ARMED ──
/** What an institution lacks, where the lack is arms or what arms are made of. */
const ARMING = /\b(?:iron|weapons|arms|armour|steel)\b/i;
/**
 * Whether a body that would fight here goes short of arms, by the words its own entry on Institutions prints (`supplyOfHouse`): the garrison, the
 * watch, the militia or the hired company. The same with a crisis and without one.
 * @param {Rec} r @returns {boolean}
 */
export function armsShortHere(r) {
  const f = standingDefenseForces(r);
  return [f.garrison, f.watch, f.militia, f.mercenary].some((g) => g.names.some((name) => {
    const lack = supplyOfHouse(r, name);
    return lack !== null && lack.state !== 'bought' && ARMING.test(lack.words);
  }));
}
/**
 * Whether the works here are not kept in full repair: they stand, and the page says that their upkeep is not paid in full, or that nothing gets
 * decided and repairs are put off (`stressTypes.js`, the split between the powers).
 * @param {Rec} r @returns {boolean}
 */
export function worksWantRepair(r) {
  if (!defenceOf(r).walls) return false;
  const paid = r?.defenseProfile?.economicGates?.military;
  return (typeof paid === 'number' && Number.isFinite(paid) && paid < 1) || holds(r, 'crisis: politically_fractured');
}

/** What the desks' table of struck lines asks (`stateProse/defenceLineDisqualifiers.js`). @param {Rec} r */
export const defenceTruthsOf = (r) => ({
  lawFeared: lawFearedHere(r), smallDealing: smallDealingOnly(r), smugglersOnly: smugglersOnly(r), byWater: comesByWater(r), openHarbour: openHarbour(r),
  toll: tollTakenHere(r), met: someoneMetHere(r), armed: someoneArmed(r), prize: !noPrizeHere(r) || groundWanted(r), poor: poorHere(r), paidForce: orderForceOf(r).paid,
  armsShort: armsShortHere(r), worksWant: worksWantRepair(r),
});
