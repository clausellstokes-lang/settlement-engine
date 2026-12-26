/**
 * data/rumors/rumorLineDeclarations.js: THE RUMOUR LINES THAT SPEAK OF SOMEONE COMING OR GOING, or of someone whose work needs a water, a gate or a bell,
 * each with what it needs and the crises it is not told in: nobody carts goods in or passes through while a siege stands or a sickness keeps the place closed. Keyed by the line's id in
 * `rumorLines.js` (a generated file, so the declarations stand beside it). `domain/rumors/rumorWords.js` passes a refused line
 * over for the next of its pool; the line stays in the pool, so no keyed place moves.
 */

/** @type {Readonly<{ needs: ReadonlyArray<string>, excludes: ReadonlyArray<string> }>} */
const COMES_AND_GOES = Object.freeze({ needs: Object.freeze([]), excludes: Object.freeze(['crisis: under_siege', 'crisis: plague_onset']) });

/** @type {Readonly<{ needs: ReadonlyArray<string>, excludes: ReadonlyArray<string> }>} */
const BY_THE_WATER = Object.freeze({ needs: Object.freeze(['navigable']), excludes: Object.freeze([]) });

/** @type {Readonly<{ needs: ReadonlyArray<string>, excludes: ReadonlyArray<string> }>} */
const STAFFED_CHURCH = Object.freeze({ needs: Object.freeze(['church']), excludes: Object.freeze([]) });

/** @type {Readonly<{ needs: ReadonlyArray<string>, excludes: ReadonlyArray<string> }>} */
const UNDER_ARMS = Object.freeze({ needs: Object.freeze(['guardPresence']), excludes: Object.freeze([]) });

/** @type {Readonly<Record<string, Readonly<{ needs: ReadonlyArray<string>, excludes: ReadonlyArray<string> }>>>} */
export const RUMOR_LINE_DECLARATIONS = Object.freeze({
  'RUM.true.want.2': COMES_AND_GOES,
  'RUM.teller.none.2': COMES_AND_GOES,
  'RUM.teller.none.3': COMES_AND_GOES,
  'RUM.teller.none.5': COMES_AND_GOES,
  'RUM.teller.inn.2': COMES_AND_GOES,
  'RUM.teller.inn.5': COMES_AND_GOES,
  'RUM.teller.temple.2': COMES_AND_GOES,
  'RUM.teller.temple.1': STAFFED_CHURCH,
  'RUM.teller.temple.3': STAFFED_CHURCH, // a bell-ringer where a house of worship stands: a burial ground alone has no bell
  'RUM.teller.temple.4': STAFFED_CHURCH,
  'RUM.teller.grain.2': COMES_AND_GOES,
  // those who work a boat are met where a boat can go, and a gatekeeper where there is a gate
  'RUM.teller.water.1': BY_THE_WATER,
  'RUM.teller.water.2': BY_THE_WATER,
  'RUM.teller.water.3': BY_THE_WATER,
  'RUM.teller.water.4': BY_THE_WATER,
  'RUM.teller.watch.2': Object.freeze({ needs: Object.freeze(['gate']), excludes: Object.freeze([]) }),
  // those who stand guard are met where somebody is paid or called up to: a palisade alone has none
  'RUM.teller.watch.1': UNDER_ARMS,
  'RUM.teller.watch.3': UNDER_ARMS,
  'RUM.teller.watch.4': UNDER_ARMS,
  'RUM.teller.watch.5': Object.freeze({ needs: Object.freeze(['watch']), excludes: Object.freeze([]) }),
});

/**
 * THE HOUSES WHERE A TELLER IS MET, by the catalogue's names: a stallholder at a market and not at a bank, a nurse at a hospital and not at a
 * midwife's, a gravedigger where the dead are buried. A teller not named here is met at any house of its family. Where a house has none of its
 * family's tellers left, the one who tells it is anybody (`teller.none`).
 * @type {Readonly<Record<string, RegExp>>}
 */
export const TELLER_HOUSES = Object.freeze({
  'RUM.teller.temple.1': /church|cathedral|monaster|friary|burial ground|graveyard|cemetery/i,
  'RUM.teller.temple.2': /church|cathedral|monaster|friary|shrine|grove|priest|druid/i,
  'RUM.teller.temple.3': /church|cathedral|monaster|friary/i,
  'RUM.teller.temple.4': /church|cathedral|monaster|friary/i,
  'RUM.teller.temple.5': /burial ground|graveyard|cemetery/i,
  'RUM.teller.market.1': /market|fair|trade center/i,
  'RUM.teller.market.5': /market|fair|trade center|warehouse|customs|assay/i,
  'RUM.teller.learning.1': /library|scribe|printing|chronicler|cartographer|academy|sage/i,
  'RUM.teller.learning.2': /library|academy|sage/i,
  'RUM.teller.learning.3': /library|printing|chronicler|cartographer|academy|sage/i,
  'RUM.teller.learning.4': /library|printing|chronicler|academy|sage/i,
  'RUM.teller.learning.5': /embassy|library|academy/i,
  'RUM.teller.care.1': /hospital|foundling|almshouse/i,
  'RUM.teller.care.3': /hospital|healer|midwife|apothecar/i,
  'RUM.teller.care.4': /hospital/i,
  'RUM.teller.care.5': /hospital|healer|midwife|apothecar/i,
  'RUM.teller.grain.1': /granar|mill/i,
  'RUM.teller.grain.2': /mill|baker/i,
  'RUM.teller.grain.3': /granar|mill/i,
  'RUM.teller.grain.4': /granar|mill|baker/i,
  'RUM.teller.inn.1': /\binns?\b|tavern|ale ?house|bathhouse/i,
  'RUM.teller.inn.3': /\binns?\b|tavern|ale ?house|waystation|caravanserai/i,
  'RUM.teller.inn.4': /\binns?\b|tavern|caravanserai/i,
});
