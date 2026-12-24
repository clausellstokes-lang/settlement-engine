/**
 * data/crisisServices.js: WHAT A CRISIS DOES TO A SERVICE.
 *
 * CRISIS_SERVICES[crisis][kind] = { want, hands, stops, except }, the kinds as in `serviceKinds.js`
 *   want    how many people want the service, against ordinary times (1)
 *   hands   how many hands are left to do it, against ordinary times (1)
 *   stops   true: it can't be had while the crisis lasts
 *   except  entries that stand apart from their kind, by name; `at` holds the institutions where the entry stands apart again
 * A kind that isn't named is as in ordinary times. A mass migration has two tables, arrivals and departures.
 * Several crises at once multiply; one that stops the service stops it.
 *
 * Names of entries and institutions are keys here: names to look up, never lines the page prints.
 *
 * Pure data and three readers.
 * @enforced-by tests/data/crisisServices.test.js
 */
import { serviceKindOf } from './serviceKinds.js';

/**
 * @typedef {{ want: number, hands: number, stops: boolean }} CrisisAct
 * @typedef {Partial<CrisisAct> & { at?: Readonly<Record<string, CrisisAct>> }} CrisisEntryAct its own figures, or only those `at` an institution
 * @typedef {CrisisAct & { except?: Readonly<Record<string, CrisisEntryAct>> }} CrisisKindAct
 * @typedef {Readonly<Record<string, CrisisKindAct>>} CrisisTable
 */

/** @template T @param {T} v @returns {T} */
const frozen = (v) => {
  if (v && typeof v === 'object') { Object.values(v).forEach(frozen); Object.freeze(v); }
  return v;
};

/** @type {Readonly<Record<string, CrisisTable>>} every crisis but the mass migration */
export const CRISIS_SERVICES = frozen({
  under_siege: {
    rooms: { want: 0.5, hands: 1, stops: false },
    stabling: { want: 0.5, hands: 1, stops: false, except: {
      'Livery and boarding': { want: 1, hands: 1, stops: false },
      'Horse boarding': { want: 1, hands: 1, stops: false },
      'Grooming and care': { want: 1, hands: 1, stops: false },
      'Overnight boarding': { want: 1, hands: 1, stops: false },
    } },
    healing: { want: 1.6, hands: 1, stops: false, except: {
      'Resurrection services': { want: 1, hands: 1, stops: false },
      'Discreet services': { want: 1, hands: 1, stops: false },
    } },
    burial: { want: 1.5, hands: 1, stops: false, except: {
      'Grave maintenance': { want: 1, hands: 1, stops: false },
      'Guild plot': { want: 1, hands: 1, stops: false },
      'Grave marking': { want: 1, hands: 1, stops: false },
      'Perpetual plot': { want: 1, hands: 1, stops: false },
      'Plot brokerage': { want: 1, hands: 1, stops: false },
      'Memorial inscription': { at: { 'Graveyard': { want: 1, hands: 1, stops: false }, 'Parish burial grounds': { want: 1, hands: 1, stops: false }, 'Burial grounds and charnel house': { want: 1, hands: 1, stops: true } } },
      'Burial': { at: { 'Burial grounds and charnel house': { want: 1, hands: 1, stops: true }, 'Cemetery network': { want: 1, hands: 1, stops: true } } },
      'Lifting and ossuary': { want: 1, hands: 1, stops: true },
      'Funeral procession': { want: 1, hands: 1, stops: true },
    } },
    guards: { want: 1.4, hands: 0.7, stops: false, except: {
      'Guard duty': { want: 1.4, hands: 1, stops: false },
    } },
    escorts: { want: 1, hands: 1, stops: true, except: {
      'Escort service': { want: 1, hands: 1, stops: false },
      'Military escort': { want: 1, hands: 1, stops: false },
    } },
    fighters: { want: 2, hands: 0.85, stops: false, except: {
      'Recruitment screening': { want: 1, hands: 1, stops: false },
      'Bounty hunting': { want: 0.5, hands: 1, stops: false },
      'Mercenary hire': { at: { 'Garrison': { want: 1, hands: 1, stops: true } } },
    } },
    training: { want: 1.5, hands: 0.8, stops: false, except: {
      'Gladiator training': { want: 1, hands: 1, stops: false },
      'Training facility': { want: 1, hands: 1, stops: false },
      'Training': { want: 1, hands: 1, stops: false },
    } },
    monsters: { want: 1, hands: 1, stops: false, except: {
      'Dungeon clearance': { want: 1, hands: 1, stops: true },
      'Monster bounties': { want: 1, hands: 1, stops: true },
      'Rescue operations': { want: 1, hands: 1, stops: true },
      'Quest coordination': { want: 1, hands: 1, stops: true },
    } },
    passage: { want: 1, hands: 1, stops: true },
    freight: { want: 1, hands: 1, stops: true, except: {
      'Porterage': { want: 1, hands: 1, stops: false },
    } },
    horses: { want: 1, hands: 1, stops: true, except: {
      'Carriage hire': { want: 1, hands: 1, stops: false },
      'Pack animal hire': { at: { "Carriers' hiring hall": { want: 1, hands: 1, stops: false } } },
    } },
    messages: { want: 1, hands: 1, stops: true, except: {
      'Instant messaging': { want: 3, hands: 1, stops: false },
      'Magical courier': { want: 3, hands: 1, stops: false },
      'Long-distance messages': { want: 3, hands: 1, stops: false },
      'Bird message': { want: 3, hands: 1, stops: false },
    } },
    guides: { want: 1, hands: 1, stops: false, except: {
      'Aerial reconnaissance': { want: 2, hands: 1, stops: false },
      'Hunting guide hire': { want: 1, hands: 1, stops: true },
      'Route intelligence': { want: 1, hands: 1, stops: true },
      'Route information': { want: 1, hands: 1, stops: true },
      'Route planning': { want: 1, hands: 1, stops: true },
      'Survey expeditions': { want: 1, hands: 1, stops: true },
      'Wilderness scouting': { want: 1, hands: 1, stops: true },
      'Wilderness guidance': { want: 1, hands: 1, stops: true },
    } },
    safe_houses: { want: 1.8, hands: 0.8, stops: false, except: {
      'Safe house': { at: { 'Bandit affiliate': { want: 1, hands: 1, stops: false }, 'Smuggling waypoint': { want: 1, hands: 1, stops: false }, "Thieves' guild (powerful)": { want: 1, hands: 1, stops: false }, "Thieves' guild chapter": { want: 1, hands: 1, stops: false } } },
      'Safe houses': { at: { 'Kidnapping ring': { want: 1, hands: 1, stops: false } } },
    } },
    pawn: { want: 1.5, hands: 1, stops: false, except: {
      'Appraisal': { at: { 'Pawnbroker': { want: 1, hands: 1, stops: false } } },
      'Goods purchase': { want: 1, hands: 1.6, stops: false },
    } },
    trading: { want: 0.5, hands: 1, stops: false, except: {
      'Major contracts': { want: 1, hands: 1, stops: false },
      'Trade monopoly access': { want: 1, hands: 1, stops: false },
      'Market access': { want: 1, hands: 1, stops: false },
      'Planar trade brokerage': { want: 1, hands: 1, stops: false },
      'Trade brokerage': { want: 1, hands: 1, stops: true },
      'Merchant networking': { want: 1, hands: 1, stops: true },
    } },
    credit_letters: { want: 1, hands: 1, stops: true, except: {
      'Investment': { want: 0.5, hands: 1, stops: false },
      'Investment pooling': { want: 0.5, hands: 1, stops: false },
      'Investment brokering': { want: 0.5, hands: 1, stops: false },
    } },
    insurance: { want: 1, hands: 1, stops: true, except: {
      'Insurance': { want: 0.5, hands: 1, stops: false },
    } },
    building: { want: 1.6, hands: 0.8, stops: false, except: {
      'Thatching': { want: 1, hands: 1, stops: false },
      'Roof inspection': { want: 1, hands: 1, stops: false },
    } },
    smith_repairs: { want: 1.8, hands: 1, stops: false, except: {
      'Horseshoeing': { want: 1, hands: 1, stops: false },
      'Specialty repairs': { want: 1, hands: 1, stops: false },
    } },
    wards: { want: 1.5, hands: 1, stops: false, except: {
      'Utility enchantments': { want: 1, hands: 1, stops: false },
    } },
    magic_travel: { want: 3, hands: 1, stops: false },
    smuggling: { want: 2, hands: 0.8, stops: false, except: {
      'No-questions transport': { want: 1, hands: 1, stops: true },
    } },
    pilgrimage: { want: 1, hands: 1, stops: true, except: {
      'Silent retreat': { want: 1, hands: 1, stops: false },
    } },
  },
  famine: {
    rooms: { want: 0.65, hands: 1, stops: false },
    healing: { want: 1.5, hands: 1, stops: false, except: {
      'Surgery': { want: 1, hands: 1, stops: false },
      'Surgical procedures': { want: 1, hands: 1, stops: false },
      'Wound treatment': { want: 1, hands: 1, stops: false },
      'Wound closing': { want: 1, hands: 1, stops: false },
      'Resurrection services': { want: 1, hands: 1, stops: false },
      'Discreet services': { want: 1, hands: 1, stops: false },
    } },
    burial: { want: 1.5, hands: 1, stops: false, except: {
      'Grave maintenance': { want: 1, hands: 1, stops: false },
      'Guild plot': { want: 1, hands: 1, stops: false },
      'Lifting and ossuary': { want: 1, hands: 1, stops: false },
      'Perpetual plot': { want: 1, hands: 1, stops: false },
      'Plot brokerage': { want: 1, hands: 1, stops: false },
      'Grave marking': { want: 1, hands: 1, stops: false },
      'Memorial inscription': { want: 0.65, hands: 1, stops: false },
      'Funeral procession': { want: 0.65, hands: 1, stops: false },
    } },
    childcare: { want: 1.6, hands: 1, stops: false, except: {
      'Adoption placement': { want: 1, hands: 1, stops: false },
    } },
    guards: { want: 1.6, hands: 1, stops: false, except: {
      'Bodyguard service': { want: 1, hands: 1, stops: false },
    } },
    escorts: { want: 1.5, hands: 1, stops: false, except: {
      'Convoy escort': { want: 1, hands: 1, stops: false },
    } },
    freight: { want: 1.4, hands: 1, stops: false, except: {
      'Porterage': { want: 1, hands: 1, stops: false },
      'Small cargo': { want: 1, hands: 1, stops: false },
      'Cargo loading': { want: 1, hands: 1, stops: false },
    } },
    pawn: { want: 2, hands: 1, stops: false, except: {
      'Appraisal': { at: { 'Pawnbroker': { want: 1, hands: 1, stops: false } } },
      'Goods purchase': { want: 1, hands: 2, stops: false },
    } },
    loans: { want: 1.8, hands: 0.8, stops: false, except: {
      'Large loans': { want: 1, hands: 1, stops: false },
      'Commercial loans': { want: 1, hands: 1, stops: false },
      'Loans': { at: { 'Gambling den': { want: 1, hands: 1, stops: false } } },
      'Grain loans': { want: 2, hands: 0.5, stops: false },
    } },
    day_labor: { want: 0.75, hands: 1.4, stops: false, except: {
      'Heavy labour': { want: 1, hands: 1, stops: false },
      'Heavy labor': { want: 1, hands: 1, stops: false },
      'Night work': { want: 1, hands: 1, stops: false },
      'Hazardous tasks': { want: 1, hands: 1, stops: false },
      'Hard labour contracts': { want: 1, hands: 1, stops: false },
      'Hired porters': { want: 1, hands: 1, stops: false },
      'Seasonal workers': { want: 0.5, hands: 1.4, stops: false },
    } },
    skilled_hire: { want: 1, hands: 1, stops: false, except: {
      'Domestic staff': { want: 0.8, hands: 1.3, stops: false },
    } },
    shows: { want: 0.5, hands: 1, stops: false, except: {
      'Composition commission': { want: 1, hands: 1, stops: false },
      'Commissions': { want: 1, hands: 1, stops: false },
      'Patron sponsorship': { want: 1, hands: 1, stops: false },
      'Rehearsal space hire': { want: 1, hands: 1, stops: false },
      'Costume and prop hire': { want: 1, hands: 1, stops: false },
    } },
    games: { want: 0.65, hands: 1, stops: false },
    baths: { want: 0.5, hands: 1, stops: false },
    company: { want: 0.65, hands: 1, stops: false, except: {
      'Private rooms': { want: 1, hands: 1, stops: false },
      'Neutral meeting space': { want: 1, hands: 1, stops: false },
    } },
    made_to_order: { want: 0.5, hands: 1, stops: false, except: {
      'Wagon and cart work': { want: 1, hands: 1, stops: false },
    } },
    building: { want: 0.65, hands: 1, stops: false },
    smuggling: { want: 1.6, hands: 1, stops: false },
    guides: { want: 1, hands: 1, stops: false, except: {
      'Hunting guide hire': { want: 1.5, hands: 1, stops: false },
    } },
  },
  plague_onset: {
    rooms: { want: 0.5, hands: 1, stops: false },
    stabling: { want: 0.65, hands: 1, stops: false, except: {
      'Livery and boarding': { want: 1, hands: 1, stops: false },
      'Horse boarding': { want: 1, hands: 1, stops: false },
      'Grooming and care': { want: 1, hands: 1, stops: false },
      'Overnight boarding': { want: 1, hands: 1, stops: false },
    } },
    healing: { want: 2, hands: 0.85, stops: false, except: {
      'Resurrection services': { want: 1, hands: 1, stops: false },
      'Discreet services': { want: 1, hands: 1, stops: false },
      'Surgery': { want: 1, hands: 0.85, stops: false },
      'Surgical procedures': { want: 1, hands: 0.85, stops: false },
      'Wound treatment': { want: 1, hands: 0.85, stops: false },
      'Wound closing': { want: 1, hands: 0.85, stops: false },
      'Basic wound care': { want: 1, hands: 0.85, stops: false },
    } },
    burial: { want: 1.6, hands: 0.8, stops: false, except: {
      'Grave maintenance': { want: 1, hands: 1, stops: false },
      'Guild plot': { want: 1, hands: 1, stops: false },
      'Lifting and ossuary': { want: 1, hands: 1, stops: false },
      'Perpetual plot': { want: 1, hands: 1, stops: false },
      'Plot brokerage': { want: 1, hands: 1, stops: false },
      'Grave marking': { want: 1, hands: 1, stops: false },
      'Memorial inscription': { want: 1, hands: 1, stops: false },
      'Funeral procession': { want: 0.5, hands: 1, stops: false },
    } },
    childcare: { want: 1.5, hands: 0.95, stops: false, except: {
      'Adoption placement': { want: 1, hands: 1, stops: false },
    } },
    guards: { want: 1.4, hands: 0.9, stops: false, except: {
      'Bodyguard service': { want: 1, hands: 1, stops: false },
    } },
    passage: { want: 0.65, hands: 1, stops: false, except: {
      'Pilotage': { want: 1, hands: 1, stops: false },
      'River piloting': { want: 1, hands: 1, stops: false },
    } },
    horses: { want: 1, hands: 1, stops: false, except: {
      'Horse hire': { want: 0.65, hands: 1, stops: false },
      'Horse change': { want: 0.65, hands: 1, stops: false },
    } },
    messages: { want: 1.4, hands: 0.9, stops: false, except: {
      'Parcel forwarding': { want: 1, hands: 1, stops: false },
      'Instant messaging': { want: 1.5, hands: 1, stops: false },
      'Magical courier': { want: 1.5, hands: 1, stops: false },
      'Long-distance messages': { want: 1.5, hands: 1, stops: false },
      'Bird message': { want: 1.5, hands: 1, stops: false },
      'Message receipt': { want: 0.65, hands: 1, stops: false },
    } },
    law: { want: 1.6, hands: 1, stops: false, except: {
      'Contract recording': { want: 1, hands: 1, stops: false },
      'Contract witnessing': { want: 1, hands: 1, stops: false },
      'Bail hearings': { want: 1, hands: 1, stops: false },
    } },
    day_labor: { want: 1, hands: 0.7, stops: false, except: {
      'Heavy labour': { want: 1, hands: 1, stops: false },
      'Heavy labor': { want: 1, hands: 1, stops: false },
      'Night work': { want: 1, hands: 1, stops: false },
      'Hazardous tasks': { want: 1, hands: 1, stops: false },
      'Hard labour contracts': { want: 1, hands: 1, stops: false },
      'Hired porters': { want: 1, hands: 1, stops: false },
      'Hiring day': { want: 1, hands: 1, stops: false },
    } },
    teaching: { want: 0.65, hands: 1, stops: false, except: {
      'Research': { want: 1, hands: 1, stops: false },
      'Research access': { want: 1, hands: 1, stops: false },
      'Research facilities': { want: 1, hands: 1, stops: false },
      'Library access': { want: 1, hands: 1, stops: false },
      'Magical research access': { want: 1, hands: 1, stops: false },
      'Arcane research': { want: 1, hands: 1, stops: false },
      'Spell research': { want: 1, hands: 1, stops: false },
      'Scholarly community': { want: 1, hands: 1, stops: false },
      'Historical research': { want: 1, hands: 1, stops: false },
      'Archival search': { want: 1, hands: 1, stops: false },
      'Expert consultation': { want: 1, hands: 1, stops: false },
      'Rare texts': { want: 1, hands: 1, stops: false },
      'Planar information': { want: 1, hands: 1, stops: false },
      'Draconic consultation': { want: 1, hands: 1, stops: false },
      'Apprenticeship': { want: 1, hands: 1, stops: false },
      'Apprenticeship programs': { want: 1, hands: 1, stops: false },
      'Apprenticeship and training': { want: 1, hands: 1, stops: false },
      'Apprenticeship placement': { want: 1, hands: 1, stops: false },
      'Metalworking training': { want: 1, hands: 1, stops: false },
      'Medical training': { want: 1, hands: 1, stops: false },
    } },
    shows: { want: 0.5, hands: 1, stops: false, except: {
      'Composition commission': { want: 1, hands: 1, stops: false },
      'Commissions': { want: 1, hands: 1, stops: false },
      'Patron sponsorship': { want: 1, hands: 1, stops: false },
      'Rehearsal space hire': { want: 1, hands: 1, stops: false },
      'Costume and prop hire': { want: 1, hands: 1, stops: false },
    } },
    games: { want: 0.5, hands: 1, stops: false },
    baths: { want: 0.5, hands: 1, stops: false },
    company: { want: 0.5, hands: 1, stops: false },
    safe_houses: { want: 1, hands: 1, stops: false, except: {
      'Safe passage': { want: 1.5, hands: 1, stops: false },
      'Discreet passage': { want: 1.5, hands: 1, stops: false },
    } },
    pilgrimage: { want: 0.5, hands: 1, stops: false, except: {
      'Silent retreat': { want: 1, hands: 1, stops: false },
    } },
  },
  monster_pressure: {
    escorts: { want: 2.4, hands: 0.8, stops: false, except: {
      'Convoy escort': { want: 1, hands: 1, stops: false },
    } },
    guards: { want: 1.6, hands: 0.8, stops: false, except: {
      'Bodyguard service': { want: 1.6, hands: 0.8, stops: false },
    } },
    fighters: { want: 1.6, hands: 0.8, stops: false, except: {
      'Recruitment screening': { want: 1, hands: 1, stops: false },
    } },
    monsters: { want: 2.4, hands: 1.2, stops: false },
    training: { want: 1.5, hands: 1, stops: false, except: {
      'Gladiator training': { want: 1, hands: 1, stops: false },
      'Training facility': { want: 1, hands: 1, stops: false },
    } },
    healing: { want: 1.25, hands: 1, stops: false, except: {
      'Resurrection services': { want: 1, hands: 1, stops: false },
      'Discreet services': { want: 1, hands: 1, stops: false },
      'Quarantine': { want: 1, hands: 1, stops: false },
      'Fever and illness': { want: 1, hands: 1, stops: false },
      'Remove minor disease': { want: 1, hands: 1, stops: false },
      'Purify food and water': { want: 1, hands: 1, stops: false },
      'Specialist physicians': { want: 1, hands: 1, stops: false },
    } },
    burial: { want: 1.25, hands: 1, stops: false, except: {
      'Grave maintenance': { want: 1, hands: 1, stops: false },
      'Guild plot': { want: 1, hands: 1, stops: false },
      'Lifting and ossuary': { want: 1, hands: 1, stops: false },
      'Perpetual plot': { want: 1, hands: 1, stops: false },
      'Plot brokerage': { want: 1, hands: 1, stops: false },
    } },
    wards: { want: 1.5, hands: 1, stops: false, except: {
      'Utility enchantments': { want: 1, hands: 1, stops: false },
    } },
    insurance: { want: 1.4, hands: 0.7, stops: false, except: {
      'Freight insurance': { want: 1, hands: 1, stops: false },
    } },
    freight: { want: 0.9, hands: 0.6, stops: false, except: {
      'Cargo loading and unloading': { want: 1, hands: 1, stops: false },
      'Cargo loading': { want: 1, hands: 1, stops: false },
      'Porterage': { want: 1, hands: 1, stops: false },
      'International shipping': { want: 1, hands: 1, stops: false },
      'Small cargo': { want: 1, hands: 1, stops: false },
      'Cargo freight': { want: 1.5, hands: 1, stops: false },
      'Cargo shipping': { want: 1.5, hands: 1, stops: false },
    } },
    messages: { want: 1, hands: 0.65, stops: false, except: {
      'Message receipt': { want: 1, hands: 1, stops: false },
      'Instant messaging': { want: 1.5, hands: 1, stops: false },
      'Magical courier': { want: 1.5, hands: 1, stops: false },
      'Long-distance messages': { want: 1.5, hands: 1, stops: false },
      'Bird message': { want: 1.5, hands: 1, stops: false },
    } },
    horses: { want: 1, hands: 0.7, stops: false },
    passage: { want: 1.5, hands: 1, stops: false, except: {
      'Ferry service': { want: 1, hands: 1, stops: false },
      'River crossing': { want: 1, hands: 1, stops: false },
      'Pilotage': { want: 1, hands: 1, stops: false },
      'River piloting': { want: 1, hands: 1, stops: false },
    } },
    magic_travel: { want: 1.5, hands: 1, stops: false, except: {
      'Portal access': { want: 1, hands: 1, stops: false },
      'Planar transit': { want: 1, hands: 1, stops: false },
    } },
    guides: { want: 1.5, hands: 1, stops: false, except: {
      'Commissioned maps': { want: 1, hands: 1, stops: false },
      'Map making': { want: 1, hands: 1, stops: false },
      'Copying and reproduction': { want: 1, hands: 1, stops: false },
      'Map archive access': { want: 1, hands: 1, stops: false },
      'Map reading': { want: 1, hands: 1, stops: false },
      'Sea charts': { want: 1, hands: 1, stops: false },
      'Survey expeditions': { want: 1, hands: 1, stops: false },
      'Dungeon maps': { want: 1, hands: 1, stops: false },
      'Hidden quarter access': { want: 1, hands: 1, stops: false },
      'Hunting guide hire': { want: 1.5, hands: 1, stops: false },
    } },
    smith_repairs: { want: 1.4, hands: 1, stops: false, except: {
      'Horseshoeing': { want: 1, hands: 1, stops: false },
      'Specialty repairs': { want: 1, hands: 1, stops: false },
    } },
    animals: { want: 1, hands: 1, stops: false, except: {
      'Livestock management': { want: 1.2, hands: 0.8, stops: false },
      'Animal training': { want: 1.4, hands: 1, stops: false },
    } },
    stabling: { want: 1, hands: 1, stops: false, except: {
      'Pasturage': { want: 0.65, hands: 1, stops: false },
    } },
    processing: { want: 1, hands: 1, stops: false, except: {
      'Grain milling (a day away)': { want: 0.9, hands: 0.6, stops: false },
    } },
    building: { want: 1.25, hands: 1, stops: false, except: {
      'Thatching': { want: 1, hands: 1, stops: false },
      'Roof inspection': { want: 1, hands: 1, stops: false },
    } },
    rooms: { want: 0.65, hands: 1, stops: false, except: {
      'Lodging (rooms to let)': { want: 1, hands: 1, stops: false },
    } },
    pilgrimage: { want: 0.65, hands: 1, stops: false, except: {
      'Silent retreat': { want: 1, hands: 1, stops: false },
    } },
    shows: { want: 0.65, hands: 1, stops: false, except: {
      'Composition commission': { want: 1, hands: 1, stops: false },
      'Commissions': { want: 1, hands: 1, stops: false },
      'Patron sponsorship': { want: 1, hands: 1, stops: false },
      'Rehearsal space hire': { want: 1, hands: 1, stops: false },
      'Costume and prop hire': { want: 1, hands: 1, stops: false },
      'Public games': { want: 1, hands: 1, stops: false },
      'Sporting events': { want: 1, hands: 1, stops: false },
    } },
  },
  politically_fractured: {
    guards: { want: 1.5, hands: 1, stops: false },
    fighters: { want: 1.4, hands: 1, stops: false, except: {
      'Recruitment screening': { want: 1, hands: 1, stops: false },
      'Bounty hunting': { want: 1, hands: 1, stops: false },
    } },
    secrets: { want: 1.7, hands: 0.85, stops: false, except: {
      'Road intelligence': { want: 1, hands: 1, stops: false },
      'Faction information': { want: 1, hands: 1, stops: false },
    } },
    messages: { want: 1.5, hands: 1, stops: false, except: {
      'Parcel forwarding': { want: 1, hands: 1, stops: false },
      'Magical courier': { want: 1, hands: 1, stops: false },
      'Message receipt': { want: 1, hands: 1, stops: false },
    } },
    secret_messages: { want: 1.6, hands: 1, stops: false },
    law: { want: 1.5, hands: 1, stops: false, except: {
      'Bail hearings': { want: 1, hands: 1, stops: false },
    } },
    mediation: { want: 1.6, hands: 0.8, stops: false, except: {
      'Criminal arbitration': { want: 1, hands: 1, stops: false },
      'Dispute resolution (criminal)': { want: 1, hands: 1, stops: false },
    } },
    permits: { want: 1.5, hands: 1, stops: false, except: {
      'Certification': { want: 1, hands: 1, stops: false },
      'Quality certification': { want: 1, hands: 1, stops: false },
      'Dispensations and annulments': { want: 1, hands: 1, stops: false },
      'Dispensations': { want: 1, hands: 1, stops: false },
      'Indulgences and dispensations': { want: 1, hands: 1, stops: false },
      'Visitor permits': { want: 1, hands: 1, stops: false },
      'Privateer licensing': { want: 1, hands: 1, stops: false },
      'Vessel clearance': { want: 1, hands: 1, stops: false },
      'Way-bill registration': { want: 1, hands: 1, stops: false },
      'Way-bill services': { want: 1, hands: 1, stops: false },
      'Customs brokerage': { want: 1, hands: 1, stops: false },
    } },
    scribes: { want: 1.25, hands: 1, stops: false, except: {
      'Copying services': { want: 1, hands: 1, stops: false },
      'Copyist services': { want: 1, hands: 1, stops: false },
      'Copying': { want: 1, hands: 1, stops: false },
      'Advanced scribing': { want: 1, hands: 1, stops: false },
    } },
    trading: { want: 1, hands: 1, stops: false, except: {
      'Trade facilitation': { want: 1.4, hands: 1, stops: false },
      'Trade brokerage': { want: 1.4, hands: 1, stops: false },
      'Merchant networking': { want: 1.4, hands: 1, stops: false },
    } },
    printing: { want: 1.5, hands: 1, stops: false, except: {
      'Publishing': { want: 1, hands: 1, stops: false },
      'Book reproduction': { want: 1, hands: 1, stops: false },
    } },
    loans: { want: 1.2, hands: 0.8, stops: false, except: {
      'Grain loans': { want: 1, hands: 1, stops: false },
      'Loans': { at: { 'Gambling den': { want: 1, hands: 1, stops: false } } },
    } },
    company: { want: 1, hands: 1, stops: false, except: {
      'Neutral meeting space': { want: 1.5, hands: 1, stops: false },
      'Private rooms': { want: 1.5, hands: 1, stops: false },
    } },
    rackets: { want: 1, hands: 1, stops: false, except: {
      'Muscle for hire': { want: 1.5, hands: 1, stops: false },
      'Hired muscle': { want: 1.5, hands: 1, stops: false },
    } },
    building: { want: 0.65, hands: 1, stops: false, except: {
      'Simple construction': { want: 1, hands: 1, stops: false },
      'Thatching': { want: 1, hands: 1, stops: false },
      'Roof inspection': { want: 1, hands: 1, stops: false },
    } },
  },
  succession_void: {
    guards: { want: 1.5, hands: 0.75, stops: false },
    fighters: { want: 1.6, hands: 0.8, stops: false, except: {
      'Bounty hunting': { want: 1, hands: 1, stops: false },
      'Recruitment screening': { want: 1, hands: 1, stops: false },
    } },
    law: { want: 1.5, hands: 1, stops: false, except: {
      'Contract recording': { want: 1, hands: 1, stops: false },
      'Contract witnessing': { want: 1, hands: 1, stops: false },
      'Bail hearings': { want: 1, hands: 1, stops: false },
    } },
    scribes: { want: 1.4, hands: 1, stops: false, except: {
      'Letter writing': { want: 1, hands: 1, stops: false },
      'Letter drafting': { want: 1, hands: 1, stops: false },
      'Document reading': { want: 1, hands: 1, stops: false },
    } },
    messages: { want: 1.4, hands: 1, stops: false, except: {
      'Parcel forwarding': { want: 1, hands: 1, stops: false },
      'Magical courier': { want: 1, hands: 1, stops: false },
      'Message receipt': { want: 1, hands: 1, stops: false },
    } },
    secret_messages: { want: 1.5, hands: 1, stops: false },
    secrets: { want: 1.7, hands: 0.85, stops: false, except: {
      'Road intelligence': { want: 1, hands: 1, stops: false },
      'Faction information': { want: 1, hands: 1, stops: false },
    } },
    seers: { want: 1.5, hands: 1, stops: false, except: {
      'Weather reading': { want: 1, hands: 1, stops: false },
      'Weather forecasting': { want: 1, hands: 1, stops: false },
      'Weather and wind consulting': { want: 1, hands: 1, stops: false },
      'Lucky charms': { want: 1, hands: 1, stops: false },
    } },
    mediation: { want: 1.5, hands: 1, stops: false, except: {
      'Criminal arbitration': { want: 1, hands: 1, stops: false },
      'Dispute resolution (criminal)': { want: 1, hands: 1, stops: false },
      'Nature arbitration': { want: 1, hands: 1, stops: false },
    } },
    permits: { want: 1, hands: 0.7, stops: false, except: {
      'Certification': { want: 1, hands: 1, stops: false },
      'Quality certification': { want: 1, hands: 1, stops: false },
      'Dispensations and annulments': { want: 1, hands: 1, stops: false },
      'Dispensations': { want: 1, hands: 1, stops: false },
      'Indulgences and dispensations': { want: 1, hands: 1, stops: false },
      'Visitor permits': { want: 1, hands: 1, stops: false },
      'Privateer licensing': { want: 1, hands: 1, stops: false },
      'Vessel clearance': { want: 1, hands: 1, stops: false },
      'Way-bill registration': { want: 1, hands: 1, stops: false },
      'Way-bill services': { want: 1, hands: 1, stops: false },
      'Customs brokerage': { want: 1, hands: 1, stops: false },
    } },
    keeping: { want: 1.4, hands: 1, stops: false },
    loans: { want: 1.3, hands: 0.85, stops: false, except: {
      'Grain loans': { want: 1, hands: 1, stops: false },
      'Loans': { at: { 'Gambling den': { want: 1, hands: 1, stops: false } } },
    } },
    credit_letters: { want: 0.65, hands: 1, stops: false, except: {
      'Letters of credit': { want: 1, hands: 1, stops: false },
      'Credit letters': { want: 1, hands: 1, stops: false },
    } },
    trading: { want: 1, hands: 1, stops: false, except: {
      'Trade facilitation': { want: 0.65, hands: 1, stops: false },
      'Trade brokerage': { want: 0.65, hands: 1, stops: false },
      'Merchant networking': { want: 0.65, hands: 1, stops: false },
      'Major contracts': { want: 0.65, hands: 1, stops: false },
      'Joint ventures': { want: 0.65, hands: 1, stops: false },
    } },
    rooms: { want: 1.25, hands: 1, stops: false },
    company: { want: 1, hands: 1, stops: false, except: {
      'Neutral meeting space': { want: 1.5, hands: 1, stops: false },
      'Private rooms': { want: 1.5, hands: 1, stops: false },
    } },
    teaching: { want: 1, hands: 1, stops: false, except: {
      'Historical research': { want: 1.5, hands: 1, stops: false },
      'Archival search': { want: 1.5, hands: 1, stops: false },
    } },
    printing: { want: 1.4, hands: 1, stops: false, except: {
      'Publishing': { want: 1, hands: 1, stops: false },
      'Book reproduction': { want: 1, hands: 1, stops: false },
    } },
    killers: { want: 1.5, hands: 1, stops: false, except: {
      'Ransom facilitation': { want: 1, hands: 1, stops: false },
    } },
    building: { want: 0.65, hands: 1, stops: false, except: {
      'Simple construction': { want: 1, hands: 1, stops: false },
      'Thatching': { want: 1, hands: 1, stops: false },
      'Roof inspection': { want: 1, hands: 1, stops: false },
    } },
  },
  insurgency: {
    secrets: { want: 2.1, hands: 0.9, stops: false, except: {
      'Road intelligence': { want: 1, hands: 1, stops: false },
      'Faction information': { want: 1, hands: 1, stops: false },
      'Intelligence': { want: 1, hands: 1, stops: false },
    } },
    guards: { want: 1.8, hands: 0.9, stops: false },
    escorts: { want: 1.4, hands: 1, stops: false, except: {
      'Convoy escort': { want: 1, hands: 1, stops: false },
    } },
    fighters: { want: 1.6, hands: 0.8, stops: false, except: {
      'Recruitment screening': { want: 1, hands: 1, stops: false },
    } },
    healing: { want: 1.25, hands: 1, stops: false, except: {
      'Resurrection services': { want: 1, hands: 1, stops: false },
      'Specialist physicians': { want: 1, hands: 1, stops: false },
      'Quarantine': { want: 1, hands: 1, stops: false },
      'Fever and illness': { want: 1, hands: 1, stops: false },
      'Remove minor disease': { want: 1, hands: 1, stops: false },
      'Purify food and water': { want: 1, hands: 1, stops: false },
    } },
    safe_houses: { want: 2, hands: 1, stops: false, except: {
      'Safe house': { at: { 'Bandit affiliate': { want: 1, hands: 1, stops: false }, 'Smuggling waypoint': { want: 1, hands: 1, stops: false }, "Thieves' guild (powerful)": { want: 1, hands: 1, stops: false }, "Thieves' guild chapter": { want: 1, hands: 1, stops: false } } },
      'Safe houses': { at: { 'Kidnapping ring': { want: 1, hands: 1, stops: false } } },
    } },
    forged_papers: { want: 1.8, hands: 0.9, stops: false, except: {
      'Legitimate cover documents': { want: 1, hands: 1, stops: false },
    } },
    secret_messages: { want: 2, hands: 1, stops: false },
    messages: { want: 1, hands: 1, stops: false, except: {
      'Bird message': { want: 1.6, hands: 1, stops: false },
    } },
    smuggling: { want: 1.5, hands: 1, stops: false, except: {
      'Untaxed goods import': { want: 1, hands: 1, stops: false },
      'Untaxed storage': { want: 1, hands: 1, stops: false },
      'Customs bypass': { want: 1, hands: 1, stops: false },
      'Gray market goods': { want: 1, hands: 1, stops: false },
    } },
    permits: { want: 1, hands: 1, stops: false, except: {
      'Permit applications': { want: 0.9, hands: 0.6, stops: false },
      'Trade licensing': { want: 0.9, hands: 0.6, stops: false },
      'Civic licensing': { want: 0.9, hands: 0.6, stops: false },
      'Licensing and charters': { want: 0.9, hands: 0.6, stops: false },
      'Market charter and tolls': { want: 0.9, hands: 0.6, stops: false },
    } },
    rackets: { want: 1, hands: 1, stops: false, except: {
      'Muscle for hire': { want: 1.5, hands: 1, stops: false },
      'Hired muscle': { want: 1.5, hands: 1, stops: false },
      'Intimidation only': { want: 1.5, hands: 1, stops: false },
    } },
    smith_repairs: { want: 1.4, hands: 1, stops: false, except: {
      'Horseshoeing': { want: 1, hands: 1, stops: false },
      'Specialty repairs': { want: 1, hands: 1, stops: false },
    } },
    printing: { want: 1.5, hands: 1, stops: false, except: {
      'Publishing': { want: 1, hands: 1, stops: false },
      'Book reproduction': { want: 1, hands: 1, stops: false },
    } },
    killers: { want: 1.5, hands: 1, stops: false, except: {
      'Ransom facilitation': { want: 1, hands: 1, stops: false },
    } },
    rooms: { want: 0.65, hands: 1, stops: false },
    shows: { want: 0.65, hands: 1, stops: false, except: {
      'Composition commission': { want: 1, hands: 1, stops: false },
      'Commissions': { want: 1, hands: 1, stops: false },
      'Patron sponsorship': { want: 1, hands: 1, stops: false },
      'Rehearsal space hire': { want: 1, hands: 1, stops: false },
      'Costume and prop hire': { want: 1, hands: 1, stops: false },
    } },
    building: { want: 0.65, hands: 1, stops: false, except: {
      'Simple construction': { want: 1, hands: 1, stops: false },
      'Thatching': { want: 1, hands: 1, stops: false },
      'Roof inspection': { want: 1, hands: 1, stops: false },
    } },
  },
  slave_revolt: {
    day_labor: { want: 1.6, hands: 0.8, stops: false, except: {
      'Hired porters': { want: 1, hands: 1, stops: false },
      'Heavy labour': { want: 1.6, hands: 1, stops: false },
      'Heavy labor': { want: 1.6, hands: 1, stops: false },
      'Night work': { want: 1.6, hands: 1, stops: false },
      'Hazardous tasks': { want: 1.6, hands: 1, stops: false },
      'Hard labour contracts': { want: 1.6, hands: 1, stops: false },
    } },
    skilled_hire: { want: 1, hands: 1, stops: false, except: {
      'Domestic staff': { want: 1.5, hands: 1, stops: false },
    } },
    guards: { want: 1.8, hands: 0.8, stops: false, except: {
      'Guard duty': { want: 1.8, hands: 1, stops: false },
    } },
    fighters: { want: 1.5, hands: 0.8, stops: false, except: {
      'Recruitment screening': { want: 1, hands: 1, stops: false },
      'Bounty hunting': { want: 2, hands: 1, stops: false },
    } },
    rackets: { want: 1, hands: 1, stops: false, except: {
      'Muscle for hire': { want: 1.5, hands: 0.8, stops: false },
      'Hired muscle': { want: 1.5, hands: 0.8, stops: false },
    } },
    escorts: { want: 1.3, hands: 0.8, stops: false, except: {
      'Convoy escort': { want: 1, hands: 1, stops: false },
    } },
    healing: { want: 1.5, hands: 1, stops: false, except: {
      'Resurrection services': { want: 1, hands: 1, stops: false },
      'Discreet services': { want: 1, hands: 1, stops: false },
      'Quarantine': { want: 1, hands: 1, stops: false },
      'Fever and illness': { want: 1, hands: 1, stops: false },
      'Remove minor disease': { want: 1, hands: 1, stops: false },
      'Purify food and water': { want: 1, hands: 1, stops: false },
      'Specialist care': { want: 1, hands: 1, stops: false },
      'Specialist physicians': { want: 1, hands: 1, stops: false },
      'Consultation': { want: 1, hands: 1, stops: false },
      'Medical consultation': { want: 1, hands: 1, stops: false },
    } },
    burial: { want: 1.5, hands: 1, stops: false, except: {
      'Grave maintenance': { want: 1, hands: 1, stops: false },
      'Guild plot': { want: 1, hands: 1, stops: false },
      'Lifting and ossuary': { want: 1, hands: 1, stops: false },
      'Perpetual plot': { want: 1, hands: 1, stops: false },
      'Plot brokerage': { want: 1, hands: 1, stops: false },
      'Memorial inscription': { want: 1, hands: 1, stops: false },
      'Grave marking': { want: 1, hands: 1, stops: false },
      'Funeral procession': { want: 1, hands: 1, stops: false },
    } },
    passage: { want: 1.4, hands: 1, stops: false, except: {
      'Pilotage': { want: 1, hands: 1, stops: false },
      'River piloting': { want: 1, hands: 1, stops: false },
    } },
    safe_houses: { want: 2, hands: 1, stops: false, except: {
      'Safe house': { at: { 'Bandit affiliate': { want: 1, hands: 1, stops: false }, 'Smuggling waypoint': { want: 1, hands: 1, stops: false }, "Thieves' guild (powerful)": { want: 1, hands: 1, stops: false }, "Thieves' guild chapter": { want: 1, hands: 1, stops: false } } },
      'Safe houses': { at: { 'Kidnapping ring': { want: 1, hands: 1, stops: false } } },
      'Safe passage': { want: 2, hands: 1, stops: false },
      'Discreet passage': { want: 2, hands: 1, stops: false },
    } },
    forged_papers: { want: 2, hands: 1, stops: false, except: {
      'Legitimate cover documents': { want: 1, hands: 1, stops: false },
    } },
    smuggling: { want: 1.5, hands: 1, stops: false, except: {
      'Untaxed goods import': { want: 1, hands: 1, stops: false },
      'Untaxed storage': { want: 1, hands: 1, stops: false },
      'Customs bypass': { want: 1, hands: 1, stops: false },
      'Gray market goods': { want: 1, hands: 1, stops: false },
    } },
    secrets: { want: 1.6, hands: 1, stops: false, except: {
      'Road intelligence': { want: 1, hands: 1, stops: false },
      'Manufactured claim': { want: 1, hands: 1, stops: false },
      'Faction information': { want: 1, hands: 1, stops: false },
    } },
    rooms: { want: 0.65, hands: 1, stops: false },
    shows: { want: 0.65, hands: 1, stops: false, except: {
      'Composition commission': { want: 1, hands: 1, stops: false },
      'Commissions': { want: 1, hands: 1, stops: false },
      'Patron sponsorship': { want: 1, hands: 1, stops: false },
      'Rehearsal space hire': { want: 1, hands: 1, stops: false },
      'Costume and prop hire': { want: 1, hands: 1, stops: false },
    } },
    pilgrimage: { want: 0.65, hands: 1, stops: false, except: {
      'Silent retreat': { want: 1, hands: 1, stops: false },
    } },
    slave_trade: { want: 1, hands: 1, stops: true, except: {
      'Registry': { want: 1, hands: 1, stops: false },
      'Transport routes': { want: 1, hands: 1, stops: false },
    } },
  },
  religious_conversion: {
    law: { want: 1.6, hands: 1, stops: false, except: {
      'Bail hearings': { want: 1, hands: 1, stops: false },
    } },
    scribes: { want: 1.4, hands: 0.9, stops: false, except: {
      'Letter writing': { want: 1, hands: 1, stops: false },
      'Letter drafting': { want: 1, hands: 1, stops: false },
      'Document reading': { want: 1, hands: 1, stops: false },
    } },
    printing: { want: 1.6, hands: 1, stops: false, except: {
      'Publishing': { want: 1, hands: 1, stops: false },
      'Custom printing': { want: 1, hands: 1, stops: false },
    } },
    teaching: { want: 1.5, hands: 1, stops: false, except: {
      'Research': { want: 1, hands: 1, stops: false },
      'Research access': { want: 1, hands: 1, stops: false },
      'Research facilities': { want: 1, hands: 1, stops: false },
      'Library access': { want: 1, hands: 1, stops: false },
      'Magical research access': { want: 1, hands: 1, stops: false },
      'Arcane research': { want: 1, hands: 1, stops: false },
      'Spell research': { want: 1, hands: 1, stops: false },
      'Scholarly community': { want: 1, hands: 1, stops: false },
      'Historical research': { want: 1, hands: 1, stops: false },
      'Archival search': { want: 1, hands: 1, stops: false },
      'Expert consultation': { want: 1, hands: 1, stops: false },
      'Rare texts': { want: 1, hands: 1, stops: false },
      'Planar information': { want: 1, hands: 1, stops: false },
      'Draconic consultation': { want: 1, hands: 1, stops: false },
      'Apprenticeship': { want: 1, hands: 1, stops: false },
      'Apprenticeship programs': { want: 1, hands: 1, stops: false },
      'Apprenticeship and training': { want: 1, hands: 1, stops: false },
      'Apprenticeship placement': { want: 1, hands: 1, stops: false },
      'Metalworking training': { want: 1, hands: 1, stops: false },
      'Medical training': { want: 1, hands: 1, stops: false },
      'Musical training': { want: 1, hands: 1, stops: false },
      'Music lessons': { want: 1, hands: 1, stops: false },
      'Legal education': { want: 1, hands: 1, stops: false },
      'Magical training': { want: 1, hands: 1, stops: false },
      'Arcane instruction': { want: 1, hands: 1, stops: false },
      'Arcane training': { want: 1, hands: 1, stops: false },
      'Advanced education': { want: 1, hands: 1, stops: false },
    } },
    mediation: { want: 1.5, hands: 1, stops: false, except: {
      'Criminal arbitration': { want: 1, hands: 1, stops: false },
      'Dispute resolution (criminal)': { want: 1, hands: 1, stops: false },
      'Nature arbitration': { want: 1, hands: 1, stops: false },
    } },
    secrets: { want: 1.4, hands: 1, stops: false, except: {
      'Road intelligence': { want: 1, hands: 1, stops: false },
      'Faction information': { want: 1, hands: 1, stops: false },
      'Watch movements': { want: 1, hands: 1, stops: false },
    } },
    forged_papers: { want: 1.5, hands: 1, stops: false, except: {
      'Forged travel papers': { want: 1, hands: 1, stops: false },
      'Legitimate cover documents': { want: 1, hands: 1, stops: false },
    } },
    safe_houses: { want: 1.4, hands: 1, stops: false, except: {
      'Safe house': { at: { 'Bandit affiliate': { want: 1, hands: 1, stops: false }, 'Smuggling waypoint': { want: 1, hands: 1, stops: false }, "Thieves' guild (powerful)": { want: 1, hands: 1, stops: false }, "Thieves' guild chapter": { want: 1, hands: 1, stops: false } } },
      'Safe houses': { at: { 'Kidnapping ring': { want: 1, hands: 1, stops: false } } },
    } },
    guards: { want: 1.25, hands: 1, stops: false },
    burial: { want: 1.25, hands: 1, stops: false, except: {
      'Grave maintenance': { want: 1, hands: 1, stops: false },
      'Guild plot': { want: 1, hands: 1, stops: false },
      'Lifting and ossuary': { want: 1, hands: 1, stops: false },
      'Perpetual plot': { want: 1, hands: 1, stops: false },
      'Plot brokerage': { want: 1, hands: 1, stops: false },
      'Funeral procession': { want: 1, hands: 1, stops: false },
      'Memorial inscription': { want: 1, hands: 1, stops: false },
      'Grave marking': { want: 1, hands: 1, stops: false },
    } },
    building: { want: 1.4, hands: 1, stops: false, except: {
      'Simple construction': { want: 1, hands: 1, stops: false },
      'Thatching': { want: 1, hands: 1, stops: false },
      'Roof inspection': { want: 1, hands: 1, stops: false },
    } },
    trading: { want: 1, hands: 1, stops: false, except: {
      'Trade facilitation': { want: 1.4, hands: 1, stops: false },
      'Trade brokerage': { want: 1.4, hands: 1, stops: false },
      'Merchant networking': { want: 1.4, hands: 1, stops: false },
    } },
    shows: { want: 1, hands: 1, stops: false, except: {
      'Music and entertainment': { want: 1.4, hands: 1, stops: false },
      'Public performance': { want: 1.4, hands: 1, stops: false },
      'Festival coordination': { want: 1.4, hands: 1, stops: false },
      'Entertainment': { at: { 'Annual fair': { want: 1.4, hands: 1, stops: false } } },
    } },
    permits: { want: 1, hands: 1, stops: false, except: {
      'Dispensations and annulments': { want: 1.5, hands: 1, stops: false },
      'Dispensations': { want: 1.5, hands: 1, stops: false },
    } },
    pilgrimage: { want: 0.65, hands: 1, stops: false, except: {
      'Silent retreat': { want: 1, hands: 1, stops: false },
    } },
  },
  recently_betrayed: {
    law: { want: 1.8, hands: 1, stops: false, except: {
      'Bail hearings': { want: 1, hands: 1, stops: false },
    } },
    secrets: { want: 1.8, hands: 0.9, stops: false, except: {
      'Road intelligence': { want: 1, hands: 1, stops: false },
      'Faction information': { want: 1, hands: 1, stops: false },
      'Watch movements': { want: 1, hands: 1, stops: false },
      'Manufactured claim': { want: 1, hands: 1, stops: false },
      'Infiltration': { want: 1, hands: 1, stops: false },
      'Intelligence': { want: 1, hands: 1, stops: false },
      'Name check': { want: 2.2, hands: 1, stops: false },
    } },
    guards: { want: 1.5, hands: 1, stops: false, except: {
      'Bodyguard service': { want: 1.8, hands: 1, stops: false },
    } },
    keeping: { want: 1.5, hands: 1, stops: false, except: {
      'Deposit accounts': { want: 1, hands: 1, stops: false },
    } },
    smith_repairs: { want: 1.4, hands: 1, stops: false, except: {
      'Armour repair': { want: 1, hands: 1, stops: false },
      'Bow maintenance': { want: 1, hands: 1, stops: false },
      'Horseshoeing': { want: 1, hands: 1, stops: false },
      'Specialty repairs': { want: 1, hands: 1, stops: false },
    } },
    made_to_order: { want: 1, hands: 1, stops: false, except: {
      'Commission work': { want: 1.6, hands: 1, stops: false },
    } },
    secret_messages: { want: 1.8, hands: 1, stops: false },
    messages: { want: 1, hands: 1, stops: false, except: {
      'Bird message': { want: 1.6, hands: 1, stops: false },
    } },
    loans: { want: 1, hands: 0.7, stops: false, except: {
      'Grain loans': { want: 1, hands: 1, stops: false },
      'Loans': { at: { 'Gambling den': { want: 1, hands: 1, stops: false } } },
    } },
    trading: { want: 1, hands: 1, stops: false, except: {
      'Trade facilitation': { want: 0.65, hands: 1, stops: false },
      'Trade brokerage': { want: 0.65, hands: 1, stops: false },
      'Merchant networking': { want: 0.65, hands: 1, stops: false },
      'Joint ventures': { want: 0.65, hands: 1, stops: false },
    } },
    credit_letters: { want: 1, hands: 1, stops: false, except: {
      'Investment pooling': { want: 0.65, hands: 1, stops: false },
      'Investment brokering': { want: 0.65, hands: 1, stops: false },
      'Investment': { want: 0.65, hands: 1, stops: false },
    } },
    news: { want: 1, hands: 1, stops: false, except: {
      'Traveller vouching': { want: 1.6, hands: 1, stops: false },
      'Road register': { want: 1.6, hands: 1, stops: false },
    } },
    seers: { want: 1.5, hands: 1, stops: false, except: {
      'Weather reading': { want: 1, hands: 1, stops: false },
      'Weather forecasting': { want: 1, hands: 1, stops: false },
      'Weather and wind consulting': { want: 1, hands: 1, stops: false },
      'Lucky charms': { want: 1, hands: 1, stops: false },
    } },
    scribes: { want: 1, hands: 1, stops: false, except: {
      'Document writing': { want: 1.5, hands: 1, stops: false },
    } },
    minds: { want: 1.6, hands: 1, stops: false, except: {
      'Lucid dream experiences': { want: 1, hands: 1, stops: false },
      'Dream walking': { want: 1, hands: 1, stops: false },
      'Nightmare removal': { want: 1, hands: 1, stops: false },
    } },
    mediation: { want: 1.4, hands: 1, stops: false, except: {
      'Criminal arbitration': { want: 1, hands: 1, stops: false },
      'Dispute resolution (criminal)': { want: 1, hands: 1, stops: false },
      'Nature arbitration': { want: 1, hands: 1, stops: false },
    } },
    rooms: { want: 0.65, hands: 1, stops: false },
  },
  infiltrated: {
  },
  occupied: {
    rooms: { want: 1.2, hands: 0.75, stops: false },
    meals: { want: 1.4, hands: 1, stops: false },
    games: { want: 1.25, hands: 1, stops: false },
    company: { want: 1.25, hands: 1, stops: false, except: {
      'Private rooms': { want: 1, hands: 1, stops: false },
      'Neutral meeting space': { want: 1, hands: 1, stops: false },
    } },
    interpreters: { want: 2, hands: 1, stops: false },
    permits: { want: 1.5, hands: 0.7, stops: false, except: {
      'Certification': { want: 1, hands: 1, stops: false },
      'Quality certification': { want: 1, hands: 1, stops: false },
      'Dispensations and annulments': { want: 1, hands: 1, stops: false },
      'Dispensations': { want: 1, hands: 1, stops: false },
      'Indulgences and dispensations': { want: 1, hands: 1, stops: false },
      'Privateer licensing': { want: 1, hands: 1, stops: true },
    } },
    freight: { want: 1, hands: 0.7, stops: false, except: {
      'Porterage': { want: 1, hands: 1, stops: false },
      'Cargo shipping': { want: 1, hands: 1, stops: false },
      'Cargo loading': { want: 1, hands: 1, stops: false },
      'Cargo loading and unloading': { want: 1, hands: 1, stops: false },
    } },
    smuggling: { want: 1.6, hands: 0.8, stops: false },
    safe_houses: { want: 1.8, hands: 0.8, stops: false, except: {
      'Safe house': { at: { 'Bandit affiliate': { want: 1, hands: 1, stops: false }, 'Smuggling waypoint': { want: 1, hands: 1, stops: false }, "Thieves' guild (powerful)": { want: 1, hands: 1, stops: false }, "Thieves' guild chapter": { want: 1, hands: 1, stops: false } } },
      'Safe houses': { at: { 'Kidnapping ring': { want: 1, hands: 1, stops: false } } },
    } },
    forged_papers: { want: 2, hands: 0.8, stops: false, except: {
      'Legitimate cover documents': { want: 1, hands: 1, stops: false },
    } },
    guards: { want: 1.1, hands: 0.7, stops: false, except: {
      'Guard duty': { want: 1, hands: 1, stops: false },
      'Guard hire': { want: 1, hands: 1, stops: true },
      'Night watch hire': { want: 1, hands: 1, stops: true },
    } },
    escorts: { want: 1.1, hands: 0.7, stops: false, except: {
      'Escort service': { want: 1, hands: 1, stops: false },
      'Military escort': { want: 1, hands: 1, stops: false },
      'Convoy escort': { want: 1, hands: 1, stops: true },
    } },
    secrets: { want: 1.5, hands: 1, stops: false, except: {
      'Manufactured claim': { want: 1, hands: 1, stops: false },
      'Road intelligence': { want: 1, hands: 1, stops: false },
    } },
    secret_messages: { want: 1.6, hands: 1, stops: false },
    mediation: { want: 1.4, hands: 1, stops: false, except: {
      'Criminal arbitration': { want: 1, hands: 1, stops: false },
      'Dispute resolution (criminal)': { want: 1, hands: 1, stops: false },
      'Nature arbitration': { want: 1, hands: 1, stops: false },
    } },
    shows: { want: 0.65, hands: 1, stops: false, except: {
      'Composition commission': { want: 1, hands: 1, stops: false },
      'Commissions': { want: 1, hands: 1, stops: false },
      'Patron sponsorship': { want: 1, hands: 1, stops: false },
      'Rehearsal space hire': { want: 1, hands: 1, stops: false },
      'Costume and prop hire': { want: 1, hands: 1, stops: false },
    } },
    training: { want: 1, hands: 1, stops: true, except: {
      'Gladiator training': { want: 1, hands: 1, stops: false },
      'Training facility': { want: 1, hands: 1, stops: false },
      'Training': { want: 1, hands: 1, stops: false },
    } },
    fighters: { want: 1, hands: 1, stops: true, except: {
      'Bounty hunting': { want: 1, hands: 1, stops: false },
      'Recruitment screening': { want: 1, hands: 1, stops: false },
    } },
  },
  wartime: {
    guards: { want: 1.4, hands: 0.7, stops: false, except: {
      'Guard duty': { want: 1.4, hands: 1, stops: false },
    } },
    escorts: { want: 1.3, hands: 0.6, stops: false },
    fighters: { want: 1.7, hands: 0.75, stops: false, except: {
      'Recruitment screening': { want: 1, hands: 1, stops: false },
    } },
    training: { want: 1.3, hands: 0.8, stops: false, except: {
      'Gladiator training': { want: 1, hands: 1, stops: false },
      'Training facility': { want: 1, hands: 1, stops: false },
      'Training': { want: 1, hands: 1, stops: false },
    } },
    healing: { want: 1.15, hands: 0.75, stops: false, except: {
      'Resurrection services': { want: 1, hands: 1, stops: false },
      'Discreet services': { want: 1, hands: 1, stops: false },
      'Quarantine': { want: 1, hands: 1, stops: false },
      'Basic wound care': { want: 1, hands: 1, stops: false },
      'Purify food and water': { want: 1, hands: 1, stops: false },
    } },
    burial: { want: 1.15, hands: 0.8, stops: false, except: {
      'Grave maintenance': { want: 1, hands: 1, stops: false },
      'Guild plot': { want: 1, hands: 1, stops: false },
      'Lifting and ossuary': { want: 1, hands: 1, stops: false },
      'Perpetual plot': { want: 1, hands: 1, stops: false },
      'Plot brokerage': { want: 1, hands: 1, stops: false },
      'Grave marking': { want: 1, hands: 1, stops: false },
      'Funeral procession': { want: 1, hands: 1, stops: false },
      'Memorial inscription': { want: 1.5, hands: 1, stops: false },
    } },
    smith_repairs: { want: 1.5, hands: 0.8, stops: false, except: {
      'Specialty repairs': { want: 1, hands: 1, stops: false },
    } },
    made_to_order: { want: 1, hands: 1, stops: false, except: {
      'Wagon and cart work': { want: 1.5, hands: 0.8, stops: false },
      'Precision metalwork': { want: 1, hands: 0.7, stops: false },
      'Commission work': { want: 1, hands: 0.7, stops: false },
    } },
    freight: { want: 1, hands: 0.65, stops: false, except: {
      'International shipping': { want: 1, hands: 1, stops: false },
      'Cargo shipping': { want: 1, hands: 1, stops: false },
      'Cargo freight': { want: 1, hands: 1, stops: false },
      'Small cargo': { want: 1, hands: 1, stops: false },
      'Cargo loading': { want: 1, hands: 1, stops: false },
      'Porterage': { want: 1, hands: 0.65, stops: false },
      'Cargo loading and unloading': { want: 1, hands: 0.65, stops: false },
      'Driver hire': { want: 1, hands: 0.65, stops: false },
    } },
    processing: { want: 1, hands: 1, stops: false, except: {
      'Grain milling (a day away)': { want: 1, hands: 0.65, stops: false },
    } },
    horses: { want: 1.2, hands: 0.6, stops: false },
    messages: { want: 1.5, hands: 0.8, stops: false, except: {
      'Message receipt': { want: 1, hands: 1, stops: false },
      'Parcel forwarding': { want: 1, hands: 0.7, stops: false },
      'Emergency dispatch': { want: 1, hands: 0.7, stops: false },
      'Instant messaging': { want: 1.5, hands: 1, stops: false },
      'Magical courier': { want: 1.5, hands: 1, stops: false },
      'Long-distance messages': { want: 1.5, hands: 1, stops: false },
      'Bird message': { want: 1.5, hands: 1, stops: false },
    } },
    scribes: { want: 1.4, hands: 1, stops: false, except: {
      'Copying services': { want: 1, hands: 1, stops: false },
      'Copyist services': { want: 1, hands: 1, stops: false },
      'Copying': { want: 1, hands: 1, stops: false },
      'Advanced scribing': { want: 1, hands: 1, stops: false },
    } },
    news: { want: 1.4, hands: 1, stops: false, except: {
      'Commercial announcements': { want: 1, hands: 1, stops: false },
      'Archive consultation': { want: 1, hands: 1, stops: false },
      'Market intelligence': { want: 1, hands: 1, stops: false },
    } },
    day_labor: { want: 1, hands: 0.65, stops: false, except: {
      'Heavy labour': { want: 1, hands: 1, stops: false },
      'Heavy labor': { want: 1, hands: 1, stops: false },
      'Night work': { want: 1, hands: 1, stops: false },
      'Hazardous tasks': { want: 1, hands: 1, stops: false },
      'Hard labour contracts': { want: 1, hands: 1, stops: false },
      'Hired porters': { want: 1, hands: 1, stops: false },
      'Seasonal workers': { want: 1.2, hands: 0.65, stops: false },
    } },
    skilled_hire: { want: 1, hands: 0.7, stops: false, except: {
      'Domestic staff': { want: 1, hands: 1, stops: false },
    } },
    law: { want: 1.4, hands: 1, stops: false, except: {
      'Contract recording': { want: 1, hands: 1, stops: false },
      'Contract witnessing': { want: 1, hands: 1, stops: false },
      'Bail hearings': { want: 1, hands: 1, stops: false },
    } },
    loans: { want: 1.4, hands: 0.75, stops: false, except: {
      'Grain loans': { want: 1, hands: 1, stops: false },
      'Loans': { at: { 'Gambling den': { want: 1, hands: 1, stops: false } } },
    } },
    insurance: { want: 1.3, hands: 0.6, stops: false },
    smuggling: { want: 1.4, hands: 0.9, stops: false },
    politics: { want: 1, hands: 1, stops: false, except: {
      'Political lobbying': { want: 1.4, hands: 1, stops: false },
      'Political influence': { want: 1.4, hands: 1, stops: false },
      'Court access': { want: 1.4, hands: 1, stops: false },
    } },
    seers: { want: 1.4, hands: 1, stops: false, except: {
      'Weather reading': { want: 1, hands: 1, stops: false },
      'Weather forecasting': { want: 1, hands: 1, stops: false },
      'Weather and wind consulting': { want: 1, hands: 1, stops: false },
      'Lucky charms': { want: 1, hands: 1, stops: false },
    } },
    wards: { want: 1.4, hands: 1, stops: false, except: {
      'Utility enchantments': { want: 1, hands: 1, stops: false },
    } },
    animals: { want: 1, hands: 1, stops: false, except: {
      'Animal training': { want: 1.5, hands: 1, stops: false },
    } },
    permits: { want: 1, hands: 1, stops: false, except: {
      'Privateer licensing': { want: 2, hands: 1, stops: false },
    } },
    safe_houses: { want: 1.5, hands: 1, stops: false, except: {
      'Safe house': { at: { 'Bandit affiliate': { want: 1, hands: 1, stops: false }, 'Smuggling waypoint': { want: 1, hands: 1, stops: false }, "Thieves' guild (powerful)": { want: 1, hands: 1, stops: false }, "Thieves' guild chapter": { want: 1, hands: 1, stops: false } } },
      'Safe houses': { at: { 'Kidnapping ring': { want: 1, hands: 1, stops: false } } },
    } },
    forged_papers: { want: 1.4, hands: 1, stops: false, except: {
      'Legitimate cover documents': { want: 1, hands: 1, stops: false },
    } },
    shows: { want: 0.6, hands: 0.95, stops: false, except: {
      'Gladiator hire': { want: 1, hands: 1, stops: false },
    } },
    pilgrimage: { want: 0.65, hands: 1, stops: false, except: {
      'Silent retreat': { want: 1, hands: 1, stops: false },
    } },
  },
  indebted: {
    loans: { want: 1.5, hands: 0.75, stops: false, except: {
      'Large loans': { want: 1, hands: 1, stops: false },
      'Loans': { at: { 'Gambling den': { want: 1, hands: 1, stops: false } } },
    } },
    pawn: { want: 1.6, hands: 1, stops: false, except: {
      'Appraisal': { at: { 'Pawnbroker': { want: 1, hands: 1, stops: false } } },
      'Goods purchase': { want: 1, hands: 1.6, stops: false },
    } },
    law: { want: 1.4, hands: 1, stops: false, except: {
      'Bail hearings': { want: 1, hands: 1, stops: false },
    } },
    rackets: { want: 1, hands: 1, stops: false, except: {
      'Muscle for hire': { want: 1.5, hands: 1, stops: false },
      'Hired muscle': { want: 1.5, hands: 1, stops: false },
    } },
    smuggling: { want: 1.4, hands: 1, stops: false },
    safe_houses: { want: 1.4, hands: 1, stops: false, except: {
      'Safe house': { at: { 'Bandit affiliate': { want: 1, hands: 1, stops: false }, 'Smuggling waypoint': { want: 1, hands: 1, stops: false }, "Thieves' guild (powerful)": { want: 1, hands: 1, stops: false }, "Thieves' guild chapter": { want: 1, hands: 1, stops: false } } },
      'Safe houses': { at: { 'Kidnapping ring': { want: 1, hands: 1, stops: false } } },
    } },
    forged_papers: { want: 1.4, hands: 1, stops: false },
    auctions: { want: 1.4, hands: 1, stops: false, except: {
      'Wine appraisal': { want: 1, hands: 1, stops: false },
      'Treasure appraisal': { want: 1, hands: 1, stops: false },
    } },
    mending: { want: 1.4, hands: 1, stops: false, except: {
      'Cask repair': { want: 1, hands: 1, stops: false },
      'Rope repair': { want: 1, hands: 1, stops: false },
    } },
    meals: { want: 0.65, hands: 1, stops: false },
    building: { want: 0.5, hands: 1, stops: false, except: {
      'Simple construction': { want: 0.65, hands: 1, stops: false },
      'Thatching': { want: 0.65, hands: 1, stops: false },
      'Roof inspection': { want: 0.65, hands: 1, stops: false },
      'Building repairs': { want: 0.65, hands: 1, stops: false },
    } },
    shows: { want: 0.65, hands: 1, stops: false },
    teaching: { want: 0.65, hands: 1, stops: false, except: {
      'Research': { want: 1, hands: 1, stops: false },
      'Research access': { want: 1, hands: 1, stops: false },
      'Research facilities': { want: 1, hands: 1, stops: false },
      'Library access': { want: 1, hands: 1, stops: false },
      'Magical research access': { want: 1, hands: 1, stops: false },
      'Arcane research': { want: 1, hands: 1, stops: false },
      'Spell research': { want: 1, hands: 1, stops: false },
      'Scholarly community': { want: 1, hands: 1, stops: false },
      'Historical research': { want: 1, hands: 1, stops: false },
      'Archival search': { want: 1, hands: 1, stops: false },
      'Expert consultation': { want: 1, hands: 1, stops: false },
      'Rare texts': { want: 1, hands: 1, stops: false },
      'Planar information': { want: 1, hands: 1, stops: false },
      'Draconic consultation': { want: 1, hands: 1, stops: false },
      'Apprenticeship placement': { want: 1, hands: 1, stops: false },
    } },
    day_labor: { want: 0.9, hands: 1.4, stops: false, except: {
      'Heavy labour': { want: 1, hands: 1, stops: false },
      'Heavy labor': { want: 1, hands: 1, stops: false },
      'Night work': { want: 1, hands: 1, stops: false },
      'Hazardous tasks': { want: 1, hands: 1, stops: false },
      'Hard labour contracts': { want: 1, hands: 1, stops: false },
      'Hired porters': { want: 1, hands: 1, stops: false },
    } },
    skilled_hire: { want: 0.7, hands: 1.1, stops: false },
    made_to_order: { want: 0.65, hands: 1, stops: false },
  },
});

/** @type {Readonly<Record<'arrivals' | 'departures', CrisisTable>>} */
export const MIGRATION_SERVICES = frozen({
  arrivals: {
    rooms: { want: 2, hands: 1, stops: false },
    meals: { want: 1.4, hands: 1, stops: false },
    healing: { want: 1.5, hands: 1, stops: false, except: {
      'Resurrection services': { want: 1, hands: 1, stops: false },
      'Discreet services': { want: 1, hands: 1, stops: false },
      'Specialist physicians': { want: 1, hands: 1, stops: false },
      'Specialist care': { want: 1, hands: 1, stops: false },
      'Purify food and water': { want: 1, hands: 1, stops: false },
    } },
    birth: { want: 1.25, hands: 1, stops: false },
    guards: { want: 1.5, hands: 1, stops: false, except: {
      'Bodyguard service': { want: 1, hands: 1, stops: false },
    } },
    interpreters: { want: 2, hands: 1, stops: false },
    scribes: { want: 1.5, hands: 1, stops: false, except: {
      'Copying services': { want: 1, hands: 1, stops: false },
      'Copyist services': { want: 1, hands: 1, stops: false },
      'Copying': { want: 1, hands: 1, stops: false },
      'Advanced scribing': { want: 1, hands: 1, stops: false },
    } },
    exchange: { want: 1.5, hands: 1, stops: false, except: {
      'Money changing': { at: { 'Gambling district': { want: 1, hands: 1, stops: false } } },
      'Assay (informal)': { want: 1, hands: 1, stops: false },
      'Metal purity testing': { want: 1, hands: 1, stops: false },
      'Hallmarking': { want: 1, hands: 1, stops: false },
      'Assay service': { want: 1, hands: 1, stops: false },
      'Coin production': { want: 1, hands: 1, stops: false },
      'Bullion exchange': { want: 1, hands: 1, stops: false },
      'Coin exchange': { want: 1, hands: 1, stops: false },
    } },
    forged_papers: { want: 1.8, hands: 1, stops: false, except: {
      'Legitimate cover documents': { want: 1, hands: 1, stops: false },
    } },
    building: { want: 1.8, hands: 1, stops: false, except: {
      'Roof inspection': { want: 1, hands: 1, stops: false },
    } },
    day_labor: { want: 1, hands: 1.6, stops: false, except: {
      'Heavy labour': { want: 1, hands: 1, stops: false },
      'Heavy labor': { want: 1, hands: 1, stops: false },
      'Night work': { want: 1, hands: 1, stops: false },
      'Hazardous tasks': { want: 1, hands: 1, stops: false },
      'Hard labour contracts': { want: 1, hands: 1, stops: false },
      'Hired porters': { want: 1, hands: 1, stops: false },
    } },
    pawn: { want: 1.6, hands: 1, stops: false, except: {
      'Appraisal': { at: { 'Pawnbroker': { want: 1, hands: 1, stops: false } } },
      'Goods purchase': { want: 1, hands: 1.6, stops: false },
    } },
  },
  departures: {
    rooms: { want: 0.65, hands: 1, stops: false, except: {
      'Lodging (rooms to let)': { want: 0.5, hands: 1, stops: false },
    } },
    horses: { want: 1.4, hands: 0.9, stops: false, except: {
      'Horse change': { want: 1, hands: 1, stops: false },
    } },
    freight: { want: 1.4, hands: 0.9, stops: false, except: {
      'International shipping': { want: 1, hands: 1, stops: false },
      'Cargo shipping': { want: 1, hands: 1, stops: false },
      'Cargo loading and unloading': { want: 1, hands: 1, stops: false },
      'Cargo loading': { want: 1, hands: 1, stops: false },
      'Cargo freight': { want: 1, hands: 1, stops: false },
      'Delivery contracts': { want: 1, hands: 1, stops: false },
    } },
    passage: { want: 1.5, hands: 1, stops: false, except: {
      'Pilotage': { want: 1, hands: 1, stops: false },
      'River piloting': { want: 1, hands: 1, stops: false },
    } },
    escorts: { want: 1.5, hands: 1, stops: false, except: {
      'Convoy escort': { want: 1, hands: 1, stops: false },
    } },
    day_labor: { want: 1, hands: 0.7, stops: false, except: {
      'Heavy labour': { want: 1, hands: 1, stops: false },
      'Heavy labor': { want: 1, hands: 1, stops: false },
      'Night work': { want: 1, hands: 1, stops: false },
      'Hazardous tasks': { want: 1, hands: 1, stops: false },
      'Hard labour contracts': { want: 1, hands: 1, stops: false },
      'Hired porters': { want: 1, hands: 1, stops: false },
    } },
    made_to_order: { want: 1, hands: 1, stops: false, except: {
      'Wagon and cart work': { want: 1.5, hands: 1, stops: false },
    } },
    skilled_hire: { want: 1, hands: 0.7, stops: false, except: {
      'Domestic staff': { want: 1, hands: 1, stops: false },
    } },
    building: { want: 0.5, hands: 1, stops: false, except: {
      'Simple construction': { want: 1, hands: 1, stops: false },
      'Thatching': { want: 1, hands: 1, stops: false },
      'Roof inspection': { want: 1, hands: 1, stops: false },
      'Building repairs': { want: 1, hands: 1, stops: false },
    } },
    guards: { want: 1.4, hands: 0.9, stops: false, except: {
      'Bodyguard service': { want: 1, hands: 1, stops: false },
    } },
    auctions: { want: 1.5, hands: 1, stops: false, except: {
      'Wine appraisal': { want: 1, hands: 1, stops: false },
      'Treasure appraisal': { want: 1, hands: 1, stops: false },
      'Jewellery appraisal': { want: 1, hands: 1, stops: false },
    } },
    pawn: { want: 1, hands: 1, stops: false, except: {
      'Goods purchase': { want: 1, hands: 1.6, stops: false },
    } },
    law: { want: 1.4, hands: 1, stops: false, except: {
      'Bail hearings': { want: 1, hands: 1, stops: false },
    } },
  },
});

/** @param {unknown} v @returns {string} */
const fold = (v) => String(v ?? '').toLowerCase();

/**
 * What one crisis does to a kind of service as a whole.
 * @param {string} crisis a kind of the crisis record (`under_siege`) @param {string | undefined} kind a key of SERVICE_KINDS
 * @param {string | null} [direction] of a mass migration, in either of the site's two spellings: 'departures' or 'exodus' reads departures, all else arrivals
 * @returns {Readonly<CrisisKindAct> | null} null where the crisis leaves the kind as it is
 */
export function crisisActOnKind(crisis, kind, direction) {
  const table = crisis === 'mass_migration'
    ? MIGRATION_SERVICES[direction === 'exodus' || direction === 'departures' ? 'departures' : 'arrivals']
    : Object.hasOwn(CRISIS_SERVICES, crisis) ? CRISIS_SERVICES[crisis] : null;
  return table && kind && Object.hasOwn(table, kind) ? table[kind] : null;
}

/**
 * What one crisis does to one entry: the row by name and institution, else the row by name, else the kind's own.
 * @param {string} crisis a kind of the crisis record (`under_siege`)
 * @param {unknown} name the entry's name @param {unknown} house its institution
 * @param {string | null} [direction] of a mass migration, as in `crisisActOnKind`
 * @returns {Readonly<CrisisAct> | null} null where the crisis leaves the entry as it is
 */
export function crisisActOn(crisis, name, house, direction) {
  const act = crisisActOnKind(crisis, serviceKindOf(name, house)?.kind, direction);
  if (!act) return null;
  const apart = act.except && Object.hasOwn(act.except, String(name)) ? act.except[String(name)] : null;
  const there = Object.entries(apart?.at || {}).find(([at]) => fold(at) === fold(house));
  return there ? there[1] : apart && apart.want !== undefined ? /** @type {CrisisAct} */ (apart) : act;
}

/**
 * What the crises of a place do to one entry together.
 * @param {ReadonlyArray<string>} crises @param {unknown} name @param {unknown} house @param {string | null} [direction]
 * @returns {{ want: number, hands: number, stops: boolean, stoppedBy: string | null }} stoppedBy: the first crisis given that stops it
 */
export function crisesActOn(crises, name, house, direction) {
  const out = { want: 1, hands: 1, stops: false, stoppedBy: /** @type {string | null} */ (null) };
  for (const crisis of crises) {
    const act = crisisActOn(crisis, name, house, direction);
    if (!act) continue;
    out.want *= act.want;
    out.hands *= act.hands;
    if (act.stops && !out.stops) { out.stops = true; out.stoppedBy = crisis; }
  }
  return out;
}
