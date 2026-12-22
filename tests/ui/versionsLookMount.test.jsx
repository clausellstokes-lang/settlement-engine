/** @vitest-environment jsdom */
/**
 * versionsLookMount.test.jsx: VERSIONS IS DRAWN IN THE KIT'S DEVICES (LOOK NOTES B 1, 2026-12-15; the owner's order of
 * 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces"). Versions is the maker's alone
 * (OutputContainer.jsx registers it only with an owning save and never on the player view; that guarantee is held by
 * its own cases, not here). Its states: a saved town with snapshots and milestones and its generation receipt; an
 * unsaved town; no history yet; the flag off. On each the tab is a kit page: the timeline a section head the frame's
 * list reads (`h2.lk-sechead__text` with its address), each moment an entry with its kind and time in the margin key,
 * each action the kit's verb, the receipt an entry of the kit; and none of the old tab's own boxes (an inline edge or
 * ground, the rule and the dots of the old line) and no icon.
 */
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, screen, cleanup } from '@testing-library/react';

const flagMock = vi.fn(() => true);
vi.mock('../../src/lib/flags.js', () => ({ flag: (...a) => flagMock(...a) }));
vi.mock('../../src/store/index.js', () => {
  const data = { revertToSnapshot: vi.fn(() => true), recordSnapshot: vi.fn(() => ({ ok: true })) };
  function useStore(selector) { return selector(data); }
  return { useStore };
});

import VersionsTab from '../../src/components/settlement/VersionsTab.jsx';

afterEach(() => cleanup());
beforeEach(() => flagMock.mockReturnValue(true));

const SNAPS = [
  { id: 'snap-1', ts: '2026-03-01T10:00:00Z', label: 'Before the siege', settlement: { name: 'A', population: 2000 } },
  { id: 'snap-2', ts: '2026-03-05T10:00:00Z', label: 'After the siege', settlement: { name: 'A', population: 1500 } },
];
const RECEIPT = {
  status: 'needs_review', cultureProfile: 'river_folk', contentProfile: 'low_fantasy',
  checks: [{ id: 'c1', status: 'pass' }, { id: 'c2', status: 'fail', label: 'Cross-system semantic agreement', findings: [{}] }],
  repairs: [{}], authoredTensions: [],
  judgments: [{ id: 'j1', status: 'pass' }, { id: 'j2', status: 'needs_review', label: 'Power', summary: 'Faction power is not conserved.' }],
};
const saved = () => ({
  id: 'save-1', savedAt: '2026-03-06T10:00:00Z', versionHistory: SNAPS,
  campaignState: { canonizedAt: '2026-03-02T10:00:00Z', lastExportAt: '2026-03-03T10:00:00Z', editedAt: '2026-03-04T10:00:00Z' },
  settlement: { name: 'A', generationCoherenceReceipt: RECEIPT },
});

/** Every element of the page that paints a box of its own: an inline edge or ground that is not "none". */
// the question asked in place draws the site's own buttons (InPlaceQuestion, sheet 10 row 1181), no box of this page's
const ownBoxes = (container) => [...container.querySelectorAll('[style]')].filter((el) => !el.closest('[data-question]')).filter((el) => {
  const s = el.getAttribute('style') || '';
  return /(^|;)\s*(background|border)[a-z-]*\s*:\s*(?!none\s*(;|$)|medium\s*(;|$))/i.test(s) || /border-radius/i.test(s);
});

function expectKitPage(container) {
  expect(container.querySelector('article.lk-page.lk-versions-page'), 'the kit page').toBeTruthy();
  expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
  expect(container.querySelectorAll('svg'), 'no icon').toHaveLength(0);
  expect(container.querySelectorAll('input:not(.lk-versions-field)'), 'a typed field only in the ruled slip').toHaveLength(0);
}

describe('Versions in the kit\'s devices, in each of its states', () => {
  it('a saved town: the timeline a section head with its address, each moment an entry, every action a verb, the receipt an entry', () => {
    const { container } = render(<VersionsTab save={saved()} />);
    expectKitPage(container);
    const heads = [...container.querySelectorAll('h2.lk-sechead__text')];
    expect(heads.map((h) => [h.textContent, h.id])).toEqual([['Versions', 'versions-timeline']]);
    const entries = [...container.querySelectorAll('section.lk-entry.lk-versions-moment')];
    expect(entries, 'NOT VACUOUS: two snapshots and the canon line').toHaveLength(3);
    for (const el of entries) {
      expect(el.querySelector('.lk-entry__key')?.textContent, 'the day and the time in the margin').toMatch(/^\d{1,2} \w{3} \d{4}, \d\d:\d\d$/);
      expect(el.querySelector('.lk-entry__name')?.textContent).toBeTruthy();
    }
    const verbs = [...container.querySelectorAll('button.lk-verb')].map((b) => b.textContent);
    expect(verbs).toEqual(['Take a snapshot', 'Restore this snapshot', 'Compare', 'Restore this snapshot', 'Compare']);
    expect(container.querySelectorAll('button:not(.lk-verb)'), 'every action the kit\'s verb').toHaveLength(0);
    // Sheet 10 row 1175: the program's own marking of its work is not printed here.
    expect(screen.queryByTestId('generation-receipt')).toBeNull(); // anchored: the entries above
    fireEvent.click(screen.getAllByRole('button', { name: /Restore this snapshot/ })[0]);
    // the question in place, the site's one form (InPlaceQuestion), "Cancel" then "Restore" (rows 1173, 1181)
    const question = container.querySelector('[data-question]');
    expect([...question.querySelectorAll('h2, p, button')].map((el) => el.textContent)).toEqual([
      'Restore this snapshot?', 'A new snapshot is taken first. Your own words, your notes and the narration stay as they are.', 'Cancel', 'Restore',
    ]);
    expectKitPage(container);
  });

  it('an unsaved town, and no history yet: the page\'s own lines', () => {
    const { container } = render(<VersionsTab save={{ settlement: { name: 'A' } }} />);
    expectKitPage(container);
    expect(container.querySelector('p.lk-versions-line')?.textContent).toBe('Save this settlement to start taking snapshots of it.');
    expect([...container.querySelectorAll('p.lk-versions-line')].map((p) => p.textContent))
      .toContain('No snapshots yet.');
  });

  it('the flag off: the one line on a kit page', () => {
    flagMock.mockReturnValue(false);
    const { container } = render(<VersionsTab save={saved()} />);
    expectKitPage(container);
    expect(container.querySelector('p.lk-versions-line')?.textContent).toBe('Under development'); // RE-AIMED (WORDS 2, group B)
  });
});
