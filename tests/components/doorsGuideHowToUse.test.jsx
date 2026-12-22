/** @vitest-environment jsdom */
/**
 * doorsGuideHowToUse.test.jsx — the Guide (/about/guide) while the Realm and the custom
 * content page are closed (src/lib/underDevelopment.js, the owner's order of 2026-12-06;
 * the census rows 42, 43, 44, 45, 46; row 20 as the chair ruled it again).
 *
 * Guaranteed, doors closed: the link to My Custom Content is not rendered (its words stay in
 * the sentence as plain text) and the mark stands at that sentence's end; the mark stands at
 * the end of the Library's map-placement sentence, of Step 6 "World Map", of the Navigation
 * line on the world map, and as its own line under the "World Map" and "The Living World"
 * headings; the sharing entry names Mark Canon, the act the share dialog's gate reads, and
 * carries no mark. Doors opened by the registry's module double
 * (tests/helpers/openDoors.js): the link returns and no mark is rendered, and the sharing
 * entry reads as the share panel's sentences joined.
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

import HowToUse, { SHARE_ENTRY_SENTENCES, NAV_DESCRIPTIONS } from '../../src/components/HowToUse.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';
import * as aboutMapping from '../../src/lib/aboutMapping.js';
import { t } from '../../src/copy/index.js';

const M = 'Under development';
const marks = (c) => [...c.querySelectorAll('[data-under-development-mark]')];
/** The mark directly after a text that ends with `tail`, inside the same element. */
function markAfter(c, tail) {
  return marks(c).find((m) => (m.previousSibling?.textContent || '').endsWith(tail)) || null;
}
const CANON = `${t('canon.markCanon')} before sharing the dossier publicly.`;
// STRICT I 1, row 98 (the chair's ruling of 05:49 UTC on 2026-12-16): the press named first, then the panel's own sentences.
// RE-AIMED BY THE CHAIR'S RULING OF 17:19 UTC ON 2026-12-19 (merge 19 taken into CURES AFTER's lane): the lane's Share line
// (push 90) stands over EDIT TABS 7's unit (c2).
const SHARE_LEAD = 'To share a saved settlement, open “Sharing” in its “Community” tab and press “Share”. After a change, press “Update shared page”.'; // CURES AFTER 17, (33) (5)
const shareEntry = (c) => [...c.querySelectorAll('span')].find((s) => s.textContent === 'Share').nextElementSibling;

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the Guide, the doors closed', () => {
  test('the custom content paragraph is not drawn while its door is shut', () => {
    // PLAIN LAST 3, the Guide's section 4 (START-PLAIN-LAST-1 5 (e), N-138 (a)): WHILE A DOOR IS SHUT THE GUIDE HOLDS NO
    // STEP THROUGH IT. The paragraph that sends a reader to My Custom Content is drawn only while that door is open.
    const { container } = render(<HowToUse />);
    expect(container.querySelector('a[href="/compendium?mode=custom"]')).toBeNull();
    expectAbsentWithAnchor(container.textContent, 'My Custom Content', 'Look it up in the Compendium', 'the Guide, custom content shut');
    expectAbsentWithAnchor(container.textContent, 'Custom items appear', 'Look it up in the Compendium', 'the Guide, custom content shut');
  });

  test('the Realm\'s sentences carry the mark at their end, the two headings carry it as a line', () => {
    const { container } = render(<HowToUse />);
    // row 42, RULED AGAIN (PLAIN LAST 2, unit C section 2, 2026-12-14; START-PLAIN-LAST-1 5 (e)): WHILE A DOOR IS SHUT THE
    // GUIDE HOLDS NO STEP THROUGH IT. The World Map's step is not drawn; the Library's sentence no longer names the map.
    expectAbsentWithAnchor(container.textContent, 'Drag any saved settlement onto the embedded fantasy map', 'Export a campaign as one PDF from its folder', 'Power user');
    expectAbsentWithAnchor(container.textContent, 'map placement', 'Export a campaign as one PDF from its folder', 'Power user');
    // row 43: the Navigation line on the world map
    expect(markAfter(container, NAV_DESCRIPTIONS.realm)).toBeTruthy();
    // row 20 (ruled again): the sharing entry names Mark Canon, whole, with no mark
    expect(SHARE_ENTRY_SENTENCES).toContain(CANON);
    expect(shareEntry(container).textContent).toBe(`${SHARE_LEAD} ${SHARE_ENTRY_SENTENCES.join(' ')}`); // row 98, ruled 05:49 UTC: one sentence first
    expect(shareEntry(container).querySelector('[data-under-development-mark]')).toBeNull();
    expectAbsentWithAnchor(container.textContent, 'World Clock before sharing', CANON, 'the sharing entry');
    // row 44, RULED AGAIN (PLAIN LAST 3, section 4): the Reference's group on the Realm's map is not drawn while the
    // Realm is shut (a group whole behind a shut door). Row 46 RULED AGAIN (section 3, the seating message's (iii)):
    // the living world is not drawn at all while the Realm is shut (the next case).
    const h3s = [...container.querySelectorAll('h3')].map((h) => h.textContent);
    expectAbsentWithAnchor(h3s, 'The Realm\'s map', 'Manage your account', 'the Reference, the Realm shut');
    // one of the Realm: the Navigation line on the world map
    expect(marks(container).length).toBe(1);
  });

  test('the living world is not published while the Realm is shut: its section, its index line, its anchor, a link to it', () => {
    // PLAIN LAST 3, section 3 (the seating message's (iii), SIGNED BY THE CHAIR): THE ANCHOR OF A SECTION BEHIND A SHUT
    // DOOR IS NOT PUBLISHED WHILE THE DOOR IS SHUT, by the doors' one record.
    const { container } = render(<HowToUse />);
    expect(container.querySelector('#the-living-world')).toBeNull();
    expect(container.querySelector('#power-user')).toBeTruthy();
    const h2s = [...container.querySelectorAll('h2')].map((h) => h.textContent);
    expectAbsentWithAnchor(h2s, 'The living world', 'Shape a settlement', 'the Guide, the Realm shut');
    const index = [...container.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
    expectAbsentWithAnchor(index, '#the-living-world', '#power-user', 'the Guide\'s index, the Realm shut');
    expect(aboutMapping.isPublished?.('living')).toBe(false);
    expect(aboutMapping.isPublished?.('power')).toBe(true);
    expect(aboutMapping.destinationForLegacyTab('living')).toEqual({ view: aboutMapping.ABOUT_GUIDE_VIEW, hash: '' });
    expect(aboutMapping.destinationForLegacyTab('power')).toEqual({ view: aboutMapping.ABOUT_GUIDE_VIEW, hash: '#power-user' });
  });
});

describe('the Guide, the doors opened by the double', () => {
  test('the link returns, every mark goes, the sharing entry is the panel\'s sentences joined', () => {
    H.open = [DOOR.REALM, DOOR.CUSTOM_CONTENT];
    const { container } = render(<HowToUse />);
    expect(marks(container).length).toBe(0);
    expectAbsentWithAnchor(container.textContent, M, 'Custom content', 'the opened Guide');
    const a = container.querySelector('a[href="/compendium?mode=custom"]');
    expect(a?.textContent).toBe('Custom content'); // STRICT I 1: the section's word (the chair's X-12 2 (j))
    expect(a.parentElement.textContent).toContain('presets under Custom content. Custom items appear');
    expect(shareEntry(container).textContent).toBe(`${SHARE_LEAD} ${SHARE_ENTRY_SENTENCES.join(' ')}`); // row 98, ruled 05:49 UTC: one sentence first
    // The World Map's step returns with the Realm's door, its words as they were.
    expect(container.textContent).toContain('Drag any saved settlement onto the embedded fantasy map to place it geographically.');
    // The Reference's group on the Realm's map returns with the Realm's door.
    expect([...container.querySelectorAll('h3')].map((h) => h.textContent)).toContain('The Realm\'s map');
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
    expect(marks(container).length).toBe(1);
  });
});
