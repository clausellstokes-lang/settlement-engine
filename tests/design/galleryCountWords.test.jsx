/** @vitest-environment jsdom */
/**
 * tests/design/galleryCountWords.test.jsx — P24 of the sixteenth chair's site defects
 * (section C): the Gallery's card and the public frame count in words.
 *
 * Measured before the cure (/gallery and /gallery/<slug>, stubbed listing, signed
 * out, 1440): a card's badge read "1 votes"; the vote box on the card and on the
 * frame printed a bare number ("0") and said nothing of what it counts; the frame's
 * head gave the population as "2.4k Population" over the dossier's "2,392 pop.", and
 * the card as "2.4k pop". The population now takes the dossier's one form, "2,392
 * pop." (the dossier inside the frame is not touched), the vote box reads "0 votes",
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
    expect(spans).not.toContain('1 votes');
    expect(spans).toContain('1 vote');
    const box = screen.getByRole('button', { name: /Upvote/ });
    expect(box.textContent).toBe('1 vote');
  });

  it('a card gives the population in the dossier’s one form', () => {
    const { container } = render(<GalleryCard item={ITEM} onOpen={noop} onVote={noop} voting={false} />);
    expect(container.textContent).toContain('2,392 pop.');
    // anchored: the line above holds the card to the 2,392 pop. form
    expect(container.textContent).not.toMatch(/2\.4k/);
  });

  it('the public frame gives the population in the dossier’s one form, and its vote box says "0 votes"', () => {
    const { container } = render(<GalleryDetail dossier={DOSSIER} loading={false} onBack={noop} onVote={noop} />);
    const head = container.querySelector('h1').parentElement;
    expect(head.textContent).toContain('2,392 pop.');
    // anchored: the line above holds the head to the 2,392 pop. form
    expect(head.textContent).not.toMatch(/2\.4k|Population/);
    const box = screen.getByRole('button', { name: /Upvote/ });
    expect(box.textContent).toBe('0 votes');
  });
});
