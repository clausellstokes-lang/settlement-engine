/**
 * domain/display/courseWords.js: a course a settlement is set on, in words that follow "its"
 * ("war against Penshaw"). The stored key is read here and never printed.
 */
import { parseCourseKey } from '../worldPulse/momentum.js';
import { deityNameFromSnapshots } from './deityNames.js';

/** @type {Readonly<Record<string, (name: string) => string>>} */
const WORDS = Object.freeze({
  war: (name) => `war against ${name}`,
  peace: (name) => `peace with ${name}`,
  campaign: (name) => `raids on ${name}`,
  contest: (name) => `part in the contest at ${name}`,
  blockade: (name) => `blockade of ${name}`,
  doctrine: (name) => `worship of ${name}`,
});

/**
 * @param {unknown} courseKey @param {(id: string) => string} nameFor
 * @param {Array<unknown>|null} [settlements] the realm's places, whose gods carry their own names
 * @returns {string}
 */
export function courseWords(courseKey, nameFor, settlements = null) {
  const parsed = parseCourseKey(String(courseKey ?? ''));
  if (!parsed) return 'course';
  return WORDS[parsed.kind](parsed.kind === 'doctrine' ? deityNameFromSnapshots(settlements, parsed.target) : nameFor(parsed.target));
}
