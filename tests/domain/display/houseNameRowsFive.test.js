/**
 * houseNameRowsFive.test.js - THE FIVE CULTURES' ROWS AS DATA (NAMES ROWS BUILD 1, unit 5 of the names' order;
 * START-NAMES-BUILD-2 step 5 (a) to (f); the chair's N-20 point 11). One culture a commit; the cultures built are those
 * not in `NOT_YET_BUILT` (`houseNameCells.data.js`).
 *
 * REDS WHEN, for a culture built: a built row does not print its new name through the door in a town of that culture,
 * or prints anything but today's label in a culture where it has no cell built (A CULTURE WITH NO CELL PRINTS AS TODAY; the
 * six, until each culture's commit), in a record that names no culture, or anything but the plain column in a
 * blend; a line of a built house (its catalogue descriptions at each tier, their variants and late siblings, its services'
 * names and lines), as a town of that culture prints it, still carries the word its new name leaves; a face's role word
 * that follows a built row is not printed in that culture, or moves in a culture of the six with no role word for it or with
 * no culture; THE DOOR'S GUARANTEE
 * (N-11 point 6) fails for a built row: the house withheld, a line naming it as the door prints it in that culture and in a
 * blend is still on the players' record at rest or in the realm feed made for players.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { INSTITUTION_FAMILIES, INSTITUTION_TIERS, familyNamesByTier, institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { INSTITUTION_DESC_VARIANTS, DESC_LATE_SIBLINGS, DESC_VARIANT_SIBLINGS } from '../../../src/data/institutionDescVariants.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { churchLineShown, houseNameShownIn, titleShownIn, HOUSE_NAMES_BY_CULTURE } from '../../../src/domain/display/churchLinesElsewhere.js';
import { institutionHouseLabel } from '../../../src/domain/display/institutionDisplayName.js';
import { CHURCH_WORD_CULTURES } from '../../../src/domain/display/churchWordCultures.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { DIALS } from '../../components/pageCensusWalk.shared.mjs';
import { playersRecordAtRest } from '../../../src/domain/display/playersRecordAtRest.js';
import { playersFeedAtRest } from '../../../src/domain/display/playersFeedAtRest.js';
import { CELL_CULTURES, HOUSE_NAME_CELLS, LINE_OLD_WORDS, NOT_YET_BUILT, ROLE_WORDS_SHOWN, WAITING } from './houseNameCells.data.js';

const town = (/** @type {string} */ culture) => ({ config: { culture } });
const BUILT = CELL_CULTURES.filter((c) => !NOT_YET_BUILT.includes(c));

/** NAMES ROWS BUILD 5 (2026-12-13; START-NAMES-ROWS-BUILD-4 point 4): A CULTURE WITH NO CELL PRINTS AS TODAY. The cultures of
 * the six in which a stored house has no cell built (today all six, every one waiting in `NOT_YET_BUILT`), and those with no
 * role word for a stored title. @param {string} stored */
const noCellIn = (stored) => CHURCH_WORD_CULTURES.filter((c) => {
  const cell = HOUSE_NAME_CELLS[stored]?.[c];
  return !(cell && (cell.kind === 'NEW' || cell.kind === 'RULED') && !NOT_YET_BUILT.includes(c) && !Object.hasOwn(WAITING[c] || {}, stored));
});
const noRoleWordIn = (/** @type {string} */ title) => CHURCH_WORD_CULTURES.filter((c) => !Object.hasOwn(ROLE_WORDS_SHOWN[c] || {}, title));

/** The built rows of a culture: a NEW or RULED cell whose name is not today's label, and that does not wait.
 * @param {string} culture @returns {Array<[string, string]>} */
const rowsOf = (culture) => Object.entries(HOUSE_NAME_CELLS)
  .filter(([stored, cells]) => (cells[culture].kind === 'NEW' || cells[culture].kind === 'RULED') && cells[culture].name !== institutionHouseLabel(stored) && !Object.hasOwn(WAITING[culture] || {}, stored))
  .map(([stored, cells]) => [stored, /** @type {string} */ (cells[culture].name)]);

/** Every line that belongs to a house: its catalogue descriptions at each tier, their variants and late siblings, its
 * services' names and lines. @param {string} name @returns {string[]} */
const linesOf = (name) => {
  const out = new Set();
  for (const tier of INSTITUTION_TIERS) for (const [shelf, block] of Object.entries(institutionalCatalog[tier] || {})) {
    if (!block[name]) continue;
    const fam = INSTITUTION_FAMILIES.find((fm) => fm.shelf === shelf && familyNamesByTier(fm).some((e) => e.tier === tier && e.name === name));
    const entry = fam ? { ...(fam.shared || {}), ...fam.at[tier] } : {};
    if (typeof entry.desc === 'string') out.add(entry.desc);
    const key = `${tier}|${shelf}|${name}`;
    (INSTITUTION_DESC_VARIANTS[key] || []).forEach((v, i) => {
      const text = typeof v === 'string' ? v : v?.text;
      if (typeof text === 'string') out.add(text);
      for (const sib of DESC_LATE_SIBLINGS?.[`variant:${key}#${i}`] || []) { const t = typeof sib === 'string' ? sib : sib?.text; if (typeof t === 'string') out.add(t); }
    });
  }
  for (const [svc, def] of Object.entries(INSTITUTION_SERVICES[name] || {})) { out.add(svc); if (typeof def?.desc === 'string') out.add(def.desc); }
  return [...out];
};

describe.each(BUILT.length ? BUILT : ['(none built)'])('THE ROWS OF %s', (culture) => {
  const rows = BUILT.includes(culture) ? rowsOf(culture) : [];

  test('a town of the culture prints each new name; a culture with no cell, a record of no culture and a blend print as before', () => {
    const wrong = [];
    for (const [stored, name] of rows) {
      const label = institutionHouseLabel(stored);
      if (houseNameShownIn(stored, town(culture)) !== name) wrong.push(`${culture}: ${stored} prints "${houseNameShownIn(stored, town(culture))}", not "${name}"`);
      for (const other of noCellIn(stored)) if (houseNameShownIn(stored, town(other)) !== label) wrong.push(`${other}: ${stored}`);
      if (houseNameShownIn(stored, {}) !== label) wrong.push(`no culture: ${stored}`);
      const plain = Object.hasOwn(HOUSE_NAMES_BY_CULTURE, stored) && HOUSE_NAMES_BY_CULTURE[stored].plain ? HOUSE_NAMES_BY_CULTURE[stored].plain : label;
      if (houseNameShownIn(stored, town('mixed')) !== plain) wrong.push(`blend: ${stored} (the plain column, N-20 point 11 (f))`);
    }
    expect(wrong).toEqual([]);
  });

  test('no line of a built house, as a town of the culture prints it, carries the word its new name leaves', () => {
    const stuck = [];
    for (const [stored] of rows) {
      const old = (LINE_OLD_WORDS[culture] || {})[stored];
      if (!old) continue;
      for (const line of linesOf(stored)) {
        const shown = String(churchLineShown(line, town(culture)));
        if (new RegExp(old.source, old.flags.replace('g', '')).test(shown)) stuck.push(`${stored}: "${shown}"`);
      }
    }
    expect(stuck).toEqual([]);
  });

  test('a face\'s role word that follows a built row prints in the culture, and as before in a culture with no role word for it and with no culture', () => {
    const wrong = [];
    for (const [stored, word] of Object.entries(ROLE_WORDS_SHOWN[culture] || {})) {
      if (titleShownIn(stored, town(culture)) !== word) wrong.push(`${culture}: ${stored}`);
      const cap = stored.charAt(0).toUpperCase() + stored.slice(1);
      if (titleShownIn(cap, town(culture)) !== word.charAt(0).toUpperCase() + word.slice(1)) wrong.push(`${culture}: ${cap}`);
      for (const other of noRoleWordIn(stored)) if (titleShownIn(stored, town(other)) !== stored) wrong.push(`${other}: ${stored}`);
      if (titleShownIn(stored, {}) !== stored) wrong.push(`no culture: ${stored}`);
    }
    expect(wrong).toEqual([]);
  });
});

// N-44 point 4 (c) (2026-12-13; NAMES ROWS BUILD 5): in the Mesoamerican-inspired, a woman who holds the abbot's or the
// senior abbot's seat prints "the head priestess" beside the man's "the head priest"; a culture with no role word for it and no culture as before.
test('N-44 point 4 (c): the abbot\'s and the senior abbot\'s seats print the head priest, and for a woman, and for the abbess and the senior abbess, the head priestess', () => {
  const wrong = [];
  for (const stored of ['the abbess', 'the senior abbess']) { // N-49 point 3: the keys a woman's card carries
    for (const gender of [undefined, 'female']) {
      if (titleShownIn(stored, town('mesoamerican'), gender) !== 'the head priestess') wrong.push(`mesoamerican ${gender}: ${stored}`);
      for (const other of noRoleWordIn(stored)) if (titleShownIn(stored, town(other), gender) !== stored) wrong.push(`${other} ${gender}: ${stored}`);
      if (titleShownIn(stored, {}, gender) !== stored) wrong.push(`no culture ${gender}: ${stored}`);
    }
  }
  for (const stored of ['the abbot', 'the senior abbot']) {
    for (const [gender, word] of /** @type {Array<[string | undefined, string]>} */ ([[undefined, 'the head priest'], ['male', 'the head priest'], ['female', 'the head priestess']])) {
      if (titleShownIn(stored, town('mesoamerican'), gender) !== word) wrong.push(`mesoamerican ${gender}: ${stored}`);
      for (const other of noRoleWordIn(stored)) if (titleShownIn(stored, town(other), gender) !== stored) wrong.push(`${other} ${gender}: ${stored}`);
      if (titleShownIn(stored, {}, gender) !== stored) wrong.push(`no culture ${gender}: ${stored}`);
    }
  }
  expect(wrong).toEqual([]);
});

// T-12 point 2 (a), T-8 point 1 (a) (NAMES ROWS B 4): THE GREAT BURIAL GROUNDS' TWO SIEGE LINES, which a town under siege prints
// in place of two lines of the house, print as signed in each of the four cultures that take the row whole, once it is built
// there; the others join as they are built.
const SIEGE_SIGNED = Object.freeze([
  'The old grounds filled generations ago and take none now but the families who hold ground there. Since the siege closed the roads, no cart goes out to the new ground, and the newly dead are laid wherever the old grounds can find room. Who lies in the old ground and who in the new is settled by what a family endowed.',
  'The old plots are full, and with the roads cut the newly dead are laid wherever room can be found among them. What a family endowed decides who lies in the old ground and who in the new.',
]);
// T-16 point 6 (c) (NAMES ROWS B 5): the three cultures built earlier, each with its own two signed siege lines.
const SIEGE_SIGNED_OLDER = Object.freeze({
  latin: Object.freeze([
    'The old grounds filled generations ago, so the dead are lifted once their term is up and their bones placed in the tombs to make room for the next. Since the siege closed the roads, no cart goes out to the new ground, and the newly dead wait in the tombs. Who is lifted and who is left where they lie is settled by what a family endowed.',
    'The tombs hold what the old plots gave up, and with the roads cut they now hold the newly dead as well. What a family endowed decides who is lifted and who is left.',
  ]),
  greek: Object.freeze([
    'The old grounds filled generations ago, so the dead are lifted once their term is up and their bones placed in the tombs to make room for the next. Since the siege closed the roads, no cart goes out to the new ground, and the newly dead wait in the tombs. Who is lifted and who is left where they lie is settled by what a family endowed.',
    'The tombs hold what the old plots gave up, and with the roads cut they now hold the newly dead as well. What a family endowed decides who is lifted and who is left.',
  ]),
  norse: Object.freeze([
    'The old grounds filled generations ago, so the dead are lifted once their term is up and their bones reburied to make room for the next. Since the siege closed the roads, no cart goes out to the new ground, and the newly dead wait at the mounds. Who is lifted and who is left where they lie is settled by what a family endowed.',
    'The mounds hold what the old plots gave up, and with the roads cut they now hold the newly dead as well. What a family endowed decides who is lifted and who is left.',
  ]),
});
test('T-12 point 2 (a): the Great burial grounds\' two siege lines print as signed in each of the four cultures built with the row', () => {
  const own = linesOf('Burial grounds and charnel house');
  const siege = own.flatMap((line) => (DESC_VARIANT_SIBLINGS[line] || []).filter((sib) => sib.crisis?.includes('under_siege')).map((sib) => sib.text));
  expect(siege.length).toBe(2);
  const four = ['east_asian', 'arabic', 'mesoamerican', 'steppe'].filter((c) => BUILT.includes(c) && rowsOf(c).some(([stored]) => stored === 'Burial grounds and charnel house'));
  expect(four.length).toBeGreaterThan(0);
  const wrong = [];
  for (const culture of four) siege.forEach((text, i) => { const shown = String(churchLineShown(text, town(culture))); if (shown !== SIEGE_SIGNED[i]) wrong.push(`${culture}: "${shown}"`); });
  for (const [culture, signed] of Object.entries(SIEGE_SIGNED_OLDER)) siege.forEach((text, i) => { const shown = String(churchLineShown(text, town(culture))); if (shown !== signed[i]) wrong.push(`${culture}: "${shown}"`); });
  expect(wrong).toEqual([]);
});

describe("THE DOOR'S GUARANTEE RIDES WITH EVERY ROW (N-11 point 6)", () => {
  /** @type {any} */ let born;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    born = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'village', culture: 'south_asian', terrainOverride: 'hills' }), null, { seed: 'sa1r-village-hills', customContent: {} });
  }, 300000);

  const cases = BUILT.flatMap((culture) => rowsOf(culture).flatMap(([stored]) => [[culture, stored, culture], [culture, stored, 'mixed']]));

  test.each(cases.length ? cases : [['(none built)', '', '']])('%s, %s, in a town of %s: withheld, it is named by no form at rest and in the feed', (_, stored, shownIn) => {
    if (!stored) return;
    const t = JSON.parse(JSON.stringify(born));
    t.config = { ...t.config, culture: shownIn };
    // the town's own house of that name where it holds one (one house withheld, none shown beside it), else another made so
    const house = t.institutions.find((/** @type {any} */ h) => h.name === stored) ?? t.institutions.find((/** @type {any} */ h) => !Object.hasOwn(HOUSE_NAME_CELLS, h.name) || !HOUSE_NAMES_BY_CULTURE[h.name]);
    house.name = stored;
    house.priorityCategory = 'criminal';
    const printed = houseNameShownIn(house, t);
    // NAMES ROWS BUILD 10 (N-96 (b), the case's own premise kept): a house of the town that prints the same name (a sibling
    // tier of one family, as the Norse-inspired "Longhouses") is withheld with it, so that none shown beside it bears the name
    for (const h of t.institutions) if (h !== house && houseNameShownIn(h, t) === printed) h.priorityCategory = 'criminal';
    const line = `The elders meet at the ${printed} at dusk.`;
    t.relationships[0].description = line;
    const rest = JSON.stringify(playersRecordAtRest(t));
    expect(rest.includes(line), `the record at rest keeps "${line}"`).toBe(false);
    const kept = playersFeedAtRest([{ headline: 'Dusk', summary: line }, { headline: 'Market', summary: 'A quiet market day.' }], [{ id: 'm1', settlement: t }]);
    expect(kept.map((e) => e.summary)).toEqual(['A quiet market day.']);
  });

  test('the control: the house shown, the line stands at rest', () => {
    const t = JSON.parse(JSON.stringify(born));
    const line = `The elders meet at the ${houseNameShownIn(t.institutions[0], t)} at dusk.`;
    t.relationships[0].description = line;
    expect(JSON.stringify(playersRecordAtRest(t))).toContain(line);
  });
});
