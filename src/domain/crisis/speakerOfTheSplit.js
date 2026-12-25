/**
 * domain/crisis/speakerOfTheSplit.js: WHOM THE VOICES OF A SPLIT SPEAK FOR (R2 PERSONS, class 3; docs/chair/2026-12-25/round-2/STATE-persons.md).
 * A place born under the law of the governments raises no bloc for a split (`data/governmentGrid.js :: CRISIS_ROWS`), so the one who speaks for
 * the other side is a member of none and must not be called the speaker of a bloc. Where a bloc does stand (a place born before that law), its
 * speaker is its member and keeps the title, for as long as the bloc is on the list of powers.
 *
 * ONE QUESTION FOR WHOEVER ENDS A CHANGE: `blocOfTheSplitStands(settlement, card)`. The pages ask it at every print
 * (`people/linesThatFit.js`), so nothing has to be written in the record for them to be right.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Persons.test.js
 */
import { bornNameOf } from '../../data/basePowerNames.js';

/** The title of a bloc's own speaker, and of one who speaks where no bloc stands. */
export const BLOC_SPEAKER = "the bloc's speaker";
export const DISSENTERS_SPEAKER = "the dissenters' speaker";
/** What the crisis's cast says of the one, and what it says where no bloc stands. */
export const CLAIMED_TO_GOVERN = 'speaks for those who claim the right to govern by other means';
export const ACCEPTS_NO_SEAT = 'speaks for those who no longer accept the seat';

/**
 * Whether the bloc that this person would speak for is on the list of powers: the bloc by its own name, or a listed power they are a member of.
 * @param {{ powerStructure?: { factions?: unknown } | null } | null | undefined} settlement
 * @param {{ memberships?: unknown, institution?: { kind?: unknown, key?: unknown } | null } | null} [card] @returns {boolean}
 */
export function blocOfTheSplitStands(settlement, card = null) {
  const rows = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const names = new Set(rows.flatMap((f) => [f?.faction, f?.name]).filter((n) => typeof n === 'string'));
  if ([...names].some((name) => bornNameOf(name) === 'The Independent Bloc')) return true;
  const own = [...(Array.isArray(card?.memberships) ? card.memberships.map((m) => m?.power) : []), card?.institution?.kind === 'power' ? card.institution.key : null];
  return own.some((name) => names.has(String(name)));
}

/** A title as it is said here: the speaker of a bloc that does not stand is the dissenters'. @param {unknown} title @param {Parameters<typeof blocOfTheSplitStands>[0]} settlement @param {Parameters<typeof blocOfTheSplitStands>[1]} card @returns {unknown} */
export const splitTitleShown = (title, settlement, card) => (title === BLOC_SPEAKER && !blocOfTheSplitStands(settlement, card) ? DISSENTERS_SPEAKER : title);
