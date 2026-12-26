/** seatState.test.js: the state of the seat, read once (SLIPS POWER, 2026-12-25). */
import { describe, expect, test } from 'vitest';
import { seatStateOf, sharesOf } from '../../../src/domain/seat/seatState.js';
import { REASON_LINES } from '../../../src/data/governmentWhyLines.js';

const town = (own, others, over = {}) => ({ powerStructure: { stability: 'Stable', seat: { way: 'office', kind: 'civic', ...(over.seat || {}) },
  factions: [{ faction: 'Officials', power: own, isGoverning: true, powerLabel: 'Significant' }, ...Object.entries(others).map(([faction, power]) => ({ faction, power, powerLabel: 'Significant' })), ...(over.rows || [])],
  factionRelationships: over.ties || [] }, history: { currentTensions: over.tensions || [] } });

describe('who stands above the seat is asked of the shares the page prints', () => {
  test('a rival of the same word and a larger share stands above it; one of the same share beside it', () => {
    expect(seatStateOf(town(19, { Merchants: 22 })).standing).toBe('behind');
    expect(seatStateOf(town(22, { Merchants: 22 })).standing).toBe('level');
    expect(seatStateOf(town(23, { Merchants: 22 })).standing).toBe('ahead');
  });
  // SET TO THE NEW TRUTH 2026-12-25 (the second round): the figures the page prints decide, so a crisis's part counts and a group that outweighs the ruler does too
  test('a group that leans on a power is counted where it outweighs the ruler, and the ruler\'s figure is the printed one', () => {
    expect(seatStateOf(town(19, {}, { rows: [{ faction: 'The Rebels', of: 'civic', power: 40 }] })).standing).toBe('behind');
    expect(seatStateOf(town(19, {}, { rows: [{ faction: 'The Rebels', of: 'civic', power: 12 }] })).standing).toBe('ahead');
    expect(seatStateOf(town(19, {}, { rows: [{ faction: 'The Old Faith', of: 'religious', power: 40, hidden: true }] })).standing).toBe('ahead');
    expect(sharesOf(town(40, { Merchants: 30 }, { seat: { crisis: { part: 0.5 } } })).seat.share).toBe(40);
  });
  test('unanswered where nobody holds the seat, or the page prints no figure', () => {
    expect(seatStateOf({}).standing).toBeNull();
    expect(seatStateOf({ powerStructure: { factions: [{ faction: 'Elders', isGoverning: true }] } }).standing).toBeNull();
  });
});

test('a power at odds with the seat bargains; the criminals it leaves alone or hunts do not', () => {
  const tie = (type, captureState) => ({ pair: ['Officials', 'Military'], type, ...(captureState ? { captureState } : {}) });
  expect(seatStateOf(town(20, { Military: 18 }, { ties: [tie('tense')] })).bargains).toBe(true);
  expect(seatStateOf(town(20, { Military: 18 }, { ties: [tie('tense', 'equilibrium')] })).bargains).toBe(false);
  expect(seatStateOf(town(20, { Military: 18 }, { ties: [tie('competitive')] })).defied).toBe(true);
  expect(seatStateOf(town(20, { Military: 18 }, { ties: [tie('competitive', 'adversarial')] })).defied).toBe(false);
});

test('beside a stronger power the reasons say neither "that strong" of nobody nor that none is stronger', () => {
  expect(REASON_LINES.near_equal_over).toContain('{rival}');
  expect(REASON_LINES.many_small_over).not.toMatch(/stronger/);
});
