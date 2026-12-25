/**
 * domain/facts/founder.js — THE FOUNDER'S HOME (W2-A-LEAVES, 2026-11-12; the class table's pattern 7a: "one
 * founder, and the 'Founded by' row is its home").
 *
 * The record keeps one founder, `history.founding.foundedBy`, drawn from the tier's founder table
 * (`narrativeGenerator.js`). The founding's REASON is drawn apart and some reasons name a founder of their own:
 * two answers to "who founded the town". This leaf is the one answer, and its KIND is the condition a reason
 * that names a founder declares (W2-B-DECLARE's twin rule reads it). The kind is read from the drawn line BY
 * TABLE (`FOUNDER_KIND`, every line of the founder tables, each written once), never by a word test; a line no
 * row names reads as `other`, and the leaf's test holds the table to the tables it classes.
 *
 * Layer 4 (it reads the history, stored at layer 3). Pure: no randomness, no clock, no write.
 */

import { asThePoolsSpell } from '../display/poolSpelling.js';

/** The founder kinds a reason may declare. */
export const FOUNDER_KINDS = Object.freeze(['family', 'military', 'healer', 'trade', 'religious', 'noble', 'crown', 'community']);

/**
 * Every founder line of `narrativeGenerator.js :: FOUNDERS_BY_TIER`, and its kind.
 * @type {Readonly<Record<string, string>>}
 */
export const FOUNDER_KIND = Object.freeze({
  'a single extended family who came and never left': 'family',
  'a pair of siblings who disagreed about which direction to keep walking': 'family',
  'a discharged soldier who liked the view and had nowhere better to be': 'military',
  'a healer who stopped to treat a traveller and stayed': 'healer',
  'three or four families who agreed to try wintering together and never stopped': 'family',
  'a household that settled here first and was followed by others': 'family', // R2-CODE-A-10: the lane's hamlet line (R2-CODE-A-3, ww-53) in the miller's place, by the table's own rule
  'a retired tradesperson whose skills other people came for': 'trade',
  'a small religious community whose members gave up the religious life within two generations': 'religious',
  'a group of settlers looking for a better living': 'community',
  'refugees from war or persecution, who thought the place could be defended': 'community',
  'a noble given land by the crown on condition of settling it': 'noble',
  'escaped serfs who wanted to be out of their masters\' reach': 'community',
  'a community of tradespeople who left a larger settlement after a dispute': 'trade',
  'merchants who saw before anyone else that there was money to be made here': 'trade',
  'a noble given land by the crown, with the money to build on it': 'noble',
  'military veterans who were granted land here and brought their skills with them': 'military',
  'a merchant consortium that needed a stopping place of its own': 'trade',
  'religious authorities, as a centre for the region': 'religious',
  'a powerful noble house that wanted to trade without going through its rivals': 'noble',
  'an alliance of merchants that had grown too large for the town it started in': 'trade',
  'a military command that built fortifications here and was followed by civilians': 'military',
  'royal decree, and a century of money forced into the place': 'crown',
  'imperial decree, which moved skilled people here by force': 'crown',
  'a dynasty that chose this crossroads as the centre of its realm': 'crown',
  'three smaller settlements that slowly grew together and came under a single administration': 'community',
  'a great trade house that outgrew every other settlement in the region': 'trade',
});

/**
 * The founders' lines as they stood before the wording pass of 2026-12-25, each with the line of the table that says it now: a settlement
 * saved before holds the old one. For the lookup alone, never for a print. @type {Readonly<Record<string, string>>}
 */
export const FOUNDER_SAID_BEFORE = Object.freeze({
  "a healer who stopped to treat a traveller and found the location too useful to leave":
    "a healer who stopped to treat a traveller and stayed",
  "a household that settled first and found others following it in":
    "a household that settled here first and was followed by others",
  "a retired tradesperson whose skills attracted dependants":
    "a retired tradesperson whose skills other people came for",
  "a small religious community whose members drifted into secular life over two generations":
    "a small religious community whose members gave up the religious life within two generations",
  "a group of settlers seeking new opportunities":
    "a group of settlers looking for a better living",
  "refugees fleeing war or persecution who found the location defensible":
    "refugees from war or persecution, who thought the place could be defended",
  "a noble granted lands by the crown and obligated to populate them":
    "a noble given land by the crown on condition of settling it",
  "escaped serfs seeking a place beyond the reach of their former masters":
    "escaped serfs who wanted to be out of their masters' reach",
  "a community of tradespeople who left a larger settlement under contested circumstances":
    "a community of tradespeople who left a larger settlement after a dispute",
  "merchants recognizing economic potential before anyone else did":
    "merchants who saw before anyone else that there was money to be made here",
  "a noble granted lands by the crown with the resources to develop them":
    "a noble given land by the crown, with the money to build on it",
  "military veterans given land grants who brought their skills with them":
    "military veterans who were granted land here and brought their skills with them",
  "a merchant consortium that needed a waypoint and decided to own it":
    "a merchant consortium that needed a stopping place of its own",
  "religious authorities who wanted a centre for their regional operations":
    "religious authorities, as a centre for the region",
  "a powerful noble house that needed a commercial base independent of rivals":
    "a powerful noble house that wanted to trade without going through its rivals",
  "a merchant coalition that grew too large for the town they started in":
    "an alliance of merchants that had grown too large for the town it started in",
  "a military command that built fortifications and found civilians followed":
    "a military command that built fortifications here and was followed by civilians",
  "royal decree and a century of forced investment":
    "royal decree, and a century of money forced into the place",
  "imperial decree and the systematic forced relocation of skilled populations":
    "imperial decree, which moved skilled people here by force",
  "a dynastic decision that this crossroads would anchor the realm":
    "a dynasty that chose this crossroads as the centre of its realm",
  "the slow accretion of three smaller settlements that eventually merged under a single administration":
    "three smaller settlements that slowly grew together and came under a single administration",
});

/**
 * The town's one founder: the line the record keeps, and its kind.
 * @param {unknown} record a settlement record
 * @returns {{ text: string, kind: string } | null} null where the record keeps no founder
 */
export function founderOf(record) {
  const history = record && typeof record === 'object' ? /** @type {{ history?: unknown }} */ (record).history : null;
  const founding = history && typeof history === 'object' ? /** @type {{ founding?: unknown }} */ (history).founding : null;
  const by = founding && typeof founding === 'object' ? /** @type {{ foundedBy?: unknown }} */ (founding).foundedBy : null;
  if (typeof by !== 'string' || !by.trim()) return null;
  const line = asThePoolsSpell(by.trim());
  return { text: by, kind: FOUNDER_KIND[FOUNDER_SAID_BEFORE[line] || line] || 'other' };
}
