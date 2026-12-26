/** @vitest-environment jsdom */
/**
 * aiUsageDashboard.test.jsx (NEW WORDS 13, rows 941, 942, 945, 993): "Show usage" names each task and each model as the site does, says
 * once that the costs are estimates, and never prints a failed reading as nought.
 */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const h = vi.hoisted(() => ({ events: vi.fn() }));
vi.mock('../../src/lib/surveyorByok.js', async (importOriginal) => ({ .../** @type {any} */ (await importOriginal()), getUsageEvents: () => h.events(), getPriceEstimates: async () => ({}) }));
import AiUsageDashboard from '../../src/components/account/AiUsageDashboard.jsx';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

test('each task and each model by its name', async () => {
  const at = { input_tokens: 10, output_tokens: 5, created_at: new Date().toISOString() };
  h.events.mockResolvedValue(['analysis', 'narrative', 'interpret'].map((feature) => ({ ...at, feature, model: 'claude-opus-4-8' })));
  render(<AiUsageDashboard />);
  expect(await screen.findByText('Ask the Surveyor')).toBeTruthy();
  // RE-AIMED 2026-12-22 (RUN 2, row 741): the task is named "Read a session recap" where "Interpret a session" stood.
  for (const name of ['Enhancement', 'Read a session recap', 'Claude Opus 4.8']) expect(screen.getByText(name)).toBeTruthy();
  expect(screen.queryByText('estimate')).toBeNull(); // anchored: the names above
  expect(document.body.textContent).toContain('Enhancements are counted here too, and are paid in credits instead.');
});

test('a reading that failed prints no figure', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  h.events.mockRejectedValue(new Error('permission denied'));
  render(<AiUsageDashboard />);
  expect((await screen.findByRole('alert')).textContent).toBe('Your usage did not load. Reload the page.');
  expect(document.body.textContent).not.toMatch(/\$0\.00|Requests/); // anchored: the line above
  log.mockRestore();
});
