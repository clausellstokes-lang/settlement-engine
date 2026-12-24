/**
 * lib/formName.js: THE NAME THE FORGE FORM DRAWS (the owner, 00:01 UTC on 2026-12-22: "Name should automatically be filled in
 * upon opening based on what was selected as culture. If they change culture it automatically rolls again to fit").
 *
 * The very maker the forge uses (`npcGenerator.js :: generateSettlementName`), handed a chance of its own, so no draw of the
 * forge's is touched and no list is copied. It is fetched by the form alone, on a lazy edge, never with the first page.
 *
 * A TRADITION LEFT TO CHANCE STAYS LEFT TO CHANCE. With Random chosen the form draws the tradition the settlement will be and
 * names it from it. Neither the page nor the record may say that tradition was chosen, so the config is handed as it stands
 * and the SEED carries it: `seedFor` mints seeds until one rolls that tradition by the forge's own first step, and (for a
 * tradition whose towns are of one people or another) the people the name was drawn for.
 * @enforced-by tests/lib/formName.test.js
 */
import { createPRNG, generateSeed } from '../kernel/prng.js';
import { clearActiveRng, setActiveRng } from '../kernel/rngContext.js';
import { CHOSEN_CULTURES, CULTURES } from '../domain/worldFactOptions.js';
import { generateSettlementName } from '../generators/npcGenerator.js';
import { townBlockOf } from '../generators/people/nameMaker.js';

/** @typedef {{ text: string, seedFor: (config: Record<string, any>) => string }} FormName */

/**
 * The tradition one draw gives, read as the forge reads it (resolveConfig.js :: cultureLeftToChance): any a maker may choose, each as
 * often as another, the newer ones taking an equal part of every older one's share. Told again here and not fetched, so that the
 * form's page carries no step of the forge; the test holds the two to one answer on 384 settings.
 * @param {number} u the draw, 0 to 1 @returns {string}
 */
function traditionOf(u) {
  const slot = u * CULTURES.length;
  const part = (slot % 1) * CHOSEN_CULTURES.length - CULTURES.length;
  return part < 0 ? CULTURES[Math.floor(slot)] : CHOSEN_CULTURES[CULTURES.length + Math.floor(part)];
}

const leftToChance = (/** @type {unknown} */ culture) => !culture || culture === 'random_culture';

/**
 * The tradition a forge of `config` and `seed` rolls (generators/steps/resolveConfig.js). What it draws before the tradition is
 * a number the config alone decides, one draw a dial, whatever each draw gives.
 * @param {Record<string, any>} config @param {string} seed @returns {string}
 */
export function traditionRolled(config, seed) {
  const routeRolled = config.tradeRouteAccess === 'random_trade';
  const before = (config._randomizePriorities === true ? 5 : 0)
    + (config.settType === 'random' ? 1 : 0) // the size
    + (config.settType === 'custom' ? 0 : 1) // the people
    + (routeRolled && (!config.terrainOverride || config.terrainOverride === 'auto') ? 1 : 0) // the terrain
    + (routeRolled ? 1 : 0)
    + (config.monsterThreat === 'random_threat' ? 1 : 0);
  const rng = createPRNG(seed).fork('resolveConfig');
  for (let i = 0; i < before; i += 1) rng.random();
  return traditionOf(rng.random());
}

/** Far past need: the rarest pair (one tradition of thirteen, one people of five) misses this often less than once in 10^15. */
const TRIES = 2000;

/**
 * A settlement's name of the tradition chosen on the form.
 * @param {string | undefined} chosen the form's stored choice @param {string} [last] the name it follows, never given twice running
 * @returns {FormName}
 */
export function drawFormName(chosen, last = '') {
  const birth = generateSeed();
  const rng = createPRNG(birth);
  const culture = leftToChance(chosen) ? rng.pick(CHOSEN_CULTURES) : String(chosen);
  const was = setActiveRng(rng);
  let text = '';
  try {
    for (let i = 0; i < 20 && (!text || text === last); i += 1) text = generateSettlementName(culture, null, birth);
  } finally { clearActiveRng(was); }
  const people = townBlockOf(culture, birth);
  return {
    text,
    seedFor(config) {
      let seed;
      let tries = 0;
      do { seed = generateSeed(); tries += 1; } while (tries < TRIES
        && ((leftToChance(config.culture) && traditionRolled(config, seed) !== culture) || townBlockOf(culture, seed) !== people));
      return seed;
    },
  };
}
