/**
 * domain/editKit/ready/crimePattern.js: A PATTERN OF CRIME'S READY TEXTS (QUILLS 2), its kind kept: the house's own lines for the kind
 * that stands (`data/readyLines/crimePatterns.js`, keyed by the kind as `safetyProfile.js` writes it).
 */
import { CRIME_PATTERN_LINES } from '../../../data/readyLines/crimePatterns.js';
import { itemAt } from './past.js';
import { asWords, linesHere } from './handful.js';
import { faithOrderedHere } from '../../display/crisisLinesHere.js';

/** @param {import('./index.js').Asked} asked @returns {import('./handful.js').Ready[]} */
export function ready({ settlement, id, field }) {
  if (field[0] !== 'desc') return [];
  const list = /** @type {Array<{ type?: unknown }> | undefined} */ (settlement.economicState?.safetyProfile?.crimeTypes);
  const type = String(itemAt(list, id, (c) => c?.type)?.type ?? '');
  const rows = Object.hasOwn(CRIME_PATTERN_LINES, type) ? /** @type {Readonly<Record<string, ReadonlyArray<string | { text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string>, ordered?: boolean }>>>} */ (CRIME_PATTERN_LINES)[type] : undefined;
  return asWords(field, linesHere(settlement, rows?.filter((row) => typeof row === 'string' || !row.ordered || faithOrderedHere(settlement)), `crimePattern:${type}`));
}
