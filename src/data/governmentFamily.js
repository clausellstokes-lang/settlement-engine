/**
 * data/governmentFamily.js
 *
 * The government families, a leaf with no imports (BOOT 2, the chair's ruling on STOP 1 (ii)): moved letter for letter
 * out of data/cultureOfficeTitles.js, which re-exports it, so the eager backing base reads it without the culture title
 * tables.
 */

/**
 * EVERY GOVERNMENT NAME THE ENGINE WRITES, BY FAMILY (58: the 39 of officeTitles.js :: OFFICE_TITLES; the ten of
 * representatives.js :: APPOINTED_GOVERNMENTS; the criminal five; the three assemblies and the mixed council of
 * rulingStructure.js and rulingPower.js :: GOVERNMENT_PREFERENCES). A criminal name maps to `underboss`: SEAT-1 shows
 * the group card (CRIME_BOSSES_HEADING) instead where more than one person holds the seat.
 * @type {Readonly<Record<string, string>>}
 */
export const GOVERNMENT_FAMILY = Object.freeze({
  // appointed: sent by another
  'Royal Authority': 'appointed', 'Noble Governorship': 'appointed', 'Ducal Governorship': 'appointed',
  'Feudal Stewardship': 'appointed', 'Feudal Appointee': 'appointed', 'Noble Regency': 'appointed',
  'Foreign Stewardship': 'appointed', 'Foreign Administration': 'appointed', 'Occupation Authority': 'appointed',
  'Martial Administration': 'appointed',
  // headman: the place's own single head
  'Town Mayor': 'headman', 'Elected Reeve': 'headman', "Headman's Authority": 'headman',
  // council
  'Town Council': 'council', 'City Council': 'council', 'Grand Council': 'council', 'City-State Council': 'council',
  'Mixed Council': 'council',
  // assembly
  'Democratic assembly': 'assembly', 'Commons Assembly': 'assembly', "Workers' Assembly": 'assembly',
  'Grand Commons Assembly': 'assembly',
  // elders
  'Elder Council': 'elders', 'Free Elder Council': 'elders', 'Elder Consensus': 'elders', 'Household Council': 'elders',
  // merchant
  'Merchant Council': 'merchant', 'Merchant City Council': 'merchant', 'Grand Merchant Senate': 'merchant',
  'Merchant oligarchy': 'merchant', 'Grand Merchant Oligarchy': 'merchant', 'Merchant Guild Council': 'merchant',
  'Grand Guild Consortium': 'merchant',
  // guild
  'Guild Council': 'guild', 'Guild Authority': 'guild', 'Grand Guild Council': 'guild', "Guildmasters' Moot": 'guild',
  'Guildhall Council': 'guild', 'Grand Guild Assembly': 'guild',
  // faith
  'Priestly Guidance': 'faith', 'Temple Council': 'faith', 'High Temple Council': 'faith', // CULTURE-TRUE 127 (U6b): the old names read through governmentNameAliases.js
  'Theocratic Council': 'faith', 'High Theocratic Council': 'faith',
  // military
  'Militia Command': 'military', 'Military Council': 'military', 'Military City Council': 'military',
  'Grand Military Council': 'military', 'Garrison Command': 'military',
  // arcane
  'Circle of Adepts': 'arcane', 'Arcane Council': 'arcane', 'Arcane Senate': 'arcane', 'Grand Arcane Council': 'arcane',
  // criminal: a captured seat
  'Corrupt Council': 'underboss', 'Corrupt City Council': 'underboss', 'Shadow Senate': 'underboss',
  'Council of Notables': 'underboss', 'Council of Syndics': 'underboss', Senate: 'underboss', // R24-C1 (CLOSE-7 BATCH): the birth names, by exact name; the old forms kept for saved places
  'Corrupt Oligarchy': 'underboss', 'Shadowed Council': 'underboss',
});
