/**
 * domain/crimeOfMagic.js: THE CRIMES OF MAGIC, SAID BY HOW MANY WORK IT HERE.
 *
 * "Practitioners misuse tower resources" accuses the one wizard of a town by their own tower, and "magical practitioners working
 * outside the law" speaks of several where one hedge wizard lives. Fewer than two people work magic there, so the line says what is
 * sold and names nobody. The forge writes the line through this reader (`generators/safetyProfile.js`), and a settlement saved
 * before is said so at the print (`display/crimeKindsShown.js`): its record stays as stored.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/coherence/round1Magic.test.js
 */
import { castersHere } from './magicAtHand.js';
import { liveInstitutions } from './institutions/institutionRoster.js';

export const MAGIC_SOLD_QUIETLY = 'Magic is sold on the quiet: false faces, scrying and curses. Nobody will say who works it.';
export const FORBIDDEN_MAGIC_SOLD = 'Forbidden components, illegal rituals and forgeries are for sale, and the forgeries pass for the real thing. Nobody will say who works the magic.';

/** The lines of the forge that speak of several who practise. */
const MISUSED = /^Practitioners misuse (?:tower resources|alchemical knowledge|magical ability) for money\. /;
const SOLD_UNLAWFULLY = /^(?:Alchemists|Members of the mages' guild|Magical practitioners)\b.* working outside the law sell forbidden components, /;

/** Alchemists: a quarter of them is several, a shop is one. @param {unknown} record @returns {number} */
const alchemistsHere = (record) => liveInstitutions(/** @type {{ institutions?: unknown }} */ (record))
  .reduce((sum, inst) => { const name = String(inst.name ?? ''); return sum + (/alchemist/i.test(name) ? (/quarter|district/i.test(name) ? 2 : 1) : 0); }, 0);

/**
 * @param {unknown} desc a crime's line, as the forge wrote it @param {unknown} record the settlement, or its houses and its config
 * @returns {unknown} the line as it holds here
 */
export function crimeOfMagicLine(desc, record) {
  if (typeof desc !== 'string') return desc;
  const quiet = MISUSED.test(desc) ? MAGIC_SOLD_QUIETLY : SOLD_UNLAWFULLY.test(desc) ? FORBIDDEN_MAGIC_SOLD : null;
  return quiet && castersHere(record) + alchemistsHere(record) < 2 ? quiet : desc;
}
