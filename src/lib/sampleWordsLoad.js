/**
 * sampleWordsLoad.js: THE WORDS WRITTEN FOR A SAMPLE, FETCHED WHEN THEY ARE NEEDED (SAMPLE WORDS, 2026-12-25). Each sample's file is a chunk of
 * its own, asked for by the press on "Visit" (the forging takes longer than the fetch) and by a page that opens that settlement; never by the first
 * load, and never where nothing is written for it (data/samples/written.js). A fetch that fails is no error for the reader: the page stands with
 * the forge's own text, and the next opening asks again.
 */
import { SAMPLE_NAMES } from '../data/samples/names.js';
import { WRITTEN_SAMPLES } from '../data/samples/written.js';

/** The sample the home page and About visit. */
export const CNOCBY = 'sample-cnocby';

/** Every words file that stands beside `samples/names.js`, each by a fetch of its own. @type {Record<string, () => Promise<{ default: any }>>} */
// @ts-expect-error the build's own word (Vite), which the types of a plain module do not have
const BY_PATH = import.meta.glob('../data/samples/*.words.json');
/** @type {Readonly<Record<string, () => Promise<{ default: any }>>>} */
const FILES = Object.freeze(Object.fromEntries(SAMPLE_NAMES.map(({ id, slug }) => [id, BY_PATH[`../data/samples/${slug}.words.json`]]).filter(([, file]) => file)));

/** What has come, by the sample's id. @type {Map<string, any>} */
const come = new Map();
/** What is on its way. @type {Map<string, Promise<any>>} */
const underWay = new Map();

/** Whether anything is written for this sample. @param {string | null | undefined} id */
export const isWritten = (id) => id != null && WRITTEN_SAMPLES.includes(id) && Object.hasOwn(FILES, id);

/** The words that have come already, or null. @param {string} id */
export const wordsHere = (id) => come.get(id) ?? null;

/** Asks for a sample's words; null where nothing is written or the fetch failed. It never rejects. @param {string} id @returns {Promise<any>} */
export function askForWords(id) {
  if (!isWritten(id)) return Promise.resolve(null);
  if (come.has(id)) return Promise.resolve(come.get(id));
  const asked = underWay.get(id) ?? FILES[id]().then((file) => { come.set(id, file.default); return file.default; }).catch(() => null)
    .finally(() => underWay.delete(id));
  underWay.set(id, asked);
  return asked;
}
