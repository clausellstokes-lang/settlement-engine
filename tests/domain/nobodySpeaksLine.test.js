/**
 * A MAJOR POWER WITH NOBODY ON THE PAGE SAYS SO (the chair, 2026-12-23): one line for all of them, where the power has none of its own.
 * Beside tests/generators/people/stressPowersFaced.test.js, which asks it of whole births.
 */
import { describe, expect, it } from 'vitest';
import { leaderlessLineOf, NOBODY_SPEAKS_LINE, ownLeaderlessLineOf } from '../../src/domain/people/stressPowerFaces.js';

const ROWS = [['Merchants', 'economy'], ['Nobility', 'noble'], ['Gentry', 'noble'], ['Manor', 'noble'], ['Military', 'military'],
  ['Religion', 'religious'], ['Artisans', 'economy'], ['Arcane', 'magic'], ['Organized Crime', 'criminal']];
const town = (rows, over = {}) => ({
  tier: 'town', npcs: [{ id: 'a', name: 'Ada', memberships: [{ power: 'Officials', rank: 1 }] }],
  powerStructure: { government: 'Town Council', factions: [{ faction: 'Officials', category: 'government', power: 40, isGoverning: true }, ...rows] }, ...over,
});
const row = ([faction, category], more = {}) => ({ faction, category, power: 10, ...more });

describe('the line of a power with nobody on the page', () => {
  it('is one line for every major power', () => {
    expect(NOBODY_SPEAKS_LINE).toBe('No one person speaks for it here.');
    for (const r of ROWS) expect(leaderlessLineOf(town([row(r)]), r[0]), r[0]).toBe(NOBODY_SPEAKS_LINE);
  });

  // RE-AIMED 2026-12-25: old, nobody of whatever rank on the page; new, nobody who is first, by 7b38d8bb4c (RANKS: nobody leads two powers, so one with people on the page may have nobody first)
  it('is not said where the first of the power is on the page, and is said where only others of it are', () => {
    const s = town([row(ROWS[5]), row(ROWS[4])]);
    s.npcs.push({ id: 'b', name: 'Bo', memberships: [{ power: 'Religion', rank: null }] });
    expect(leaderlessLineOf(s, 'Military')).toBe(NOBODY_SPEAKS_LINE); // anchored: said of the other power of the same record
    expect(leaderlessLineOf(s, 'Religion')).toBe(NOBODY_SPEAKS_LINE);
    s.npcs[s.npcs.length - 1].memberships[0].rank = 1;
    expect(leaderlessLineOf(s, 'Religion')).toBe('');
  });

  it('is asked of the record handed: it reads alike whoever was left out of that record', () => {
    const bare = town([row(ROWS[5])]);
    expect(leaderlessLineOf({ ...bare, npcs: [] }, 'Religion')).toBe(leaderlessLineOf(bare, 'Religion'));
  });

  it("gives way to a power's own line", () => {
    const s = town([row(['Grain Holders', 'economy'])], { stress: { type: 'famine' } });
    const own = ownLeaderlessLineOf(s, 'Grain Holders');
    expect(own).toMatch(/^It is no one body/);
    expect(leaderlessLineOf(s, 'Grain Holders')).toBe(own);
  });

  it('is not said of a bloc, a movement, the common government, a name the list lacks, or an old save', () => {
    const s = town([row(['The Trade Bloc', 'economy'], { of: 'Merchants' }), row(['The Old Faith', 'other']), row(ROWS[5])]);
    expect(leaderlessLineOf(s, 'Religion')).toBe(NOBODY_SPEAKS_LINE); // anchored: the same record says it of a major power
    for (const name of ['The Trade Bloc', 'The Old Faith', 'Officials', 'Nobody']) expect(leaderlessLineOf(s, name), name).toBe('');
    expect(leaderlessLineOf({ ...s, npcs: [{ id: 'a', name: 'Ada' }] }, 'Religion')).toBe('');
  });

  it('is not said of the power in the seat where one person rules', () => {
    const seated = (body) => { const s = town([]); s.powerStructure.factions = [row(ROWS[4], { isGoverning: true })]; s.powerStructure.seat = { verdicts: { body } }; return s; };
    expect(leaderlessLineOf(seated(true), 'Military')).toBe(NOBODY_SPEAKS_LINE);
    expect(leaderlessLineOf(seated(false), 'Military')).toBe('');
  });

  it("leaves what a maker is told: the crisis page asks for the power's own line, and a major power has none", () => {
    for (const r of ROWS) expect(ownLeaderlessLineOf(town([row(r)]), r[0]), r[0]).toBe('');
  });
});
