/**
 * data/cultureOfficeTitles.js — WHAT THIS OFFICE IS CALLED HERE: an office's title by its FAMILY, the place's SIZE and its
 * CULTURE (TITLES-1, the seventh chair's rulings CT1–CT6 of 2026-11-20 on the owner's word of the same day, vetoable by
 * the owner: "for all of the titles that you have made for official and criminal, there needs to be appropriate
 * variations according to both tier and culture. Like a jarl instead of a mayor for one example for a village or town,
 * that upgrades to a king or emperor for a city or metropolis"). The proposal, the sample page and every cell's reason:
 * docs/chair/2026-11-20/content/titles/TITLES-1-PROPOSAL.md and TITLES-1-HANDBACK.md.
 *
 * NEW FILE, NO READER EDITED (CT1): today's table (data/officeTitles.js) is read, never changed. SEAT-1 calls this
 * resolver under its own birth law, so a saved town keeps the title it was born with.
 *
 * THE LAWS OF THE CELLS (CT3, CT4):
 *   • A crown word (a king, an emperor, each culture's own) sits ONLY in the `sovereign` row, the single ruler who
 *     answers to no one, and only from the size where it reads true. A council's first takes its council word; a ruler
 *     sent by another stays a governor in that culture's word.
 *   • No living or revived faith's sacred or prophetic title, anywhere (the chair: a revived faith counts as living), so
 *     every culture's `faith` row is left to today's title; never a sacred word on the criminal side.
 *   • A word that names a sex is a pair `{ male, female }`; a single word fits any holder.
 *   • A cell this table does not hold FALLS BACK: to today's title for the nine families that have one today, to the
 *     BASE ladder for the four that do not. Never a blank, never another culture's word.
 *   • The criminal side varies by SIZE and not by culture until the owner rules (the chair, 2026-11-20).
 * TITLES-2 (the same day, the second pass) filled the commonest fallback cells with words read in a named source; every
 * word's gloss and source: docs/chair/2026-11-20/content/titles/TITLES-2-HANDBACK.md. A cell marked "TITLES-2" is its.
 * TITLES-3 (the same day, the third pass) filled the small places' elders and headman where a culture has a sourced
 * small word; every word's gloss, say-it hint and source: docs/chair/2026-11-20/content/titles/TITLES-3-HANDBACK.md.
 * Pure data and its resolvers; no draw.
 */

import { CIVIC_OFFICE_BY_SIZE, OFFICE_TITLES } from './officeTitles.js';

/** @typedef {string | Readonly<{ male: string, female: string }>} OfficeCell */
/** @typedef {Readonly<Partial<Record<string, OfficeCell>>>} OfficeLadder tier → cell; an absent tier falls back */
/** @typedef {'thorp' | 'hamlet' | 'village' | 'town' | 'city' | 'metropolis'} OfficeTier */

/** The six sizes, smallest first. @type {ReadonlyArray<OfficeTier>} */
export const OFFICE_TIERS = Object.freeze(/** @type {OfficeTier[]} */ (['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']));

/**
 * The thirteen office families (the heading of the group card is the fourteenth row, CRIME_BOSSES_HEADING):
 *   sovereign   the single ruler who answers to no one (SEAT-1 assigns it by the seat's form: no government name means it)
 *   appointed   the single ruler SENT by another (a governor, a steward)
 *   headman     the single head the place puts up itself, who may stand under a crown (a mayor, a reeve, a headman)
 *   council     the first of a council          assembly   the speaker of an assembly
 *   elders      the first of the elders         merchant   the first of a merchant seat
 *   guild       the first of a craft-guild seat faith      the first of a faith's seat
 *   military    the first of a military seat    arcane     the first of an arcane seat
 *   underboss   the single figure behind a seat criminals have captured (the owner's word)
 *   crime_boss  each of the top three on the group card, where a group holds it
 * @type {ReadonlyArray<string>}
 */
export const OFFICE_FAMILIES = Object.freeze(['sovereign', 'appointed', 'headman', 'council', 'assembly', 'elders',
  'merchant', 'guild', 'faith', 'military', 'arcane', 'underboss', 'crime_boss']);

/** The families with a title today: a cell this table does not hold reads today's (officeTitles.js). */
export const TODAY_FAMILIES = Object.freeze(['headman', 'council', 'assembly', 'elders', 'merchant', 'guild', 'faith', 'military', 'arcane']);

/** The heading of the criminals' group card, in every culture and at every size (the owner's word, 2026-11-20). */
export const CRIME_BOSSES_HEADING = 'Crime Bosses';

/** Both forms of a word that names a sex. @param {string} male @param {string} female @returns {OfficeCell} */
const pair = (male, female) => Object.freeze({ male, female });

/**
 * A ladder from the six sizes, smallest first; `null` leaves that size to the fallback.
 * @param {...(OfficeCell | null)} cells thorp, hamlet, village, town, city, metropolis @returns {OfficeLadder}
 */
const ladder = (...cells) => {
  /** @type {Record<string, OfficeCell>} */
  const out = {};
  OFFICE_TIERS.forEach((tier, i) => { const cell = cells[i]; if (cell) out[tier] = cell; });
  return Object.freeze(out);
};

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

/**
 * THE BASE LADDERS, for the four families with no title today (any culture without its own word reads these).
 * @type {Readonly<Record<string, OfficeLadder>>}
 */
export const BASE_OFFICE_TITLES = Object.freeze({
  sovereign: ladder('Chieftain', 'Chieftain', 'Chieftain', pair('Lord', 'Lady'), pair('King', 'Queen'), pair('Emperor', 'Empress')),
  appointed: ladder('Steward', 'Steward', 'Steward', 'Governor', 'Governor', 'Governor'),
  underboss: ladder('Ringleader', 'Ringleader', 'Underboss', 'Underboss', 'Underboss', 'Underboss'),
  crime_boss: ladder('Crime Boss', 'Crime Boss', 'Crime Boss', 'Crime Boss', 'Crime Boss', 'Crime Boss'),
});

/** A word a man holds, with no searched woman's form beside it (her own word is none; her plain word prints alone).
 * @param {string} word @returns {OfficeCell} */
const male = (word) => Object.freeze({ male: word, female: '' });

/**
 * THE CULTURES' OWN WORDS (NAMES PAIR 1, unit 3: N-72 as N-73 point 1 (b) rules it, from family C's table, WORDS CHECK 1's
 * `FOR-THE-BUILDER.md` with its addendum): culture -> family -> size -> the office's OWN title in that culture, held ONLY
 * where the reading grades it searched and right for its office and its age. A cell family C left standing keeps its
 * word; a word "own of the age" the table sets beside a plain one, searched, is the cell's own word; a cell whose stored
 * word did not stand and has no searched own word is absent: there THE PLAIN WORD PRINTS ALONE. The East-Asian- and
 * Mesoamerican-inspired cultures hold none (N-73 point 1 (d) (v); the reading set plain words for every stored one).
 * Every culture's `faith` row is absent (CT4; N-73 point 1 (a)) and no culture holds a criminal row.
 * @type {Readonly<Record<string, Readonly<Record<string, OfficeLadder>>>>}
 */
export const CULTURE_OFFICE_TITLES = Object.freeze({
  germanic: Object.freeze({
    sovereign: ladder(null, null, null, pair('Graf', 'Gräfin'), pair('König', 'Königin'), pair('Kaiser', 'Kaiserin')),
    appointed: ladder('Vogt', 'Vogt', 'Vogt', 'Vogt', 'Landvogt', 'Statthalter'),
    headman: ladder('Bauermeister', 'Bauermeister', 'Schultheiss', 'Burgomaster', 'Burgomaster', 'Burgomaster'), // TITLES-3 at thorp and hamlet: the village's head
    council: ladder(null, null, null, 'Burgomaster', 'Burgomaster', 'Burgomaster'),
    guild: ladder(null, null, null, 'Zunftmeister', 'Zunftmeister', 'Zunftmeister'), // TITLES-2: the guild's master
    military: ladder(null, null, null, null, 'Marschall', 'Marschall'), // TITLES-2: the army's marshal
  }),
  latin: Object.freeze({
    sovereign: ladder(null, null, null, 'Princeps', pair('Rex', 'Regina'), pair('Imperator', 'Augusta')), // family C: the age's own pair beside Emperor / Empress (N-72 point 2 (f))
    appointed: ladder(pair('Vilicus', 'Vilica'), pair('Vilicus', 'Vilica'), pair('Vilicus', 'Vilica'), 'Procurator', 'Legate', 'Proconsul'), // TITLES-2 below town: the estate's bailiff
    headman: ladder(null, null, null, 'Praetor', 'Praetor', 'Praetor'), // TITLES-2: the town's chief magistrate
    council: ladder(null, null, null, 'Duumvir', 'Duumvir', 'Duumvir'), // family C: the magistrate's own term (N-72 point 2 (g): as in a town and a city)
    merchant: ladder(null, null, null, null, null, 'Duumvir'), // family C addendum Q1: the senate's head, a magistrate (N-72 point 4)
    assembly: ladder(null, null, null, 'Tribune of the People', 'Tribune of the People', 'Tribune of the People'),
    military: ladder(null, null, 'Decurion', 'Centurion', null, null),
    arcane: ladder(null, null, 'Magister', 'Magister', null, null),
  }),
  celtic: Object.freeze({
    appointed: ladder('Maer', 'Maer', 'Maer', 'Maer', null, null), // TITLES-2: the king's reeve
    headman: ladder('Pencenedl', 'Pencenedl', null, null, null, null), // TITLES-3 at thorp and hamlet: head of the kindred
    military: ladder(null, null, 'Penteulu', 'Penteulu', 'Penteulu', 'Penteulu'), // TITLES-2: captain of the warband
  }),
  arabic: Object.freeze({
    sovereign: ladder(null, null, pair('Sheikh', 'Sheikha'), pair('Sheikh', 'Sheikha'), pair('Emir', 'Emira'), male('Sultan')), // family C: the woman's Sultana does not stand
    appointed: ladder(null, null, null, null, 'Wali', 'Wali'),
    headman: ladder(null, null, null, "Ra'is", "Ra'is", "Ra'is"),
    council: ladder(null, null, null, "Ra'is", "Ra'is", "Ra'is"), // TITLES-2: head of the notables
    elders: ladder(pair('Sheikh', 'Sheikha'), pair('Sheikh', 'Sheikha'), pair('Sheikh', 'Sheikha'), pair('Sheikh', 'Sheikha'), pair('Sheikh', 'Sheikha'), pair('Sheikh', 'Sheikha')),
    military: ladder(null, null, 'Qaid', 'Qaid', 'Amir al-Juyush', 'Amir al-Juyush'), // TITLES-2 at city and up: commander of the armies
  }),
  norse: Object.freeze({
    sovereign: ladder(null, null, 'Jarl', 'Jarl', null, null),
    appointed: ladder(null, null, null, null, 'Jarl', 'Jarl'),
    council: ladder(null, null, 'Lawspeaker', 'Lawspeaker', 'Lawspeaker', 'Lawspeaker'),
    assembly: ladder(null, null, 'Lawspeaker', 'Lawspeaker', 'Lawspeaker', 'Lawspeaker'),
    military: ladder(null, null, 'Hersir', 'Hersir', 'Stallari', 'Stallari'), // TITLES-2 at city and up: the king's marshal
  }),
  slavic: Object.freeze({
    sovereign: ladder(null, null, null, pair('Knyaz', 'Knyaginya'), pair('Grand Knyaz', 'Grand Knyaginya'), pair('Tsar', 'Tsaritsa')),
    appointed: ladder('Tiun', 'Tiun', 'Tiun', 'Namestnik', 'Namestnik', 'Namestnik'), // TITLES-2 below town: the prince's steward
    headman: ladder('Starosta', 'Starosta', 'Starosta', 'Posadnik', 'Posadnik', 'Posadnik'),
    elders: ladder('Starosta', 'Starosta', 'Starosta', 'Starosta', 'Starosta', 'Starosta'),
    military: ladder(null, null, 'Voivode', 'Voivode', 'Voivode', 'Voivode'),
  }),
  south_asian: Object.freeze({
    sovereign: ladder(null, null, null, pair('Raja', 'Rani'), pair('Maharaja', 'Maharani'), pair('Samrat', 'Samrajni')),
    appointed: ladder(null, null, null, 'Vishayapati', 'Vishayapati', 'Vishayapati'), // family C: own of the age, the district head
    elders: ladder('Mahattara', 'Mahattara', 'Mahattara', 'Mahattara', null, null), // family C: own of the age, the village elder
    assembly: ladder(null, null, 'Sabhapati', 'Sabhapati', 'Sabhapati', 'Sabhapati'),
    merchant: ladder(null, null, null, 'Shreshthin', 'Shreshthin', 'Shreshthin'), // family C: own of the age, the chief merchant
    guild: ladder(null, null, null, 'Shreshthin', 'Shreshthin', 'Shreshthin'), // family C: own of the age, the guild's chief
    military: ladder(null, null, null, 'Senapati', 'Senapati', 'Senapati'),
  }),
  steppe: Object.freeze({
    sovereign: ladder(null, null, null, pair('Khan', 'Khatun'), pair('Khan', 'Khatun'), pair('Khagan', 'Khatun')),
    appointed: ladder(null, null, null, 'Darughachi', 'Darughachi', 'Darughachi'),
    council: ladder(null, null, null, 'Ulus Beg', 'Ulus Beg', 'Ulus Beg'), // family C: own of the age
    military: ladder(null, null, 'Noyan', 'Noyan', 'Noyan', 'Noyan'),
  }),
  east_asian: Object.freeze({}), // N-73 point 1 (d) (v): its eight stored titles gave way to the plain words
  mesoamerican: Object.freeze({}), // family C: every stored word gave way to a plain one, none of the age's set beside it
  greek: Object.freeze({
    sovereign: ladder(null, null, null, pair('Basileus', 'Basilissa'), pair('Basileus', 'Basilissa'), null),
    appointed: ladder(null, null, null, 'Harmost', 'Harmost', 'Harmost'),
    headman: ladder('Komarch', 'Komarch', 'Demarch', 'Demarch', 'Demarch', 'Demarch'), // TITLES-3 at thorp and hamlet: the village's chief
    council: ladder(null, null, null, 'Archon', 'Archon', 'Archon'),
    assembly: ladder(null, null, null, 'Epistates', 'Epistates', 'Epistates'),
    military: ladder(null, null, null, 'Polemarch', 'Polemarch', 'Polemarch'),
  }),
});

/** The headman's plain pair, as the base honorific pool rules it (faceHonorifics.js, TAIL-TITLES-2 KT1: her title "the chief"). */
const HEADMAN = pair('Headman', 'Chief');

/**
 * THE CULTURES' PLAIN WORDS (NAMES PAIR 1, unit 3, from family C's table): where the reading set a plain word in a cell
 * other than the fallback (today's title, or the base ladder), that word is the office's plain word in that culture.
 * Same shape as above; an absent cell falls back.
 * @type {Readonly<Record<string, Readonly<Record<string, OfficeLadder>>>>}
 */
export const CULTURE_PLAIN_OFFICE_TITLES = Object.freeze({
  latin: Object.freeze({
    council: ladder(null, null, null, 'Magistrate', 'Magistrate', 'Magistrate'), // N-72 point 2 (g)
    merchant: ladder(null, null, null, null, null, 'Magistrate'), // N-72 point 4
    military: ladder(null, null, null, null, 'Prefect', 'Prefect'),
  }),
  celtic: Object.freeze({
    sovereign: ladder(null, null, null, pair('King', 'Queen'), null, pair('High King', 'High Queen')),
    headman: ladder(null, null, 'Chief', 'Chief', null, null),
  }),
  arabic: Object.freeze({
    headman: ladder(HEADMAN, HEADMAN, HEADMAN, null, null, null),
    merchant: ladder(null, null, null, 'Chief Merchant', 'Chief Merchant', 'Chief Merchant'),
  }),
  norse: Object.freeze({
    sovereign: ladder(null, null, null, null, null, pair('High King', 'High Queen')),
  }),
  slavic: Object.freeze({
    council: ladder(null, null, null, 'Elder', 'Elder', 'Elder'),
  }),
  east_asian: Object.freeze({
    sovereign: ladder(null, null, null, pair('Lord', 'Lady'), pair('Lord', 'Lady'), null),
    appointed: ladder(null, null, null, 'Magistrate', 'Prefect', 'Prefect'),
    headman: ladder(HEADMAN, HEADMAN, HEADMAN, 'Ward Head', 'Ward Head', 'Ward Head'), // N-72 point 2 (e)
    council: ladder(null, null, null, 'Councillor', 'Councillor', 'Grand Councillor'),
    elders: ladder(null, null, null, 'Elder', 'Elder', 'Elder'),
    military: ladder(null, null, 'Captain', 'Guard Captain', 'Guard Captain', 'Guard Captain'),
  }),
  mesoamerican: Object.freeze({
    sovereign: ladder(null, null, null, 'Ruler', 'Ruler', pair('King', 'Queen')),
    appointed: ladder(null, null, 'Steward', 'Steward', 'Steward', 'Steward'),
    headman: ladder(HEADMAN, HEADMAN, HEADMAN, HEADMAN, null, null),
    elders: ladder('Elder', 'Elder', 'Elder', 'Elder', null, null),
    military: ladder(null, null, null, 'Commander', 'Commander', 'Commander'),
  }),
});

/** @param {Readonly<Record<string, any>>} table @param {unknown} key @returns {any} */
const own = (table, key) => (typeof key === 'string' && Object.hasOwn(table, key) ? table[key] : null);

/** The holder's form of a cell (the masculine where the holder's sex is not stated, as faceHonorifics.js reads).
 * @param {OfficeCell} cell @param {unknown} sex @returns {string} */
const formOf = (cell, sex) => (typeof cell === 'string' ? cell : sex === 'female' ? cell.female : cell.male);

/**
 * The family a government's name falls into, or null for a name the engine does not write (a DM's own).
 * @param {unknown} form the government's (the governing power's) name @returns {string | null}
 */
export function officeFamilyOfForm(form) {
  return own(GOVERNMENT_FAMILY, typeof form === 'string' ? currentGovernmentName(form.trim()) : form); // CULTURE-TRUE 127 (U6b): an old name reads as the new
}

/** The cell's key: `sovereign` is read only for `headman` (CT3). @param {string} family @param {boolean} sovereign */
const keyOf = (family, sovereign) => (family === 'headman' && sovereign === true ? 'sovereign' : family);

/**
 * THE OFFICE'S OWN TITLE IN ITS CULTURE (NAMES PAIR 1, unit 3), or null where the culture holds none for that office at
 * that size (the plain word then prints alone, N-73 point 1 (b) (iv)), for a woman where only a man's word was searched,
 * and for an unknown family. A culture reads its own row alone (N-41 point 8 (b)).
 * @param {{ family: string, tier: string, culture?: string | null, sovereign?: boolean, sex?: string | null }} args
 * @returns {string | null}
 */
export function officeOwnTitleOf({ family, tier, culture = null, sovereign = false, sex = null }) {
  const key = keyOf(family, sovereign);
  if (!OFFICE_FAMILIES.includes(key)) return null;
  const cell = own(own(own(CULTURE_OFFICE_TITLES, culture) || {}, key) || {}, tier);
  return (cell && formOf(cell, sex)) || null;
}

/**
 * THE OFFICE'S PLAIN WORD, OR NULL (NAMES PAIR 1, unit 3): the culture's plain word for the office
 * (CULTURE_PLAIN_OFFICE_TITLES), else the base ladder's for the four families with no title today; NULL where the family
 * has a title today and the culture sets no plain word for it (the caller keeps today's), and for an unknown family.
 * @param {{ family: string, tier: string, culture?: string | null, sovereign?: boolean, sex?: string | null }} args
 * @returns {string | null}
 */
export function officePlainTitleOf({ family, tier, culture = null, sovereign = false, sex = null }) {
  const key = keyOf(family, sovereign);
  if (!OFFICE_FAMILIES.includes(key)) return null;
  const cell = own(own(own(CULTURE_PLAIN_OFFICE_TITLES, culture) || {}, key) || {}, tier) || own(own(BASE_OFFICE_TITLES, key) || {}, tier);
  return cell ? formOf(cell, sex) : null;
}

/**
 * THE CELL, OR NULL (SEAT-1's call): the culture's word for the office, its own title where it holds one, else its plain
 * word (officePlainTitleOf); NULL where the family has a title today and this culture holds no word for it (the caller
 * keeps today's), and for an unknown family. `sovereign` is read only for `headman` (CT3: a council's first or a ruler
 * sent by another never takes a crown word); `family: 'sovereign'` is the same row.
 * @param {{ family: string, tier: string, culture?: string | null, sovereign?: boolean, sex?: string | null }} args
 * @returns {string | null}
 */
export function officeTitleOf(args) {
  return officeOwnTitleOf(args) ?? officePlainTitleOf(args);
}

/**
 * Today's title for a government at a size (the expression representatives.js :: officeTitleFor holds, read here
 * so the fallback is today's byte for byte). @param {string | null} government @param {string} tier @returns {string}
 */
export const todayOfficeTitle = (government, tier) =>
  own(OFFICE_TITLES, currentGovernmentName(government)) || own(CIVIC_OFFICE_BY_SIZE, tier) || 'Mayor'; // CULTURE-TRUE 127 (U6b): an old name reads as the new

/**
 * THE TITLE, NEVER BLANK (the chair's CT1): the culture's word, else the base ladder's, else today's title for the
 * government at that size.
 * @param {{ family: string, tier: string, culture?: string | null, government?: string | null, sovereign?: boolean,
 *   sex?: string | null }} args @returns {string}
 */
export function officeTitleIn({ family, tier, culture = null, government = null, sovereign = false, sex = null }) {
  return officeTitleOf({ family, tier, culture, sovereign, sex }) ?? todayOfficeTitle(government, tier);
}

/** The criminals' group card's heading (the owner's word; the same in every culture until the owner rules). */
export const crimeBossesHeading = () => CRIME_BOSSES_HEADING;

/**
 * EVERY WORD THE TWO TABLES CAN WRITE (the own and the plain), once per (word, family, sovereign, sex): a sibling of officeTitles.js ::
 * OFFICE_WORDS for the readers that match an office by its word (SEAT-1's census).
 * @type {ReadonlyArray<Readonly<{ word: string, family: string, sovereign: boolean, sex: 'male' | 'female' | null }>>}
 */
export const CULTURE_OFFICE_WORDS = Object.freeze((() => {
  /** @type {Map<string, Readonly<{ word: string, family: string, sovereign: boolean, sex: 'male' | 'female' | null }>>} */
  const out = new Map();
  /** @param {string} family @param {OfficeLadder} rungs */
  const add = (family, rungs) => {
    for (const cell of Object.values(rungs)) {
      if (!cell) continue;
      const forms = typeof cell === 'string' ? [[cell, null]] : [[cell.male, 'male'], [cell.female, 'female']];
      for (const [word, sex] of forms) {
        if (!word) continue; // a man's word with no woman's form beside it
        const row = Object.freeze({ word: String(word), family: family === 'sovereign' ? 'headman' : family, sovereign: family === 'sovereign',
          sex: /** @type {'male' | 'female' | null} */ (sex) });
        out.set(`${row.word}\t${row.family}\t${row.sovereign}\t${row.sex}`, row);
      }
    }
  };
  for (const [family, rungs] of Object.entries(BASE_OFFICE_TITLES)) add(family, rungs);
  for (const table of [CULTURE_OFFICE_TITLES, CULTURE_PLAIN_OFFICE_TITLES]) for (const rows of Object.values(table)) for (const [family, rungs] of Object.entries(rows)) add(family, rungs);
  return [...out.values()];
})());

/** Today's crown words (domain/people/cardPowers.js :: CROWN_OFFICES): an empty crown is kept by a regent. */
const TODAY_CROWN_WORDS = Object.freeze(['King', 'Queen', 'Monarch']);

/**
 * WHAT A WORD IS, AS AN OFFICE (SEAT-1's reverse read), over every word this table writes and every word today's
 * table writes (officeTitles.js): its families; `sovereign`, a crown word of the sovereign row; `crown`, a word whose
 * empty seat is kept by a regent (a sovereign word no other row also writes, or today's King, Queen, Monarch); `sex`,
 * the sex the word names (null for a word that fits any holder). Null for a word no table writes. Matched trimmed and
 * without regard to case.
 * @param {unknown} word
 * @returns {{ families: string[], sovereign: boolean, crown: boolean, sex: 'male' | 'female' | null } | null}
 */
export function officeWordInfo(word) {
  const w = typeof word === 'string' ? word.trim().toLowerCase() : '';
  if (!w) return null;
  const rows = CULTURE_OFFICE_WORDS.filter((r) => r.word.toLowerCase() === w);
  /** @type {Set<string>} */
  const families = new Set(rows.map((r) => r.family));
  for (const [name, title] of Object.entries(OFFICE_TITLES)) if (title.toLowerCase() === w) families.add(own(GOVERNMENT_FAMILY, name) || 'headman');
  for (const title of Object.values(CIVIC_OFFICE_BY_SIZE)) if (title.toLowerCase() === w) families.add('headman');
  const todayCrown = TODAY_CROWN_WORDS.some((c) => c.toLowerCase() === w);
  if (!families.size && !todayCrown) return null;
  const sovereign = rows.some((r) => r.sovereign);
  const crown = todayCrown || (sovereign && rows.every((r) => r.sovereign));
  const sexes = new Set(rows.map((r) => r.sex));
  const sex = sexes.size === 1 ? [...sexes][0] : todayCrown ? (w === 'queen' ? 'female' : w === 'king' ? 'male' : null) : null;
  return { families: [...families].sort(), sovereign, crown, sex };
}

import { currentGovernmentName } from './governmentNameAliases.js'; // CULTURE-TRUE 127 (U6b): the one alias table
