/**
 * @vitest-environment jsdom
 */
/**
 * Rows 1404, 1410 to 1412, 1422, 1426 of the second pass: the custom content page prints the site's words for the stored
 * ones, a copy carries them into the form, a chain once rejected stays off the list, and the phone's list opens at the
 * first kind that holds something.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const { storeRef } = vi.hoisted(() => ({ storeRef: { current: { customContent: {} } } }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(storeRef.current);
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeRef.current;
  return { useStore };
});

import {
  categoryPrinted, draftFromBuiltIn, emptyRequiredFields, entryHasName, entryKindPrinted, entryNamePrinted, optionPrinted, sizesFitted,
} from '../../src/components/compendium/customContentPrinted.js';
import { customContentFieldLabel } from '../../src/components/compendium/customContentEditorCopy.js';
import ReadOnlyCustomContentList from '../../src/components/compendium/ReadOnlyCustomContentList.jsx';
import { BUILTIN_CATEGORIES } from '../../src/domain/customCategories.js';
import { buildRegistry } from '../../src/lib/customRegistry.js';
import { readRejectedChains, rejectChain } from '../../src/lib/rejectedChains.js';

afterEach(() => { cleanup(); window.localStorage.clear(); });
const registry = buildRegistry({});
const named = (bucket, name) => registry.listPrebuilt(bucket).find((entry) => entry.name === name);

describe('the words of the form', () => {
  it('names the fields', () => {
    expect(['authority', 'essential', 'glyph', 'tierMin', 'commodities'].map(customContentFieldLabel))
      .toEqual(['Kind of authority', 'Core', 'Outline', 'Smallest size', 'Commodities']);
    expect(emptyRequiredFields('deities', ['name', 'lawAxis', 'rankAxis'], { name: 'Oru' })).toEqual(['rankAxis']);
  });
  it('prints a choice and a kind by the site\'s words', () => {
    expect([['tierMin', 'thorp'], ['defenseRole', 'arcane_ward'], ['affects', 'criminal'], ['sceneProfileId', 'agrarian-farmstead'],
      ['materialFamily', 'ruined-stone'], ['motifElement', 'the-dead'], ['glyph', 'mage-tower']].map(([f, v]) => optionPrinted(f, v)))
      .toEqual(['Thorpe', 'Arcane ward', 'Crime', 'Farmstead', 'Ruined stone', 'The dead', 'Mage tower']);
    expect(BUILTIN_CATEGORIES.services.map((c) => categoryPrinted('services', c))).toEqual(['Food and drink', 'Lodging', 'Healing and faith',
      'Goods and crafts', 'Information', 'Transport', 'Civic and financial', 'Employment', 'Entertainment', 'Magical services', 'Criminal services']);
    expect(categoryPrinted('resources', 'subterranean')).toBe('Underground');
  });
  it('says the sizes an item fits', () => {
    expect([{ tierMin: 'thorp', tierMax: 'town' }, { tierMin: 'village' }, { tierMax: 'town' }, {}].map(sizesFitted))
      .toEqual(['a thorpe to a town', 'a village or larger', 'a town or smaller', 'any size']);
  });
});

describe('the built-in entries to start from', () => {
  it('prints each name as the other pages do, and leaves the six that are only keys out', () => {
    expect(entryNamePrinted(named('services', 'Traveling hedge wizard') || { category: 'services', name: 'Traveling hedge wizard' })).toBe('Travelling hedge wizard');
    expect(entryNamePrinted(named('resources', 'Fishing Grounds'))).toBe('Fishing grounds');
    const without = registry.listPrebuilt('resources').filter((entry) => !entryHasName(entry)).map((entry) => entry.name);
    expect(without).toEqual(['ancientRuins', 'magicalNode', 'holySite', 'hotSprings', 'richVein', 'strategicPass']);
  });
  it('a copy carries a kind the form knows, never the raw key or the houses that offer it', () => {
    for (const bucket of ['services', 'tradeGoods', 'institutions', 'resources']) {
      for (const entry of registry.listPrebuilt(bucket)) {
        const { category } = draftFromBuiltIn(entry);
        if (category !== undefined) expect(BUILTIN_CATEGORIES[bucket], entry.name).toContain(category);
        expect(entryKindPrinted(entry), entry.name).not.toMatch(/_|\+\d/); // anchored: the kinds of all services are asserted present below
      }
    }
    expect(registry.listPrebuilt('services').every((entry) => draftFromBuiltIn(entry).category)).toBe(true);
  });
});

describe('what the page keeps', () => {
  it('a chain once rejected is still rejected when the page opens again, for that account alone', () => {
    rejectChain('u1', 'chain:iron')(readRejectedChains('u1'));
    expect([...readRejectedChains('u1')]).toEqual(['chain:iron']);
    expect(readRejectedChains('u2').size).toBe(0);
  });
  it('the list to read opens at the first kind that holds something, and a search that hides all says so', () => {
    storeRef.current = { customContent: { institutions: [], traditions: [{ id: 't', name: 'Lantern Night' }] } };
    render(<ReadOnlyCustomContentList search="" />);
    expect(screen.getByRole('button', { name: 'Traditions 1' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Lantern Night')).toBeTruthy();
    cleanup();
    render(<ReadOnlyCustomContentList search="zz" />);
    expect(screen.getByText('No item matches this search. Clear it to see the list.')).toBeTruthy();
  });
});
