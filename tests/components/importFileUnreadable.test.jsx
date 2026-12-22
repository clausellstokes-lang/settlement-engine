/** @vitest-environment jsdom */
/**
 * Row 1054 of the second pass: in the Library's "Add settlements from an export file", a file that cannot be read says the
 * site's own sentence, never the program's message (here the one of a module that did not arrive).
 */
import React from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const PROGRAM = 'Failed to fetch dynamically imported module';
vi.mock('../../src/lib/importReconciliation.js', async (importOriginal) => ({
  ...(await importOriginal()), ingestSettlementForgeExport: () => { throw new Error(PROGRAM); },
}));
import StructuredCampaignReconciliation from '../../src/components/settlements/StructuredCampaignReconciliation.jsx';

afterEach(cleanup);

test('a file that cannot be read', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const { container } = render(<StructuredCampaignReconciliation campaign={{ id: 'c1', name: 'Zq', settlementIds: [] }} existingSettlements={[]} onBack={() => {}} />);
  fireEvent.change(screen.getByLabelText('Export file'), { target: { files: [new File(['{}'], 'export.json')] } });
  expect(await screen.findByText('That file could not be read. Download a fresh export and import it.')).toBeTruthy();
  expect(container.textContent).not.toContain(PROGRAM); // anchored: the sentence above
  expect(log.mock.calls.flat().map(String).join(' '), 'kept for the log').toContain(PROGRAM);
  log.mockRestore();
});
