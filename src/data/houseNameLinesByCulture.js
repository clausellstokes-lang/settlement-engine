/**
 * data/houseNameLinesByCulture.js - THE LINES A RENAMED HOUSE NEEDS, A HOME OF THEIR OWN (SOUTH ASIAN BUILD 3, the names'
 * seam; the chair's N-17 point 8 (b)). Empty at the seam's commit; from then on this file is the names' seat's to write.
 *
 * Keyed by the town's culture (`plain` is the blend's column, as in the door's table), each key a declared set of phrases in
 * the leaf's own shape (`domain/display/churchLinesElsewhere.js :: PhraseTwin`): the stored fragment as its writer stores
 * it (a house's description, its services' lines, a stored sentence that names it), and the lines it prints in a town of
 * that culture, the culture's line first with what it needs, then its twin, which presumes nothing. The leaf's
 * `churchLineShown` reads the set for the town's culture BEFORE its own church phrases, in every culture that has a key
 * (the church's gate does not hold these back), and only there. A key with no entry, or a culture with no key, prints the
 * line as the church's set leaves it.
 *
 * Data only: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/houseNamesSeam.test.js
 * @type {Readonly<Record<string, ReadonlyArray<import('../domain/display/churchLinesElsewhere.js').PhraseTwin>>>}
 */
export const HOUSE_NAME_LINES_BY_CULTURE = Object.freeze({});
