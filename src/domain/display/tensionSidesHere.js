/**
 * domain/display/tensionSidesHere.js: THE SIDES OF A TENSION, AS A PLACE OF THIS SIZE HAS THEM (R1 CRISIS, classes 5 and 11, 2026-12-25).
 *
 * The sides are fixed camps of the table (`data/historyData.js`), and a hamlet of sixty people has no hardliners and no camp of reform: below a
 * village they are the households the quarrel touches. The kinds whose own words for today already speak so keep those (`byMemory`).
 *
 * THE EMPTY SEAT: while a succession is open as a crisis, somebody claims the seat, and the crisis's cast says who. Their power stands
 * among the sides in the place of "Popular candidate", which nobody on the page is.
 *
 * A side that is not the table's own (a power's name, a maker's words) stands. Read by `historyShown.js`, for every page and print. Pure.
 * @enforced-by tests/domain/coherence/round1CrisisLines.test.js
 */
import { HISTORICAL_EVENTS_DATA } from '../../data/historyData.js';
import { activeCrisisTypes } from '../facts/crisisKind.js';
import { powersByRankOf } from '../people/membership.js';

const SMALL = Object.freeze(['thorp', 'hamlet']);
/** Is the place below a village? @param {unknown} s */
export const belowVillage = (s) => SMALL.includes(String(/** @type {{ tier?: unknown } | null | undefined} */ (s)?.tier ?? ''));

/** A camp of the table, and the households a small place has in its stead. VETOABLE wording. @type {Readonly<Record<string, string>>} */
export const HOUSEHOLDS_FOR_CAMPS = Object.freeze({
  'Security hardliners': 'Households that accuse others', 'Civil libertarians': 'Households that stand accused', 'Actual agents exploiting the confusion': 'Whoever the agents are',
  'Official guards': 'Households that keep the peace', 'Local enforcement': 'Households that keep the peace', Vigilantes: 'Those who would take the law into their own hands',
  'Criminal organisations': 'Whoever is behind the crimes', 'the criminal network': 'Whoever is behind the crimes',
  Traditionalists: 'Households that want things left as they are', Progressives: 'Households that want things changed', 'Pragmatic middle': 'Households in between',
  'Corrupt officials': 'Those who are said to have taken bribes', Reformers: 'Households that want the matter looked into', 'Complicit beneficiaries': 'Households that did well out of it',
  'Popular candidate': 'Households that want somebody new', 'Power behind throne': 'Whoever would lead from behind', 'the merchant class': 'Households that live by trade',
  'Prepare for war': 'Households that would fight', 'Seek diplomacy': 'Households that would talk', 'Flee/hide': 'Households that would leave',
  'Pro-magic': 'Households that want magic here', 'Anti-magic': 'Households that want none', 'Regulation advocates': 'Households that want rules for it',
  'Orthodox believers': 'Households that keep the old rites', Reformists: 'Households that want them changed', 'Secular camp': 'Households that keep out of it',
  'Legal class profiting from ambiguity': 'Whoever gains while it stays unsettled', 'Pragmatists who want stability': 'Households that want it settled',
  'Pragmatists who want any stable answer': 'Households that want any answer that lasts',
});

/** The words of today for a kind whose table has them for its sides, by the camp they stand in for. @param {unknown} type @returns {Readonly<Record<string, string>>} */
function wordsOfItsKind(type) {
  const row = /** @type {any} */ (HISTORICAL_EVENTS_DATA.find((e) => e.type === type));
  const today = row?.byMemory?.unanchored?.factions;
  return Array.isArray(today) ? Object.fromEntries(row.factions.map((/** @type {string} */ camp, /** @type {number} */ i) => [camp, today[i] ?? camp])) : {};
}

/** What the crisis's cast says of whoever claims an empty seat (`generators/people/crisisPeople.js`; `crisisCast.js :: STAKE_REASONS.claimsSuccession`). */
const CLAIMS_THE_SEAT = /^presses a (?:rival )?claim to the seat$/;
const POWER_CLAIMS = 'it presses its own claim to the succession';

/** The powers whose people claim the empty seat, as the cast of the crisis has them; none where no succession is open. @param {any} s @returns {string[]} */
export function claimantPowersOf(s) {
  if (!activeCrisisTypes(s).includes('succession_void')) return [];
  const cast = [s.stress].flat().find((/** @type {any} */ e) => e?.type === 'succession_void')?.cast;
  const shown = new Set((Array.isArray(s.powerStructure?.factions) ? s.powerStructure.factions : []).filter((/** @type {any} */ f) => f && f.hidden !== true).map((/** @type {any} */ f) => String(f.faction ?? f.name)));
  const people = (cast?.roles || []).filter((/** @type {any} */ r) => CLAIMS_THE_SEAT.test(String(r?.reason))).map((/** @type {any} */ r) => powersByRankOf((s.npcs || []).find((/** @type {any} */ n) => String(n?.id ?? n?.name) === String(r.id)))[0]?.power);
  const powers = (cast?.stakes || []).filter((/** @type {any} */ k) => k?.reason === POWER_CLAIMS).map((/** @type {any} */ k) => k.factionId);
  return [...new Set([...powers, ...people].map(String))].filter((name) => shown.has(name));
}

/** @template T @param {T} sides @param {{ type?: unknown }} tension @param {unknown} settlement @returns {T} the same list where no side moves */
export function sidesHere(sides, tension, settlement) {
  if (!Array.isArray(sides)) return sides;
  /** @type {any[]} */ let out = sides;
  if (tension?.type === 'succession_crisis' && out.includes('Popular candidate')) {
    const claimants = claimantPowersOf(settlement);
    const missing = claimants.find((name) => !out.includes(name));
    if (missing) out = out.map((side) => (side === 'Popular candidate' ? missing : side));
    else if (claimants.length) out = out.map((side) => (side === 'Popular candidate' ? (belowVillage(settlement) ? 'Households that want somebody else' : 'Those who want somebody else') : side));
  }
  if (belowVillage(settlement)) {
    const own = wordsOfItsKind(tension?.type);
    out = out.map((side) => (typeof side !== 'string' ? side : Object.hasOwn(HOUSEHOLDS_FOR_CAMPS, side) ? HOUSEHOLDS_FOR_CAMPS[side] : own[side] ?? side));
  }
  return out.some((side, i) => side !== sides[i]) ? /** @type {T} */ (out) : sides;
}

/** What an old alarm left behind, in a place with no office and no archive. VETOABLE wording. @type {Readonly<Record<string, string>>} */
const LEFT_IN_A_SMALL_PLACE = Object.freeze({
  'There is still a security office here, with informants of its own': 'Some households here still keep an eye on the others',
  'Denunciation records from the panic remain sealed in the archive': 'Nobody here has forgotten who denounced whom',
});
/** @param {string} effect @param {unknown} settlement @returns {string} */
export const effectHere = (effect, settlement) => (belowVillage(settlement) && Object.hasOwn(LEFT_IN_A_SMALL_PLACE, effect) ? LEFT_IN_A_SMALL_PLACE[effect] : effect);
