/**
 * changeLog/chronicleText.js: A CHRONICLE AS PLAIN TEXT, FOR ITS MAKER'S OWN DATA FILE (CHRONICLE 2; the Account page's "Download JSON"): each entry's day
 * and time with its sentence, and the maker's own lines beneath it, one text a line. It goes into no other file and is read back from none.
 */
import { allChanges } from '../../lib/settlementChanges.js';
import { waitingIn } from '../../lib/changesWaiting.js';
import { viewerOf } from '../../store/lastChangeReads.js';
import { CREATED_ID } from '../../domain/changeLog/changeLog.js';
import { createdAt, oneList, toldLine } from './changeLogView.js';
import { CHRONICLE_WORDS as W, momentWords, sentenceText } from './changeLogWords.js';

/** @typedef {import('../../domain/changeLog/changeLog.js').Head} Head */

const EVERY = Object.freeze({ from: '', to: '', kind: /** @type {const} */ ('all') });

/** @param {ReadonlyArray<Head>} entries newest first @param {string | null} made the day the settlement was made, told where no entry tells it @returns {string[]} */
export function chronicleLines(entries, made) {
  const lines = entries.flatMap((entry) => [`${momentWords(entry.at)}: ${sentenceText(entry)}`, ...entry.own.map((line) => {
    const told = toldLine(line);
    const words = 'words' in told ? told.words : `${W.was}: ${told.was} ${W.now}: ${told.now}`;
    return `    ${line.name ? `${line.name}. ` : ''}${told.label ? `${told.label}: ` : ''}${words.replace(/\s*\n+\s*/g, ' ')}`;
  })]);
  return made && !entries.some((e) => e.id === CREATED_ID) ? [...lines, `${momentWords(made)}: ${W.created}`] : lines;
}

/**
 * Every settlement's Chronicle, by its id: what the table holds and what waits in this browser to be sent.
 * @param {() => any} get @param {ReadonlyArray<any>} saves @returns {Promise<Record<string, string[]>>} it throws where they could not be read
 */
export async function chroniclesAsText(get, saves) {
  const held = await allChanges(saves.map((s) => String(s.id)));
  const waiting = waitingIn('sending', viewerOf(get()));
  return Object.fromEntries(saves.map((save) => {
    const id = String(save.id);
    return [id, chronicleLines(oneList([held.get(id) || [], waiting.filter((x) => x.saveId === id && x.entry).map((x) => x.entry)], EVERY, null), createdAt(save))];
  }));
}
