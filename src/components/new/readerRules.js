/**
 * readerRules.js: WHO READS THE PAGE, FOR THE PARTS OF IT (the owner's order of 2026-12-26). The dossier's host (OutputContainer.jsx) says it once, from
 * the two flags its pages have always had; every page and every card asks `useReaderHas()` for one part at a time. The rule itself, and every part's
 * answer, stands in domain/display/gmOnly.js and nowhere else. Where no host says who reads, nothing is kept back: the makers' own places.
 */
import { createContext, useCallback, useContext } from 'react';
import { isReader, readerHas } from '../../domain/display/gmOnly.js';

/** @type {import('react').Context<import('../../domain/display/gmOnly.js').Audience>} */
export const ReaderRulesContext = createContext({});

/** Whether the copy that is opened was shared before the sharing rules changed: it keeps what it shows until its maker updates it. */
export const FromBeforeContext = createContext(false);

/** @returns {(part: string) => boolean} whether who reads this page has a part of it */
export function useReaderHas() {
  const audience = useContext(ReaderRulesContext);
  return useCallback((part) => readerHas(part, audience), [audience]);
}

/** @returns {boolean} whether the rule stands on this page */
export const useIsReader = () => isReader(useContext(ReaderRulesContext));
