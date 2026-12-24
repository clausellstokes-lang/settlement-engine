/**
 * lib/formPeople.js: THE NUMBER OF PEOPLE DRAWN FOR A SIZE (the owner's order 126 of 2026-12-24, on "Change settlement": "click between city town
 * village etc and then be able to change the number of population drawn for it knowing the bounds of what they clicked").
 *
 * The forge's own roll of that size (generators/steps/resolveConfig.js: even within the size's bounds; a metropolis by its own roll), handed a
 * chance of its own, as formName.js hands one to the name: no draw of the forge's is touched, and the change carries the number.
 */
import { createPRNG, generateSeed } from '../kernel/prng.js';
import { POPULATION_RANGES, rollMetropolisPopulation } from '../data/constants.js';

/** @param {string} size a size's stored word @param {number} [last] the number it follows, never given twice running @returns {number} */
export function drawFormPeople(size, last) {
  const rng = createPRNG(generateSeed());
  const { min, max } = POPULATION_RANGES[/** @type {keyof typeof POPULATION_RANGES} */ (size)];
  let people = last;
  for (let i = 0; i < 20 && (people === undefined || people === last); i += 1) people = size === 'metropolis' ? rollMetropolisPopulation(rng) : rng.randInt(min, max);
  return Number(people);
}
