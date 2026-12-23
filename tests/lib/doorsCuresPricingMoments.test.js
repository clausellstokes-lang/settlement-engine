/**
 * doorsCuresPricingMoments.test.js: WHILE THE REALM IS CLOSED, THE TWO CARDS THAT NAME THE PAID TIER LEAVE THE CLOSED
 * THING OUT (src/lib/underDevelopment.js; the chair's ruling E-51 point 5 (c), rows 14 and N2 of the doors' table).
 *
 * Row 14, the card after a free account's third save; N2, the card after a town is first made canon. The words are made
 * in one place (`src/copy/en.js`, `moments`); the one reader of that copy (`src/lib/pricingMoments.js`) hands the card
 * its words. Opened by the one helper, today's words return, to the character.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { everyRow } from '../helpers/everyRow.js';

const H = vi.hoisted(() => ({ open: null }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});

const { triggerPricingMoment } = await import('../../src/lib/pricingMoments.js');
const { DOOR } = await import('../../src/lib/underDevelopment.js');

const OPEN = {
  third_save: 'Wanderer caps at 3 saves. Cartographer unlocks unlimited saves, the neighbour network, and full export.',
  first_canonize: 'Cartographer adds editing after generation, the living realm, and unlimited export. Everything else works the same on the free tier.',
};
const CLOSED = {
  third_save: 'Wanderer caps at 3 saves. Cartographer unlocks unlimited saves and full export.',
  first_canonize: 'Cartographer adds editing after generation and unlimited export. Everything else works the same on the free tier.',
};
const HEADLINE = { third_save: 'You’re building a campaign.', first_canonize: 'You just made a town part of your campaign.' };

/** What the card is handed for a moment. */
function cardOf(reason) {
  const open = vi.fn();
  expect(triggerPricingMoment(reason, open, { force: true }), 'anchor: the moment fires').toBe(true);
  return open.mock.calls[0][0];
}

const beforeRow = () => { H.open = null; };
beforeEach(beforeRow);

describe('the Realm closed: the cards leave the closed thing out', () => {
  test('every row: %s', () => everyRow(['third_save', 'first_canonize'], (reason) => {
    expect(cardOf(reason)).toEqual({ headline: HEADLINE[reason], body: CLOSED[reason], reason });
  }, beforeRow));
});

describe('the Realm opened by the one helper: today\'s words', () => {
  test('every row: %s', () => everyRow(['third_save', 'first_canonize'], (reason) => {
    H.open = [DOOR.REALM];
    expect(cardOf(reason)).toEqual({ headline: HEADLINE[reason], body: OPEN[reason], reason });
  }, beforeRow));
});

describe('every other moment is untouched by the door', () => {
  test('first_save reads the same with the Realm closed and opened', () => {
    const closed = cardOf('first_save');
    H.open = [DOOR.REALM];
    expect(cardOf('first_save')).toEqual(closed);
  });
});
