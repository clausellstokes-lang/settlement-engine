/** @vitest-environment jsdom */
/**
 * hallWordsPin.test.jsx — THE HALL'S WORDS, PINNED (REBUILD-GUARD 1, part 3b; the site roadmap's
 * 4.I3: "a pin on the Hall's words, so that setting them as clauses changes none").
 *
 * The Founders' Hall is rendered as a visitor sees it before any chair is taken (no backend:
 * the covenant and the honest counter) and its WORDS, in order, must equal the pin. Words, not
 * lines: setting the covenant as numbered clauses changes the blocks and their breaks and must
 * leave this green; changing, adding, dropping or moving a word reds it. A word is the study's
 * (a run that starts with a letter), so a clause number set as a figure is not a word; a numeral
 * set as a letter (I, II, ...) is, and adding one is a change of the printed words. The pin
 * file holds the page's lines (tests/copy/printedTextPin.js) for a reader; the check is on the
 * words in them. Re-pinned only by a ruled wording (PIN_WRITE=1, in the same commit).
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { WORD_RE, firstDifference, printedLines, readOrWritePin } from './printedTextPin.js';

vi.mock('../../src/store/index.js', () => ({
  useStore: (selector) => selector({ auth: { user: null }, isFounder: () => false }),
}));
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { rpc: async () => ({ data: null, error: new Error('undeployed') }), from: () => ({}) },
  isConfigured: false,
}));

import FoundersHallPage from '../../src/components/founders/FoundersHallPage.jsx';
import * as hall from '../../src/lib/foundersHall.js';
import * as seats from '../../src/lib/founderSeats.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const wordsOf = (text) => (text.match(WORD_RE) || []).join(' ');

describe("the Founders' Hall's words are pinned", () => {
  test('the Hall before any chair is taken prints exactly the pinned words, in order', async () => {
    vi.spyOn(hall, 'fetchFounderChairs').mockResolvedValue([]);
    vi.spyOn(seats, 'fetchFounderSeatsTaken').mockResolvedValue(0);
    const { container } = render(<FoundersHallPage onNavigate={() => {}} />);
    await act(async () => { await Promise.resolve(); });
    const lines = printedLines(container);
    expect(lines.length, 'the Hall printed nothing').toBeGreaterThan(5);
    const actual = `${lines.join('\n')}\n`;
    const { pinned, wrote } = readOrWritePin('hall-words.txt', actual);
    expect(wrote, 'PIN_WRITE=1 rewrote tests/copy/pins/hall-words.txt: unset it and run again to check').toBe(false);
    expect(pinned, 'tests/copy/pins/hall-words.txt is missing').not.toBeNull();
    const want = wordsOf(pinned);
    const have = wordsOf(actual);
    expect(have === want, `the Hall's words differ from the pin (its lines: ${firstDifference(pinned, actual)})`).toBe(true);
  });
});
