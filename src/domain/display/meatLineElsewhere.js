/**
 * domain/display/meatLineElsewhere.js - THE BUTCHER'S MEATS BY CULTURE (U2: drafted by SOUTH ASIAN BUILD 1, built by SOUTH
 * ASIAN BUILD 4 on the chair's rulings E-150 point 3 (b), N-8 point 7 (b), N-12 point 5 (a) and N-24 point 3 (d); the
 * East-Asian-inspired line is the owner's own word of 2026-12-13; the measures: SOUTH ASIAN MEASURE 1's REPORT (2), ASIAN
 * MEASURE 1's EA-2 and F-1, CULTURES MEASURE 2's Mesoamerican table).
 *
 * The butcher's service is stored at birth as "Beef, pork, mutton. Slaughtered and dressed on premises or nearby." In a town
 * of the five cultures outside the six it prints that culture's own meats, at print, where the service prints
 * (`townOffers.js :: servicesShownOf`). The six, a blend, and a record that names no culture print the stored line. The
 * hunger twin ("Whatever meat can be had ...") is another stored line and prints as stored everywhere. Nothing stored
 * moves; an old town is read, not rewritten. Every line is a NEW WORDING under the owner's veto (STATE, old beside new).
 *
 * Each culture's line is a declared set, as the stored line's own is (`institutionServices.js :: SERVICE_DESC_SIBLINGS`):
 * the meats are plenty a famine does not give, so the line excludes the hunger family and its twin is the stored hunger
 * line, drawn through the door on the record (`drawDeclared.js :: resolveDeclared`).
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/meatLineElsewhere.test.js
 */
import { resolveSettlementCulture } from '../resolveCulture.js';
import { resolveDeclared, lineText } from '../facts/drawDeclared.js';
import { factsOf } from '../facts/factsOf.js';

/** The butcher's stored line, as `institutionServices.js` writes it, matched whole. */
const STORED_MEATS = 'Beef, pork, mutton. Slaughtered and dressed on premises or nearby.';

/** @typedef {Readonly<{ text: string, excludes?: ReadonlyArray<string>, twinOf?: string, crisis?: ReadonlyArray<string> }>} MeatLine */

/** @type {Readonly<Record<string, ReadonlyArray<MeatLine>>>} culture -> the butcher's line there, as a declared set: the
 * culture's line, which excludes the hunger family, then its twin, the stored hunger line, written out */
export const MEAT_LINES_BY_CULTURE = Object.freeze({
  south_asian: Object.freeze([
    Object.freeze({ text: 'Goat, mutton, fowl. Slaughtered and dressed on premises or nearby.', excludes: Object.freeze(['crisis: hunger']) }),
    Object.freeze({ text: 'Whatever meat can be had, slaughtered and dressed on premises or nearby.', twinOf: 'Goat, mutton, fowl. Slaughtered and dressed on premises or nearby.', crisis: Object.freeze(['hunger']) }),
  ]),
  arabic: Object.freeze([
    Object.freeze({ text: 'Mutton, goat, fowl. Slaughtered and dressed on premises or nearby.', excludes: Object.freeze(['crisis: hunger']) }),
    Object.freeze({ text: 'Whatever meat can be had, slaughtered and dressed on premises or nearby.', twinOf: 'Mutton, goat, fowl. Slaughtered and dressed on premises or nearby.', crisis: Object.freeze(['hunger']) }),
  ]),
  east_asian: Object.freeze([
    Object.freeze({ text: 'Pork, fowl and fish. Dressed on premises or nearby.', excludes: Object.freeze(['crisis: hunger']) }),
    Object.freeze({ text: 'Whatever meat can be had, slaughtered and dressed on premises or nearby.', twinOf: 'Pork, fowl and fish. Dressed on premises or nearby.', crisis: Object.freeze(['hunger']) }),
  ]),
  mesoamerican: Object.freeze([
    Object.freeze({ text: 'Turkey, game and fish. Dressed on premises or nearby.', excludes: Object.freeze(['crisis: hunger']) }),
    Object.freeze({ text: 'Whatever meat can be had, slaughtered and dressed on premises or nearby.', twinOf: 'Turkey, game and fish. Dressed on premises or nearby.', crisis: Object.freeze(['hunger']) }),
  ]),
  steppe: Object.freeze([
    Object.freeze({ text: 'Mutton, horse and goat. Slaughtered and dressed on premises or nearby.', excludes: Object.freeze(['crisis: hunger']) }),
    Object.freeze({ text: 'Whatever meat can be had, slaughtered and dressed on premises or nearby.', twinOf: 'Mutton, horse and goat. Slaughtered and dressed on premises or nearby.', crisis: Object.freeze(['hunger']) }),
  ]),
});

/**
 * A service's description as this town prints it: the butcher's stored meats in the culture's own; any other line as given.
 * @template T @param {T} desc @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {T}
 */
export function meatLineShown(desc, record) {
  if (desc !== STORED_MEATS) return desc;
  const culture = resolveSettlementCulture(record);
  if (culture == null || !Object.hasOwn(MEAT_LINES_BY_CULTURE, culture)) return desc;
  const set = MEAT_LINES_BY_CULTURE[culture];
  const drawn = resolveDeclared(set, {
    facts: () => factsOf(/** @type {never} */ (record)),
    poolId: 'meatLineElsewhere:MEAT_LINES_BY_CULTURE', surface: 'services', drawKind: 'H',
  });
  const text = drawn.line == null ? null : lineText(drawn.line);
  return /** @type {T} */ (/** @type {unknown} */ (typeof text === 'string' ? text : set[0].text));
}
