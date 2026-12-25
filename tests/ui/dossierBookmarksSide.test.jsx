/** @vitest-environment jsdom */
/**
 * THE BOOKMARKS' SIDE, A PREFERENCE (FIRST SCREEN 2, step 3; the owner's own order, T-26 point 2 (j), signed in point 3). ONE KEY
 * of the device's display preferences, `bookmarksSide`: 'left' the default, 'right' by a person's choice, any other stored value
 * read as the left, a stored blob without it read as the left by the merge that exists. ONE BLOCK in the account page's
 * "Preferences", under the mail preferences, in the signed words; a choice writes the key. At the right everything mirrors. The
 * product defaults block the release withholds stays unmounted. In a real browser: e2e/dossier-bookmarks.spec.js.
 */
import { act } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
let phoneNow = false;
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => phoneNow }));
import { useStore } from '../../src/store/index.js';
import { DEFAULT_DISPLAY_PREFS, bookmarksSideOf } from '../../src/store/displayPrefsSlice.js';
import { mergePersistedState } from '../../src/store/persistMerge.js';
import { OPERATIONS as OPERATION_REGISTRY } from '../../src/store/operationRegistry.js';
import AccountBookmarksSideSection from '../../src/components/account/AccountBookmarksSideSection.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { SectionHead } from '../../src/components/organic/Devices.jsx';

const ROOT = process.cwd();
const read = (p) => readFileSync(resolve(ROOT, p), 'utf-8');
const RAIL_CSS = read('src/components/organic/dossierRail.css').replace(/\/\*[\s\S]*?\*\//g, '');
const setSide = (v) => act(() => { useStore.getState().setBookmarksSide(v); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); setSide('left'); });

describe('THE ONE KEY', () => {
  test('the default is the left; the setter writes the two values and reads anything else as the left', () => {
    expect(DEFAULT_DISPLAY_PREFS.bookmarksSide).toBe('left');
    expect(bookmarksSideOf(useStore.getState().displayPrefs)).toBe('left');
    setSide('right');
    expect(useStore.getState().displayPrefs.bookmarksSide).toBe('right');
    for (const odd of ['RIGHT', 'centre', 7, null, undefined]) { setSide(odd); expect(useStore.getState().displayPrefs.bookmarksSide).toBe('left'); }
  });
  test('a strange stored value reads as the left; a stored blob without the key reads as the left by the merge that exists', () => {
    expect(bookmarksSideOf({ bookmarksSide: 'sideways' })).toBe('left');
    expect(bookmarksSideOf({ bookmarksSide: 'right' })).toBe('right');
    expect(typeof mergePersistedState).toBe('function');
    const merged = mergePersistedState({ displayPrefs: { realmMagicChoice: 'no' } }, useStore.getState());
    expect(merged.displayPrefs.bookmarksSide).toBe('left');
    expect(merged.displayPrefs.realmMagicChoice).toBe('no');
  });
  test('its setter is registered as the slice\'s others are', () => {
    expect(OPERATION_REGISTRY.setBookmarksSide).toMatchObject({ opType: 'setBookmarksSide', slice: 'displayPrefsSlice', targetScope: 'global', klass: 'mechanical' });
  });
});

describe('THE ONE BLOCK IN "Preferences"', () => {
  test('its words, its two choices, and a choice writes the key', async () => {
    let c;
    await act(async () => { c = render(<AccountBookmarksSideSection />).container; });
    expect(c.querySelector('h2, h3').textContent).toBe('Dossier bookmarks');
    // RE-AIMED 2026-12-25: two blots side by side, the site's one form of a choice, for the two round marks.
    const set = c.querySelector('[role="group"][data-blot-set]');
    expect(c.querySelector(`[id="${set.getAttribute('aria-labelledby')}"]`).textContent).toBe('Side');
    expect(c.textContent).toContain('Kept on this device.');
    expect(c.querySelector('input')).toBeNull();
    const words = [...set.querySelectorAll('button')];
    const chosen = () => words.map((b) => [b.getAttribute('aria-pressed'), b.classList.contains('sf-blot')]);
    expect(words.map((b) => b.textContent)).toEqual(['Left side', 'Right side']);
    expect(chosen()).toEqual([['true', true], ['false', false]]);
    await act(async () => { fireEvent.click(words[1]); });
    expect(useStore.getState().displayPrefs.bookmarksSide).toBe('right');
    expect(chosen()).toEqual([['false', false], ['true', true]]);
  });
  test('on a phone the whole part is not drawn: the choice would change nothing there (NEW WORDS 13, row 946)', async () => {
    phoneNow = true;
    let c;
    await act(async () => { c = render(<AccountBookmarksSideSection />).container; });
    expect(c.innerHTML).toBe('');
    phoneNow = false;
  });
  test('mounted under the mail preferences; the withheld product defaults block is still not mounted', () => {
    const page = read('src/components/AccountPage.jsx');
    expect(page).toMatch(/<AccountEmailPreferencesSection \/>\n\s*<AccountBookmarksSideSection \/>/);
    expect(page).not.toMatch(/<AccountPreferencesSection\b/); // anchored: the same page is found to mount the bookmark section on the line above
    expect(page).not.toMatch(/import AccountPreferencesSection\b/); // anchored: the same page is found to mount the bookmark section above
  });
});

describe('MIRRORED AT THE RIGHT', () => {
  // RE-AIMED BY FIRST SCREEN 5 to the box form, mirrored (T-34 point 2 (g)): the pin at the sheet's right edge and the box hanging
  // beyond it; the box's free sides
  // mirrored (its outline drawn from the right); the box ends short of the corner. RE-AIMED BY FIRST SCREEN 5 to THE EQUAL BANDS
  // (the chair's message of 04:15 UTC): the sheet stands aside on neither side; one width rule, a band of the box's room on each side.
  test('the sheet: the column whole, the pin and the box at the right; the box\'s edge mirrored, no hidden form; the sheet centred between equal bands; the box ends short of the corner', () => {
    expect(RAIL_CSS).toMatch(/\.lk-dr-frame--right \.lk-dr-pin \{ justify-self: end; --_bm-floor: 11\.5rem; \}/);
    expect(RAIL_CSS).toMatch(/\.lk-dr-frame--right \.lk-dr \{\s*right: auto; left: 1px;/);
    expect(RAIL_CSS).toMatch(/\.lk-dr-frame--right \.lk-dr \{[^}]*max-height: calc\(100vh - max\(var\(--_bm-stay\), var\(--lk-dr-top, var\(--_bm-spot\)\)\) - var\(--_bm-floor\)\);/); // RE-AIMED (the owner's word of 2026-12-25): the box rises to the place it keeps, and its room with it
    // RE-AIMED BY BOX FOLDS 1 (the chair's N-96 signature for that unit): the hidden form and its ribbon are gone, at the right as at the left
    expect(RAIL_CSS).not.toMatch(/lk-dr__ribbon|\.lk-dr:has\(> details:not\(\[open\]\)\)/); // anchored: the same sheet is found to hold the right-hand rules above
    expect(RAIL_CSS).toMatch(/\.lk-dr-frame--right \.lk-dr \{[^}]*border-image: var\(--wash-box-r\) 0 fill \/ 0 \/ var\(--wash-box-dt\) var\(--wash-box-dr\) var\(--wash-box-db\) 0;/);
    expect(RAIL_CSS).toMatch(/\.lk-sheet-place:where\(:has\(\.lk-dr-frame--box\)\) \{\s*--_lk-w: min\(100%, var\(--lk-sheet-cap, 100%\), 100vw - 2 \* var\(--lk-bm-room\)\);/);
    expect(RAIL_CSS).not.toMatch(/details\[open\]\)\)[^{]*\{\s*margin-left/); // anchored: the same sheet is found to hold the right-hand rules above
  });
  // RE-AIMED BY FIRST SCREEN 5: the box hangs from its pin, so no margin's width is handed to the card; what the part hands at the
  // right is the box's own top, so that the box ends short of the window's lower right corner wherever it stands (`--lk-dr-top`).
  test('the part: the frame marks the right, and the box is handed its own top for the corner\'s room; the card is handed nothing', async () => {
    const real = window.HTMLElement.prototype.getBoundingClientRect;
    const box = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });
    vi.spyOn(window.HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
      if (this.classList.contains('lk-dossier-card')) return box(24, 197, 1318, 1131);
      if (this.classList.contains('lk-dr-frame')) return box(25, 452, 1316, 875);
      if (this.classList.contains('lk-sl-column')) return box(25, 452, 1108, 875);
      if (this.classList.contains('lk-dr')) return box(1342, 452, 192, 400);
      return real.call(this);
    });
    setSide('right');
    const Page = () => <div className="lk-page">{[0, 1, 2, 3].map((i) => <section key={i}><SectionHead id={`side-${i}`}>{`Head ${i}`}</SectionHead></section>)}</div>;
    let c;
    await act(async () => {
      c = render(<div className="lk-dossier-card" style={{ borderWidth: '1px', borderStyle: 'solid' }}><DossierRail name="Hand" settlement={{ name: 'D', config: {} }}><Page /></DossierRail></div>).container;
    });
    expect(c.querySelector('.lk-dr-frame').className).toBe('lk-dr-frame lk-dr-frame--box lk-dr-frame--right');
    expect(c.querySelector('aside.lk-dr').style.getPropertyValue('--lk-dr-top')).toBe('452px'); // the box's own top
    expect(c.querySelector('.lk-dossier-card').style.getPropertyValue('--lk-dr-margin')).toBe('');
  });
});
