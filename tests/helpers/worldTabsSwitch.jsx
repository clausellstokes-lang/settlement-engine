/**
 * tests/helpers/worldTabsSwitch.jsx: THE WAR AND FAITH SWITCHES IN A TEST'S OWN RUN (CURES LOOK 2, unit (29); the owner's word of
 * 2026-12-16, "hide the war and faith tabs as they are not ready yet"; the twenty-first chair's ruling of 04:03 UTC on the seat's
 * STOP: "Every test that needs the War or the Faith tab turns the switch on for its own run ... so the test stands exactly as it does
 * today. Each such file gains one case showing the tab is absent with the switch off.").
 *
 * A file that needs either tab mocks the switches' module with this one line, which turns both on for that file's run:
 *   vi.mock('../../src/config/dossierWorldTabs.js', async () => (await import('../helpers/worldTabsSwitch.jsx')).SWITCHES_MODULE);
 * and gains the one case `worldTabsHiddenCase`. The switches live on the global object, so a file that resets its modules
 * mid-run still reads the same two values.
 */
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const KEY = '__curesLook2WorldTabs';
const state = () => (globalThis[KEY] ??= { war: true, faith: true });

/** The mocked module: both switches on for the file's run, read at each render. */
export const SWITCHES_MODULE = Object.freeze({
  get WAR_TAB_SHOWN() { return state().war; },
  get FAITH_TAB_SHOWN() { return state().faith; },
});

/** One maker's page of an ordinary town, its World group opened; the tab ids present in it. `prepare` hands the file's own setup
 *  the town before the page is drawn (a file that mocks the store gives it the store its own cases give). */
async function worldTabIds(prepare) {
  const OutputContainer = (await import('../../src/components/OutputContainer.jsx')).default;
  const s = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'world-tabs-switch', customContent: {} });
  if (prepare) await prepare(s);
  const { container } = render(<OutputContainer settlement={s} />);
  const world = await waitFor(() => { const g = container.querySelector('#sf-group-world'); if (!g) throw new Error('no World group'); return g; });
  fireEvent.click(world);
  await waitFor(() => { if (!container.querySelector('#sf-tab-rumors')) throw new Error('the World group did not open'); });
  const ids = [...container.querySelectorAll('[role="tab"][id^="sf-tab-"]')].map((t) => t.id);
  cleanup();
  return ids;
}

/** THE CASE: with the switches on the page carries both tabs (the control); with them off, neither, and the rest of World stays.
 *  Used as the test's own function, or called with the file's setup: `() => worldTabsHiddenCase(prepare)`. */
export async function worldTabsHiddenCase(prepare) {
  if (typeof prepare !== 'function') prepare = null;
  const on = await worldTabIds(prepare);
  if (!on.includes('sf-tab-war') || !on.includes('sf-tab-faith')) throw new Error(`control: with the switches on the page carries War and Faith, read ${on.join(', ')}`);
  Object.assign(state(), { war: false, faith: false });
  try {
    const off = await worldTabIds(prepare);
    if (off.includes('sf-tab-war') || off.includes('sf-tab-faith')) throw new Error(`with the switches off the page still carries War or Faith: ${off.join(', ')}`);
    if (!off.includes('sf-tab-rumors')) throw new Error('presence: with the switches off the World group keeps its other tabs');
  } finally {
    Object.assign(state(), { war: true, faith: true });
  }
}
