/** @vitest-environment jsdom */
/**
 * tests/design/compendiumSearchWords.test.jsx — P35 of the sixteenth chair's site
 * defects (section C): each Compendium search box says what it searches, in one form.
 *
 * Measured before the cure (signed out, 1440): the landing's box read "Search the
 * whole Compendium…" and every section page's box read "Search..." (its accessible
 * name "Search catalog"), which says nothing of what it searches. The section box
 * now reads "Search this section", in the form the dossier already prints ("Search
 * this dossier"), and the landing's box drops its ellipsis, as the house's other
 * search boxes carry none ("Search settlements", "Search this dossier").
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

const { default: CompendiumPanel } = await import('../../src/components/CompendiumPanel.jsx');

function boxes(container) {
  return [...container.querySelectorAll('input')].map((i) => ({ placeholder: i.placeholder, label: (i.getAttribute('aria-labelledby') ? i.ownerDocument.getElementById(i.getAttribute('aria-labelledby'))?.textContent : i.getAttribute('aria-label')) }));
}

describe('P35: a Compendium search box says what it searches', () => {
  afterEach(() => cleanup());

  // RE-AIMED by FIXES 8 (the chair's order of 06:05 UTC on 2026-12-20): the label stays, and the temporary text is what the box searches and ONE example.
  it('the landing box is labelled "Search the Compendium", a label that stays, with the temporary text "Search the Compendium: blacksmith"', () => {
    const { container } = render(<CompendiumPanel standalone />);
    expect(boxes(container)).toEqual([{ placeholder: 'Search the Compendium: blacksmith', label: 'Search the Compendium' }]);
  });

  it('a section page’s box is labelled "Search this section", a label that stays, with the temporary text "Search this section: <its first entry>"', () => {
    const { container } = render(<CompendiumPanel standalone routeSection="institutions" />);
    // RE-AIMED 2026-12-22 (RUN 2, row 390 and the owner's word of 02:25 UTC, every list A to Z): the first entry the section prints today
    expect(boxes(container)).toContainEqual({ placeholder: 'Search this section: Adventurers’ charter hall', label: 'Search this section' });
    expect(boxes(container).some((b) => /^Search\.\.\.$|…$/.test(b.placeholder))).toBe(false);
  });
});
