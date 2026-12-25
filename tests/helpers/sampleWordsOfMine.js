/**
 * sampleWordsOfMine.js: words files written for the tests alone (SAMPLE WORDS, 2026-12-25). They ship to nobody and prove the machinery; the words a visitor
 * reads stand in src/data/samples/. Each `was` is read from the record, so a change of the forge moves it, and `needs` is what scripts/sample-words.mjs gives.
 */
import { textAt } from '../../src/lib/sampleWords.js';
import { PART_KINDS } from '../../src/domain/editKit/partFields.js';
import { withNeeds } from '../../scripts/sample-words.mjs';
import { emptyFile, noteKeys, rewrittenPaths } from './sampleWordsGuard.js';

/**
 * A file the guard has nothing to say against, with something in every part. @param {any} record
 */
export function wordsOfMine(record) {
  const lay = (/** @type {string} */ path, /** @type {(was: string) => string} */ say) => {
    const was = textAt(record, path)?.text ?? '';
    return { path, was, text: say(was.replaceAll("'", '\u2019')) };
  };
  const [first, second] = record.npcs;
  const curly = (/** @type {string} */ name) => name.replaceAll("'", '\u2019');
  return withNeeds(record, {
    ...emptyFile(),
    words: [
      lay('arrivalScene', (was) => `Smoke comes first, then the roofs. ${was}`),
      lay('npcs.0.goal.short', (was) => `${was} Nothing else will do.`),
      lay('npcs.1.secret.what', (was) => `${was}. It is never said aloud.`),
    ],
    thesis: `${record.name} keeps its own counsel.\n\nIt remembers every winter it was left to do so.`,
    notes: { npcs: `Watch ${curly(first.name)} before anyone else.`, economics: 'Coin moves slowly here, and never unseen.', services: 'The mill is louder than the talk.' },
    dailyLife: {
      dawn: 'The first smoke goes up before the light does.',
      morning: 'Doors stand open and the road is swept.',
      midday: 'Bread is broken where the wall gives shade.',
      evening: 'The animals come down and the gate is counted shut.',
      night: 'One lamp burns longer than the rest.',
    },
    identityMarkers: ['Every gate squeaks, and nobody oils one.', 'Strangers are greeted by the dogs first.'],
    frictionPoints: [{ who: curly(first.name), what: 'Someone has borrowed a ladder and will not say so.' }],
    connectionsMap: [{ from: curly(first.name), to: curly(second.name), via: '', nature: 'keeps an eye on' }],
    dmCompass: { hooks: ['A door that is never locked is locked tonight.'], redFlags: ['Do not count the coins aloud.'], twist: `${curly(first.name)} already knows.` },
  });
}

/** The arrival scene's address in Edit mode. */
export const ARRIVAL = /** @type {string} */ (PART_KINDS.arrival.address);

/** What stands in the place of the text at `path` in `wordsEverywhere`. @param {number} n */
export const toldMark = (n) => `Told${n}x.`;

/** A text of its own, naming nothing, for every place a file may fill, and a note for every page that has one. @param {any} record */
export function wordsEverywhere(record) {
  return withNeeds(record, {
    ...emptyFile(),
    words: [...rewrittenPaths(record)].map((path, n) => ({ path, was: textAt(record, path)?.text, text: toldMark(n) })),
    notes: Object.fromEntries([...noteKeys()].map((key) => [key, `Noted ${key}.`])),
  });
}
