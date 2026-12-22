/** @vitest-environment jsdom */
/**
 * editTabsShareLine.test.jsx: THE SHARE LINE STANDS ONLY IN THE BOOKMARK OF THE SHARING PAGE (EDIT TABS 6, unit (c); the owner's
 * standard (iii) and (viii), by the chair's word of 11:44 UTC on 2026-12-19). On every other page of the maker's own saved
 * settlement the bookmark holds no "Share" and no "Update shared page", whatever handlers the page is handed; the Sharing page's
 * own lines are held in editTabsBookmarkActions.test.jsx.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { computeItems } from '../../src/components/settlement/NextActionRail.jsx';

afterEach(() => cleanup());

const HANDLERS = { onShare: vi.fn(), onExport: vi.fn(), onSessionMode: vi.fn() };

describe('no share line on a reading page', () => {
  it('the maker\'s own saved page, a reading tab: no "Share" and no "Update shared page" in the box or the row', () => {
    for (const galleryPublished of [false, true]) {
      const { container, unmount } = render(
        <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
          <DossierRail name="History" settlement={{ name: 'Quillmere' }} save={{ id: 's1' }} handlers={HANDLERS} galleryPublished={galleryPublished}><p>page</p></DossierRail>
        </EditKitContext.Provider>);
      const words = [...container.querySelectorAll('.lk-act__words')].map((w) => w.textContent);
      expect(words.length, 'anchored: the lines are read').toBeGreaterThan(0);
      expect(words).not.toContain('Share'); // anchored: the same words are found read on the line above
      expect(words).not.toContain('Update shared page'); // anchored: the same words are found read on the line above
      unmount();
    }
  });
  it('the live panel\'s rungs hold no share rung, handed a share handler or not', () => {
    const items = computeItems({ phase: 'draft', eventCount: 0, narrated: false, simulated: false, settlement: {}, save: { id: 's1' }, handlers: HANDLERS, canEdit: false });
    expect(items.length, 'anchored: the rungs are read').toBeGreaterThan(0);
    expect(items.map((i) => i.id)).not.toContain('share'); // anchored: the same rungs are found read on the line above
  });
});
