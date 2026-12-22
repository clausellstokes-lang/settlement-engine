/** @vitest-environment jsdom */
/**
 * resourceNameOnce.test.jsx: A RESOURCE'S ENTRY PRINTS ITS NAME ONCE. The flow under the heading begins with the resource,
 * so where nothing comes of it (no goods) the flow was the heading again ("Alpine pastures" twice). The feature's line
 * under Terrain Effects prints the words its row carries (`description`).
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { LedgerCard } from '../../src/components/new/tabs/ResourcesTab.jsx';

afterEach(cleanup);

const times = (text) => text.split('Alpine pastures').length - 1;

describe('a resource entry', () => {
  test('with no goods prints the resource once', () => {
    const { container } = render(<LedgerCard chain={{ rawResource: 'alpine_pasture', exportValue: 'high', intermediateGoods: [] }} stage="partial" />);
    expect(times(container.textContent)).toBe(1);
  });
  test('with goods keeps the flow from the resource', () => {
    const { container } = render(<LedgerCard chain={{ rawResource: 'alpine_pasture', exportValue: 'high', intermediateGoods: ['raw wool'] }} stage="partial" />);
    expect(times(container.textContent)).toBe(2);
  });
});
