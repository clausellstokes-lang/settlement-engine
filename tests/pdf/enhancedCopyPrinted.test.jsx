/** @vitest-environment jsdom */
/**
 * THE FULL PDF OF AN ENHANCEMENT PRINTS THE ENHANCED WORDS, by the call its page makes (the kept copy, its enhanced copy and day, the date it was made).
 * An enhancement may rewrite every field a maker can write by hand (domain/editKit/partFields.js) and, of every person, what they want, their secret,
 * how they deal and their first hook: each of them is looked for in the file, and none of the words it took the place of.
 */
import { describe, expect, test, vi } from 'vitest';
vi.unmock('../../src/domain/display/townPrinted.js');
vi.mock('../../src/store/index.js', async () => (await import('../helpers/playersMocks.js')).store());
vi.mock('../../src/lib/supabase.js', async () => (await import('../helpers/playersMocks.js')).server());
vi.mock('../../src/lib/analytics.js', async () => (await import('../helpers/playersMocks.js')).counting());
vi.mock('@react-pdf/renderer', async (original) => (await import('../helpers/playersMocks.js')).renderer(original));
import { freshFaces } from '../helpers/printFaces.js'; // first: before the document names its faces
import React from 'react';
import { renderToBuffer } from '@react-pdf/renderer';
import { generateSettlementPDF } from '../../src/utils/generateSettlementPDF.js';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { governanceAccountOf } from '../../src/domain/display/governanceAccount.js';
import { forged } from '../helpers/forgedTown.js';
import { enhancedCopyOf } from '../helpers/enhancedCopy.js';
import { textsOfPdf } from '../helpers/pdfWords.js';
import { held } from '../helpers/playersMocks.js';

const DAY = { dawn: 'The dawn of the enhanced day.', morning: 'Its morning.', midday: 'Its midday.', evening: 'Its evening.', night: 'The night of the enhanced day.' };
/** The recent conflict stands in the account of who governs, on the page and in print, and in neither where that account names a power that has fallen out with the hall. */
const saidNowhere = (/** @type {any} */ copy) => (governanceAccountOf(copy)?.conflict ? [] : ['recentConflict.recentConflict']);

async function fullFile(/** @type {any} */ data, /** @type {any} */ options) {
  globalThis.URL.createObjectURL = () => 'blob:full'; globalThis.URL.revokeObjectURL = () => {};
  await generateSettlementPDF(data, { variant: 'draft_brief', now: '26 December 2026', creationDate: new Date('2026-12-26T12:00:00Z'), fileName: 'Saarbrook, enhanced, 2026-12-26.pdf', ...options });
  freshFaces();
  return textsOfPdf(await renderToBuffer(/** @type {any} */ (React.createElement(SettlementPDF, structuredClone({ ...held.props, art: null })))));
}
// the tall first letter of the arrival scene is a text of its own
const flat = (/** @type {Array<{ text: string, size: number }>} */ texts) => texts.map((t) => (t.text.length === 1 && t.size > 30 ? t.text : `${t.text.replace(/\s+/g, ' ')} | `)).join('');

describe('the full PDF of an enhancement', () => {
  test.each([['village', 'pl-10', ['famine']], ['town', 'pl-13', ['politically_fractured']], ['hamlet', 'pl-4', []]])('a %s (%s): every enhanced field, the account, the day and the date', async (size, seed, crises) => {
    const data = await forged(size, seed, crises);
    const { copy, words } = enhancedCopyOf(data);
    const texts = await fullFile(data, { aiSettlement: copy, aiDailyLife: DAY, narrativeMode: true });
    const said = flat(texts);
    const missing = words.filter((w) => !said.includes(w.now.replace(/\.$/, '')));
    const kinds = Object.entries(Object.groupBy(missing, (w) => `${w.kind}.${w.field}`)).map(([k, list]) => `${k}: ${list?.length} of ${words.filter((w) => `${w.kind}.${w.field}` === k).length}`);
    expect(kinds.filter((k) => !saidNowhere(copy).includes(k.split(':')[0]))).toEqual([]);
    expect(words.length).toBeGreaterThan(40);
    for (const passage of ['The opening account of the enhanced copy.', 'Its second paragraph.', ...Object.values(DAY)]) expect(said).toContain(passage);
    const cover = flat(texts.filter((t) => t.sheet === 1));
    expect(cover).toContain('26 December 2026');
    expect(cover).toContain('Enhanced');
  }, 90_000);

  test('as forged: the same kept copy without its enhancement prints none of it, and says nothing of it', async () => {
    const data = await forged('hamlet', 'pl-4');
    const { words } = enhancedCopyOf(data);
    const said = flat(await fullFile(data, { aiSettlement: null, aiDailyLife: null, narrativeMode: false }));
    expect(words.filter((w) => said.includes(w.now))).toEqual([]);
    expect(said).not.toContain('Enhanced'); // anchored: the next line finds the cover's own date
    expect(said).toContain('26 December 2026');
  }, 90_000);
});
