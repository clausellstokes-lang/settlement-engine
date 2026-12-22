/** @vitest-environment jsdom */
/**
 * LISTS 3, part 27: the Gallery's lists in the order printed. The groups of filters and the lands, traditions and choices in
 * them A to Z, the scales in their steps; the choice already made first in a sort box; the collections by size, then by land.
 */
import { afterEach, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import GallerySidebar, { appliedValues } from '../../src/components/gallery/GallerySidebar.jsx';
import { GalleryFindFields } from '../../src/components/gallery/GalleryTopbar.jsx';
import GalleryListCard from '../../src/components/gallery/GalleryListCard.jsx';
import { MAP_SORT_OPTIONS } from '../../src/components/gallery/galleryMapsFilters.js';

afterEach(cleanup);
const noop = () => {};
const words = (els) => [...els].map((e) => e.textContent.trim());

test('the filters: Yours, then the groups A to Z; the sizes in their steps', () => {
  const { container } = render(<GallerySidebar filters={{}} onToggleArray={noop} onToggleBool={noop} isSignedIn />);
  expect(words(container.querySelectorAll('summary'))).toEqual(['Yours', 'Culture', 'Magic', 'Prosperity', 'Show only', 'Size', 'Terrain']);
  const of = (head) => words([...container.querySelectorAll('details')].find((d) => d.querySelector('summary').textContent === head).querySelectorAll('li'));
  expect(of('Yours')).toEqual(['Only private links', 'Only yours']);
  expect(of('Terrain')).toEqual(['Coastal', 'Desert', 'Farmland', 'Forest', 'Mountain', 'River valley', 'Rolling hills']);
  expect(of('Magic')).toEqual(['None', 'Low', 'Medium', 'High']);
});

test('the line of applied filters follows the groups and the names', () => {
  expect(appliedValues({ terrain: ['plains', 'coastal'], tier: ['town', 'thorp'], magicLevel: ['high'] }).map((v) => v.label))
    .toEqual(['High', 'Thorpe', 'Town', 'Coastal', 'Farmland']);
});

test('the sort boxes: the choice already made first, then A to Z', () => {
  const options = (props) => { const { container } = render(<GalleryFindFields search="" setSearch={noop} setSort={noop} {...props} />); const w = words(container.querySelectorAll('option')); cleanup(); return w; };
  expect(options({ sort: 'relevant' })).toEqual(['Most relevant', 'Most commented', 'Most liked', 'Most viewed', 'Name: A to Z', 'Newest', 'Population: high to low', 'Population: low to high', 'Recently updated']);
  expect(options({ sort: 'newest', sortOptions: MAP_SORT_OPTIONS })).toEqual(['Newest', 'Most imported', 'Most viewed']);
});

test('a card: the facts in their order, then the tags, cut first and then A to Z', () => {
  const item = { id: 'x', slug: 'x', name: 'Aldermoor', tier: 'town', governmentType: 'Council', magicLevel: 'low', stability: 'Stable', tags: ['zebra', 'market', 'abbey'] };
  const { container } = render(<GalleryListCard item={item} onOpen={noop} onVote={noop} />);
  const text = container.textContent;
  const at = ['Council', 'Low magic', 'Stable', 'Market', 'Zebra'] /* each in sentence case (NEW WORDS 3, rows 98 and 109) */.map((w) => text.indexOf(w));
  expect(at.every((n) => n >= 0)).toBe(true);
  expect(at).toEqual([...at].sort((a, b) => a - b));
  expect(text).not.toMatch(/abbey/i); // anchored: the same text is found to hold the card's facts and tags above
});
