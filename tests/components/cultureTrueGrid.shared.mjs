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
export const ALLOWANCES = Object.freeze([
  // 127b (U12, the ruling 127-1 item 2): the leader's office written at birth from today's table (officeTitles.js ::
  // OFFICE_TITLES, castPowers.js:436): "Guild Council" -> "Alderman" (its card's honorific, its seat line, its ties)
  { id: 'office-alderman', unit: '127b', source: 'officeTitles.js :: OFFICE_TITLES (castPowers.js:436)', pages: ['owner', 'players'], re: /\bAlderman\b/ },
  // 127c (the ruling 127-2, Q2: ONE birth pass over the stored prose, after 127 and 127b; its wording table first)
  { id: 'sexton', unit: '127c', source: 'institutionDescVariants.js (Parish burial grounds) -> institutions[].desc', pages: ['owner', 'players'], re: /\bsexton\b/i },
  { id: 'church-embedded', unit: '127c', source: 'power/rulingStructure.js:598 -> powerStructure', pages: ['owner', 'players'], re: /Church institutions are well-embedded in civic life/ },
  { id: 'church-temporal', unit: '127c', source: 'power/rulingStructure.js, power/claimStanding.js -> powerStructure', pages: ['owner', 'players'], re: /Church holds substantial temporal power/ },
  { id: 'woodcarver-church', unit: '127c', source: 'institutionalCatalog.js / institutionDescVariants.js (Woodcarver) -> institutions[].desc', pages: ['owner', 'players'], re: /sacred images and reliquaries/ },
  { id: 'church-land', unit: '127c', source: 'factionDynamics.js:764 -> powerStructure.factionRelationships[].narrative', pages: ['owner', 'players'], re: /Church land exemptions and the church's rules/ },
  { id: 'church-endowment', unit: '127c', source: 'institutionDescVariants.js (Almshouse) -> institutions[].desc', pages: ['owner', 'players'], re: /church endowment/i },
  { id: 'ecclesiastical-courts', unit: '127c', source: 'institutionDescVariants.js / institutionDescColour.js (courts) -> institutions[].desc', pages: ['owner', 'players'], re: /\becclesiastical\b/ },
  { id: 'quarter-parish', unit: '127c', source: 'institutionDescVariants.js (Parish churches) -> institutions[].desc', pages: ['owner', 'players'], re: /keeps its own parish/ },
  { id: 'prelate', unit: '127c', source: 'institutionDescVariants.js (Great cathedral) -> institutions[].desc', pages: ['owner', 'players'], re: /seat of the region's highest prelate/ },
  { id: 'council-aldermen', unit: '127c', source: 'power/rulingStructure.js -> powerStructure.factions[].desc', pages: ['owner', 'players'], re: /A full council governs the city: aldermen/ },
  { id: 'parish-served', unit: '127c', source: 'institutionServices.js -> availableServices', pages: ['owner', 'players'], re: /Every parish served/ },
  { id: 'parish-priest-rites', unit: '127c', source: 'institutionServices.js (Access to parish church) -> availableServices', pages: ['owner', 'players'], re: /said by the parish priest/ },
  { id: 'npc-no-say-church', unit: '127c', source: 'npcStructureVariants.js -> npcs[] constraint', pages: ['owner'], re: /no say over the church or its clergy/ },
  { id: 'crisis-church-gains', unit: '127c', source: 'crisis/crisisCast.js -> stress.cast', pages: ['owner'], re: /the church gains while the seat struggles/ },
  { id: 'parishioner-hook', unit: '127c', source: 'a plot-hook template -> npcs[].plotHooks[]', pages: ['owner'], re: /A parishioner confessed/ },
  // 127c's DISPLAY pool (not stored; named to the chair as an omission of TABLE-127): the Overview's town-image desk
  { id: 'overview-cathedral', unit: '127c', source: 'data/dossierStateProse/general.generated.js (the Overview desk)', pages: ['owner', 'players'], re: /given it from the cathedral|cathedral stands taller|keeps a cathedral, a bishop's church|by the cathedral bells|cathedral dominates the skyline|cathedral's spire/ },
  // 127c's faction-name pool (the thirteenth chair's 127-11, 2026-11-30: "in scope of the point, not of U6b"): a religious
  // FACTION's name drawn from the pool, not a government's
  { id: 'faction-pool-ecclesiastical', unit: '127c', source: 'data/powerData.js (the religious faction-name pool)', pages: ['owner', 'players'], re: /\bThe Ecclesiastical Council\b|\bthe Ecclesiastical Council\b/ },
]);

/** The allowances may never grow past this count (lower it as they are cured). 17 -> 18 by the chair's 127-11 (one named entry). */
export const ALLOWANCE_CEILING = 18;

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
