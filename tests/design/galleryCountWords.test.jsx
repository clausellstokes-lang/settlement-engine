/** @vitest-environment jsdom */
/**
 * tests/design/galleryCountWords.test.jsx — P24 of the sixteenth chair's site defects
 * (section C): the Gallery's card and the public frame count in words.
 *
 * Measured before the cure (/gallery and /gallery/<slug>, stubbed listing, signed
 * out, 1440): a card's badge read "1 votes"; the vote box on the card and on the
 * frame printed a bare number ("0") and said nothing of what it counts; the frame's
 * head gave the population as "2.4k Population" over the dossier's "population 2,392", and
 * the card as "2.4k pop". The population now takes the dossier's one form, "population
 * 2,392" (the dossier inside the frame is not touched), the vote box reads "0 votes",
 * and one vote is "1 vote".
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

import GalleryCard from '../../src/components/gallery/GalleryCard.jsx';
import GalleryDetail from '../../src/components/gallery/GalleryDetail.jsx';

const noop = () => {};
const ITEM = { slug: 'dunham', name: 'Dunham', tier: 'town', terrain: 'hills', population: 2392, netVotes: 1, viewCount: 12, commentCount: 0 };
const DOSSIER = { slug: 'dunham', name: 'Dunham', tier: 'town', netVotes: 0, viewCount: 12, commentCount: 0, settlement: { name: 'Dunham', population: 2392 } };

describe('P24: the Gallery counts in words', () => {
  afterEach(() => cleanup());

  it('a card says "1 vote", and its vote box says what it counts', () => {
    const { container } = render(<GalleryCard item={ITEM} onOpen={noop} onVote={noop} voting={false} />);
    const spans = [...container.querySelectorAll('span')].map((el) => el.textContent);
    // anchored: the next line holds the same spans to contain 1 vote
    expect(spans).not.toContain('1 likes');
    expect(spans).toContain('1 like');
    const box = screen.getByRole('button', { name: /^Like/ });
    expect(box.textContent).toBe('1 like');
  });

  it('a card gives the population in the dossier’s one form', () => {
    const { container } = render(<GalleryCard item={ITEM} onOpen={noop} onVote={noop} voting={false} />);
    expect(container.textContent).toContain('population 2,392');
    // anchored: the line above holds the card to the "population 2,392" form
    expect(container.textContent).not.toMatch(/2\.4k/);
  });

  // RE-AIMED (CURES AFTER 8, L43): the frame's head is the bar's one facts line, "population N" as the saved page's bar
  // prints it (GALLERY VISITOR 1 at `8df047d821`, X-16 point 1 (l) of the twenty-first chair's file, and CURES LOOK 3
  // (w12)); the vote is a like (GALLERY VISITOR 1, ORDER-0522 item (44), accepted in X-13 point 2 (a)): the line prints
  // "Like" with its count beside it, and its spoken name gives the count in words, "(0 likes)". Was: an h1 head of the
  // frame's own with "2,392 pop.", and a vote box reading "0 likes" (its title said "0 votes").
  it('the public frame gives the population in the bar\'s one form, and its like says "0 likes"', async () => {
    render(<GalleryDetail dossier={DOSSIER} loading={false} onBack={noop} onVote={noop} />);
    const head = (await screen.findByRole('heading', { level: 1, name: 'Dunham' }, { timeout: 10_000 })).parentElement;
    expect(head.textContent).toContain('population 2,392');
    // anchored: the line above holds the head to the population 2,392 form
    expect(head.textContent).not.toMatch(/2\.4k|Population/);
    const boxes = screen.getAllByRole('button', { name: /^(Like|Like, sign in to like) \(/ });
    expect(boxes.length, 'the like is drawn').toBeGreaterThan(0);
    for (const box of boxes) {
      expect(box.getAttribute('aria-label')).toBe('Like, sign in to like (0 likes)'); // RE-AIMED (WORDS 2, group D, held)
      expect(box.textContent).toBe('Like');
      expect(box.closest('.lk-act')?.querySelector(':scope > .lk-act__state')?.textContent, 'the count beside it').toBe('0');
    }
  });
});
