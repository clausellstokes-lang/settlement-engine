// SPELLING 4, group (C) of the count of print steps (rule (c) of the chair's ruling on the measure): four culture
// lines that key their own sibling table turn British, key and value together. The case proves the printed line
// British, the old American line gone from both tables, and every pair still meeting (each sibling table's key is a
// line the profiles hold, and each twin names its key).
import { describe, it, expect } from 'vitest';
import { CULTURE_PROFILES, CULTURE_LINE_SIBLINGS } from '../../src/data/cultureProfiles.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { everyRow } from '../helpers/everyRow.js';

const LINES = [
  ['A fortified high precinct overlooks the market, theater, and workshops; where geography permits, it also overlooks a working harbor.',
    'A fortified high precinct overlooks the market, theatre, and workshops; where geography permits, it also overlooks a working harbour.'],
  ['causeways and managed water divide the settlement into organized neighborhoods',
    'causeways and managed water divide the settlement into organized neighbourhoods'],
  ['fountains, steps, and reused columns give the civic center a layered age',
    'fountains, steps, and reused columns give the civic centre a layered age'],
  ['shaded bazaar fronts open toward tanks, wells, and neighborhood shrines',
    'shaded bazaar fronts open towards tanks, wells, and neighbourhood shrines'],
];

const profileTexts = () => {
  const out = new Set();
  const walk = (v) => {
    if (typeof v === 'string') out.add(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') { if (typeof v.text === 'string') out.add(v.text); Object.values(v).forEach(walk); }
  };
  walk(CULTURE_PROFILES);
  return out;
};

describe('SPELLING 4 (C): the four culture lines print British, key and value together', () => {
  const texts = profileTexts();
  it('the profiles hold the British line, not the American one: %s', () => everyRow(LINES, (old, now) => {
    expect(texts.has(now)).toBe(true);
    expect(texts.has(old)).toBe(false);
  }));
  it('the sibling table is keyed by the British line, its own row and its twin meeting it: %s', () => everyRow(LINES, (old, now) => {
    expectAbsentWithAnchor(Object.keys(CULTURE_LINE_SIBLINGS), old, now);
    const rows = CULTURE_LINE_SIBLINGS[now];
    expect(Array.isArray(rows)).toBe(true);
    expect(rows.some((r) => r.text === now)).toBe(true);
    expect(rows.filter((r) => r.twinOf).every((r) => r.twinOf === now)).toBe(true);
  }));
  it('every sibling key is a line the profiles hold, and every twin names its own key', () => {
    for (const [key, rows] of Object.entries(CULTURE_LINE_SIBLINGS)) {
      expect(texts.has(key), key).toBe(true);
      for (const r of rows) if (r.twinOf) expect(r.twinOf, key).toBe(key);
    }
  });
});
