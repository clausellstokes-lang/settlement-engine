/**
 * houseNameCallers.scan.test.js - THE LABEL SEAM'S CALLERS, READ AGAINST THE DOOR (NAMES BUILD 1, unit 2; the chair's N-8
 * point 4 (a) and (b), N-13 point 2 (d), N-17 point 8 (b); CULTURE NAMES MEASURE 1's CN-4, its first half).
 *
 * A source scan over every file under `src/` that imports the label seam (`domain/display/institutionDisplayName.js`) or
 * the seam read through the door (`domain/display/institutionDisplayNameShown.js`). Each such file is one of three:
 *   - IT READS THE DOOR: it calls `houseNameShownIn`, `institutionHouseLabelShownIn`, `institutionDisplayNameShownIn` or
 *     `institutionStoredNameShownIn` (a site that printed the stored name raw),
 *     or `houseLabelsInTextShownIn` (a stored sentence read at print, the door's twin of `houseLabelsInText`; NAMES BUILD 6),
 *     and is in neither list below;
 *   - NAMED: it prints no house's name to a reader of a town, or is not this lane's to write, and the reason stands beside
 *     it; it never moves;
 *   - PENDING: a print site not yet moved to the door, moved by a later batch of this unit. THE LIST ONLY SHRINKS: its
 *     length is pinned exactly, so a batch that moves a file takes its row out and lowers the figure.
 * A new importer that is in neither list and does not read the door reds here. A row whose file no longer imports the
 * seam reds here (a stale row). The scan is by file: a file that reads the door at one site and prints the seam at
 * another stays PENDING until every print site in it reads the door (STATE names the sites).
 *
 * REDS WHEN: an importer is unclassed; a row is stale; the PENDING figure is not exact; the detector cannot tell a file
 * that reads the door from one that does not.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../..', import.meta.url));

/** The files that never move, each with why. */
const NAMED = Object.freeze({
  'src/domain/display/churchLinesElsewhere.js': 'the door itself (the cultures\' lane\'s leaf)',
  'src/domain/display/institutionDisplayNameShown.js': 'the seam read through the door (this unit\'s own)',
  'src/components/compendium/CatalogTabs.jsx': 'the Compendium: a browse of the catalogue with no town in view prints the neutral name',
  'src/components/compendium/institutionSearchEntries.js': 'the Compendium\'s search entries: no town in view',
  'src/components/compendium/customContentPrinted.js': 'the Compendium: the maker\'s own content page, no town in view (rows 1411, 1426)',
  'src/components/admin/usage/pickedNames.js': 'the developer page\'s list of the catalogue\'s names behind the codes of names_picked (USAGE 1): no town in view',
  'src/components/generate/formNames.js': 'the form\'s lists, before any town is made: no town in view',
  'src/generators/economy/viability.js': 'writes a stored sentence at birth; nothing stored moves; read at print by unit 4 (CN-5)',
  'src/generators/people/goals.js': 'writes a stored sentence at birth (a goal); nothing stored moves; read at print by unit 4 (CN-5)',
  'src/generators/resourceGenerator.js': 'writes a stored sentence at birth; nothing stored moves; read at print by unit 4 (CN-5)',
  'src/domain/townEdit/institutionChoices.js': 'the maker\'s pick list: its search looks a catalogue name up (`searchHolds`) and prints no word of it; the page prints each row through the door (CURES AFTER 20, row 8)',
  'src/domain/display/galleryVeil.js': 'lists a house\'s printed forms for a veil (reads `houseNameFormsOf`); prints nothing',
  'src/domain/display/playersFeedAtRest.js': 'lists a house\'s printed forms for a veil (reads `houseNameFormsOf`); prints nothing',
  'src/domain/coherence/pageCensusFindings.js': 'a census finding that tests a display name for a count range; prints no house\'s name',
  'src/components/new/SupplyChainsPanel.jsx': 'its `ChainRow` is the Compendium\'s chain renderer alone (no town in view); the dossier\'s chain facts print through `chainHouses.js`',
  // src/components/organic/proving/ResourcesLedger.jsx LEFT (2026-12-14, TABS SWITCH A 2): the ledger took the Resources tab's path,
  // and its "Needs" line reads the door as the old card did; the file reads the door and is classed by the scan itself.
  // NAMES BUILD 4 (batch `src/domain/display` (c); N-33 point 3 (d): a matcher is NAMED with why)
  'src/domain/display/impairedListShown.js': 'a MATCHER: finds a roster house by the name the stored siege line (`viability.js`, written at birth) carries; the names it prints are that stored sentence\'s, read at print by unit 4 (CN-5)',
  // NAMES BUILD 5 (batch `src/domain/dossier`; N-33 point 3 (d): a service's label that is no house's name is NAMED with why)
  'src/domain/dossier/entityLinks.js': 'a SERVICE\'s label (`readCurrentName` and the services\' link targets): a service\'s own name, no house\'s; two service names equal house stored names ("Weekly market", "Black market bazaar") and are the service, not the house',
  // NAMES BUILD 6 (batch `src/pdf/sections` (b))
  'src/pdf/sections/SupplyChainFlow.jsx': 'its nodes print the houses `chainHousesOf` names, which reads the door handed the card\'s town (NAMES BUILD 4, batch `src/domain/display` (a)); the seam at the node reads that printed name; held by `tests/pdf/houseNamesPrintBatchB.test.jsx`',
  'src/pdf/sections/EconomicsTrade.jsx': 'prints no house\'s name: its two `chainHousesOf` calls hand an empty roster, so they name no house, and its seam reads a custom chain\'s flow of goods',
  // NAMES ROWS BUILD 7, unit 3 (the meeting with the join, merge 24; signed by the chair in START-NAMES-ROWS-BUILD-7 point 3
  // for a file that prints no house's name): the new look's two views that only ORDER. Their pages print through the door
  // (held by `tests/components/houseNamesProvingBatch.test.jsx`). JOIN CURES 11, unit 2: `powerView.js` left this list; every
  // sort key of it reads the door, as its register prints (held by `tests/ui/powerRegisterProves.test.jsx` (l)).
  // SEARCH IDEAS (2026-12-25; N-33 point 3 (d): a matcher is NAMED with why)
  'src/domain/search/searchThings.js': 'a MATCHER: what a typed word may find a house by (its names, printed, stored and earlier, and its services\'); no town in view; it prints nothing',
  'src/components/compendium/compendiumSearchList.js': 'a MATCHER over the Compendium\'s own entries (no town in view): the services an entry\'s row prints, to be found by; it prints nothing',
  // RE-AIMED 2026-12-25: a new reader of the catalogue alone (what an institution needs and makes, and who uses it), by 57b845808
  'src/domain/supply/institutionSupply.js': 'reads the catalogue and the recipes alone, no town in view: the takers it names are kinds of institution, by their neutral names',
  'src/components/new/tabs/institutionsView.js': 'prints no house\'s name: the seam is the sort key of a house\'s services (A to Z); the roll prints each service through the door',
});

/** The print sites not yet moved to the door; this list only shrinks. */
const PENDING = Object.freeze([
]);

/** THE PENDING FIGURE, exact: lowered by each batch that moves a file. */
/**
 * PRINT SITES BEYOND THE SEAM: a file that prints a house's name WITHOUT the label seam, so the import scan cannot see it.
 * Each joins by the chair's word (08:19 UTC on 2026-12-13, on the magic tab's house line in `MagicTab.jsx`: "Every site that prints a house's name
 * goes through the door"), each with its site; it counts in the pending figure and leaves when it reads the door.
 */
const PENDING_BEYOND = Object.freeze({
  // NAMES BUILD 5 (the daily life batch, N-35 point 3 (b)): `src/domain/dailyLife.js :: sayDeclared` hands the sentence noun
  // the record at its ten callers and left this list; `tests/domain/houseNamesDailyLifeBatch.test.js` holds it.
});

/** THE PENDING FIGURE, exact: both lists together; lowered by each batch that moves a file. */
// NAMES BUILD 6, batch `src/pdf/sections` (b), 2026-12-14: `DefenseSecurity.jsx` and `Services.jsx` moved (held by
// `tests/pdf/houseNamesPrintBatchB.test.jsx`); `Institutions.jsx` and `NotableNPCs.jsx` already read the door (the card title, the
// NPC's house, SOUTH ASIAN BUILD 1), their other seam reads keys or a SERVICE's own label (N-45 point 5); two NAMED. 12 to 6.
// NAMES BUILD 6, batch `src/pdf/lib`, 2026-12-14: the defence and institutions headlines and a resource row's "Needs" read
// the door (held by `tests/pdf/houseNamesPrintLibBatch.test.jsx`); the slice's own `name` stays the display name, a join key. 6 to 4.
// NAMES BUILD 6, batch `src/pdf/primitives/EntityRef.jsx`, 2026-12-14: a printed link to a house reads the door, handed the
// print's record by its one road (held by `tests/pdf/houseNamesEntityRefBatch.test.jsx`). 4 to 3.
// NAMES BUILD 6, unit 4 (CN-5), 2026-12-14: the stored sentences read at print through the door's twin
// (`houseLabelsInTextShownIn`; held by `tests/domain/display/houseNamesStoredSentences.test.jsx`). 3 to 0: NOTHING PENDING.
const PENDING_FIGURE = 0;

/** Does this file's text import the seam, or the seam through the door? @param {string} source @returns {boolean} */
export const importsTheSeam = (source) => /from\s+['"][^'"]*\/(?:institutionDisplayName|institutionDisplayNameShown)(?:\.js)?['"]/.test(source);

/** Does this file's text call the door? @param {string} source @returns {boolean} */
export const readsTheDoor = (source) => /\b(?:houseNameShownIn|institutionHouseLabelShownIn|institutionDisplayNameShownIn|institutionDisplayNameStraightIn|institutionStoredNameShownIn|houseLabelsInTextShownIn)\s*\(/.test(source);

/** @param {string} dir @returns {string[]} every .js and .jsx file under it, relative to the root */
function walk(dir) {
  /** @type {string[]} */ const out = [];
  for (const entry of readdirSync(join(ROOT, dir))) {
    const rel = `${dir}/${entry}`;
    if (statSync(join(ROOT, rel)).isDirectory()) out.push(...walk(rel));
    else if (/\.(?:js|jsx)$/.test(entry)) out.push(rel);
  }
  return out;
}

const IMPORTERS = walk('src').filter((f) => importsTheSeam(readFileSync(join(ROOT, f), 'utf8')))
  .filter((f) => f !== 'src/domain/display/institutionDisplayName.js').sort();

describe('unit 2: every caller of the label seam reads the door, or is named with why, or is pending', () => {
  test('the scan finds the seam\'s callers (anchored: the door\'s own surfaces are among them)', () => {
    expect(IMPORTERS.length).toBeGreaterThan(40);
    expect(IMPORTERS).toContain('src/components/new/tabs/InstitutionsTab.jsx');
    expect(relative(ROOT, join(ROOT, 'src'))).toBe('src');
  });

  test('no importer is unclassed: each is named, pending, or reads the door', () => {
    const unclassed = IMPORTERS.filter((f) => !Object.hasOwn(NAMED, f) && !PENDING.includes(f)
      && !readsTheDoor(readFileSync(join(ROOT, f), 'utf8')));
    expect(unclassed, 'importers of the seam that do not read the door and are in no list').toEqual([]);
  });

  test('no row is stale: every named and pending file still imports the seam', () => {
    const stale = [...Object.keys(NAMED), ...PENDING].filter((f) => !IMPORTERS.includes(f));
    expect(stale).toEqual([]);
  });

  test('a row beyond the seam is live: its file stands and does not yet read the door (else its row comes out)', () => {
    const done = Object.keys(PENDING_BEYOND).filter((f) => readsTheDoor(readFileSync(join(ROOT, f), 'utf8')));
    expect(done).toEqual([]);
  });

  test('the pending list only shrinks: its figure is exact', () => {
    expect(PENDING.length + Object.keys(PENDING_BEYOND).length).toBe(PENDING_FIGURE);
    expect(new Set(PENDING).size).toBe(PENDING.length);
  });

  test('the detector can see: a file that reads the door is told from one that prints the seam alone', () => {
    const seamAlone = "import { institutionHouseLabel } from '../domain/display/institutionDisplayName.js';\nconst a = institutionHouseLabel(h);";
    const door = "import { institutionHouseLabelShownIn } from '../domain/display/institutionDisplayNameShown.js';\nconst a = institutionHouseLabelShownIn(h, town);";
    expect(importsTheSeam(seamAlone)).toBe(true);
    expect(readsTheDoor(seamAlone)).toBe(false);
    expect(importsTheSeam(door)).toBe(true);
    expect(readsTheDoor(door)).toBe(true);
  });
});

describe('unit 2: the seam read through the door (`institutionDisplayNameShown.js`)', async () => {
  const { institutionHouseLabelShownIn, institutionDisplayNameShownIn, institutionStoredNameShownIn } = await import('../../../src/domain/display/institutionDisplayNameShown.js');
  const { institutionDisplayName, institutionHouseLabel } = await import('../../../src/domain/display/institutionDisplayName.js');
  const RECORDS = { south_asian: { config: { culture: 'south_asian' } }, blend: { config: { culture: 'mixed' } }, germanic: { config: { culture: 'germanic' } }, none: {} };

  // RE-AIMED 2026-12-14 by NAMES ROWS B 1 (COMMON point 16 (a), N-96): the Germanic-inspired "Druid Circle" row is built (N-39 point 3 (e)), so a town of it prints "Grove Circle": the pin moved by exactly its ruled cell.
  test('the one row the table holds: "Druid Circle" prints "Grove Circle" in a town of the five, a blend and a culture of the six whose row is built, as stored with no culture', () => {
    for (const read of [institutionHouseLabelShownIn, institutionDisplayNameShownIn]) {
      expect(read('Druid Circle', RECORDS.south_asian)).toBe('Grove circle');
      expect(read({ name: 'Druid Circle' }, RECORDS.blend)).toBe('Grove circle');
      expect(read('Druid Circle', RECORDS.germanic)).toBe('Grove circle');
      expect(read('Druid Circle', RECORDS.none)).toBe('Druid circle');
    }
  });

  test('a house with no row prints exactly what the seam prints today, in every culture: the label, or the display name with its brackets', () => {
    // 2026-12-13, NAMES ROWS BUILD 3, by the chair's ruling N-38 (on N-36 point 2 (c)): the sample 'Parish churches (2-5)'
    // swapped for 'Carpenters (5-15)', since the ruled row of N-36 point 2 (c) gives that rung a row in the South-Asian-inspired.
    // The case's property is unchanged; only its sample. A sample a ruled row makes stale is swapped by that row's builder.
    for (const name of ['Merchant guilds (15-40)', 'Carpenters (5-15)', 'Inn (multiple)', 'Cathedral (10,000+ only)', 'Stormwatch Keep']) {
      for (const record of Object.values(RECORDS)) {
        expect(institutionHouseLabelShownIn(name, record)).toBe(institutionHouseLabel(name));
        expect(institutionDisplayNameShownIn(name, record)).toBe(institutionDisplayName(name));
      }
    }
  });

  test('a site that printed the stored name raw (NAMES BUILD 2): the door\'s cell where held, else the stored name exactly, brackets and all', () => {
    expect(institutionStoredNameShownIn('Druid Circle', RECORDS.south_asian)).toBe('Grove circle');
    expect(institutionStoredNameShownIn('Druid Circle', RECORDS.blend)).toBe('Grove circle');
    expect(institutionStoredNameShownIn('Druid Circle', RECORDS.germanic)).toBe('Grove circle'); // RE-AIMED 2026-12-14 by NAMES ROWS B 1 (COMMON point 16 (a), N-96): the Germanic-inspired "Druid Circle" row is built (N-39 point 3 (e)), so a town of it prints "Grove Circle": the pin moved by exactly its ruled cell.
    expect(institutionStoredNameShownIn('Druid Circle', RECORDS.none)).toBe('Druid Circle');
    for (const name of ['Merchant guilds (15-40)', 'Gates (if walled)', 'Smuggling Network', 'Stormwatch Keep']) {
      for (const record of Object.values(RECORDS)) expect(institutionStoredNameShownIn(name, record)).toBe(name);
    }
  });
});
