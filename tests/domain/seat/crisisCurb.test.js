/**
 * WHAT WHOEVER RULES CANNOT DECIDE ALONE WHILE A CRISIS LASTS (R131; the owner, 2026-12-23: "a jump in power enough to compete and curb rules at least").
 * @guards src/domain/seat/crisisCurb.js, src/data/governmentWhyLines.js
 */
import { describe, expect, it } from 'vitest';
import { CRISIS_CURB_LINES } from '../../../src/data/governmentWhyLines.js';
import { CRISIS_MOVES } from '../../../src/data/crisisMoves.js';
import { seatHeadOf } from '../../../src/domain/dossier/seatHead.js';
import { governmentHeadOf } from '../../../src/domain/display/governmentHead.js';
import { curbLineOf } from '../../../src/domain/seat/crisisCurb.js';
import { risingKinds } from '../../../src/domain/institutions/crisisMoves.js';

const place = (/** @type {string[]} */ crises, /** @type {Array<[string, number, string]>} */ rows, ruler = 'Officials') => ({
  name: 'Ashford', tier: 'town', config: { stressTypes: crises }, stress: crises.map((type) => ({ type })), institutions: [{ name: 'Town hall' }], npcs: [],
  powerStructure: { seat: { from: 'born', kind: 'government', power: 'folk', way: 'council', name: 'Town Council', why: { power: 'old_order_over', facts: { rival: 'Military' } } },
    factions: rows.map(([faction, power, category]) => ({ faction, power, category, isGoverning: faction === ruler })) },
});
const ROWS = /** @type {Array<[string, number, string]>} */ ([['Officials', 20, 'government'], ['Military', 26, 'military'], ['Merchants', 18, 'economy'], ['Religion', 14, 'religious']]);

describe('the line on what the ruler cannot decide alone', () => {
  it('names what the power the crisis calls for has to be asked about', () => {
    expect(curbLineOf(place(['under_siege'], ROWS))).toBe('Until the siege ends, nothing about the walls or the watch is decided without the Military.');
    const weaker = ROWS.map(([n, p, c]) => /** @type {[string, number, string]} */ ([n, n === 'Military' ? 15 : p, c]));
    expect(curbLineOf(place(['under_siege'], weaker))).toContain('without the Military'); // weaker than the ruler, and still asked
  });

  it('is not said without a crisis, of the power that rules, or of one that throws no weight', () => {
    expect(curbLineOf(place([], ROWS))).toBe('');
    expect(curbLineOf(place(['under_siege'], ROWS, 'Military'))).toBe('');
    expect(curbLineOf(place(['under_siege'], ROWS.map(([n, p, c]) => [n, n === 'Military' ? 6 : p, c])))).toBe('');
    expect(curbLineOf({ ...place(['under_siege'], ROWS), powerStructure: { ...place(['under_siege'], ROWS).powerStructure, seat: null } })).toBe('');
  });

  it('stands after the reason on the maker\'s own page and print', () => {
    const s = place(['under_siege'], ROWS);
    const line = curbLineOf(s);
    expect(seatHeadOf(s)?.why.endsWith(line)).toBe(true);
    expect(governmentHeadOf(s)?.why.endsWith(line)).toBe(true);
    const faces = [seatHeadOf(s, { reader: true })?.why, governmentHeadOf(s, { audience: 'reader' })?.why];
    expect(faces.every((why) => typeof why === 'string')).toBe(true);
    expect(faces.filter((why) => why?.includes(line))).toEqual([]);
  });

  it('is written for every crisis that raises a power', () => {
    const rising = Object.keys(CRISIS_MOVES).filter((type) => risingKinds(type, true).length || risingKinds(type, false).length);
    expect(Object.keys(CRISIS_CURB_LINES).sort()).toEqual(rising.sort());
  });
});
