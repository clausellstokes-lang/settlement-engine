/**
 * generators/people/townNames.js: THE TOWN'S NAMES AS THE MAKER READS THEM, moved whole out of `nameMaker.js` at the joining of
 * the lanes (its size rule); `nameMaker.js` hands them on, so every caller reads them there as before. Pure.
 */
import { readNameParts } from '../../data/people/nameParts.js';

/**
 * THE TOWN'S RULE OF A TAKEN NAME, ITS ONE HOME (the twenty-fifth chair's ruling of 04:50 UTC on 2026-12-21): a name is taken
 * where a person of the town bears it whole; and also where one of the two names is a single word and equals the other
 * person's given name, both ways round ("Thordis" beside "Thordis Grettisdottir"). Every maker of a name here and the adding
 * of a person (`domain/townEdit/addPerson.js`) read it; where a maker's tries run out, what it did for a whole name taken stands.
 * @param {unknown} name the name drawn, as it would be stored
 * @param {ReadonlySet<string> | null | undefined} takenNames the town's whole names (`townNamesOf`: lower-case, a qualifier set aside)
 * @param {ReadonlySet<string> | null | undefined} takenGivens the town's given names (`townNamesOf`)
 * @returns {boolean}
 */
export function nameTakenInTown(name, takenNames, takenGivens) {
  const bare = String(name || '').trim().replace(/\s+\([^()]*\)$/, '');
  if (!bare) return false;
  const low = bare.toLowerCase();
  if (takenNames?.has(low)) return true;
  if (!/\s/.test(bare)) return !!takenGivens?.has(bare);
  // a given name of one word is a word of the name: where no word of it is a whole name of the town, the name is not read apart
  if (!takenNames || !low.split(/\s+/).some((w) => takenNames.has(w))) return false;
  const given = readNameParts(bare).given;
  return !!given && !/\s/.test(given) && !!takenNames?.has(given.toLowerCase());
}

/**
 * The town's names as the rule reads them: the whole names (lower-case, a qualifier set aside) and the given names.
 * @param {Iterable<{ name?: unknown } | null | undefined>} cards
 * @returns {{ takenNames: Set<string>, takenGivens: Set<string> }}
 */
export function townNamesOf(cards) {
  const takenNames = new Set(); const takenGivens = new Set();
  for (const card of cards) {
    const name = String(card?.name || '').trim();
    if (!name) continue;
    takenNames.add(name.replace(/\s+\([^()]*\)$/, '').toLowerCase());
    const given = readNameParts(name).given;
    if (given) takenGivens.add(given);
  }
  return { takenNames, takenGivens };
}

/**
 * THE TOWN'S NAMES AS THEY ARE DRAWN, one card at a time (the cast, the seam's mints, the stand-in): the whole names, the given
 * names and the seats borne, for the maker's rule; `add` takes each card's name as it is made.
 * @param {Iterable<{ name?: unknown } | null | undefined>} [cards] the cards drawn before
 * @param {Iterable<string>} [seats] the seats the town's noble powers hold
 */
export function townNameLedger(cards = [], seats = []) {
  const { takenNames, takenGivens } = townNamesOf(cards);
  const heldSeats = new Set(seats);
  const ledger = {
    takenNames, takenGivens, heldSeats,
    /** @param {unknown} name */
    add(name) {
      const text = String(name || '').trim();
      if (!text) return;
      takenNames.add(text.replace(/\s+\([^()]*\)$/, '').toLowerCase());
      const parts = readNameParts(text);
      if (parts.given) takenGivens.add(parts.given);
      if (parts.reads === 'house' && parts.second) heldSeats.add(parts.second);
    },
  };
  for (const card of cards) { const parts = readNameParts(String(card?.name || '')); if (parts.reads === 'house' && parts.second) heldSeats.add(parts.second); }
  return ledger;
}
