/** @vitest-environment jsdom */
/**
 * backsWithoutHowLong.test.jsx: NO PAGE SAYS HOW LONG AN INSTITUTION STANDS BEHIND A POWER (the owner, 2026-12-24, of the words in brackets
 * after a power on the Institutions page: "Remove those", "for every other crisis counterpart"). In a crisis an institution moves its
 * backing (R128); the Institutions page names the power it moved to, and the Power page lists the institution behind it, neither with
 * how long.
 */
/**
 * backsWithoutHowLong.test.jsx: NO PAGE SAYS HOW LONG AN INSTITUTION STANDS BEHIND A POWER (the owner, 2026-12-24, of the words in brackets
 * after a power on the Institutions page: "Remove those", "and for every other crisis counterpart"). In a crisis an institution moves its backing (R128); the Institutions page names
 * the power it moved to, and the Power page lists the institution behind it, neither with how long.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { InstitutionsTab } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { houseBacksShownOf } from '../../src/domain/dossier/powerSupport.js';
import { crisisTownWith, loadGenerationLawPayloads } from '../helpers/crisisTowns.js';

const HOW_LONG = /\b(until|while) (the|there|trust|nobody)\b/i;
const movedOf = (/** @type {any} */ s) => [...houseBacksShownOf(s)].filter(([, backs]) => backs.some((b) => b.basis === 'crisis'));
beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  await loadGenerationLawPayloads();
});
afterEach(cleanup);

// every crisis in which an institution moves (an infiltrated place shows nothing of it)
describe.each(['under_siege', 'wartime', 'monster_pressure', 'plague_onset', 'famine', 'indebted', 'occupied', 'slave_revolt', 'insurgency',
  'religious_conversion', 'mass_migration', 'succession_void', 'politically_fractured', 'recently_betrayed'])('in %s', (crisis) => {
  test('an institution that moved names its powers alone, and the power lists it under no reason', () => {
    const town = crisisTownWith(crisis, (s) => movedOf(s).length > 0);
    const houses = render(<InstitutionsTab settlement={town} />).container;
    const lines = [...houses.querySelectorAll('[data-testid="institution-backs"]')].map((el) => String(el.textContent));
    const named = movedOf(town).flatMap(([, backs]) => backs.filter((b) => b.basis === 'crisis').map((b) => b.faction));
    expect(named.every((power) => lines.some((line) => line.includes(power.replace(/^The /, '')))), 'the power it moved to is named').toBe(true);
    for (const line of lines) expect(line).not.toMatch(/[()]/); // anchored: the powers are named on these lines, above
    cleanup();
    const powers = render(<PowerTab powerStructure={town.powerStructure} settlement={town} narrativeNote={null} />).container;
    const said = [...powers.querySelectorAll('.lk-power-why')].map((el) => String(el.textContent));
    expect(powers.textContent).toContain('Institutions behind this power');
    for (const why of said) expect(why).not.toMatch(HOW_LONG); // anchored: the lists stand on this render, above
  });
});
