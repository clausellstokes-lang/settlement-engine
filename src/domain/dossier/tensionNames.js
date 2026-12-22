/**
 * domain/dossier/tensionNames.js: THE ONE LIST OF THE NAMES a town's current tensions and the kinds of its past events are
 * printed under (NEW WORDS 6, row 510), read by the Plot hooks page and the History page alike. A name keeps one capital. A
 * current tension names what people live with, so none of these says that an event happened; the kind of a past event is one
 * plain word. A kind the list lacks is printed in words by its caller. A pure leaf with no import.
 */

/** @type {Readonly<Record<string, string>>} */
export const TENSION_NAMES = Object.freeze({
  crime_wave: 'Crime wave',
  economic_disparity: 'Economic disparity',
  guild_conflict: 'Guild conflict',
  infiltration_fear: 'Infiltration fear',
  leadership_vacuum: 'Leadership vacuum',
  magical_controversy: 'Magical controversy',
  occupation_legacy: 'Occupation legacy',
  outside_debt: 'External debt',
  resource_scarcity: 'Resource scarcity',
  succession_crisis: 'Succession crisis',
  great_flood: 'Flooding',
  great_fire: 'Fire',
  plague_years: 'Sickness',
  heresy_trial: 'Heresy',
  market_crash: 'Market panic',
  trade_collapse: 'Loss of trade',
  popular_uprising: 'Popular unrest',
  pilgrimage_surge: 'Claimed miracle',
});

/** @type {Readonly<Record<string, string>>} */
export const EVENT_KIND_NAMES = Object.freeze({
  disaster: 'Disaster',
  political: 'Political',
  economic: 'Economic',
  religious: 'Religious',
  magical: 'Magical',
  demographic: 'Demographic',
  exile_return: 'Occupation',
  occupation_infiltration: 'Infiltration',
});
