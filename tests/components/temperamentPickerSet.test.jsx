/**
 * @vitest-environment jsdom
 */
/** Row 1821: "The temper is set." stands only where the realm's rules were set. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const { state } = vi.hoisted(() => ({ state: { current: {} } }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(state.current) }));
import TemperamentPicker from '../../src/components/temperament/TemperamentPicker.jsx';

afterEach(cleanup);
const press = async (answer) => {
  const write = vi.fn(async () => answer);
  state.current = { campaigns: [{ id: 'c1' }], activeCampaignId: 'c1', updateCampaignSimulationRules: write };
  render(<TemperamentPicker />);
  const first = screen.getAllByRole('button', { name: 'Choose' })[0];
  fireEvent.click(first);
  await waitFor(() => expect(write).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(first.disabled).toBe(false));
};

describe('the temper of a realm', () => {
  it('says it is set when the rules were written', async () => {
    await press({ any: 'rules' });
    expect(await screen.findByText('The temper is set.')).toBeTruthy();
  });
  it('says nothing when the writer set nothing', async () => {
    await press(null);
    expect(screen.queryByText('The temper is set.')).toBeNull();
  });
});
