/** @vitest-environment jsdom */
/**
 * doorsGuideHowToUse.test.jsx — the Guide (/about/guide) while the Realm and the custom
 * content page are closed (src/lib/underDevelopment.js, the owner's order of 2026-12-06;
 * the census rows 42, 43, 44, 45, 46; row 20 as the chair ruled it again).
 *
 * Guaranteed, doors closed: the custom content paragraph, the World Map's step, the Realm's map and the row "Chronicle" are
 * not drawn, and the mark stands at the end of the two Compendium rows the Realm closes ("Neighbours", "Living world").
 * Doors opened by the registry's module double (tests/helpers/openDoors.js): each returns and no mark is rendered.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const H = vi.hoisted(() => ({ open: null }));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
const storeState = { auth: { tier: 'anon' } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

import HowToUse, { COMPENDIUM_TABS } from '../../src/components/HowToUse.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';
import * as aboutMapping from '../../src/lib/aboutMapping.js';

const M = 'Under development';
const marks = (c) => [...c.querySelectorAll('[data-under-development-mark]')];
/** The mark directly after a text that ends with `tail`, inside the same element. */
function markAfter(c, tail) {
  return marks(c).find((m) => (m.previousSibling?.textContent || '').endsWith(tail)) || null;
}
beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the Guide, the doors closed', () => {
  test('the custom content paragraph is not drawn while its door is shut', () => {
    // PLAIN LAST 3, the Guide's section 4 (START-PLAIN-LAST-1 5 (e), N-138 (a)): WHILE A DOOR IS SHUT THE GUIDE HOLDS NO
    // STEP THROUGH IT. The paragraph that sends a reader to My Custom Content is drawn only while that door is open.
    const { container } = render(<HowToUse />);
    expect(container.querySelector('a[href="/compendium?mode=custom"]')).toBeNull();
    expectAbsentWithAnchor(container.textContent, 'My Custom Content', 'Design your next settlement', 'the Guide, custom content shut');
    expectAbsentWithAnchor(container.textContent, 'Custom items appear', 'Design your next settlement', 'the Guide, custom content shut');
  });

  test('the two Compendium rows of the closed Realm carry the mark; nothing else of the Realm stands', () => {
    // RE-AIMED (THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21)): "Find each page" left with its line on the world map, and
    // the row "Share" with the share dialog's sentences; the Realm's marks stand at the end of the two Compendium rows it closes.
    const { container } = render(<HowToUse />);
    expectAbsentWithAnchor(container.textContent, 'Drag any saved settlement onto the embedded fantasy map', 'Keep your settlements in order', 'the Library\'s section');
    expectAbsentWithAnchor(container.textContent, 'map placement', 'Keep your settlements in order', 'the Library\'s section');
    for (const [tab, , line] of COMPENDIUM_TABS.filter(([, , , door]) => door)) {
      expect(markAfter(container, line)?.parentElement.parentElement.querySelector('a').getAttribute('href')).toBe(`/compendium?tab=${tab}`);
    }
    const h3s = [...container.querySelectorAll('h3')].map((h) => h.textContent);
    expectAbsentWithAnchor(h3s, 'The Realm’s map', 'Read what others have shared', 'the Reference, the Realm shut');
    const rows = [...container.querySelectorAll('.guide-rows span:first-child')].map((x) => x.textContent);
    // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): "Chronicle" is the maker's own changes now, no page of the Realm: its row stands
    expect(rows.slice(rows.indexOf('GM notes'), rows.indexOf('GM notes') + 5)).toEqual(['GM notes', 'Enhancement', 'Exports', 'Chronicle', 'Versions']);
    expect(marks(container).length).toBe(2);
  });

  test('the living world is not published while the Realm is shut: its section, its index line, its anchor, a link to it', () => {
    // PLAIN LAST 3, section 3 (the seating message's (iii), SIGNED BY THE CHAIR): THE ANCHOR OF A SECTION BEHIND A SHUT
    // DOOR IS NOT PUBLISHED WHILE THE DOOR IS SHUT, by the doors' one record.
    const { container } = render(<HowToUse />);
    expect(container.querySelector('#the-living-world')).toBeNull();
    expect(container.querySelector('#power-user')).toBeTruthy();
    const h2s = [...container.querySelectorAll('h2')].map((h) => h.textContent);
    expectAbsentWithAnchor(h2s, 'The living world', 'Design your next settlement', 'the Guide, the Realm shut');
    const index = [...container.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
    expectAbsentWithAnchor(index, '#the-living-world', '#power-user', 'the Guide\'s index, the Realm shut');
    expect(aboutMapping.isPublished?.('living')).toBe(false);
    expect(aboutMapping.isPublished?.('power')).toBe(true);
    expect(aboutMapping.destinationForLegacyTab('living')).toEqual({ view: aboutMapping.ABOUT_GUIDE_VIEW, hash: '' });
    expect(aboutMapping.destinationForLegacyTab('power')).toEqual({ view: aboutMapping.ABOUT_GUIDE_VIEW, hash: '#power-user' });
  });
});

describe('the Guide, the doors opened by the double', () => {
  test('the link returns, every mark goes', () => {
    H.open = [DOOR.REALM, DOOR.CUSTOM_CONTENT];
    const { container } = render(<HowToUse />);
    expect(marks(container).length).toBe(0);
    expectAbsentWithAnchor(container.textContent, M, 'Custom content', 'the opened Guide');
    const a = container.querySelector('a[href="/compendium?mode=custom"]');
    expect(a?.textContent).toBe('Custom content'); // STRICT I 1: the section's word (the chair's X-12 2 (j))
    expect(a.parentElement.textContent).toContain('presets under Custom content. Custom items appear');
    // The World Map's step returns with the Realm's door, its words as they were.
    expect(container.textContent).toContain('Drag any saved settlement onto the embedded fantasy map to place it geographically.');
    // The Reference's group on the Realm's map returns with the Realm's door.
    expect([...container.querySelectorAll('h3')].map((h) => h.textContent)).toContain('The Realm’s map');
    // The living world returns with it: its section, its index line, its anchor, a link to it.
    expect(container.querySelector('#the-living-world')?.querySelector('h2')?.textContent).toBe('The living world');
    // its sentence naming canon, asserted here since the section is drawn only with the door open (aboutSplit's pin)
    expect(container.querySelector('#the-living-world').textContent).toMatch(/canon/);
    expect(container.querySelector('#the-living-world').textContent).toMatch(/Library/);
    expect([...container.querySelectorAll('nav a')].map((a) => a.getAttribute('href'))).toContain('#the-living-world');
    expect(aboutMapping.isPublished('living')).toBe(true);
    expect(aboutMapping.destinationForLegacyTab('living')).toEqual({ view: aboutMapping.ABOUT_GUIDE_VIEW, hash: '#the-living-world' });
  });

  test('custom content opened alone: its link returns while the Realm\'s marks stay', () => {
    H.open = [DOOR.CUSTOM_CONTENT];
    const { container } = render(<HowToUse />);
    expect(container.querySelector('a[href="/compendium?mode=custom"]')).toBeTruthy();
    expect(marks(container).length).toBe(2);
  });
});
