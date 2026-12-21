/**
 * @vitest-environment jsdom
 *
 * tests/ui/institutionPageInPlace.test.jsx: POP-UPS 9, UNIT (4) P1 (the chair's ruling: YES). A house's name on the Services and
 * Power tabs opens its profile as a PAGE drawn in the tab's place, not a pop-up: the same derive, the same audience, the same h2
 * and line, no Close; its way back is the one action ("Back", the site's own word), handed to the bookmark where one stands and
 * drawn as the page's one line where none does; the trigger claims no pop-up (no aria-haspopup). The tab stays mounted under
 * the page (hidden), so what was open on it is open again after "Back", and the mark returns to the name pressed.
 */

import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup, screen, fireEvent, within } from '@testing-library/react';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import ServicesTab from '../../src/components/new/tabs/ServicesTab.jsx';
import InstitutionLink from '../../src/components/primitives/InstitutionLink.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(cleanup);

const city = generateSettlementPipeline(
  { settType: 'city', terrain: 'river', tradeRouteAccess: 'road' },
  null,
  { seed: 'e2-tabs-integration', customContent: {} },
);

/** Is the node drawn for no eye (an ancestor, or itself, with display none)? */
const undrawn = (node) => { for (let n = node; n; n = n.parentElement) if (n.style?.display === 'none' || n.hidden) return true; return false; };

/** Press a name; the page drawn in the tab's place: its heading, its line, its way back. Then press the way back. */
function pressAndReturn(container, trigger) {
  expect(trigger.hasAttribute('aria-haspopup')).toBe(false);
  fireEvent.click(trigger);
  expect(screen.queryByRole('dialog')).toBeNull();
  const page = container.querySelector('[data-institution-page]');
  expect(page).toBeTruthy();
  expect(undrawn(page)).toBe(false);
  expect(undrawn(trigger)).toBe(true); // the tab is under the page, not beside it
  expect(within(page).queryByRole('button', { name: 'Close' })).toBeNull();
  const heading = within(page).getByRole('heading', { level: 2 });
  expect(document.activeElement).toBe(heading); // the mark goes to the page's heading
  fireEvent.click(within(page).getByRole('button', { name: 'Back' }));
  expect(container.querySelector('[data-institution-page]')).toBeNull();
  expect(undrawn(trigger)).toBe(false);
  expect(document.activeElement).toBe(trigger); // and back to the name pressed
  return heading.textContent;
}

describe('P1: a house profile is a page in the tab\'s place', () => {
  test('the Power tab: a guild opens its page; Back returns to the tab', () => {
    const { container } = render(<PowerTab powerStructure={city.powerStructure} settlement={city} />);
    const trigger = screen.getByRole('button', { name: 'Go to Merchant Guilds' });
    expect(pressAndReturn(container, trigger)).toMatch(/Merchant guilds/i);
  });

  test('the Services tab: each name opens its page, one after another', () => {
    const { container } = render(<ServicesTab services={city.availableServices} settlement={city} narrativeNote={null} />);
    const triggers = screen.getAllByRole('button', { name: /^Go to / });
    expect(triggers.length).toBeGreaterThan(0);
    for (const t of triggers.slice(0, 5)) expect(pressAndReturn(container, t)).toBeTruthy();
  });

  test('a name with no tab around it opens the page in its own place, and Back draws the name again', () => {
    const settlement = { institutions: [{ name: 'Mill', priorityCategory: 'economy', tags: ['food'], catalogId: 'mill' }],
      powerStructure: { factions: [{ faction: 'Merchant Guilds', category: 'economy', power: 10 }] } };
    const { container } = render(<div><InstitutionLink name="Mill" settlement={settlement} /></div>);
    const trigger = screen.getByRole('button', { name: 'Go to Mill' });
    expect(trigger.hasAttribute('aria-haspopup')).toBe(false);
    fireEvent.click(trigger);
    const page = container.querySelector('[data-institution-page]');
    expect(page).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(within(page).getByRole('heading', { level: 2 }).textContent).toBe('Mill');
    fireEvent.click(within(page).getByRole('button', { name: 'Back' }));
    expect(container.querySelector('[data-institution-page]')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Go to Mill' }));
  });
});
