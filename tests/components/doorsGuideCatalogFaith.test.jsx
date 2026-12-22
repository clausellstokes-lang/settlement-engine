/** @vitest-environment jsdom */
/**
 * doorsGuideCatalogFaith.test.jsx — the Compendium's Magic & Religion tab while the custom
 * content page and the Realm are closed (src/lib/underDevelopment.js, the owner's order of
 * 2026-12-06; the census row 51).
 *
 * Guaranteed: the mark stands at the end of the ONE generated entry on how deities enter a
 * world (the generated data's own key, `faith.authorship`), inside the same paragraph, while
 * EITHER door is closed; the entry's words are as the data holds them. With both doors
 * opened by the registry's module double (tests/helpers/openDoors.js) the paragraph is the
 * entry alone, with no mark. No other entry of the tab carries a mark.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));

import { ArcaneTab } from '../../src/components/compendium/CatalogTabs.jsx';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { DOOR } from '../../src/lib/underDevelopment.js';

const M = 'Under development';
const ENTRY = CD.faith.authorship;
const entryP = (c) => [...c.querySelectorAll('p')].find((p) => p.textContent.startsWith(ENTRY));
const marks = (c) => [...c.querySelectorAll('[data-under-development-mark]')];

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the Magic & Religion tab, the doors closed', () => {
  test('the mark ends the authorship entry, and stands besides on a god\'s rank alone (row 1363)', () => {
    expect(typeof ENTRY).toBe('string');
    expect(ENTRY.length).toBeGreaterThan(0);
    const { container } = render(<ArcaneTab />);
    const p = entryP(container);
    expect(p.textContent).toBe(`${ENTRY}${M}`);
    expect(p.querySelector('[data-under-development-mark]').previousSibling.textContent).toBe(ENTRY);
    expect(marks(container).length).toBe(2);
  });

  test('either door opened alone: the mark stays', () => {
    for (const names of [[DOOR.CUSTOM_CONTENT], [DOOR.REALM]]) {
      H.open = names;
      const { container } = render(<ArcaneTab />);
      expect(entryP(container).textContent, names[0]).toBe(`${ENTRY}${M}`);
      // Custom content opened alone leaves both parts on the closed Realm; the Realm opened alone leaves the gods' (row 1363).
      expect(marks(container).length, names[0]).toBe(names[0] === DOOR.REALM ? 1 : 2);
      cleanup();
    }
  });
});

describe('the Magic & Religion tab, both doors opened by the double', () => {
  test('the paragraph is the entry alone, no mark', () => {
    H.open = [DOOR.CUSTOM_CONTENT, DOOR.REALM];
    const { container } = render(<ArcaneTab />);
    expect(entryP(container).textContent).toBe(ENTRY);
    expect(marks(container).length).toBe(0);
  });
});
