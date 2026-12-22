/** @vitest-environment jsdom */
/**
 * The second pass, rows 1690 to 1692 (sheet 13): "Between your settlements" prints no stored word. A hidden link says who
 * knows of it, a suggested link names the two settlements it would join, an event stands under its own printed name.
 */
import { afterEach, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import RegionalGraphSummary from '../../src/components/region/RegionalGraphSummary.jsx';
import { actionLabel } from '../../src/domain/events/actionLabel.js';

afterEach(cleanup);

const channel = (over) => ({
  type: 'trade_dependency', from: 's1', to: 's2', visibility: 'gm', strength: 0.6, confidence: 0.9,
  goods: [{ id: 'iron', label: 'Iron' }], ...over,
});
const campaign = {
  id: 'camp-words',
  regionalGraph: {
    schemaVersion: 2,
    nodes: [{ id: 's1', name: 'Ashford', settlementId: 's1' }, { id: 's2', name: 'Penshaw', settlementId: 's2' }],
    edges: [],
    channels: [channel({ id: 'c.sug', status: 'suggested', type: 'trade_route' }), channel({ id: 'c.conf', status: 'confirmed' })],
    queuedImpacts: [{
      id: 'i1', kind: 'trade_disruption', status: 'queued', delayTicks: 0, severity: 0.4,
      sourceSettlementId: 's1', targetSettlementId: 's2', channelId: 'c.conf', channelType: 'trade_dependency',
    }],
    eventLog: [{ id: 'e1', sourceSettlementId: 's1', sourceEvent: { id: 'x', type: 'DEPLETE_RESOURCE' }, impactIds: ['i1'] }],
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
};

test('the link, the suggestion and the event in the reader\'s words', () => {
  const { container } = render(<RegionalGraphSummary campaign={campaign} settlementCount={2} />);
  expect(screen.getByText('Ashford → Penshaw · trade route · Iron')).toBeTruthy();
  expect(screen.getByText(actionLabel('DEPLETE_RESOURCE'))).toBeTruthy();
  for (const button of screen.getAllByRole('button', { name: /Show details/ })) fireEvent.click(button);
  expect(container.textContent).toContain('90% likely · 60% strong · for the DM only');
  expect(container.textContent).not.toMatch(/DEPLETE|strong · gm/); // anchored: the same text is found to hold the DM line on the line above
});
