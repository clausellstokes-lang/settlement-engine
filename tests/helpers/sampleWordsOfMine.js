/**
 * sampleWordsOfMine.js: a words file for the example Cnocby, written for the tests alone. It ships to nobody
 * and proves the machinery; the words a visitor reads stand in src/data/samples/cnocby.words.json.
 *
 * Each `was` is read from the record, so a change of the forge moves it; the texts name only what the record names.
 */
import { textAt } from '../../src/lib/sampleWords.js';

/** @param {any} record */
export function wordsOfMine(record) {
  const lay = (/** @type {string} */ path, /** @type {(was: string) => string} */ say) => {
    const was = textAt(record, path)?.text ?? '';
    return { path, was, text: say(was) };
  };
  const [first] = record.npcs;
  return {
    words: [
      lay('pressureSentence', (was) => `Everyone counts the lamps at dusk. ${was}`),
      lay('powerStructure.factions.0.desc', (was) => `They meet by the hearth. ${was}`),
      lay('npcs.0.goal.short', (was) => `${was} Nothing else will do.`),
    ],
    thesis: `${record.name} keeps its own counsel.\n\nIt remembers every winter it was left to do so.`,
    notes: { npcs: `Watch ${first.name} before anyone else.`, economics: 'Coin moves slowly here, and never unseen.' },
    dailyLife: {
      dawn: 'The first smoke goes up before the light does.',
      morning: 'Doors stand open and the road is swept.',
      midday: 'Bread is broken where the wall gives shade.',
      evening: 'The animals come down and the gate is counted shut.',
      night: 'One lamp burns longer than the rest.',
    },
  };
}
