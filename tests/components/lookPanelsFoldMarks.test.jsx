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
  test('the faith\'s fold: the folded mark while folded, the open mark while open, never sideways', () => {
    const settlement = { config: { primaryDeitySnapshot: { name: 'Sunlord Aurelian', rankAxis: 'major', lawAxis: 'lawful', domain: 'sun', alignmentAxis: 'good' } } };
    // RE-AIMED (CURES REDS 2, unit 4): LOOK WORLD B 1 rebuilt the Faith panel in the kit in place (the chair's ruling of its
    // stop, joined at the one merge): "What this faith touches" is the kit's small fold, a <details> whose summary prints its
    // words alone and whose mark the sheet draws. So the mark is read where it is drawn: the small fold's pair in the sheet is
    // the section heads' pair, and the fold's open state follows its press.
    const SMALL_FOLDED = css.match(/\.lk-fold__summary::after \{ content: '(.)'/)[1];
    const SMALL_OPENED = css.match(/\.lk-fold\[open\] > \.lk-fold__summary::after \{ content: '(.)'/)[1];
    expect([SMALL_FOLDED, SMALL_OPENED]).toEqual([FOLDED, OPENED]);
    const { container } = render(<FaithSection settlement={settlement} />);
    const head = [...container.querySelectorAll('summary.lk-fold__summary')].find((s) => s.textContent.startsWith('What this faith touches ('));
    expect(head, 'the faith\'s fold is the kit\'s small fold').toBeTruthy();
    expect(/[\u25B4\u25BE\u25B8\u25C2\u25B6\u25C0\u2192]/.test(head.textContent), 'no mark printed in its words').toBe(false);
    const fold = head.closest('details.lk-fold');
    expect(fold.open, 'folded at rest').toBe(false);
    fireEvent.click(head);
    expect(fold.open, 'open after its press').toBe(true);
  });

  // The two Library folds are read from their source (each one expression; a mounted read needs the Library's store):
  // the expression must give the open mark when open and the folded mark when shut.
  for (const [file, flag] of [['src/components/settlements/CampaignFolder.jsx', 'exportOpen'], ['src/components/library/LibraryToolbar.jsx', 'filtersOpen']]) {
    test(`${file}: the fold's mark is the pair`, () => {
      const src = readFileSync(join(process.cwd(), file), 'utf8');
      const m = src.match(new RegExp(`\\{${flag} \\? '(.)' : '(.)'\\}`));
      expect(m, `the mark's expression in ${file}`).not.toBeNull();
      expect([m[1], m[2]]).toEqual([OPENED, FOLDED]);
    });
  }
});
