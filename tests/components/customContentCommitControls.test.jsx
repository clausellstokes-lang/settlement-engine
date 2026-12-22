/**
 * @vitest-environment jsdom
 */

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CustomContentCommitControls from '../../src/components/compendium/CustomContentCommitControls.jsx';

afterEach(cleanup);

describe('CustomContentCommitControls', () => {
  it('saves an admitted item with no sample asked for (row 1413)', () => {
    const handleSave = vi.fn();
    render(<CustomContentCommitControls definitionReady handleSave={handleSave} resetDraft={vi.fn()} saveBusy={false} />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.disabled).toBe(false);
    expect(screen.queryByRole('status')).toBeNull();
    fireEvent.click(button);
    expect(handleSave).toHaveBeenCalledTimes(1);
  });

  it('does not save past the fields the kind requires, and names them (row 1425)', () => {
    render(
      <CustomContentCommitControls definitionReady={false} missingFields={['Name', 'Rank']} handleSave={vi.fn()} resetDraft={vi.fn()} saveBusy={false} />,
    );
    expect(screen.getByRole('button', { name: 'Save' }).disabled).toBe(true);
    expect(screen.getByRole('status').textContent).toBe('Still needed: Name, Rank.');
  });
});
