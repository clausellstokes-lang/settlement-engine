/**
 * churchLinesU1c.test.js - U1c (a), THE CHURCH'S WRITERS NO RULING NAMED, ON SURFACES THAT READ THROUGH THE LEAF (SOUTH ASIAN
 * BUILD 4; the chair's N-8 point 7 (a), N-12 point 5 (a); ASIAN MEASURE 1's "What U1 leaves", NOT NAMED; SOUTH ASIAN BUILD 2's
 * OPTIONAL FOLLOW-UPS of U1b (3)).
 *
 * REDS WHEN: one of these writers' stored lines, read through `churchLinesElsewhere.js :: churchLineShown` in a town of the
 * five, still prints a church word, or prints neither the culture's line nor its twin; or the line moves in a town of the six
 * or in a record that names no culture.
 */
import { describe, expect, test } from 'vitest';
import { churchLineShown } from '../../../src/domain/display/churchLinesElsewhere.js';

const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
const SIX = ['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek'];
const town = (culture) => ({ config: { culture } });
/** The cultures of the six that left the church's list (N-31 point 2 (e)). */
const CHURCH_LEFT = ['norse', 'latin']; // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6), the Latin-inspired leaving, of the class signed in advance (N-41 point 6 (c))
/** The family the measure counted (sa-leaks.mjs's church list). */
const CHURCH_WORD = /\b(church(es)?|parish(es|ioners?)?|cathedrals?|abbots?|abbess(es)?|bishops?|tithes?|clergy|confess(ion|ed)|godparents?|pulpit|chaplains?|indulgences?|sacrament(s|al)?|druid(s|ic)?|archdruid)\b/i;

/** Each writer's stored line, and the lines a town of the five may print for it (the culture's, then its twin). */
const ROWS = Object.freeze([
  ["The great cathedral's spire is the tallest thing for miles.", ["The great temple's tower is the tallest thing for miles.", 'A tower is the tallest thing for miles.']], // structuralValidator.js:285
  ['A cathedral dominates the skyline. Larger than anything else in the settlement, which may say something about what matters here.', ['A great temple dominates the skyline. Larger than anything else in the settlement, which may say something about what matters here.', 'A single great building dominates the skyline. Larger than anything else in the settlement, which may say something about what matters here.']], // structuralValidator.js:286
  ['Church authority is the formal source of governing legitimacy here; clergy hold both spiritual and temporal jurisdiction.', ['Temple authority is the formal source of governing legitimacy here; priests hold both spiritual and temporal jurisdiction.', "The faith's authority is the formal source of governing legitimacy here; its leaders hold both spiritual and temporal jurisdiction."]], // rulingStructure.js:589
  ['Church institutions are well-embedded in civic life; their opinion on appointments, taxation, and law is sought and usually influential.', ['Temple institutions are well-embedded in civic life; their opinion on appointments, taxation, and law is sought and usually influential.', "The faith's institutions are well-embedded in civic life; their opinion on appointments, taxation, and law is sought and usually influential."]], // rulingStructure.js:599
  ['Clergy and church institutions exercise meaningful civic influence through moral authority, land ownership, and popular trust.', ['Priests and temples exercise meaningful civic influence through moral authority, land ownership, and popular trust.', 'The faith exercises meaningful civic influence through moral authority, land ownership, and popular trust.']], // rulingStructure.js:603, claimStanding.js:164
  ['The priest has summoned someone before the church court. The village is divided on whether they deserved it.', ['The priest has summoned someone before the temple court. The village is divided on whether they deserved it.', "The priest has summoned someone before the faith's court. The village is divided on whether they deserved it."]], // governanceNarrative.js:447
  ['The breakaway side in the religious schism. Claims doctrinal legitimacy and holds parallel services. Legal standing of its records and sacraments is disputed by the established institution.', ['The breakaway side in the religious schism. Claims doctrinal legitimacy and holds parallel services. Legal standing of its records and rites is disputed by the established institution.']], // stressFactions.js:397
  ['The tithe in Purihalli is split two ways, and trade between the faithful of each grows harder.', ['The offerings in Purihalli are split two ways, and trade between the faithful of each grows harder.']], // crisisSummaryVantage.js:366
  ['Has no say over the church or its clergy; whatever the seat wants from the faith, it must ask for.', ['Has no say over the temples or their priests; whatever the seat wants from the faith, it must ask for.', 'Has no say over the faith or its leaders; whatever the seat wants from the faith, it must ask for.']], // npcStructureVariants.js:145
  ["The church's roof and the poor box both want coin, and there is not enough for both.", ["The temple's roof and the poor box both want coin, and there is not enough for both.", 'Repairs and the poor box both want coin, and there is not enough for both.']], // npcStructureVariants.js:238
  ['Tithe and dues', ['Offerings and dues']], // institutionServices.js:47, the service's name
  ['Collects the dues owed and the tithe', ['Collects the dues owed and the offerings']], // institutionServices.js:47
  ['Great river city: bridge quarter, merchant districts, church hill above the flood line', ['Great river city: bridge quarter, merchant districts, temple hill above the flood line', 'Great river city: bridge quarter, merchant districts, the high ground above the flood line']], // spatialGenerator.js:282
  ['Compact settlement around a central well and its church', ['Compact settlement around a central well and its temple', 'Compact settlement around a central well']], // spatialGenerator.js:358
  ['Close-built stone houses below the church, a single defended gate', ['Close-built stone houses below the temple, a single defended gate', 'Close-built stone houses below the ridge, a single defended gate']], // spatialGenerator.js:361
]);

describe('U1c (a): the writers no ruling named print the plain words in a town of the five', () => {
  test('every stored line holds a church word (the measure is not vacuous)', () => {
    for (const [stored] of ROWS) expect(stored).toMatch(CHURCH_WORD);
  });
  test.each(FIVE)('%s: the culture\'s line or its twin, and no church word', (culture) => {
    for (const [stored, lines] of ROWS) {
      const shown = churchLineShown(stored, town(culture));
      expect(lines).toContain(shown);
      expect(shown).not.toMatch(CHURCH_WORD);
    }
  });
  // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6) to the line the tip prints: the Norse-inspired left the church's list
  // (signed, N-41 point 6 (b)) and prints the line a town of the five prints; the rest of the six as stored.
  test('the cultures of the six that keep the church\'s words, and a record with no culture, print the stored line; the Norse-inspired prints the five\'s', () => {
    for (const [stored, lines] of ROWS) {
      for (const culture of SIX.filter((c) => !CHURCH_LEFT.includes(c))) expect(churchLineShown(stored, town(culture))).toBe(stored);
      expect(churchLineShown(stored, {})).toBe(stored);
      for (const culture of CHURCH_LEFT) {
        expect(churchLineShown(stored, town(culture))).toBe(churchLineShown(stored, town('south_asian')));
        expect(lines).toContain(churchLineShown(stored, town(culture)));
      }
    }
  });
});
