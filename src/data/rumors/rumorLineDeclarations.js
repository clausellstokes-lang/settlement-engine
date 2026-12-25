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

/** @type {Readonly<Record<string, Readonly<{ needs: ReadonlyArray<string>, excludes: ReadonlyArray<string> }>>>} */
export const RUMOR_LINE_DECLARATIONS = Object.freeze({
  'RUM.true.want.2': COMES_AND_GOES,
  'RUM.teller.none.2': COMES_AND_GOES,
  'RUM.teller.none.3': COMES_AND_GOES,
  'RUM.teller.none.5': COMES_AND_GOES,
  'RUM.teller.inn.2': COMES_AND_GOES,
  'RUM.teller.inn.5': COMES_AND_GOES,
  'RUM.teller.temple.2': COMES_AND_GOES,
  'RUM.teller.temple.3': Object.freeze({ needs: Object.freeze(['church']), excludes: Object.freeze([]) }), // a bell-ringer where a house of worship stands: a burial ground alone has no bell
  'RUM.teller.grain.2': COMES_AND_GOES,
  // those who work a boat are met where a boat can go, and a gatekeeper where there is a gate
  'RUM.teller.water.1': BY_THE_WATER,
  'RUM.teller.water.2': BY_THE_WATER,
  'RUM.teller.water.3': BY_THE_WATER,
  'RUM.teller.water.4': BY_THE_WATER,
  'RUM.teller.watch.2': Object.freeze({ needs: Object.freeze(['gate']), excludes: Object.freeze([]) }),
});
