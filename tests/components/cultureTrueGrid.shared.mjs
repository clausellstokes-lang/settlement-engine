/**
 * cultureTrueGrid.shared.mjs — POINT 127, CULTURE-TRUE TITLES, ARM B: THE RENDERED GRID'S ROWS AND ITS JUDGE (the
 * thirteenth chair's ruling 127-2, 2026-11-30; TABLE-127.md §4). Read by cultureTrueGrid.owner.test.jsx and
 * cultureTrueGrid.players.test.jsx.
 *
 * THE GRID: of the census's C corpus (SAMENESS-MEASURE's plan rows, `dp-<size>-<i>`, born `{ settType }` at the row's seed),
 * one town and one hamlet of each of the eleven cultures (the first of each in the corpus), plus one city and one
 * metropolis for the houses that live only there (the cathedral, "the bishop"). 25 towns. Each row's culture is pinned, so
 * a drift of the birth reds the anti-vacuity arm, not the judge.
 *
 * THE JUDGE: a printed line holding a frozen word (tests/helpers/cultureTrueWords.js) is a VIOLATION unless an ALLOWANCE
 * below reads it. THE ALLOWANCES ARE SHRINK-ONLY: each names the later unit that cures it (127b, U12 — the office words;
 * 127c — the stored prose, one birth pass after 127 and 127b), the line's source and the pages it is read on; each page's
 * file reds when an allowance naming that page reads no line of the grid there (so a cured one is deleted, never kept),
 * and their number may not rise (ALLOWANCE_CEILING).
 */

import { FROZEN_WORD_RE } from '../helpers/cultureTrueWords.js';
import { DOSSIER_STATE_PROSE_WAR_FAITH } from '../../src/data/dossierStateProse/warFaith.generated.js';

/** @typedef {{ seed: string, size: string, culture: string, config?: Record<string, unknown> }} GridRow */

/** @type {ReadonlyArray<GridRow>} */
export const GRID = Object.freeze([
  ...[['germanic', 4], ['latin', 1], ['celtic', 5], ['arabic', 9], ['norse', 6], ['slavic', 3], ['east_asian', 0], ['mesoamerican', 20],
    ['south_asian', 8], ['steppe', 16], ['greek', 31]].map(([culture, i]) => ({ seed: `dp-town-${i}`, size: 'town', culture: String(culture) })),
  // RE-KEYED 2026-12-23 (RUN 22): hamlets 7, 3, 11 and 4 are born of other peoples now; the first hamlet of each of the four cultures again: 14, 10, 15 and 13.
  // Cause: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23), the cultures' among them (d4c98b156a)
  ...[['germanic', 14], ['latin', 10], ['celtic', 16], ['arabic', 5], ['norse', 2], ['slavic', 0], ['east_asian', 21], ['mesoamerican', 15],
    ['south_asian', 13], ['steppe', 1], ['greek', 18]].map(([culture, i]) => ({ seed: `dp-hamlet-${i}`, size: 'hamlet', culture: String(culture) })),
  { seed: 'dp-city-0', size: 'city', culture: 'arabic' },
  { seed: 'dp-metropolis-0', size: 'metropolis', culture: 'arabic' },
  // ONE ROW MORE 2026-12-23 (RUN 22): the row's almshouse prints the line that church-endowment below reads, which no row above prints now; the lowest
  // town of the corpus that does. Cause: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  { seed: 'dp-town-12', size: 'town', culture: 'celtic' },
]);

/**
 * FAITH-CURE AR-8 (the fifteenth chair's ruling on ACCEPT B STOP 2, 2026-12-04): ARM B WIDENED TO THE FAITH DESK'S TEMPLE
 * GROUND (DS-FTH-4 at `faith.templeGround`) AND TO THE DRAFT PDF. The grid above draws none of DS-FTH-4's flag pools (the
 * birth-time stress flags need sliders the census rows do not set), so "The church in Becanha hunts heresy openly…" and the
 * PDF's heading over it printed outside the judge. Three widenings, each judged by the same `judgePage`:
 *   (1) THE ACCEPTANCE READ'S TWO TOWNS (seeds accb-1204-w3-4 "Becanha" and accb-1204-w3-5 "Uaymhuacan"): a city, culture
 *       mesoamerican, magic off, every other control the product's default (the store's random sliders, `randomSliderMode`
 *       true, passed as the create action passes it). Both are born with the heresy flag at 'hunted'.
 *   (2) THE PRINT SIDE: every row's draft-PDF state prose (`printLinesOf`), the chapter kickers and paragraphs as
 *       `pdf/primitives/StateProse.jsx` lays them, on the owner's page (the PDF is the owner's document).
 *   The faith views are judged with the two words below; see `isFaithView` for what else is judged and why.
 *   (3) THE POOL ITSELF: every variant of DS-FTH-4, and since AR-8c of every DS-WAR-* and DS-FTH-* pool
 *       (`warFaithDeskVariants`), in every culture of the grid, because one rendered town draws one variant of each pool and
 *       the pool prints in every culture alike.
 * And two words the table did not list, named with "church" by the acceptance read in the same pool: pulpit and crusade
 * (crusader). They are judged in arm B (`ARM_B_WORD_RE`), not added to the frozen list of arm A.
 */
const ACCEPT_B_CONFIG = Object.freeze({ culture: 'mesoamerican', magicExists: false, _randomizePriorities: true });
/** @type {ReadonlyArray<GridRow>} */
export const FAITH_ROWS = Object.freeze([
  { seed: 'accb-1204-w3-4', size: 'city', culture: 'mesoamerican', config: ACCEPT_B_CONFIG },
  { seed: 'accb-1204-w3-5', size: 'city', culture: 'mesoamerican', config: ACCEPT_B_CONFIG },
]);

/** Every row arm B renders: the census grid, then the faith desk's towns. */
export const ARM_B_ROWS = Object.freeze([...GRID, ...FAITH_ROWS]);

/** The birth config of one row, as the census (a size alone) or the acceptance read (its controls) births it. @param {GridRow} row */
export const rowConfig = (row) => ({ settType: row.size, ...(row.config || {}) });

/**
 * THE SCOPE OF THE WIDENING (measured red on the base cead7ba52 before it was cut to this): the faith views are the Faith tab
 * (the owner's `World/Faith`, the players' page's own Faith tab: a view named `…/Faith`) and the PDF's faith chapter (`print:faith`); they are judged with `ARM_B_WORD_RE` on EVERY row. The census
 * rows' other views stay judged as before, by the frozen list (the PDF's other chapters joining them), and the two acceptance
 * towns are judged on their faith views only. Three lines outside the faith desk, in files outside this cure, red a wider
 * judge and were sent to the chair by name, not allowed here: a power-conflict plot hook "A preacher has named three traders
 * from the pulpit…" (power/conflictIssues.js, dp-town-0), a history line "…Walls, civic buildings, or a cathedral raised
 * from local quarry stone." (data/historyData.js, Becanha) and a power line "The priest has summoned someone before the
 * church court." (power/governanceNarrative.js, Uaymhuacan).
 * @param {string} view @returns {boolean}
 */
export const isFaithView = (view) => /\/(?:Faith|War)$/.test(view) || view === 'print:faith' || view === 'print:war'; // AR-8c: the War tab and the PDF's war chapter too

/** One page's views split into its faith views and the rest. @param {Record<string, string[]>} views */
export const splitFaithViews = (views) => {
  /** @type {Record<string, string[]>} */ const faith = {}; /** @type {Record<string, string[]>} */ const rest = {};
  for (const [k, v] of Object.entries(views)) (isFaithView(k) ? faith : rest)[k] = v;
  return { faith, rest };
};

/** Arm B's words: the frozen list and the two worship words of the faith desk (FAITH-CURE AR-8). */
export const ARM_B_WORD_RE = new RegExp(`${FROZEN_WORD_RE.source}|\\b(?:pulpits?|crusad(?:e|es|er|ers|ing))\\b`, 'i');

/**
 * Every printed string of the draft PDF's state-prose chapters (`pdf/primitives/StateProse.jsx`): each Callout's kicker and
 * paragraph, one line each, keyed by chapter. Read from the element tree the component returns (no PDF is rendered).
 * @param {Record<string, Record<string, string>>} stateProse @param {(props: object) => any} StateProse
 * @returns {Record<string, string[]>}
 */
export function printLinesOf(stateProse, StateProse) {
  /** @type {Record<string, string[]>} */
  const out = {};
  const textOf = (/** @type {any} */ n) => (n == null || typeof n === 'boolean' ? ''
    : typeof n === 'string' || typeof n === 'number' ? String(n)
      : Array.isArray(n) ? n.map(textOf).join('') : textOf(n.props?.children));
  for (const tab of Object.keys(stateProse || {})) {
    const el = StateProse({ stateProse, tab });
    if (!el) continue;
    const callouts = [].concat(el.props.children).flat();
    out[`print:${tab}`] = callouts.flatMap((c) => [].concat(c?.props?.children).flat().map(textOf).filter(Boolean));
  }
  return out;
}

/**
 * Every variant of the war-and-faith desk, by block and pool (DS-WAR-*, DS-FTH-*; FAITH-CURE AR-8c, the fifteenth chair's
 * ruling of 2026-12-04, 18:54 UTC: the whole document walked, not only the temple ground). @returns {Record<string, string[]>}
 */
export function warFaithDeskVariants() {
  return Object.fromEntries(Object.entries(DOSSIER_STATE_PROSE_WAR_FAITH).flatMap(([id, block]) =>
    Object.entries(block.pools).map(([k, vs]) => [`${id} ${k}`, vs.map((v) => v.text)])));
}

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
export const ALLOWANCES = Object.freeze([
  // 127c (the ruling 127-2, Q2: ONE birth pass over the stored prose, after 127 and 127b; its wording table first)
  { id: 'sexton', unit: '127c', source: 'institutionDescVariants.js (Parish burial grounds) -> institutions[].desc', pages: ['owner', 'players'], re: /\bsexton\b/i },
  { id: 'church-embedded', unit: '127c', source: 'power/rulingStructure.js:598 -> powerStructure', pages: ['owner', 'players'], re: /The faith has a settled place in public life; its leaders are asked about appointments/ },
  { id: 'woodcarver-church', unit: '127c', source: 'institutionalCatalog.js / institutionDescVariants.js (Woodcarver) -> institutions[].desc', pages: ['owner', 'players'], re: /sacred images and reliquaries/ },
  { id: 'church-land', unit: '127c', source: 'factionDynamics.js:764 -> powerStructure.factionRelationships[].narrative', pages: ['owner', 'players'], re: /Church land exemptions and the church's rules/ },
  { id: 'church-endowment', unit: '127c', source: 'institutionDescVariants.js (Almshouse) -> institutions[].desc', pages: ['owner', 'players'], re: /church endowment/i },
  { id: 'parish-priest-rites', unit: '127c', source: 'institutionServices.js (Access to parish church) -> availableServices', pages: ['owner', 'players'], re: /said by the parish priest/ },
  { id: 'npc-no-say-church', unit: '127c', source: 'npcStructureVariants.js -> npcs[] constraint', pages: ['owner'], re: /no say over the church or its clergy/ },
  // 127c's DISPLAY pool (not stored; named to the chair as an omission of TABLE-127): the Overview's town-image desk
  { id: 'overview-cathedral', unit: '127c', source: 'data/dossierStateProse/general.generated.js (the Overview desk)', pages: ['owner', 'players'], re: /given it from the cathedral|cathedral stands taller|keeps a cathedral, a bishop's church|by the cathedral bells|cathedral stands over the settlement|cathedral's spire/ },
]);

/** The allowances may never grow past this count (lower it as they are cured). */
// CL-3a (unit CL, the chair's ruling of 2026-12-05): 17 -> 14. Three allowances read no line of the grid any more and leave by
// this file's law: ecclesiastical-courts, quarter-parish and prelate. The grid reads them only in its two city rows, which are
// Arabic (dp-city-0, dp-metropolis-0), where `institutionDescShown.js` now prints each line's twin
// (`institutionDescChurchTwins.js`). The six European cultures keep these words by the same ruling, and no European city is in
// the grid.
// SOUTH ASIAN BUILD 1, U1 (E-150): 14 -> 11. Three allowances read no line of the grid any more and leave by this file's law:
// parish-served, crisis-church-gains and parishioner-hook, which `churchLinesElsewhere.js` now prints in the culture's plain
// word in a town of the five (the services leaf, the crisis page, the plot hooks). The six keep these words by the same ruling.
// THE LAW OF THE SEAT AND THE RULERS' TITLES BY PEOPLE (RUN 2, 2026-12-22; RULE-OF-THE-SEAT, R83): 11 -> 8. Three allowances read no line of
// the grid any more and leave by this file's law: office-alderman, church-temporal and council-aldermen, which a settlement born today,
// whose government is no power and whose ruler takes the people's own title, does not print.
// EVERY MAJOR POWER FOR EVERY SETTLEMENT (R126, 81215189b0; named by the twenty-sixth chair, 2026-12-23): 8 -> 9. The merchants and the
// faith now stand beside each other in dp-town-1, so the old line two branches under church-land's prints there: church-charities.
// RUN 22, 2026-12-23: 9 -> 8. church-charities reads no line of the grid any more and leaves by this file's law: dp-town-1's merchants and faith
// do not stand so now, and no birth of the corpus prints the line (dp-town, dp-city and dp-metropolis -0..199). The judge is the stricter for it:
// a row that prints it again is a violation. Cause: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
export const ALLOWANCE_CEILING = 8;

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
      const at = stripped.search(frozen); // the hit in its own words: 110 characters each side (a long line's head can hide it)
      const from = Math.max(0, at - 110);
      violations.push(`[${tab}] ${from ? '…' : ''}${stripped.slice(from, at + 110)}${at + 110 < stripped.length ? '…' : ''}`);
    }
  }
  return { violations, used };
}
