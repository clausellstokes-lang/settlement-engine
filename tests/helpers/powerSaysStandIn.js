/**
 * tests/helpers/powerSaysStandIn.js: EVERY CELL THAT CAN BE ASKED OF THE LINES OF `src/data/powerSays/`, and a stand-in that fills
 * each with "<speaker> <cell> <n>." The cells are the shape the lines are written to; the proof of the real files counts by them too.
 */
import { CRISIS_KINDS } from '../../src/domain/facts/crisisKind.js';
import { INSIDE, LABELS, PLACES, RULE_CRISES, SEATS, SPEAKERS, STANDINGS, TIES, WEIGHTS } from '../../src/domain/display/powerSays.js';

/** Whom a speaker speaks of in `pairs`: every other known power (the elders and the officials never stand together); `general` speaks of anyone. */
export const spokenOfBy = (speaker) => (speaker === 'general' ? ['anyone']
  : SPEAKERS.filter((other) => other !== speaker && other !== 'general' && !(speaker === 'elders' && other === 'officials') && !(speaker === 'officials' && other === 'elders')));

export const PAIR_CELLS = SEATS.flatMap((seat) => WEIGHTS.flatMap((weight) => TIES.map((tie) => `${seat}.${weight}.${tie}`)));

/** The cells of `rest` a speaker is asked for. The elders stand in small places alone and the officials in larger ones, and neither is minted twice. */
export const restCellsOf = (speaker) => [
  ...LABELS.flatMap((label) => ['rules', 'not'].flatMap((rules) => ['small', 'large'].filter((size) => !(speaker === 'elders' && size === 'large') && !(speaker === 'officials' && size === 'small'))
    .map((size) => `self.${label}.${rules}.${size}`))),
  ...STANDINGS.flatMap((standing) => [`seat.${standing}`, `ruler.${standing}`]),
  ...PLACES.map((place) => `place.${place}`),
  ...CRISIS_KINDS.map((kind) => `crisis.${kind}`), ...RULE_CRISES.map((kind) => `crisis.${kind}.rules`),
  'raised',
  ...(speaker === 'general' ? ['place.occupiers', ...new Set(Object.values(INSIDE))] : [...(['elders', 'officials'].includes(speaker) ? [] : ['own.first', 'own.second']), 'occupiers', 'other.more', 'other.less']),
];

/** @param {number} [count] how many lines a cell holds */
export function standInLines(count = 3) {
  const fill = (/** @type {string} */ name) => Array.from({ length: count }, (_, n) => `${name} ${n + 1}.`);
  return Object.fromEntries(SPEAKERS.map((speaker) => [speaker, {
    pairs: Object.fromEntries(spokenOfBy(speaker).map((of) => [of, Object.fromEntries(PAIR_CELLS.map((cell) => [cell, fill(`${speaker} ${of} ${cell}`)]))])),
    rest: Object.fromEntries(restCellsOf(speaker).map((cell) => [cell, fill(`${speaker} ${cell}`)])),
  }]));
}
