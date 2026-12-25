/**
 * dossier/useSampleWords.js: A SAMPLE'S WRITTEN WORDS ON THE PAGE THAT SHOWS IT (SAMPLE WORDS, 2026-12-25). For a sample
 * settlement saved in the Library (from an older visit, or by the staff's press), with no narrated copy of its own: the words written for that sample, laid on what still stands
 * of it (lib/sampleWords.js), and the choice between them and the forge's own text.
 *
 * AT DISPLAY TIME ONLY. Nothing here writes: the store, the saved row and every road out of it (an export, a share, the player's view, a version, the
 * Chronicle) hold the forge's own text, because none of them reads this. The choice is this page's own state, "Narrated" at each opening; the store's
 * `showNarrative` and a person's own narration are another matter and are not touched.
 *
 * NO TEXT JUMPS INTO THE OTHER: until the words have come the page says that it is opening; where they have not come after a short wait, or the fetch
 * failed, it stands with the forge's own text and stays with it for that opening.
 *
 * AND ON THE GALLERY'S PAGE OF A SAMPLE THAT IS SHARED WITH ITS SECRETS SHOWN (gallery/GalleryDetail.jsx hands `sample`): the same words, laid by the
 * same rule on the record as it is served, so a text that speaks of what the maker hid is left out. No other reader's page has them: a text may speak of
 * what a page with the secrets hidden withholds.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { askForWords, isWritten, wordsHere } from '../../lib/sampleWordsLoad.js';
import { birthOf, sampleOf, sharedSampleOf } from '../../lib/sampleVisit.js';
import { standingWords } from '../../lib/sampleWords.js';
import { withWritten, withWrittenSays } from '../../domain/display/writtenWords.js';

/** How long a page waits for the words before it stands without them. */
export const WORDS_WAIT_MS = 700;

/**
 * The sample a settlement is the very record of, where something is written for it. An older settlement grown from a sample's seed is another
 * place under the same name, and nothing was written for it.
 * @param {any} settlement @returns {string | null}
 */
export function writtenSampleOf(settlement) {
  const sample = settlement ? sampleOf(settlement) : null;
  return sample && isWritten(sample.id) && String(settlement._seed) === birthOf(sample).seed ? sample.id : null;
}

/** The same for a settlement served to a reader, which carries no seed. @param {any} served @returns {string | null} */
export function writtenSharedSampleOf(served) {
  const sample = served ? sharedSampleOf(served) : null;
  return sample && isWritten(sample.id) ? sample.id : null;
}

/** @typedef {{ narrated: boolean, choose: (narrated: boolean) => void }} Pair */

/**
 * @param {any} settlement the record the page is handed @param {'mine' | 'shared' | null} page whose page it is: the maker's own with no narrated copy of its
 *   own, the Gallery's of a settlement shared with its secrets shown, or another, which has none of this
 * @returns {{ waiting: boolean, pair: Pair | null, parts: Record<string, any> | null, tell: (record: any, shown?: any) => any }}
 *   `waiting`: the words are on their way and the page is not drawn yet; `pair`: the choice, where something written still stands; `parts`: the thesis,
 *   the notes, the hours and the page Guidance's, while "Narrated" is chosen; `tell`: a record of this settlement with the written texts hung on it
 *   (domain/display/writtenWords.js), or, while "Simulated" is chosen, the record as it is; `shown`: the same record as the pages print its history,
 *   for the texts to hang on (what stands is asked of the stored words, never of those)
 */
export function useSampleWords(settlement, page) {
  const id = useMemo(() => (page === 'mine' ? writtenSampleOf(settlement) : page === 'shared' ? writtenSharedSampleOf(settlement) : null), [page, settlement]);
  // what this opening has: the sample it asked for, and its words or null
  const [has, setHas] = useState(/** @type {{ id: string | null, words: any }} */ ({ id: null, words: null }));
  const [narrated, setNarrated] = useState(true);
  const here = id && has.id !== id ? wordsHere(id) : null;
  const words = !id ? null : has.id === id ? has.words : here;
  const waiting = !!id && has.id !== id && !here;
  useEffect(() => {
    if (!id || has.id === id) return undefined;
    let open = true;
    const settle = (/** @type {any} */ came) => { if (open) { open = false; clearTimeout(late); setHas({ id, words: came }); } };
    const late = setTimeout(() => settle(null), WORDS_WAIT_MS);
    if (here) settle(here); else askForWords(id).then(settle);
    return () => { open = false; clearTimeout(late); };
  }, [id, has.id, here, setHas]);

  const standing = useMemo(() => (words ? standingWords(settlement, words) : null), [settlement, words]);
  const stands = !!standing;
  const on = stands && narrated;
  const pair = useMemo(() => (stands ? { narrated, choose: setNarrated } : null), [stands, narrated, setNarrated]);
  const tell = useCallback((/** @type {any} */ record, /** @type {any} */ shown = record) => {
    const laid = on && record ? standingWords(record, words) : null;
    const told = laid?.places.length ? withWritten(shown, laid.places) : shown;
    return laid?.says ? withWrittenSays(told, laid.says) : told; // the page Power and its search read these (new/tabs/power/PowerSays.jsx)
  }, [on, words]);
  return { waiting, pair, parts: on ? standing.parts : null, tell };
}

/** Lays the written texts on any state of the open settlement (a step of Edit mode's working copy); hands it back as it is on every other page. */
export const TellingContext = createContext(/** @type {(record: any) => any} */ ((record) => record));
/** A record as the open page prints it. @template T @param {T} record @returns {T} */
export function useTelling(record) {
  const tell = useContext(TellingContext);
  return useMemo(() => tell(record), [tell, record]);
}
