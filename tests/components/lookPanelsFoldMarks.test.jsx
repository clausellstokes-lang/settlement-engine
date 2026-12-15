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
    const { getByRole } = render(<FaithSection settlement={settlement} />);
    const head = getByRole('button', { name: /What this faith touches/ });
    expect(head.textContent.startsWith(`${FOLDED} What this faith touches (`), head.textContent).toBe(true);
    fireEvent.click(head);
    expect(head.textContent.startsWith(`${OPENED} What this faith touches (`), head.textContent).toBe(true);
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
