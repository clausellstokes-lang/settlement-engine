/** @vitest-environment jsdom */
/**
 * The auspice dates each thing foreseen by the realm's calendar, as the Herald does, and never by the
 * program's own count of time; and a quiet reading speaks of the time that was asked for.
 */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const harness = vi.hoisted(() => ({ omen: null }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector({ savedSettlements: [] }) }));
vi.mock('../../src/domain/worldPulse/auspice.js', () => ({ readAuspices: async () => harness.omen }));
vi.mock('../../src/domain/worldPulse/forecastRun.js', () => ({ workerBackedRunner: () => () => null }));

import AuspicePanel from '../../src/components/auspice/AuspicePanel.jsx';

afterEach(cleanup);

const campaign = { id: 'c1', settlementIds: [], worldState: { tick: 3 } };
const omenOf = (major) => ({ major, notable: [], crossroads: [], counts: { major: major.length, notable: 0, crossroads: 0 } });

test('a thing foreseen stands under its week, season and year', async () => {
  harness.omen = omenOf([{ tick: 7, headline: 'The granary burns.' }]);
  const { container } = render(<AuspicePanel campaign={campaign} />);
  fireEvent.click(screen.getByRole('button', { name: 'Read the auspices' }));
  expect(await screen.findByText('The granary burns.')).toBeTruthy();
  expect(screen.getByText('Week 8 of spring, year 1')).toBeTruthy();
  expect(container.textContent).not.toMatch(/Tick/); // anchored: the live dated line was read above
});

test('a quiet reading speaks of the time asked for', async () => {
  harness.omen = omenOf([]);
  render(<AuspicePanel campaign={campaign} />);
  fireEvent.click(screen.getByRole('button', { name: 'Read the auspices' }));
  expect(await screen.findByText('Nothing of note lies ahead in that time.')).toBeTruthy();
});
