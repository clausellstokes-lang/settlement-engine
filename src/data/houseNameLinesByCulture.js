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
 */
/** A phrase as its writer stores it, and its one line in a town of the culture. @param {RegExp} re @param {string} text */
const twin = (re, text) => Object.freeze({ re, lines: Object.freeze([Object.freeze({ text })]) });

/** @type {Readonly<Record<string, ReadonlyArray<import('../domain/display/churchLinesElsewhere.js').PhraseTwin>>>} */
export const HOUSE_NAME_LINES_BY_CULTURE = Object.freeze({
  south_asian: Object.freeze([
    // International trade center
    twin(/\binternational merchant representatives\b/g, 'foreign merchants\' representatives'),
    // Wayside inn
    twin(/\bthere would be no inn\b/g, 'there would be no rest house'),
    // Travelers' inn
    twin(/\bA single inn\b/g, 'A single rest house'),
    twin(/\bone inn\b/g, 'one rest house'),
    twin(/\bA lone inn\b/g, 'A lone rest house'),
    // Almshouse
    twin(/^Burial of the poor$/g, 'Last rites of the poor'),
    // Mayor and council
    twin(/\bA mayor and council\b/g, 'A council of five'),
    // Democratic assembly
    twin(/\bA citizen assembly\b/g, 'An assembly of the city\'s householders'),
    twin(/\ban assembly of citizens\b/g, 'an assembly of the city\'s householders'),
    twin(/\bA citizens' assembly\b/g, 'A householders\' assembly'),
    twin(/\bEligible citizens\b/g, 'Eligible householders'),
    twin(/\bcitizen grievances\b/g, 'householders\' grievances'),
    twin(/\bwhere citizens can speak\b/g, 'where householders can speak'),
    twin(/^Citizen registration$/g, 'Registration of members'),
    twin(/\bRegister as a citizen\b/g, 'Register as a member'),
    // Citizen militia
    twin(/\bArmed citizen response\b/g, 'Armed villagers\' response'),
  ]),
});
