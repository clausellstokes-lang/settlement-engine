/** @vitest-environment jsdom */
/**
 * tests/components/curateModeRumorLift.test.jsx: THE PRESS IN "CHOOSE WHAT'S HIDDEN" (LIFT 1; N-145).
 *
 * The screen lists one row a liftable rumour in the Rumours section: its telling over where it is heard, hidden from
 * readers by default, with the existing eye. Its eye lifts the rumour ("Shown, by you"), and Done hands the share one row
 * written shown; pressed again it takes the rumour back and Done hands the list as it was.
 */
import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react';
import CurateMode from '../../src/components/gallery/CurateMode.jsx';

const ROWS = [
  { id: 'rumor.1.0a0b0c0d', telling: 'The miller owes the smith, and has owed for a long while.', heard: 'Heard at the mill, from a carter.' },
  { id: 'rumor.3.1f2e3d4c', telling: 'Keep the two brewers at different tables.', heard: 'Heard in the market, from a stallholder.' },
];
const PAYLOAD = { name: 'Ashby', tier: 'town' };
afterEach(cleanup);

describe('the press in "Choose what\'s hidden"', () => {
  it('a row a liftable rumour, its telling over where it is heard, hidden by default', () => {
    render(<CurateMode payload={PAYLOAD} deltas={[]} onDone={() => {}} onCancel={() => {}} rumors={ROWS} />);
    const section = screen.getByRole('region', { name: 'Rumours & News' });
    for (const r of ROWS) {
      const row = /** @type {HTMLElement} */ (within(section).getByText(r.telling).parentElement);
      expect(within(row).getByText(r.heard)).toBeTruthy();
      expect(within(row).getByText('Hidden from readers, by default')).toBeTruthy();
    }
  });
  it('its eye lifts the rumour and Done hands the share one row written shown; pressed again, nothing', () => {
    const onDone = vi.fn();
    render(<CurateMode payload={PAYLOAD} deltas={[]} onDone={onDone} onCancel={() => {}} rumors={ROWS} />);
    const eye = screen.getByRole('button', { name: `Show ${ROWS[0].telling}` });
    fireEvent.click(eye);
    expect(screen.getByText('Shown, by you')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(onDone).toHaveBeenLastCalledWith([{ address: `card:rumor:${ROWS[0].id}`, hidden: false }]);
    fireEvent.click(screen.getByRole('button', { name: `Hide ${ROWS[0].telling}` }));
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(onDone).toHaveBeenLastCalledWith([]);
  });
});
