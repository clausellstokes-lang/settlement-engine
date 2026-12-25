/** @vitest-environment jsdom */
/**
 * "WHAT CHANGES" NAMES PEOPLE FIRST (src/components/townPages/WhatChanges.jsx; the owner's word of 2026-12-25), also where an institution is taken off: whoever
 * goes stands before the goods that come in their place, and in one part the names stand before the powers and the goods.
 */
import React from 'react';
import { expect, test } from 'vitest';
import { render } from '@testing-library/react';
import WhatChanges from '../../src/components/townPages/WhatChanges.jsx';

const TOLD = { added: [], changed: [], removed: [], left: [], warn: [], rulers: [], prices: [], things: true, follows: { came: [], cards: { added: [], changed: [], removed: [] }, parts: [] } };
/** The two parts as they stand: which, and their lines. */
const parts = (told) => [...render(<WhatChanges told={{ ...TOLD, ...told }} />).container.querySelectorAll('[data-town-also]')].map((e) => [e.getAttribute('data-town-also'), [...e.querySelectorAll('.tp-changes__run')].map((p) => p.textContent)]);
const cards = (added, removed) => ({ ...TOLD.follows, cards: { added, changed: [], removed } });

test('somebody goes and only a good comes: who goes is told first, with what stood on the card, and then the goods', () => {
  expect(parts({ added: ['Import: Preserved provisions'], removed: ['Edda Marsh, Master baker', 'Export: Baked goods'], follows: cards([], ['Edda Marsh: Wants now, Secret']) })).toEqual([
    ['removed', ['Edda Marsh, Master baker', 'Edda Marsh: Wants now, Secret', 'Export: Baked goods']], ['added', ['Import: Preserved provisions']]]);
});

test('somebody comes: what comes stands first, as before, whoever goes too', () => {
  expect(parts({ added: ['Edda Marsh, Master baker', 'Export: Baked goods'], removed: ['Import: Flour'] }).map(([how]) => how)).toEqual(['added', 'removed']);
  expect(parts({ added: ['Edda Marsh, Master baker'], removed: ['Tam Reed, Miller'] }).map(([how]) => how)).toEqual(['added', 'removed']);
});

test('only goods: what comes stands first', () => {
  expect(parts({ added: ['Import: Flour'], removed: ['Export: Baked goods'] })).toEqual([['added', ['Import: Flour']], ['removed', ['Export: Baked goods']]]);
});
