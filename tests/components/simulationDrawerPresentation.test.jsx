/** @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

vi.mock('../../src/lib/analytics.js', () => ({
  Funnel: { track: vi.fn() },
  EVENTS: { SIMULATION_DRAWER_OPENED: 'simulation_drawer_opened' },
}));

vi.mock('../../src/components/PipelineRail.jsx', () => ({
  default: () => <div>Simulation stages</div>,
}));

import SimulationDrawer from '../../src/components/dossier/SimulationDrawer.jsx';

afterEach(cleanup);

describe('Simulation drawer — reader language', () => {
  it('names the drawer plainly, with no replay claim, no instruction and no implementation jargon (rows D1 to D3)', () => {
    render(<SimulationDrawer />);
    const trigger = screen.getByRole('button', { name: 'How it was made' });
    expect(trigger.getAttribute('title')).toBe('How it was made');

    fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'How it was made' });
    expect(dialog.textContent).toContain('How it was made');
    expect(dialog.textContent).not.toMatch(/same choices|rebuild|Open a stage|decided and why/i); // anchored: the same dialog text is found to hold its title on the line above
    expect(dialog.textContent).not.toMatch(/simulat|pure-functional|deterministic|fourteen|seventeen/i); // anchored: the same dialog text is found to hold its title above
  });
});
