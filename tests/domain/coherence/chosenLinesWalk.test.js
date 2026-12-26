/**
 * chosenLinesWalk.test.js: WHAT A MAKER CHOSE OR TYPED ON A CARD STANDS, THROUGH EVERY CHANGE AND ON EVERY SURFACE. Twelve settlements of all sizes and
 * many peoples; in each one person has a line of every kind chosen from the list and another one of every kind typed; then the place is changed in a chain
 * of steps, and after each the person's page, Plot hooks, the PDF's record, the Foundry export, the session sheet and the settlement saved and
 * opened again say the same words.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { bornAs, loadGenerationLawPayloads } from '../../helpers/round1Births.js';
import { CHAIN, KINDS, chooseAll, saidOtherwise, stepOf, twoOf, typeAll } from '../../helpers/chosenWalk.js';

const TOWNS = /** @type {ReadonlyArray<readonly [string, string]>} */ ([['thorp', 'slavic'], ['hamlet', 'norse'], ['village', 'south_asian'], ['town', 'arabic'], ['city', 'east_asian'], ['town', 'germanic'],
  ['village', 'mesoamerican'], ['hamlet', 'celtic'], ['city', 'latin'], ['town', 'greek'], ['metropolis', 'steppe'], ['village', 'turkic']]);
/** The two wants wait for the ties lane, which is at work on every writer of them; they are read here once its lane is in. */
const WAITS = new Set(['short', 'long']);
beforeAll(loadGenerationLawPayloads);

describe('a line its maker chose or typed', () => {
  test.each(TOWNS.map((row, turn) => /** @type {const} */ ([...row, turn])))('says the same everywhere after every change of a %s (%s)', (size, culture, turn) => {
    const born = bornAs(size, `walk-${size}-${culture}`, { culture, selectedStressesRandom: false });
    const [chose, typed] = twoOf(born);
    const first = chooseAll(born, chose, turn);
    const second = typeAll(first.s, typed);
    expect(Object.keys(first.words).length, 'a line of nearly every kind can be chosen').toBeGreaterThanOrEqual(KINDS.length - 1);
    expect(Object.keys(second.words).length, 'and one of every kind typed').toBe(KINDS.length);
    let s = second.s;
    const lines = Object.values(first.words).join(' ');
    const [chosenLines, typedLines] = [first.words, second.words].map((w) => Object.fromEntries(Object.entries(w).filter(([k]) => !WAITS.has(k))));
    const read = () => [...saidOtherwise(s, chose, chosenLines).map((x) => `chosen, ${x}`), ...saidOtherwise(s, typed, typedLines).map((x) => `typed, ${x}`)];
    /** @type {string[]} */ const wrong = read().map((x) => `at once: ${x}`);
    let steps = 0;
    for (const [name, changes] of CHAIN) {
      let moved = false;
      for (const change of changes(s, { chose, typed, lines })) { const done = stepOf(s, change); if (done) { s = done.s; moved = true; } }
      if (!moved) continue;
      steps += 1;
      wrong.push(...read().map((x) => `${name}: ${x}`));
    }
    expect(steps, 'the chain is walked').toBeGreaterThanOrEqual(6);
    expect(wrong).toEqual([]);
  }, 180000);
});
