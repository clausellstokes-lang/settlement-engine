/**
 * firstHundredShown.test.js - the First Hundred's window (the owner, 2026-12-21: "First 100 will only show for the first
 * six months"; HUNDRED 2 of the twenty-fifth chair, unit (a)).
 *
 * SHOWN UNLESS A REAL LAUNCH DATE SAYS THE WINDOW IS OVER: with no VITE_LAUNCHED_ON, or one that is not a real date written
 * year-month-day, the First Hundred shows as it does today. With a real date (read as midnight UTC) it shows while the
 * moment is before that date plus six calendar months (the same day of the month, or that month's last day where it has
 * no such day; UTC), and not from that moment on. A date in the future shows.
 */
import { describe, it, expect } from 'vitest';
import { firstHundredShown } from '../../src/lib/launchGate.js';

const at = (iso) => Date.parse(iso);

describe('firstHundredShown: six calendar months from VITE_LAUNCHED_ON, shown with no value', () => {
  it('shows with no value at all', () => {
    expect(firstHundredShown({}, at('2040-01-01T00:00:00Z'))).toBe(true);
    expect(firstHundredShown(undefined, at('2040-01-01T00:00:00Z'))).toBe(true);
    expect(firstHundredShown(null, at('2040-01-01T00:00:00Z'))).toBe(true);
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '' }, at('2040-01-01T00:00:00Z'))).toBe(true);
  });

  it('shows with a value that is not a real date written year-month-day', () => {
    for (const value of ['2027-02-30', '2027-13-01', '2027-00-10', '2027-1-15', '2027-01-15T00:00:00Z', ' 2027-01-15',
      '2027/01/15', '15-01-2027', 'soon', 'true', 20270115]) {
      expect(firstHundredShown({ VITE_LAUNCHED_ON: value }, at('2040-01-01T00:00:00Z')), String(value)).toBe(true);
    }
  });

  it('shows before the end of the window', () => {
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '2027-01-15' }, at('2027-01-15T00:00:00Z'))).toBe(true);
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '2027-01-15' }, at('2027-04-01T12:00:00Z'))).toBe(true);
  });

  it('shows at the last moment before the window ends', () => {
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '2027-01-15' }, at('2027-07-14T23:59:59.999Z'))).toBe(true);
  });

  it('does not show from the first moment the window is over, nor after', () => {
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '2027-01-15' }, at('2027-07-15T00:00:00.000Z'))).toBe(false);
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '2027-01-15' }, at('2030-01-01T00:00:00Z'))).toBe(false);
  });

  it('ends on the last day of the month where the month has no such day', () => {
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '2026-08-31' }, at('2027-02-27T23:59:59.999Z'))).toBe(true);
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '2026-08-31' }, at('2027-02-28T00:00:00Z'))).toBe(false);
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '2027-08-31' }, at('2028-02-28T23:59:59.999Z'))).toBe(true);
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '2027-08-31' }, at('2028-02-29T00:00:00Z'))).toBe(false);
  });

  it('shows for a launch date in the future', () => {
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '2027-01-15' }, at('2026-12-21T18:00:00Z'))).toBe(true);
  });

  it('takes the present moment as a Date too', () => {
    expect(firstHundredShown({ VITE_LAUNCHED_ON: '2027-01-15' }, new Date('2027-07-15T00:00:00Z'))).toBe(false);
  });
});
