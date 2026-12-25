/**
 * RUNG-2 LANDING phase E, R-E1: the soak's A-06 arm mirrors the display's exemption. The denial
 * under a crime-pattern list whose every row denies organisation in its own text ("Background
 * crime", the no-network "Survival crime") is no finding; beside any other row it still is.
 */
import { describe, expect, it } from 'vitest';
import { crimeAbsentAndOrganised } from '../../scripts/audit/soak-review/checks.mjs';

const HEAD = [
  'Criminal Architecture & Public Order ▲',
  'Volatile — succession crisis',
  'Active crime patterns',
];
const BACKGROUND = ['Background crime', 'Petty theft, minor fraud, and opportunistic violence are persistent. No single dominant organization: just the steady pressure of too many people with too little, and too few consequences for taking.…'];
const SURVIVAL = ['Survival crime', 'Theft driven by economic desperation rather than organization. No criminal infrastructure: just too many people with too little, doing what they must to survive.'];
const FRAUD = ['religious fraud', 'False conversion declarations sold or arranged for a fee.'];
// the same two patterns as they print since the pass over every sentence (2026-12-25); the rows above are pages of the soak and stay
const BACKGROUND_NOW = ['Background crime', 'Petty theft, small frauds and chance violence go on all the time. No single dominant organization is behind them, only people who have too little.…'];
const FRAUD_NOW = ['religious fraud', 'False declarations of conversion are sold, and so are forged certificates. Some priests take money to record conversions that never took place.'];
const DENIAL = 'Drumburn\'s books record no gang, guild or racket: what wrongdoing the village has, people do on their own account.';
const TAIL = 'Armed Forces & Fortifications 1 wall 1 force ▲';
const tab = (...rows) => [...HEAD, ...rows.flat(), DENIAL, TAIL].join('\n');

describe('A-06 mirrors R-E1: patterns that deny organisation are no crime the denial contradicts', () => {
  it('soak1k-362\'s planted Defense text (Background crime alone) is no finding', () => {
    const t = tab(BACKGROUND);
    expect(crimeAbsentAndOrganised(t, t)).toBeNull();
  });

  it('the no-network survival pattern, alone or with Background crime, is no finding', () => {
    for (const t of [tab(SURVIVAL), tab(BACKGROUND, SURVIVAL)]) expect(crimeAbsentAndOrganised(t, t)).toBeNull();
  });

  it('Background crime beside any other pattern is still a finding', () => {
    const t = tab(BACKGROUND, FRAUD);
    expect(crimeAbsentAndOrganised(t, t)).toMatch(/crime patterns/);
  });

  it('the words of today are read alike: the pattern that denies organisation is no finding, any other beside it is', () => {
    for (const t of [tab(BACKGROUND_NOW), tab(BACKGROUND_NOW, SURVIVAL)]) expect(crimeAbsentAndOrganised(t, t)).toBeNull();
    const t = tab(BACKGROUND_NOW, FRAUD_NOW);
    expect(crimeAbsentAndOrganised(t, t)).toMatch(/crime patterns/);
  });
});
