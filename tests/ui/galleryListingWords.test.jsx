/** @vitest-environment jsdom */
/**
 * THE LISTING'S TAGS (NEW WORDS 3, the second pass's rows 91, 98, 99, 100 and 109): a card's line of tags prints a settlement
 * without magic as "No magic", the resource by its own page's name, sentence case, and no fact the card already holds; the press
 * stores the words the page prints (so a search for them finds the town) and makes them again at every update.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import GalleryListCard from '../../src/components/gallery/GalleryListCard.jsx';
import { listingFactsFor, suggestedTagsFor } from '../../src/lib/galleryListingFacts.js';

afterEach(() => cleanup());

const lineOf = (item) => {
  const { container } = render(<ul><GalleryListCard item={{ id: 'a', slug: 'a', name: 'Ashford', ...item }} onOpen={() => {}} onVote={() => {}} /></ul>);
  return container.querySelector('.gx-card-body > p.gx-line').textContent;
};

describe('a card\'s line of tags', () => {
  it('a town without magic says "No magic" (row 91)', () => {
    expect(lineOf({ tier: 'town', magicLevel: 'none' })).toBe('No magic');
  });
  it('a settlement shared today: no size again, the resource by its own name, the culture last (row 98)', () => {
    expect(lineOf({
      tier: 'town', terrain: 'riverside', governmentType: 'Elder Council', magicLevel: 'high', stability: 'stable', primaryResource: 'river_fish',
      culture: 'germanic', tags: ['town', 'river valley', 'high magic', 'germanic-inspired', 'elder council', 'river fisheries'],
    })).toBe('Elder Council · High magic · Stable · River fisheries · Germanic-inspired');
  });
  it('a listing stored before these words repeats nothing either, and keeps a tag of its own', () => {
    expect(lineOf({
      tier: 'thorp', terrain: 'riverside', magicLevel: 'none', primaryResource: 'river_fish', tags: ['thorp', 'riverside', 'none magic', 'river fish', 'haunted'],
    })).toBe('No magic · River fisheries · Haunted');
  });
  it('a stability word stored with a long dash is printed with its reason in brackets', () => {
    expect(lineOf({ stability: 'Fractured \u2014 no stable governing authority' })).toBe('Fractured (no stable governing authority)');
    expect(lineOf({ stability: 'Enforced Order (authoritarian)' })).toBe('Enforced order (authoritarian)');
  });
  it('a resource kept as a tag under its longer name is printed by the name of today, once', () => {
    expect(lineOf({ primaryResource: 'crossroads_position', tags: ['strategic crossroads', 'hot springs healing waters'] })).toBe('Crossroads \u00b7 Hot springs');
  });
  it('sentence case, never a capital on every word (row 109)', () => {
    expect(lineOf({ stability: 'Vulnerable (prosperous but underdefended)', tags: ['camel herds'] })).toBe('Vulnerable (prosperous but underdefended) · Camel herds');
  });
});

describe('the tags the press writes', () => {
  const town = { tier: 'thorp', config: { terrainType: 'riverside', magicLevel: 'none' } };
  it('are the words the page prints (row 99)', () => {
    expect(suggestedTagsFor(town)).toEqual(['Thorpe', 'River valley', 'No magic']);
  });
  it('are made again at every update, never the row\'s old ones (row 100)', () => {
    expect(listingFactsFor({ settlement: { tier: 'town' }, tags: ['village'] }).tags).toEqual(['Town']);
  });
  it('stand as they were where no record is handed in', () => {
    expect(listingFactsFor({ tags: ['village'] }).tags).toEqual(['village']);
  });
});
