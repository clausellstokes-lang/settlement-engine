/** @vitest-environment jsdom */
/**
 * THE SHEETS OF THE PLAYERS' PDF, and the one line both files share.
 *   1. A chapter begins on the sheet where the one before it ended, unless less than a third of that sheet is left; no sheet holds ruled lines alone;
 *      a tab of one chapter has no title sheet, and its anchor still stands. A town comes to fifteen to eighteen sheets.
 *   2. The line of past events says at its left end how long ago the place was founded, in the players' file and in the full one: "Founded" alone, over
 *      a first stroke of 70 years, was read as a founding 70 years ago of a town 72 years old.
 */
import { describe, expect, test, vi } from 'vitest';
vi.unmock('../../src/domain/display/townPrinted.js');
vi.mock('../../src/store/index.js', async () => (await import('../helpers/playersMocks.js')).store());
vi.mock('../../src/lib/supabase.js', async () => (await import('../helpers/playersMocks.js')).server());
vi.mock('../../src/lib/analytics.js', async () => (await import('../helpers/playersMocks.js')).counting());
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('@react-pdf/renderer', async (original) => (await import('../helpers/playersMocks.js')).renderer(original));
import { DAY, drawnToFile, playersFileOf } from './playersPdf.shared.jsx';
import { generateSettlementPDF } from '../../src/utils/generateSettlementPDF.js';
import { forged } from '../helpers/forgedTown.js';
import { openedOf } from '../helpers/playersPage.jsx';
import { sheetsOf, stringsBesideTheSheets, textsOfPdf } from '../helpers/pdfWords.js';
import { pageOf } from '../../src/pdf/theme.js';
import { held } from '../helpers/playersMocks.js';

const sheetsIn = (/** @type {any[]} */ texts) => Math.max(...texts.map((t) => t.sheet));
/** What stands on a sheet beside its head, its foot and the name of its settlement. */
const saidOn = (/** @type {any[]} */ texts, /** @type {number} */ sheet, /** @type {string} */ name) => texts.filter((t) => t.sheet === sheet && !/^(?:SettlementForge|Page \d+ of \d+|Summary|Systems|World)$/i.test(t.text.trim()) && t.text.trim() !== name);

describe('the sheets', () => {
  test.each([['town', 'pl-1', 15, 18], ['town', 'pl-9', 15, 18], ['village', 'pl-2', 11, 15]])('%s %s', async (size, seed, least, most) => {
    held.store = { displayPrefs: { printSize: 'LETTER', printPaper: 'vellum' } };
    const opened = await openedOf(await forged(size, seed, seed === 'pl-9' ? ['under_siege', 'plague_onset'] : []));
    const file = await playersFileOf(opened);
    const texts = textsOfPdf(file); const sheets = sheetsIn(texts); const { name } = opened.settlement;
    expect(sheets).toBeGreaterThanOrEqual(least); expect(sheets).toBeLessThanOrEqual(most);
    for (let n = 1; n <= sheets; n += 1) expect(saidOn(texts, n, name).length, `sheet ${n} says something`).toBeGreaterThan(2);
    const chapters = held.props.groups.flatMap((/** @type {any} */ g) => g.chapters.map((/** @type {any} */ c) => c.title));
    const where = chapters.map((/** @type {string} */ title) => texts.find((t) => t.size > 18 && t.text === title && t.sheet > 2)?.sheet);
    expect(where.every(Boolean), 'each chapter has its head').toBe(true);
    expect(new Set(where).size, 'chapters share sheets').toBeLessThan(chapters.length);
    // a chapter that opens a new sheet behind another left less than a third of the last one, but for what the last line keeps under it
    const { height, marginTop, marginBottom } = pageOf('LETTER'); const third = (height - marginTop - marginBottom) / 3;
    const footOf = (/** @type {number} */ sheet) => texts.find((t) => t.sheet === sheet && /^Page \d+ of/.test(t.text))?.y ?? 0;
    const runs = sheetsOf(file);
    let went = 0;
    held.props.groups.forEach((/** @type {any} */ g) => g.chapters.slice(1).forEach((/** @type {any} */ c) => {
      const at = where[chapters.indexOf(c.title)]; const head = texts.find((t) => t.sheet === at && t.size > 18 && t.text === c.title);
      const foot = footOf(at); const down = Math.sign(foot - (head?.y ?? 0));
      const above = runs[at - 1].filter((r) => (head.y - r.y) * down > 1 && (foot - r.y) * down < height - marginTop - 20);
      if (above.length) { went += 1; return; } // it goes on behind the last
      const lowest = Math.min(...runs[at - 2].filter((r) => Math.abs(footOf(at - 1) - r.y) > 20).map((r) => Math.abs(footOf(at - 1) - r.y)));
      expect(lowest, `${c.title} opens a sheet, with this much left on the last`).toBeLessThan(third + 24);
    }));
    expect(went, 'chapters that go on behind another').toBeGreaterThan(2);
    // "Summary" is one chapter: no sheet is given to its title, and the tab's link still arrives
    expect(texts.filter((t) => t.size > 30 && /^(?:Summary|Systems|World)$/.test(t.text)).map((t) => t.text)).toEqual(['Systems', 'World']);
    expect(stringsBesideTheSheets(file)).toEqual(expect.arrayContaining(['part-Summary', 'part-Systems', 'part-World']));
  }, 90_000);
});

test('both files say how long ago the place was founded over the line of its past', async () => {
  const maker = await forged('town', 'pl-1');
  const line = `Founded ${maker.history.age} years ago`;
  held.store = {};
  expect(textsOfPdf(await playersFileOf(await openedOf(maker))).filter((t) => t.text.toLowerCase() === line.toLowerCase()).length).toBe(1);
  await generateSettlementPDF(maker, { variant: 'canon_dossier', now: DAY });
  expect(textsOfPdf(await drawnToFile(structuredClone({ ...held.props, art: null }))).filter((t) => t.text.toLowerCase() === line.toLowerCase()).length).toBe(1);
}, 90_000);
