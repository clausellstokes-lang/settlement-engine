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
  'Daily markets': Object.freeze({ south_asian: 'Daily bazaars' }),
  'District markets (5-10)': Object.freeze({ south_asian: 'District bazaars' }),
  'Annual fair': Object.freeze({ east_asian: 'Temple fair', south_asian: 'Temple fair' }),
  'Major annual fairs': Object.freeze({ east_asian: 'Temple fairs', south_asian: 'Temple fairs' }),
  'International trade center': Object.freeze({ east_asian: 'Office of foreign trade', south_asian: 'Foreign merchants\' exchange', arabic: 'Foreign merchants\' hall' }),
  'Wayside inn': Object.freeze({ south_asian: 'Wayside rest house' }),
  'Travelers\' inn': Object.freeze({ south_asian: 'Travelers\' rest house' }),
  'Access to parish church': Object.freeze({ east_asian: 'Access to a temple', south_asian: 'Access to a temple', arabic: 'Access to a prayer hall' }),
  'Parish church': Object.freeze({ east_asian: 'Temple', south_asian: 'Temple', arabic: 'Prayer hall' }),
  'Almshouse': Object.freeze({ south_asian: 'Feeding house' }),
  'Mayor and council': Object.freeze({ east_asian: 'Council of ward heads', south_asian: 'Council of five' }),
  'Multiple water sources': Object.freeze({ south_asian: 'Wells and tanks' }),
  'Aqueduct or water system': Object.freeze({ south_asian: 'Tanks and water channels', arabic: 'Water channels and cisterns' }),
  'Workhouse': Object.freeze({ east_asian: 'Labour house', south_asian: 'Labour house', arabic: 'Labour house' }),
  'Citizen militia': Object.freeze({ east_asian: 'Village militia', south_asian: 'Village militia' }),
  'Free company hall': Object.freeze({ east_asian: 'Mercenary hall', south_asian: 'Mercenary hall', arabic: 'Mercenary hall' }),
  'Rookery': Object.freeze({ east_asian: 'Message loft', south_asian: 'Message loft', arabic: 'Message loft' }),
  'Opera house': Object.freeze({ south_asian: 'Hall of music and dance', arabic: 'Hall of music' }),
  'Red light district': Object.freeze({ east_asian: 'Pleasure quarter', south_asian: 'Courtesans\' quarter', arabic: 'Pleasure quarter' }),
  'Brothel (red light district)': Object.freeze({ east_asian: 'Brothel (pleasure quarter)', south_asian: 'Brothel (courtesans\' quarter)', arabic: 'Brothel quarter' }),
  'Advanced water infrastructure': Object.freeze({ south_asian: 'Stepwells and great tanks', arabic: 'Great waterworks' }),
  'Inns and taverns (district)': Object.freeze({ east_asian: 'Inns and wine houses (district)' }),
  'Parish churches (2-5)': Object.freeze({ east_asian: 'Temples', south_asian: 'Temples', arabic: 'Prayer halls' }),
  'Parish churches (10-30)': Object.freeze({ east_asian: 'Temples', south_asian: 'Temples', arabic: 'Prayer halls' }),
  'Parish churches (50-100+)': Object.freeze({ east_asian: 'Temples', south_asian: 'Temples', arabic: 'Prayer halls' }),
  'Weekly market': Object.freeze({ east_asian: 'Five-day market' }),
  'Taverns (5-20)': Object.freeze({ east_asian: 'Wine houses' }),
  'Caravanserai': Object.freeze({ east_asian: 'Merchants\' hostel' }),
  'City granaries': Object.freeze({ east_asian: 'Charity granaries' }),
  'State granary complex': Object.freeze({ east_asian: 'Ever-normal granaries' }),
  'Lord\'s reeve': Object.freeze({ east_asian: 'Estate overseer', arabic: 'Emir\'s overseer' }),
  'Lord\'s steward': Object.freeze({ east_asian: 'Estate steward', arabic: 'Emir\'s steward' }),
  'Lord\'s appointee': Object.freeze({ east_asian: 'County office', arabic: 'Emir\'s appointee' }),
  'Noble governor': Object.freeze({ east_asian: 'Prefecture', arabic: 'Sultan\'s governor' }),
  'Town council': Object.freeze({ east_asian: 'Council of elders', arabic: 'Town notables' }),
  'Royal seat': Object.freeze({ east_asian: 'Palace city' }),
  'Palace/government complex': Object.freeze({ east_asian: 'Imperial city', arabic: 'Palace' }),
  'Town hall': Object.freeze({ arabic: 'Governor\'s hall' }),
  'City hall': Object.freeze({ arabic: 'Governor\'s palace' }),
  'Courthouse': Object.freeze({ arabic: 'Judge\'s court' }),
  'Multiple courthouses': Object.freeze({ arabic: 'Judges\' courts' }),
  'Multiple court buildings': Object.freeze({ arabic: 'Chief judges\' courts' }),
  'Small prison/stocks': Object.freeze({ arabic: 'Small prison' }),
  'Great library': Object.freeze({ arabic: 'House of knowledge' }),
});
