/** @vitest-environment jsdom */
/** timelineRows.test.jsx: no year on the History page's line of years stands on another, nor on the line's first and last words (row 686). */
import { describe, it, expect } from 'vitest';
import { rowsOf } from '../../src/components/organic/Devices.jsx';

const half = (chars) => (chars * 8.5 + 8) / 2;
const at = (years, age) => years.map((y) => ({ at: Math.min(97, Math.max(3, Math.round(((age - y) / age) * 100))) / 100, chars: `${y}y`.length }));
const meets = (points, rows, width) => points.flatMap((p, i) => points.slice(i + 1).map((q, k) => [p, q, rows[i], rows[i + 1 + k]]))
  .filter(([p, q, a, b]) => a === b && Math.abs(p.at - q.at) * width < half(p.chars) + half(q.chars));

describe('the rows of the line of years', () => {
  const city = at([30, 26, 38, 92, 109, 130, 177, 186, 201, 230], 244);
  it('a city\'s ten years are clear of each other on a phone\'s line and on a desk\'s', () => {
    for (const width of [256, 560]) {
      const rows = rowsOf(city, width, 'Founded', 'Now');
      expect(rows.every((r) => Number.isInteger(r) && r !== 0)).toBe(true);
      expect(meets(city, rows, width)).toEqual([]);
    }
  });
  it('years far apart all stand below the line; two that stand close stand below and above it by turns', () => {
    expect(rowsOf(at([200, 120, 40], 244), 560, 'Founded', 'Now')).toEqual([1, 1, 1]);
    const pair = rowsOf(at([130, 126], 244), 560, 'Founded', 'Now');
    expect(pair.map(Math.sign).sort()).toEqual([-1, 1]);
  });
  it('no year stands on "Founded" or "Now"', () => {
    const ends = at([236, 240, 4, 2], 244);
    const rows = rowsOf(ends, 256, 'Founded', 'Now');
    ends.forEach((p, i) => { if (rows[i] === -1) expect(p.at * 256 - half(p.chars)).toBeGreaterThanOrEqual(77); });
  });
});
