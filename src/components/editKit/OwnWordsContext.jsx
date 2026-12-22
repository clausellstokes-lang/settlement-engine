import { createContext, useContext } from 'react';

/**
 * editKit/OwnWordsContext.jsx: THE MAKER'S WORDS A READER'S PAGE WAS HANDED (row 1223), by part and field, as the page's door read
 * them off the served record (domain/editKit/ownWords.js :: openOwnWords). The shared page (PublicDossierView.jsx) alone provides
 * it; a part's words are drawn from it in PartMarks.jsx (`editFor`). It holds words and their look, and nothing of the kit: no eye,
 * no quill, no mark. Empty wherever no provider stands.
 * @type {import('react').Context<ReadonlyArray<import('../../domain/editKit/ownWords.js').OwnWords>>}
 */
export const OwnWordsContext = createContext(/** @type {ReadonlyArray<import('../../domain/editKit/ownWords.js').OwnWords>} */ (Object.freeze([])));

/** The maker's words the page was handed. */
export function useOwnWords() {
  return useContext(OwnWordsContext);
}
