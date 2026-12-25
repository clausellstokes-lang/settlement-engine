/** @vitest-environment jsdom */
/**
 * LISTS 3, parts 34 to 36: the lists behind closed doors in the order printed, one case a part. The map's layers and the legend's
 * groups; the sections a maker may share; the picker of a kind, its words the pages' own, its stored words untouched.
 */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import MapLegend from '../../src/components/map/MapLegend.jsx';
import WorldSectionToggles, { WORLD_SECTIONS } from '../../src/components/gallery/WorldSectionToggles.jsx';
import CategorySelect from '../../src/components/primitives/CategorySelect.jsx';

afterEach(cleanup);

test('the map: the legend\'s groups and the rows in each A to Z', () => {
  const { container, queryByLabelText } = render(<MapLegend />);
  const shut = queryByLabelText('Expand legend');
  if (shut) fireEvent.click(shut);
  const text = container.textContent;
  const inOrder = (words) => { const at = words.map((w) => text.indexOf(w)); expect(at.every((n) => n >= 0), text).toBe(true); expect(at).toEqual([...at].sort((a, b) => a - b)); };
  inOrder(['Impact magnitude', 'Lifecycle', 'Relationships', 'War & Faith']);
  inOrder(['Allied', 'Client', 'Cold war', 'Criminal network', 'Hostile', 'Patron', 'Rival', 'Trade partner', 'Vassal', 'War & Faith', 'Deployment', 'Occupied', 'Religious authority', 'Siege', 'Trade-war prize', 'War front', 'War readiness']);
});

test('sharing a campaign: the sections A to Z', () => {
  const { container } = render(<WorldSectionToggles enabled={new Set(WORLD_SECTIONS.map(([k]) => k))} onToggle={() => {}} />);
  // RE-AIMED 2026-12-22 (RUN 2, rows 159 and 160): the section "Dashboard" is "State of the realm"
  expect([...container.querySelectorAll('input')].map((i) => i.getAttribute('aria-label'))).toEqual(['Share Pantheon', 'Share State of the realm', 'Share War and network', 'Share World clock']);
});

test('custom content: the kinds A to Z in the pages\' words, the stored word written', () => {
  const onChange = vi.fn();
  const content = { services: [{ category: 'Zoo' }, { category: 'Alehouse games' }] };
  const { container } = render(<CategorySelect id="c" type="services" value="" customContent={content} onChange={onChange} />);
  const groups = [...container.querySelectorAll('optgroup')].map((g) => [...g.querySelectorAll('option')].map((o) => o.textContent));
  expect(groups[0]).toEqual(['Civic and financial', 'Criminal services', 'Employment', 'Entertainment', 'Food and drink', 'Goods and crafts', 'Healing and faith', 'Information', 'Lodging', 'Magical services', 'Transport']);
  expect(groups[1]).toEqual(['Alehouse games', 'Zoo']); // RE-AIMED 2026-12-22 (RUN 2, row 1073): the word "Custom" stands over the group alone
  const food = [...container.querySelectorAll('option')].find((o) => o.textContent === 'Food and drink');
  fireEvent.change(container.querySelector('select'), { target: { value: food.value } });
  expect(onChange).toHaveBeenCalledWith('Food & Drink');
  cleanup();
  const goods = render(<CategorySelect id="g" type="tradeGoods" value="" customContent={{}} onChange={onChange} />).container;
  expect([...goods.querySelectorAll('optgroup option')].map((o) => o.textContent)).toEqual(['Agricultural', 'Luxury', 'Manufactured', 'Processed food', 'Raw materials', 'Services']);
});
