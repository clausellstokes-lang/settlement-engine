/**
 * "STILL NAMED" READ BESIDE THE PAGES, BOTH WAYS (docs/chair/2026-12-25/round-2/after.md, class 11): a page that is named says the name, and a page that says
 * it is named. tests/ui/stillNamedPages.test.jsx and the sweep of an import taken off share it.
 */
import { wholeNameTest } from '../../src/domain/townEdit/wholeName.js';

/** The page's own words, which stand on it in every settlement and name nothing that was taken out. */
const OF_THE_PAGE = Object.freeze(['Disasters and famine']);

/**
 * @param {ReadonlyArray<{ name: string, words: string[], anyCase: boolean, said: string[], own: string[] }>} told `namesOnPages`
 * @param {any} town the settlement as it stands @param {Map<string, string>} pages every page's words, a line each @returns {string[]} where the two part
 */
export function stillNamedApart(told, town, pages) {
  const standing = [...town.institutions, ...town.npcs].map((/** @type {any} */ x) => String(x.name));
  return told.flatMap((gone) => {
    const says = gone.words.map((w) => new RegExp(wholeNameTest(w)?.source ?? '$^', gone.anyCase ? 'iu' : 'u'));
    // a longer name that still stands is not the removed one's
    const longer = standing.filter((n) => !gone.words.includes(n) && says.some((re) => re.test(n))).sort((a, b) => b.length - a.length);
    return [...pages].flatMap(([page, words]) => {
      const line = words.split('\n').find((l) => !OF_THE_PAGE.includes(l.trim()) && says.some((re) => re.test(longer.reduce((left, n) => left.split(n).join(' '), l))));
      const named = gone.said.includes(page) || gone.own.includes(page);
      return named === (line !== undefined) ? [] : [named ? `${gone.name}: ${page} is named and does not say it` : `${gone.name}: ${page} says it and is not named: ${line}`];
    });
  });
}
