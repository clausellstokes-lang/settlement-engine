/**
 * domain/editKit/kinds/defense.js: THE DEFENCE PAGE'S KINDS OF PART (QUILLS 1; rows 14 to 16 of the one table).
 *
 * The guard's assessment and the public order are single texts of the safety profile, answered anew when the page is drawn: a
 * maker's own words are printed as written. A crime pattern has no id: it is marked by its `type`.
 */

export const DEFENSE_GUARD = 'part:defense.guard';
export const DEFENSE_ORDER = 'part:defense.order';
const PROFILE = Object.freeze(['economicState', 'safetyProfile']);

/** @type {Readonly<Record<string, import('../partFields.js').PartKind>>} */
export const DEFENSE_KINDS = Object.freeze({
  guard: { address: DEFENSE_GUARD, home: [...PROFILE], heading: 'Guard assessment', fields: [['guardEffectivenessDesc', null]] },
  order: { address: DEFENSE_ORDER, home: [...PROFILE], heading: 'Public order', fields: [['safetyDesc', null]] },
  crimePattern: { item: [...PROFILE, 'crimeTypes'], marked: (c) => c?.type, heading: 'Active crime patterns', fields: [['desc', null]] },
});
