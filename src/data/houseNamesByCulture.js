/**
 * data/houseNamesByCulture.js - THE DOOR'S TABLE, A FILE OF ITS OWN (SOUTH ASIAN BUILD 3, the names' seam; the chair's
 * N-17 point 8 (b)). The table moved here whole from `domain/display/churchLinesElsewhere.js`, which reads it through the
 * one door, `houseNameShownIn`, and re-exports it. From the seam's commit this file is the names' seat's to write.
 *
 * A house's printed name keyed by its STORED name and the town's culture (the chair's N-8 point 4 (a), N-11 point 2). A cell
 * prints that name; a culture with no cell prints the seam's label as today. `plain` is the blend's column: a blended town
 * prints the seam's label, save where that label is itself one culture's word. Rows join only by the chair's word, each
 * with its lines (N-11 point 3): the lines in `houseNameLinesByCulture.js`, a face's role word in
 * `houseRoleWordsByCulture.js`. Every form a row prints stands where a withheld house's forms are listed
 * (tests/security/doorFormsWithheld.test.js).
 *
 * Data only: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/churchLinesElsewhere.test.js
 * @enforced-by tests/domain/display/houseNamesSeam.test.js
 * @type {Readonly<Record<string, Readonly<Record<string, string>>>>}
 */
export const HOUSE_NAMES_BY_CULTURE = Object.freeze({
  'Druid Circle': Object.freeze({ plain: 'Grove Circle', arabic: 'Grove Circle', east_asian: 'Grove Circle', mesoamerican: 'Grove Circle', south_asian: 'Grove Circle', steppe: 'Grove Circle' }),
});
