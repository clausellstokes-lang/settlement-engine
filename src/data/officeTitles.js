/**
 * data/officeTitles.js — THE LEADER'S OFFICE TITLES (COHERENCE-POWERS; the table the chair ruled on 2026-11-11, vetoable
 * by the owner). Moved verbatim out of generators/people/representatives.js (COHERENCE-POWERS-3, F10), so the card's
 * honorific row reads the same table the leader's office is written from.
 */

/**
 * THE LEADER'S OFFICE TITLE (COHERENCE-POWERS; the table the chair ruled on 2026-11-11, vetoable by the
 * owner): the title a dual-hat leader carries beside its house's, written to the card's `role` (its
 * `title` stays its house's). Titles fit the government and the size; none is mandated. A government the
 * table does not name takes the size's civic title.
 */
export const OFFICE_TITLES = Object.freeze({
  'Elder Council': 'Elder', 'Free Elder Council': 'Elder', 'Elder Consensus': 'Elder', 'Household Council': 'Household Elder',
  "Headman's Authority": 'Headman', 'Elected Reeve': 'Reeve', 'Priestly Guidance': 'Elder Priest',
  'Town Mayor': 'Mayor', 'Town Council': 'Mayor', 'City Council': 'Lord Mayor', 'Grand Council': 'Lord Mayor',
  'Democratic assembly': 'Speaker of the Assembly', 'City-State Council': 'First Councillor',
  'Temple Council': 'Warden of the Council', 'High Temple Council': 'Lord Warden', 'Theocratic Council': 'Lord Warden', // CULTURE-TRUE 127 (U6b): keyed by the new names; readers resolve an old one (governmentNameAliases.js)
  'High Theocratic Council': 'Lord Protector of the Faith',
  'Militia Command': 'Captain of the Muster', 'Military Council': 'Captain-Mayor', 'Military City Council': 'Lord Marshal',
  'Grand Military Council': 'Lord Marshal', 'Garrison Command': 'Lord Marshal',
  'Merchant Council': 'Burgomaster', 'Merchant City Council': 'Lord Burgomaster', 'Grand Merchant Senate': 'Doge',
  'Merchant oligarchy': 'First Magnate', 'Grand Merchant Oligarchy': 'First Magnate',
  'Guild Council': 'Alderman', 'Guild Authority': 'Lord Alderman', 'Grand Guild Council': 'Lord Alderman',
  'Merchant Guild Council': 'Master of the Guilds', 'Grand Guild Consortium': 'Master of the Guilds',
  "Guildmasters' Moot": 'Alderman', 'Guildhall Council': 'Alderman', 'Grand Guild Assembly': 'Lord Alderman',
  'Circle of Adepts': 'First Adept', 'Arcane Council': 'Archmage of the Council', 'Arcane Senate': 'Archmage of the Senate',
  'Grand Arcane Council': 'Archmage of the Council',
});
export const CIVIC_OFFICE_BY_SIZE = Object.freeze({ thorp: 'Elder', hamlet: 'Elder', village: 'Elder', town: 'Mayor', city: 'Lord Mayor', metropolis: 'Lord Mayor' });

/**
 * THE OFFICE IN ITS HOLDER'S FORM (CULTURE-TRUE 127, the fourteenth chair's ruling 127-25 of 2026-12-01, under 127-15's signed
 * words table): an office whose word the 127 mint gives a woman's form. It is MINTED AT BIRTH into her stored office word (the
 * card's `role`, which her tie rows copy), like her title, from her STORED title (`holderTitleForms.js :: officeForHolder`); every
 * reader prints the stored word and derives nothing at print; the SEAT keeps the office's base name (a later holder may be a man).
 * A RULE that asks an office reads `officeKeyOf` (the form reads as its office). The owner's to veto (OWNER-VETO-127.md 5b3).
 * @type {Readonly<Record<string, Readonly<{ female: string }>>>}
 */
export const OFFICE_HOLDER_FORMS = Object.freeze({ 'Elder Priest': Object.freeze({ female: 'Elder Priestess' }) });
/** @type {ReadonlyMap<string, string>} a holder's form of an office -> the office */
const OFFICE_OF_FORM = new Map(Object.entries(OFFICE_HOLDER_FORMS).flatMap(([office, f]) => Object.values(f).map((form) => /** @type {[string, string]} */ ([form, office]))));
/** THE OFFICE'S KEY: a stored holder's form reads as its office ("Elder Priestess" -> "Elder Priest"), any other word as it
 *  stands. For rules only; a print reads the stored word. @param {unknown} office @returns {any} */
export function officeKeyOf(office) {
  return typeof office === 'string' ? OFFICE_OF_FORM.get(office) ?? office : office;
}

/** Every word the table can write as an office (the governments' titles and the sizes' civic titles). */
/** @type {ReadonlyArray<string>} */
export const OFFICE_WORDS = Object.freeze([...new Set([...Object.values(OFFICE_TITLES), ...Object.values(CIVIC_OFFICE_BY_SIZE), ...Object.values(OFFICE_HOLDER_FORMS).flatMap((f) => Object.values(f))])]); // 127-25: and the holder forms the mint writes
