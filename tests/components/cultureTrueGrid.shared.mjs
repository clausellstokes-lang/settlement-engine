/**
 * cultureTrueGrid.shared.mjs — POINT 127, CULTURE-TRUE TITLES, ARM B: THE RENDERED GRID'S ROWS AND ITS JUDGE (the
 * thirteenth chair's ruling 127-2, 2026-11-30; TABLE-127.md §4). Read by cultureTrueGrid.owner.test.jsx and
 * cultureTrueGrid.players.test.jsx.
 *
 * THE GRID: of the census's C corpus (SAMENESS-MEASURE's plan rows, `dp-<size>-<i>`, born `{ settType }` at the row's seed),
 * one town and one hamlet of each of the eleven cultures (the first of each in the corpus), plus one city and one
 * metropolis for the houses that live only there (the cathedral, "the bishop"). 24 towns. Each row's culture is pinned, so
 * a drift of the birth reds the anti-vacuity arm, not the judge.
 *
 * THE JUDGE: a printed line holding a frozen word (tests/helpers/cultureTrueWords.js) is a VIOLATION unless an ALLOWANCE
 * below reads it. THE ALLOWANCES ARE SHRINK-ONLY: each names the later unit that cures it (127b, U12 — the office words;
 * 127c — the stored prose, one birth pass after 127 and 127b), the line's source and the pages it is read on; each page's
 * file reds when an allowance naming that page reads no line of the grid there (so a cured one is deleted, never kept),
 * and their number may not rise (ALLOWANCE_CEILING).
 */

/** @typedef {{ seed: string, size: string, culture: string }} GridRow */

/** @type {ReadonlyArray<GridRow>} */
export const GRID = Object.freeze([
  ...[['germanic', 4], ['latin', 1], ['celtic', 5], ['arabic', 9], ['norse', 6], ['slavic', 3], ['east_asian', 0], ['mesoamerican', 20],
    ['south_asian', 8], ['steppe', 16], ['greek', 31]].map(([culture, i]) => ({ seed: `dp-town-${i}`, size: 'town', culture: String(culture) })),
  ...[['germanic', 7], ['latin', 3], ['celtic', 16], ['arabic', 5], ['norse', 2], ['slavic', 0], ['east_asian', 21], ['mesoamerican', 11],
    ['south_asian', 4], ['steppe', 1], ['greek', 18]].map(([culture, i]) => ({ seed: `dp-hamlet-${i}`, size: 'hamlet', culture: String(culture) })),
  { seed: 'dp-city-0', size: 'city', culture: 'arabic' },
  { seed: 'dp-metropolis-0', size: 'metropolis', culture: 'arabic' },
]);

/**
 * A word a culture's OWN row holds prints there by right (the cultures' rows stand: the brief). Only the words the frozen
 * list shares with a culture's own table are named.
 * @type {Readonly<Record<string, RegExp>>}
 */
export const CULTURE_OWN = Object.freeze({
  germanic: /\bBurgomaster\b/,
});

/**
 * THE SHRINK-ONLY ALLOWANCES: { id, unit, source, pages, re }. `re` reads the whole printed line; `pages` the pages whose
 * grid reads it ('owner', 'players').
 * @type {ReadonlyArray<{ id: string, unit: '127b' | '127c', source: string, pages: ReadonlyArray<'owner' | 'players'>, re: RegExp }>}
 */
export const ALLOWANCES = Object.freeze([]);

/** The allowances may never grow past this count (lower it as they are cured). */
export const ALLOWANCE_CEILING = 0;

/**
 * Judge one page's views. @param {Record<string, string[]>} views @param {string} culture @param {RegExp} frozen
 * @returns {{ violations: string[], used: Set<string> }}
 */
export function judgePage(views, culture, frozen) {
  const violations = []; const used = new Set();
  const own = CULTURE_OWN[culture] || null;
  for (const [tab, lines] of Object.entries(views)) {
    for (const line of lines) {
      if (!frozen.test(line)) continue;
      const stripped = own ? line.replace(new RegExp(own.source, 'g'), '') : line;
      if (!frozen.test(stripped)) continue;
      const hit = ALLOWANCES.find((a) => a.re.test(line));
      if (hit) { used.add(hit.id); continue; }
      violations.push(`[${tab}] ${line.slice(0, 220)}`);
    }
  }
  return { violations, used };
}
