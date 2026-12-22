/** @vitest-environment jsdom */
/**
 * tests/design/galleryCardVote.test.jsx: THE VOTE ON A GALLERY CARD (SITE-PAGE GALLERY 11, unit (e); X-4 point 2 (j):
 * the owner's vote of a settlement's own page, ONE UP ARROW AND THE COUNT, no down vote, extended by the chair to the
 * Gallery's cards, his to strike). The card's vote control prints the small up-pointing triangle and the count as a
 * figure ('14') in place of '14 votes'; once the reader has voted the triangle stands in the page's own gold
 * (`--color-gold-500`, the grammar's one gold) and the control reads as pressed, as before. ITS SPOKEN NAMES, ITS TITLE
 * FOR A SIGNED-OUT READER, ITS HANDLER, ITS DISABLED STATE AND ITS TOUCH HEIGHT ARE NOT CHANGED: each is held here at
 * the value it had on the parent. The list's card and a hub's are one card. Plant (STATE, GALLERY 11 unit (e)): the
 * voted mark's gold rule taken out reds the gold case.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

import GalleryListCard from '../../src/components/gallery/GalleryListCard.jsx';

const PAGE = readFileSync(resolve(process.cwd(), 'src/styles/galleryPage.css'), 'utf8');
const rule = (css, sel) => {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = css.match(new RegExp(`(?:^|\\n)\\s*${esc} \\{([^}]*)\\}`));
  return m ? m[1] : '';
};
const card = (over = {}, props = {}) => render(
  <ul className="sg"><GalleryListCard item={{ slug: 'dunham', name: 'Dunham', tier: 'town', netVotes: 14, ...over }} onOpen={() => {}} onVote={() => {}} voting={false} {...props} /></ul>,
);
const vote = (container) => container.querySelector('.gx-vote');

describe('the card\'s vote prints the up triangle and the figure', () => {
  afterEach(() => cleanup());

  // THE MARK IS THE THUMBS-UP (CURES LOOK B 1, unit (32); the owner's word of 2026-12-16): a triangle means a fold alone.
  it('the thumbs-up and "14", no word', () => {
    const { container } = card();
    const v = vote(container);
    const mark = v.querySelector('.gx-vote-mark');
    expect(mark.tagName.toLowerCase(), 'an empty span: the mark is the sheet\'s mask').toBe('span');
    expect(mark.classList.contains('sf-ink-mark') && mark.classList.contains('sf-ink-mark--thumb'), 'the site\'s own ink mark, the thumb').toBe(true);
    expect(mark.getAttribute('aria-hidden')).toBe('true');
    expect(mark.textContent).toBe('');
    expect(v.querySelector('.gx-vote-n').textContent).toBe('14');
    expect(v.textContent).toBe('14');
  });

  it('one and none print as figures too', () => {
    for (const [n, want] of [[1, '1'], [0, '0'], [undefined, '0'], [-3, '0']]) {
      const { container } = card({ netVotes: n });
      expect(vote(container).querySelector('.gx-vote-n').textContent).toBe(want);
      cleanup();
    }
  });

  it('voted: the triangle stands in the page\'s own gold and the control reads as pressed', () => {
    expect(rule(PAGE, '.sg .gx-vote[aria-pressed="true"] .gx-vote-mark')).toMatch(/color: var\(--color-gold-500\)/);
    expect(rule(PAGE, '.sg .gx-vote[aria-pressed="true"] .gx-vote-n')).toMatch(/text-decoration: underline 2px/); // RE-AIMED (NEW WORDS 3, row 110): one weight for the foot's three figures
    expect(rule(PAGE, '.sg .gx-vote .gx-vote-n')).toMatch(/font-weight: 400/);
    const { container } = card({ voted: true });
    expect(vote(container).getAttribute('aria-pressed')).toBe('true');
    expect(vote(container).querySelector('.gx-vote-mark').matches('.sg .gx-vote[aria-pressed="true"] .gx-vote-mark')).toBe(true);
  });
});

describe('what the control was, it still is (the values on the parent)', () => {
  afterEach(() => cleanup());

  it('its spoken names and its title', () => {
    let { container } = card({ netVotes: 14 });
    expect(vote(container).getAttribute('aria-label')).toBe('Like Dunham (14 likes)'); // RE-AIMED (STRICT D, D82): names its settlement
    expect(vote(container).getAttribute('title')).toBe('Like');
    expect(vote(container).getAttribute('aria-pressed')).toBe('false');
    cleanup();
    ({ container } = card({ netVotes: 1, voted: true }));
    expect(vote(container).getAttribute('aria-label')).toBe('Remove like from Dunham (1 like)'); // RE-AIMED (STRICT D, D82)
    expect(vote(container).getAttribute('title')).toBe('Remove like');
  });

  it('its handler, its disabled state and its touch height', () => {
    const onVote = vi.fn();
    const onOpen = vi.fn();
    const item = { slug: 'dunham', name: 'Dunham', tier: 'town', netVotes: 14 };
    let { container } = render(<ul className="sg"><GalleryListCard item={item} onOpen={onOpen} onVote={onVote} voting={false} /></ul>);
    fireEvent.click(vote(container));
    expect(onVote).toHaveBeenCalledWith(item);
    expect(onOpen).not.toHaveBeenCalled(); // anchored: the press is the vote's alone (stopPropagation), onVote called above
    expect(vote(container).style.minHeight).toBe('44px');
    expect(vote(container).disabled).toBe(false);
    cleanup();
    ({ container } = card({}, { voting: true }));
    expect(vote(container).disabled).toBe(true);
  });
});
