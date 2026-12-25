/** @vitest-environment jsdom */
/** The second pass, sheet 8, rows 841, 860 and 866: the notes' file, the doubtful event and the counts to apply. */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import CampaignImportPanel from '../../src/components/settlements/CampaignImportPanel.jsx';
import { ImportPreviewFacts } from '../../src/components/settlements/StructuredCampaignReconciliationParts.jsx';

afterEach(cleanup);

describe('Import notes', () => {
  test('a chosen file is added below what was typed (row 841)', async () => {
    const { container } = render(<CampaignImportPanel campaign={{ id: 'c1' }} onClose={() => {}} />);
    const box = screen.getByRole('textbox', { name: 'Campaign notes' });
    fireEvent.change(box, { target: { value: 'The bridge fell.' } });
    fireEvent.change(container.querySelector('input[type="file"]'), { target: { files: [new File(['The ferry runs.'], 'n.txt', { type: 'text/plain' })] } });
    await waitFor(() => expect(box.value).toBe('The bridge fell.\nThe ferry runs.'));
  });

  test('"Choose what happened." goes once a choice is made (row 860)', () => {
    render(<CampaignImportPanel campaign={{ id: 'c1' }} onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add events by hand' }));
    expect(screen.getByText('Choose what happened.')).toBeTruthy();
    fireEvent.change(screen.getByRole('combobox', { name: 'What happened' }), { target: { value: 'obligation' } });
    expect(screen.queryByText('Choose what happened.')).toBeNull();
  });
});

describe('Changes to apply (row 866)', () => {
  test('only the counts above 0 are drawn', () => {
    const effects = {
      settlementsToCreate: 2, existingSettlementsToReuse: 1, membershipsToAdd: 3, membershipsToRemove: 0,
      settlementsToRehome: 0, membershipsAlreadyPresent: 0, skipped: 0, deferred: 0, relationshipsDeferred: 0,
    };
    const { container } = render(<ImportPreviewFacts preview={{ effects }} />);
    expect([...container.querySelectorAll('dt')].map((n) => n.textContent)).toEqual(['New settlements', 'Saved settlements used', 'Added to this campaign']);
  });
});
