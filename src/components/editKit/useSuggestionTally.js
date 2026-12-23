import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { suggestionTally } from '../../lib/suggestionTally.js';

/**
 * editKit/useSuggestionTally.js: one page's keeper of its suggestions (lib/suggestionTally.js), told of the page's end once: at a Save that landed,
 * else when the page is left. ReadyTexts.jsx tells it what is shown and pressed.
 *
 * @typedef {{ shown: (texts: ReadonlyArray<any>) => void, press: (texts: ReadonlyArray<any>, n: number) => void, again: (texts: ReadonlyArray<any>) => void }} FieldTally
 * @param {string} page the page's code
 * @param {(at: string) => import('../../lib/suggestionTally.js').Stands} standsAt what a field of the page holds now
 * @param {any} town the settlement as it stands on the page
 */
export function useSuggestionTally(page, standsAt, town) {
  const [keeper] = useState(() => suggestionTally(page));
  const latest = useRef({ standsAt, town });
  useLayoutEffect(() => { latest.current = { standsAt, town }; });
  useEffect(() => () => keeper.end(false, latest.current.standsAt, latest.current.town), [keeper]);
  const [tally] = useState(() => ({
    /**
     * @param {string} at the field on its page @param {string} field its code @param {string} was what it held when the page opened
     * @param {{ opened?: boolean, puts?: (text: any) => string | undefined }} [more] `opened`: somebody is in the field; a press opens it too
     * @returns {FieldTally}
     */
    of(at, field, was, { opened = true, puts } = {}) {
      const show = (/** @type {ReadonlyArray<any>} */ texts) => keeper.show(at, field, texts.map((t) => ({ words: t.words, puts: puts?.(t) })), was, latest.current.town);
      return {
        shown: (texts) => { if (opened) show(texts); },
        press: (texts, n) => { show(texts); keeper.press(at, texts[n]?.words); },
        again: (texts) => { show(texts); keeper.again(at); },
      };
    },
    /** At the press on Save: the fields as they stand. What it answers is called once the Save has landed. */
    saving() {
      const { standsAt: held, town: then } = latest.current;
      return (saved = true) => keeper.end(saved, held, then);
    },
  }));
  return tally;
}
