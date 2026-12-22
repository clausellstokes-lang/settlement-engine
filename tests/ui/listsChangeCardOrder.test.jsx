/** @vitest-environment jsdom */
/** LISTS 3, part 37: the card of what changed prints each part A to Z, the shifts of a day in their own order; a house's page names
 * what it processes and gates A to Z before the cut. */
import { afterEach, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import RegenerationDeltaCard from '../../src/components/primitives/RegenerationDeltaCard.jsx';
import { deriveInstitutionProfile } from '../../src/domain/display/institutionProfile.js';
import { compareNames } from '../../src/design/organic/lookOrder.js';

afterEach(cleanup);

test('the parts A to Z by the line printed, the day as it runs', () => {
  const { container } = render(<RegenerationDeltaCard delta={{
    directEffects: [{ label: 'Walls', before: 'a', after: 'b' }, { label: 'Bread', before: 'a', after: 'b' }],
    dailyLifeShifts: [{ slot: 'morning', summary: 'x' }, { slot: 'evening', summary: 'y' }],
  }} />);
  const of = (head) => [...[...container.querySelectorAll('section')].find((s) => s.querySelector('h4')?.textContent.startsWith(head)).querySelectorAll('li > span:first-child')].map((n) => n.textContent);
  expect(of('Direct effects')).toEqual(['Bread', 'Walls']);
  expect(of('Daily-life shifts')).toEqual(['morning', 'evening']);
});

test('a house: what it gates, A to Z before the cut', () => {
  const lines = ['Blacksmith', 'Blacksmiths (3-10)', 'Mill', 'Weaver', 'Alchemist shop', 'Smelter'].flatMap((name) => deriveInstitutionProfile({ name }).contributions)
    .filter((c) => /^(Processes|Gates)/.test(c.label));
  expect(lines.length).toBeGreaterThan(0);
  for (const { detail } of lines) {
    const names = detail.replace(/, and \w+ more$/, '').split(', ');
    expect(names).toEqual([...names].sort(compareNames));
  }
});
