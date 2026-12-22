/**
 * domain/display/historyKindNames.js: THE ONE TABLE OF THE NAMES a current tension and a past event's kind print by. The
 * History page, the Overview, Plot hooks, the search, the printed dossier and the Foundry file read these; the record keeps
 * its own tokens. A tension's name is true of the fear and of the aftermath alike: a place that fears rising water is
 * under "Flooding", never "Great flood", for there need not have been one.
 */
import { nameOrTokenCase } from './labelCase.js';

/** @type {Readonly<Record<string, string>>} */
export const TENSION_NAMES = Object.freeze({
  crime_wave: 'Crime Wave',
  economic_disparity: 'Economic Disparity',
  guild_conflict: 'Guild Conflict',
  infiltration_fear: 'Infiltration Fear',
  leadership_vacuum: 'Leadership Vacuum',
  magical_controversy: 'Magical Controversy',
  occupation_legacy: 'Occupation Legacy',
  outside_debt: 'External Debt',
  resource_scarcity: 'Resource Scarcity',
  succession_crisis: 'Succession Crisis',
  great_flood: 'Flooding',
  great_fire: 'Fire',
  plague_years: 'Sickness',
  heresy_trial: 'Heresy',
  market_crash: 'Market panic',
  trade_collapse: 'Loss of trade',
  popular_uprising: 'Popular unrest',
  pilgrimage_surge: 'Claimed miracle',
});

/** A past event's kind, by its record's own token. @type {Readonly<Record<string, string>>} */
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

/** A tension's name; a kind the table does not hold, its token as a phrase; '' for none. @param {unknown} type @returns {string} */
export const tensionNameOf = (type) => (typeof type === 'string' && Object.hasOwn(TENSION_NAMES, type) ? TENSION_NAMES[type] : String(nameOrTokenCase(type) || ''));

/** An event's kind; one the table does not hold, its token as a phrase; '' for none. @param {unknown} type @returns {string} */
export const eventKindNameOf = (type) => (typeof type === 'string' && Object.hasOwn(EVENT_KIND_NAMES, type) ? EVENT_KIND_NAMES[type] : String(nameOrTokenCase(type) || ''));

/** The kind printed beside an event's name; '' where the name already holds it. @param {unknown} name @param {unknown} type @returns {string} */
export const eventKindBesideName = (name, type) => { const kind = eventKindNameOf(type); return String(name || '').toLowerCase().includes(kind.toLowerCase()) ? '' : kind; };
