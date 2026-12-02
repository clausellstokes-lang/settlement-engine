/**
 * domain/seat/formPatterns.js — THE WORDS A SEAT's FORM IS READ BY (POINT 124b, R2; the chair's rulings of 20:17 and 20:35 UTC on
 * 2026-11-29): ONE HOME for the patterns the engine reads a government label with, moved verbatim from their readers, so the
 * readers and the writer of the stored form (`seat/formVerdicts.js`) read the same words.
 *
 * WHY. A government label is the governing power's name at birth, and the DM's rename rewrites it, so a reader of the label
 * re-classed a renamed seat (a simulation number moved: law and order, war will, a deity's legitimacy). The rename now stores
 * the old label's VERDICTS (`kind.form`, `facts/powerKind.js`); a reader takes them first and reads the label here only where
 * the governing power holds none.
 *
 * Moved here: causalState.js's LAWFUL_ / ANARCHIC_GOVERNMENT_PATTERN (law and order +8 / -8), the war-capacity model's (worldPulse, militaryStrength)
 * MARTIAL_ / PACIFIST_GOVERNMENT_PATTERN (war will +14 / -10), worldPulse/religionLegitimacy.js's law-affinity patterns
 * (its signed values stay there) and its theocracy test, worldPulse/religionState.js's mandate classes; the two forms that are one born form each
 * (`seat/holderOfSeat.js`'s crown seat, `people/cardPowers.js`'s Household Council).
 *
 * A leaf: no imports. Pure: no randomness, no clock.
 */

/** Law and order (causalState.js :: deriveLawOrder): forms that concentrate authority lift it, anarchic forms lower it. */
export const LAWFUL_GOVERNMENT_PATTERN = /autocra|authoritarian|militar|junta|despot|tyrann|imperial|monarch|lordship|theocra|magocra|ecclesiastical|magistrat/i;
export const ANARCHIC_GOVERNMENT_PATTERN = /anarch|commune|free city|free council|peasant|frontier|lawless|warlord|failed/i;

/** War will (the war-capacity model, worldPulse militaryStrength). */
export const MARTIAL_GOVERNMENT_PATTERN = /militar|autocra|junta|warlord|imperial|martial/i;
export const PACIFIST_GOVERNMENT_PATTERN = /commune|peasant|monastic|mercantile|merchant|free city/i;

/**
 * The law-axis CLASS of a form (worldPulse/religionLegitimacy.js's table, in order: the patterns live here, the signed affinity
 * each class carries stays in that module's own table), matched on the lower-cased label; 'none' where none matches.
 */
export const GOVERNMENT_LAW_CLASSES = /** @type {ReadonlyArray<readonly [RegExp, 'criminal' | 'frontier' | 'centre' | 'royal']>} */ (Object.freeze([
  [/crimin|syndicate|thiev|outlaw|pirate|bandit/, 'criminal'],                 // criminal syndicates ⇒ chaotic
  [/free.?town|frontier|tribal|moot|clan|nomad|compact|commune|anarch/, 'frontier'], // free-towns / frontier / tribal ⇒ chaotic-lean
  [/merchant|council|republic|oligarch|confeder|guild|senate|parliament/, 'centre'], // merchant councils ⇒ centre
  [/monarch|feudal|autocra|imperial|empire|kingdom|throne|royal|king|queen|emperor|duke|dukedom|magistr|magocra|despot|dynast|principality/, 'royal'], // feudal/royal/dukedom/magistracy ⇒ lawful
]));
/** A theocracy (religionLegitimacy.js's law fit; religionState.js's mandate and alignment). */
export const THEOCRACY = /theocra/;
/** A royal mandate (religionState.js :: mandateGovWeight). */
export const ROYAL_MANDATE = /monarch|feudal|autocra|imperial|empire|despot|magocra|kingdom|throne|royal|king|queen|emperor/;
/** religionState.js :: mandateAlignmentFit's two branches: martial / authoritarian, then traditional order. */
export const DESPOT_RULE = /despot|autocra|imperial|empire/;
export const TRADITIONAL_RULE = /monarch|feudal|kingdom|throne|royal|king|queen/;

/** The one form RULINGS (c) reads as the sovereign's own seat (seat/holderOfSeat.js :: isCrownedForm). */
export const CROWN_SEAT_FORM = 'Royal Authority';
/** The form whose eldest keeps an empty seat as the "Household Elder" (people/cardPowers.js :: caretakerFormOf). */
export const HOUSEHOLD_FORM = 'Household Council';

/** @typedef {'lawful' | 'anarchic' | 'none'} FormOrder */
/** @typedef {'martial' | 'pacifist' | 'none'} FormWar */
/** @typedef {{ law: 'criminal' | 'frontier' | 'centre' | 'royal' | 'none', mandate: 'theocracy' | 'royal' | 'none', rule: 'theocracy' | 'despot' | 'traditional' | 'other' }} FormFaith */

/** @param {unknown} label @returns {FormOrder} */
export function orderOfLabel(label) {
  const g = governmentMatchName(label); // CULTURE-TRUE 127 (127-13): the name through the one door (an old and a new government name read alike)
  return LAWFUL_GOVERNMENT_PATTERN.test(g) ? 'lawful' : ANARCHIC_GOVERNMENT_PATTERN.test(g) ? 'anarchic' : 'none';
}

/** @param {unknown} label @returns {FormWar} */
export function warOfLabel(label) {
  const g = governmentMatchName(label); // CULTURE-TRUE 127 (127-13): the name through the one door (an old and a new government name read alike)
  return MARTIAL_GOVERNMENT_PATTERN.test(g) ? 'martial' : PACIFIST_GOVERNMENT_PATTERN.test(g) ? 'pacifist' : 'none';
}

/** @param {unknown} label @returns {FormFaith} */
export function faithOfLabel(label) {
  const g = governmentMatchName(label || '').toLowerCase(); // CULTURE-TRUE 127 (127-13): the name through the one door (an old and a new government name read alike)
  /** @type {FormFaith['law']} */
  let law = 'none';
  for (const [re, cls] of GOVERNMENT_LAW_CLASSES) if (re.test(g)) { law = cls; break; }
  const theocracy = THEOCRACY.test(g);
  return {
    law,
    mandate: theocracy ? 'theocracy' : ROYAL_MANDATE.test(g) ? 'royal' : 'none',
    rule: theocracy ? 'theocracy' : DESPOT_RULE.test(g) ? 'despot' : TRADITIONAL_RULE.test(g) ? 'traditional' : 'other',
  };
}

/**
 * The faith verdict of a government, read from a stored verdict (`kind.form.faith`) where one is handed in, else from the label.
 * @param {unknown} government a label, or a FormFaith @returns {FormFaith}
 */
export function faithOf(government) {
  if (government && typeof government === 'object' && typeof (/** @type {{ law?: unknown }} */ (government)).law === 'string') return /** @type {FormFaith} */ (government);
  return faithOfLabel(government);
}

import { governmentMatchName } from '../../data/governmentNameAliases.js';
