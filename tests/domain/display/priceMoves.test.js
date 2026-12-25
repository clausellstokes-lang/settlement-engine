/**
 * priceMoves.test.js: whose price a change moves, for "Costs more" and "Costs less" (`src/domain/display/priceMoves.js`).
 *
 * THIS FILE REDS WHEN a kind somebody pays for has no word; when a line tells an entry that doesn't stand on Services on both sides, tells
 * one twice, or tells the names in another order than the biggest move first and then the page's; or when a change of price alone is told
 * as a changed page.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { SERVICE_KINDS } from '../../../src/data/serviceKinds.js';
import { KIND_WORDS, NAMES_TOLD, onlyPricesMoved, priceMovesOf } from '../../../src/domain/display/priceMoves.js';
import { summary } from '../../../src/components/townPages/changeSummary.js';
import { anyTold, toldOf } from '../../../src/components/townPages/WhatChanges.jsx';
import { pricedTown } from '../../helpers/pricedTown.js';
import { forgedTown, ofTheLawBefore } from '../../helpers/forgedForPrices.js';

let town; let usual;
// RE-KEYED 2026-12-25: where pastries are asked for, goods3-town-0 -> -77, the lowest of the family that sells them beside every other good asked for (the bakers of -0 sell none now)
let baker; let bakerUsual;
beforeAll(async () => { town = await forgedTown(); usual = pricedTown(town); baker = await forgedTown('goods3-town-77'); bakerUsual = pricedTown(baker); }, 60_000);
const at = (services, offers) => pricedTown(town, { services: Object.entries(services).map(([name, step]) => ({ name, step })), offers });
const atBaker = (services, offers) => pricedTown(baker, { services: Object.entries(services).map(([name, step]) => ({ name, step })), offers });

test('every kind somebody pays for has a word, and no word is a kind nobody pays for', () => {
  const paid = Object.entries(SERVICE_KINDS).filter(([, kind]) => kind.priced).map(([name]) => name);
  expect(paid.length).toBeGreaterThan(20);
  expect(Object.keys(KIND_WORDS).sort()).toEqual(paid.sort());
  expect(Object.values(KIND_WORDS).filter((word) => word !== word.toLowerCase())).toEqual([]);
});

describe('what costs more and what costs less', () => {
  test('a good by its ware and once, any other by its kind; the biggest move first, then the page\'s order', () => {
    const after = atBaker({ 'Fresh bread': 'double', Pastries: 'double', 'Wound treatment': 'triple', 'Fresh meat': 'quarter_more', 'Tool manufacture': 'quarter_less', 'Stabling': 'half', 'Preserved fish': 'quarter_more' });
    expect(priceMovesOf(bakerUsual, after)).toEqual({ more: ['healers', 'bread', 'meat', 'salted fish'], less: ['stabling', 'tools'] });
    expect(priceMovesOf(after, bakerUsual)).toEqual({ more: ['stabling', 'tools'], less: ['healers', 'bread', 'meat', 'salted fish'] });
  });

  test('an entry the page derives is told by its kind, and by its own name where it is of none', () => {
    const scrolls = at({}, [{ name: 'Spell scrolls', institution: 'Scroll scribe', step: 'double' }]);
    expect(priceMovesOf(usual, scrolls)).toEqual({ more: ['magic items'], less: [] });
    const land = at({}, [{ name: 'Land sales', institution: 'Town hall', step: 'double' }]);
    expect(priceMovesOf(usual, land)).toEqual({ more: ['land sales'], less: [] });
  });

  test('bows and arrows are one good, told once by the name the marks give it', () => {
    const bows = (/** @type {string} */ step) => {
      const own = pricedTown(town);
      const kind = Object.keys(own.availableServices)[0];
      own.availableServices = { ...own.availableServices, [kind]: ['Bow crafting', 'Arrow and bolt production'].map((name) => ({ name, institution: 'Bowyer', price: step, priceWhy: 'short' })) };
      return own;
    };
    expect(priceMovesOf(bows('usual'), bows('double')).more).toEqual(['bows and arrows']);
  });

  test('told is only what stands with a price on both sides', () => {
    const after = atBaker({ 'Fresh bread': 'double', Pastries: 'double', 'Fresh meat': 'none' });
    for (const [kind, rows] of Object.entries(after.availableServices)) after.availableServices[kind] = rows.filter((r) => r.institution !== 'Bakers (5-15)');
    expect(priceMovesOf(bakerUsual, after)).toEqual({ more: [], less: [] });
    expect(priceMovesOf(after, atBaker({ 'Fresh bread': 'double', 'Fresh meat': 'double' }))).toEqual({ more: [], less: [] });
  });

  test('at most eight names a line, and never one in both lines', () => {
    const names = Object.values(usual.availableServices).flat().filter((r) => r.price !== 'none').map((r) => r.name);
    const after = at(Object.fromEntries(names.map((name) => [name, 'double'])));
    const { more, less } = priceMovesOf(usual, after);
    expect([more.length, new Set(more).size, less]).toEqual([NAMES_TOLD, NAMES_TOLD, []]);
  });

  test('a settlement of an earlier law on either side tells nothing', () => {
    const after = at({ 'Fresh bread': 'double' });
    const early = ofTheLawBefore(town);
    expect([priceMovesOf(early, after), priceMovesOf(after, early), priceMovesOf(null, after)]).toEqual(Array(3).fill({ more: [], less: [] }));
  });
});

describe('a change of price alone', () => {
  const lines = (delta) => ({ delta: delta.map(([name, field]) => ({ op: 'change', thing: { kind: 'part', name }, field })), left: [] });
  const PRICES = [['availableServices', null], ['economicState', 'priceSteps'], ['economicState', 'offerSteps']];

  test('is told in its own two parts and as no changed page', () => {
    const after = at({ 'Fresh bread': 'double', Stabling: 'half' });
    expect(onlyPricesMoved(usual, after)).toBe(true);
    const told = toldOf(lines(PRICES), () => false, usual, after, summary);
    expect([told.changed, told.added, told.removed, told.prices]).toEqual([[], [], [], [['Costs more', 'Bread'], ['Costs less', 'Stabling']]]);
    expect(anyTold(told)).toBe(true);
    expect(anyTold({ ...told, prices: [] })).toBe(false);
  });

  test('a service that comes or goes beside it still changes the page', () => {
    const after = at({ 'Fresh bread': 'double' });
    after.availableServices.food = after.availableServices.food.filter((r) => r.name !== 'Fresh meat');
    expect(onlyPricesMoved(usual, after)).toBe(false);
    expect(toldOf(lines(PRICES), () => false, usual, after, summary).changed).toEqual(['Services']);
  });

  test('a settlement of an earlier law is told as it was', () => {
    const early = ofTheLawBefore(town);
    expect(onlyPricesMoved(early, early)).toBe(false);
    expect(toldOf(lines([PRICES[0]]), () => false, early, early, summary)).toMatchObject({ changed: ['Services'], prices: [] });
  });
});
