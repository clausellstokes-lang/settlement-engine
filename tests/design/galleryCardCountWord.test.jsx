/** @vitest-environment jsdom */
/**
 * tests/design/galleryCardCountWord.test.jsx: THE COUNT'S WORD FOR ONE ON THE GALLERY'S CARD (SITE-PAGE GALLERY 11,
 * unit (c); the chair's finding with the owner on the joined build, 2026-12-15: a card printed '1 comments'). Wherever
 * the list's card or a hub's card prints a count with its word, one reads as one ('1 comment', '1 view') and every other
 * count as before ('0 views', '12 comments', '1.2k views'). The hub draws the list's own card (SITE-PAGE GALLERY 10), so
 * one card holds both. The words lived inline in the card, in no shared helper; `voteCountLabel` (galleryUtils) already
 * said '1 vote' and is not touched. Plant (STATE, GALLERY 11 unit (c)): the views' word for one put back to 'views'.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import GalleryListCard from '../../src/components/gallery/GalleryListCard.jsx';

const noop = () => {};
const card = (over) => render(
  <ul className="sg"><GalleryListCard item={{ slug: 'dunham', name: 'Dunham', tier: 'town', netVotes: 3, ...over }} onOpen={noop} onVote={noop} voting={false} /></ul>,
);
const footSpans = (container) => [...container.querySelectorAll('.gx-figures > span')].map((el) => el.textContent.replace(/^ \u00B7 /, '')); // RE-AIMED (NEW WORDS 3, row 110): the figures parted by the lines' own mark

describe('the card counts one as one', () => {
  afterEach(() => cleanup());

  it('one view and one comment read "1 view" and "1 comment"', () => {
    const { container } = card({ viewCount: 1, commentCount: 1 });
    expect(footSpans(container)).toEqual(['1 view', '1 comment']);
  });

  it('every other count reads as before', () => {
    const cases = [
      [{ viewCount: 0, commentCount: 0 }, ['0 views', '0 comments']],
      [{}, ['0 views', '0 comments']],
      [{ viewCount: 12, commentCount: 2 }, ['12 views', '2 comments']],
      [{ viewCount: 1200, commentCount: 1000 }, ['1.2k views', '1.0k comments']],
    ];
    for (const [over, want] of cases) {
      const { container } = card(over);
      expect(footSpans(container)).toEqual(want);
      cleanup();
    }
  });

  it('the vote\'s count keeps its own word for one (voteCountLabel, untouched)', () => {
    const { container } = card({ netVotes: 1 });
    expect(container.querySelector('.gx-vote').getAttribute('aria-label')).toMatch(/^Like .+ \(1 like\)$/); // RE-AIMED (STRICT D, D82): the spoken name names the settlement
  });

  it('a hub draws this same card', () => {
    const hub = readFileSync(resolve(process.cwd(), 'src/components/gallery/GalleryHubPage.jsx'), 'utf8');
    expect(hub).toMatch(/import GalleryListCard from '\.\/GalleryListCard\.jsx'/);
  });

  it('the card\'s Copy link carries no hover title (the chair\'s ruling of 18:41 UTC)', () => {
    const { container } = card({});
    const btn = [...container.querySelectorAll('.gx-foot > button')].find((b) => b.textContent === 'Share'); // RE-AIMED (STRICT D, D87): was 'Copy link'
    expect(btn).toBeTruthy();
    expect(btn.hasAttribute('title')).toBe(false);
  });
});
