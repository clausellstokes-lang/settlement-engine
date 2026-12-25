/**
 * domain/facts/officialsInPay.js — AN OFFICIAL IN A CRIMINAL'S PAY (W2-A-LEAVES-2, 2026-11-13; REVIEW-W2A F3).
 *
 * The crime desk's lines say "criminal money is reaching the officials", "officials are spending money their posts
 * never paid them", "the criminals still own a few officials", "it lives on protection money and bought
 * officials" — or the opposite, "the approach was made and did not take", "nothing is bought here". What makes
 * each TRUE or FALSE is not the hall's stored capture state (`powerStructure.criminalCaptureState` reads the
 * ruling three and the criminal powers only: at `none` 41 of the census's 585 towns still hold an official who
 * answers to a criminal house), but THE CAST: a person whose allegiance to a criminal house runs through their
 * OFFICE — the one the DM panel's "Who answers to whom" prints as bringing "protection and decisions"
 * (`people/patronage.js :: VIA_WORDS.office`, written by `allegiance.js`). This leaf is that fact's one home.
 *
 * Two ways a person is such an official: their allegiance runs through their office; or they hold a place in the
 * RULING power and answer to a criminal house at all (an agent among the hall's own people: the hall card's
 * "<agent> answers to the criminals, but the head does not"). The hall's own rung at `corrupted` or `capture` (the
 * criminals hold the hall) is read beside this leaf by the crime desk (`crimeLineDisqualifiers.js`), not here.
 *
 * A record with no cast, or a public projection whose cards carry no allegiance, holds no such official: a line
 * that needs one is then disqualified, and the page says less, never something false.
 *
 * Layer 4 (it reads the cast, stored at layer 3). Pure: no randomness, no clock, no write.
 */
import { allegianceOf } from '../people/allegiance.js';
import { membershipsOf } from '../people/membership.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { seatOfRecord } from '../seat/seatRead.js';

/**
 * The names of the people who answer to a criminal house through their office, in cast order.
 * @param {{ npcs?: unknown } | null | undefined} record
 * @returns {string[]}
 */
export function officialsInCriminalPayOf(record) {
  const npcs = Array.isArray(record?.npcs) ? /** @type {unknown[]} */ (record.npcs) : [];
  const governing = governingFactionOf(/** @type {import('../rulingPower.js').RulingPowerSettlement} */ (/** @type {unknown} */ (record || {})));
  const ruler = governing ? nameOf(governing) : null;
  const sitsInGovernment = sitsInGovernmentOf(record, ruler);
  return npcs
    .filter((card) => {
      const a = allegianceOf(card);
      if (!a) return false;
      return a.via === 'office' || sitsInGovernment(card);
    })
    .map((card) => String(/** @type {{ name?: unknown }} */ (card)?.name ?? ''));
}

/**
 * Who sits in the government: a member of the governing row; where the record has a seat the row is a whole power, and only its first
 * three sit in the government.
 * @param {unknown} record @param {string | null} ruler @returns {(card: unknown) => boolean}
 */
function sitsInGovernmentOf(record, ruler) {
  const ranked = seatOfRecord(record) !== null;
  return (card) => ruler !== null && membershipsOf(card).some((m) => m.power === ruler && (!ranked || Number.isInteger(m.rank)));
}

/** The cast categories whose people hold a public office (the hall's and the watch's). */
const OFFICE_CATEGORIES = Object.freeze(['government', 'military']);

/**
 * AN OFFICIAL THE PAGE PRINTS AS CORRUPT (BAR3-LABELS-2 item 5, the corpus seat's routed row; REVIEW-BAR-3 C20093;
 * vetoable by the owner): a person whose card prints "Flaw: corrupt" (`personality.flaw`, alone or among others) and who holds a public office:
 * a person of the hall or the watch (`category` government or military) or a place in the ruling power. The crime
 * desk's "its officials have little reason to sell" is false beside one, criminal pay or none.
 * @param {{ npcs?: unknown } | null | undefined} record
 * @returns {string[]} their names, in cast order
 */
export function corruptOfficialsOf(record) {
  const npcs = Array.isArray(record?.npcs) ? /** @type {unknown[]} */ (record.npcs) : [];
  const governing = governingFactionOf(/** @type {import('../rulingPower.js').RulingPowerSettlement} */ (/** @type {unknown} */ (record || {})));
  const ruler = governing ? nameOf(governing) : null;
  const sitsInGovernment = sitsInGovernmentOf(record, ruler);
  return npcs
    .filter((card) => {
      const c = /** @type {{ personality?: { flaw?: unknown } | null, category?: unknown }} */ (card);
      if (!traitWords(c?.personality?.flaw).includes('corrupt')) return false;
      return OFFICE_CATEGORIES.includes(String(c.category ?? '')) || sitsInGovernment(card);
    })
    .map((card) => String(/** @type {{ name?: unknown }} */ (card)?.name ?? ''));
}
import { traitWords } from '../../data/people/traitWords.js'; // TRAIT CHOICES: a line may hold several words; at the end of the file, so no cited line moves
