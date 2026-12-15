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
    expect(c.textContent).toContain('The list of sections, and your actions, beside a settlement\'s page.');
    expect(c.textContent).toContain('Kept on this device.');
    const radios = [...c.querySelectorAll('input[type="radio"]')];
    expect(radios.map((r) => r.parentElement.textContent)).toEqual(['Left side', 'Right side']);
    expect(radios[0].checked).toBe(true);
    await act(async () => { fireEvent.click(radios[1]); });
    expect(useStore.getState().displayPrefs.bookmarksSide).toBe('right');
    expect(radios[1].checked).toBe(true);
  });
  test('mounted under the mail preferences; the withheld product defaults block is still not mounted', () => {
    const page = read('src/components/AccountPage.jsx');
    expect(page).toMatch(/<AccountEmailPreferencesSection \/>\n\s*<AccountBookmarksSideSection \/>/);
    expect(page).not.toMatch(/<AccountPreferencesSection\b/);
    expect(page).not.toMatch(/import AccountPreferencesSection\b/);
  });
});

describe('MIRRORED AT THE RIGHT', () => {
  test('the sheet: the column at the left, the margin and the pin at the right; the hidden form, the ribbon and the card\'s paint mirrored; the panel ends short of the corner', () => {
    expect(RAIL_CSS).toMatch(/\.lk-dr-frame--right \.lk-sl-sheet:has\(> \.lk-dr-pin\) \{ grid-template-columns: minmax\(0, 1fr\) var\(--lk-sl-panel\); \}/);
    expect(RAIL_CSS).toMatch(/\.lk-dr-frame--right \.lk-sl-sheet:has\(> \.lk-dr-pin\) > \.lk-sl-column \{ grid-column: 1; \}/);
    expect(RAIL_CSS).toMatch(/\.lk-dr-frame--right \.lk-dr-pin \{ grid-column: 2; \}/);
    expect(RAIL_CSS).toMatch(/\.lk-dr-frame--right \.lk-dr \{[^}]*max-height: calc\(100vh - max\(var\(--lk-sl-dock\), var\(--lk-dr-top, 0px\)\) - 11\.5rem\);/);
    expect(RAIL_CSS).toMatch(/details:not\(\[open\]\)\) \{ grid-template-columns: minmax\(0, 1fr\) 0; \}/);
    expect(RAIL_CSS).toMatch(/\.lk-dr-frame--right \.lk-dr__ribbon \{ transform: scaleX\(-1\); \}/);
    expect(RAIL_CSS).toMatch(/\.lk-dossier-card:has\(\.lk-dr-frame--margin\.lk-dr-frame--right\) \{[^}]*border-left-color: var\(--oc-ink-hairline\); border-right-color: transparent;/);
  });
  test('the part: the frame marks the right, and the card is handed the margin\'s width from its right inner edge', async () => {
    const real = window.HTMLElement.prototype.getBoundingClientRect;
    const box = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });
    vi.spyOn(window.HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
      if (this.classList.contains('lk-dossier-card')) return box(24, 197, 1318, 1131);
      if (this.classList.contains('lk-dr-frame')) return box(25, 452, 1316, 875);
      if (this.classList.contains('lk-sl-column')) return box(25, 452, 1108, 875);
      return real.call(this);
    });
    setSide('right');
    const Page = () => <div className="lk-page">{[0, 1, 2, 3].map((i) => <section key={i}><SectionHead id={`side-${i}`}>{`Head ${i}`}</SectionHead></section>)}</div>;
    let c;
    await act(async () => {
      c = render(<div className="lk-dossier-card" style={{ borderWidth: '1px', borderStyle: 'solid' }}><DossierRail name="Hand" settlement={{ name: 'D', config: {} }}><Page /></DossierRail></div>).container;
    });
    expect(c.querySelector('.lk-dr-frame').className).toBe('lk-dr-frame lk-dr-frame--margin lk-dr-frame--right');
    expect(c.querySelector('.lk-dossier-card').style.getPropertyValue('--lk-dr-margin')).toBe('208px'); // 1342 - 1 - 1133
  });
});
