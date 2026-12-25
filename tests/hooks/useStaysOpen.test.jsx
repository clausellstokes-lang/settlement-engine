/** @vitest-environment jsdom */
/**
 * A PAGE THAT EDITS STAYS OPEN WHEN THE WINDOW GETS NARROW (src/hooks/useStaysOpen.js): what was typed in it stands. At a phone's width none is
 * opened, as before (PHONE VIEW 1).
 */
import { expect, test } from 'vitest';
import { renderHook } from '@testing-library/react';
import useStaysOpen from '../../src/hooks/useStaysOpen.js';

const page = (asked, narrow) => renderHook(({ a, n }) => useStaysOpen(a, n), { initialProps: { a: asked, n: narrow } });

test('a page opened at a desk stands through a narrow window and back', () => {
  const { result, rerender } = page(null, false);
  rerender({ a: 'npc', n: false });
  expect(result.current).toBe('npc');
  rerender({ a: 'npc', n: true });
  expect(result.current).toBe('npc');
  rerender({ a: 'npc', n: false });
  expect(result.current).toBe('npc');
});

test('at a phone’s width no page is opened: not at the first draw, not by a press, not in place of one that stands', () => {
  expect(page('npc', true).result.current).toBe(null);
  const { result, rerender } = page(null, true);
  rerender({ a: 'npc', n: true });
  expect(result.current).toBe(null);
  rerender({ a: 'npc', n: false });
  expect(result.current, 'a wider window draws it').toBe('npc');
  rerender({ a: 'goods', n: true });
  expect(result.current).toBe(null);
});

test('closed on the narrow window it is closed: the same page asked for there again is not drawn', () => {
  const { result, rerender } = page('npc', false);
  rerender({ a: 'npc', n: true });
  rerender({ a: null, n: true });
  expect(result.current).toBe(null);
  rerender({ a: 'npc', n: true });
  expect(result.current).toBe(null);
});
