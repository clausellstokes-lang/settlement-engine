/** @vitest-environment jsdom */
/**
 * LOOK PANELS 7, unit (b): THE FOLD'S MARK IS ONE PAIR FOR THE WHOLE SITE (X-4 point 2 (f); the seating ruling).
 *
 * The pair the dossier's section heads draw (`.lk-secfold__summary::after` in organicDevices.css), as the chair corrected
 * it at 18:41 UTC on the owner's words: the small up-pointing triangle while a part is folded, the small down-pointing
 * triangle while it is open, never a sideways one. Here: the faith's own fold on a settlement's Faith tab ("What this
 * faith touches", drawn when a patron is assigned), the Library campaign folder's export fold and the Library's Filters
 * fold. Only the mark is read; the words, the names and the wiring are the files' own and are pinned elsewhere.
 */
import React from 'react';
import { describe, test, expect, vi, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('../../src/store/index.js', () => {
  const data = {
    auth: { tier: 'premium' },
    isElevated: () => false,
    setPurchaseModalOpen: () => {},
    setActivePricingMoment: () => {},
  };
  function useStore(selector) { return selector(data); }
  return { useStore };
});

import FaithSection from '../../src/components/settlement/FaithSection.jsx';

afterEach(cleanup);

const css = readFileSync(join(process.cwd(), 'src/styles/organicDevices.css'), 'utf8');
const FOLDED = css.match(/\.lk-secfold__summary::after \{ content: '(.)'/)[1];
const OPENED = css.match(/\.lk-secfold\[open\] > \.lk-secfold__summary::after \{ content: '(.)'/)[1];

describe('the fold\'s mark is the section heads\' pair', () => {
  test('the small fold\'s marks are the pair; the faith\'s list always stands, with no mark', () => {
    const settlement = { config: { primaryDeitySnapshot: { name: 'Sunlord Aurelian', rankAxis: 'major', lawAxis: 'lawful', domain: 'sun', alignmentAxis: 'good' } } };
    // RE-AIMED (CURES REDS 2, unit 4): LOOK WORLD B 1 rebuilt the Faith panel in the kit in place (the chair's ruling of its
    // stop, joined at the one merge): "What this faith touches" is the kit's small fold, a <details> whose summary prints its
    // words alone and whose mark the sheet draws. So the mark is read where it is drawn: the small fold's pair in the sheet is
    // the section heads' pair. RE-AIMED AGAIN (NO FOLDS F8; the owner's words of 2026-12-21, "Remember there are no collapsible
    // in the dossier."): the faith's list is the kit's open form, so it folds nowhere and draws no mark.
    const SMALL_FOLDED = css.match(/\.lk-fold__summary::after \{ content: '(.)'/)[1];
    const SMALL_OPENED = css.match(/\.lk-fold\[open\] > \.lk-fold__summary::after \{ content: '(.)'/)[1];
    expect([SMALL_FOLDED, SMALL_OPENED]).toEqual([FOLDED, OPENED]);
    const { container } = render(<FaithSection settlement={settlement} />);
    const head = [...container.querySelectorAll('.lk-fold--open > .lk-fold__summary')].find((s) => s.textContent.startsWith('What this faith touches ('));
    expect(head, 'the faith\'s list is the kit\'s open form').toBeTruthy();
    expect(/[\u25B4\u25BE\u25B8\u25C2\u25B6\u25C0\u2192]/.test(head.textContent), 'no mark printed in its words').toBe(false);
    expect(container.querySelector('details, summary, [aria-expanded]'), 'nothing folds').toBeNull();
    expect(head.parentElement.querySelectorAll('.lk-faith-list > li').length, 'its list stands').toBeGreaterThan(0);
    expect(css, 'the open form draws no mark').toMatch(/\.lk-fold--open > \.lk-fold__summary::after \{ content: none; \}/);
  });

  // The three Library folds are read from their source (each one expression; a mounted read needs the Library's store):
  // the expression must give the open mark when open and the folded mark when shut. ("Books and export" and "Add to campaign"
  // unfold in the page since 2026-12-24: hooks/useUnfold.js.)
  for (const [file, flag] of [['src/components/settlements/CampaignFolder.jsx', 'books\\.open'], ['src/components/settlements/BulkActionBar.jsx', 'choosing'], ['src/components/library/LibraryToolbar.jsx', 'filtersOpen']]) {
    test(`${file}: the fold's mark is the pair`, () => {
      const src = readFileSync(join(process.cwd(), file), 'utf8');
      const m = src.match(new RegExp(`\\{${flag} \\? '(.)' : '(.)'\\}`));
      expect(m, `the mark's expression in ${file}`).not.toBeNull();
      expect([m[1], m[2]]).toEqual([OPENED, FOLDED]);
    });
  }
});
