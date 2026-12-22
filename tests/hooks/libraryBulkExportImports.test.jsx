/** @vitest-environment jsdom */
/**
 * The second pass, sheet 8, rows 776 and 793: the file the Library's "Export settlements (JSON)" makes is one that
 * "Import data" in the Account takes back.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';
import { useLibraryBulkSelect } from '../../src/hooks/useLibraryBulkSelect.js';
import { validateAccountImport } from '../../src/lib/accountImport.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const saves = [{ id: 's1', name: 'Ashford', tier: 'village', settlement: { name: 'Ashford', tier: 'village' } }];
const bulkOver = async () => {
  const hook = renderHook(() => useLibraryBulkSelect({ saves, isActive: () => true, isDraft: () => true }));
  await act(async () => { hook.result.current.toggleSelect('s1'); });
  return hook;
};

describe('the chosen settlements\' file', () => {
  test('is admitted by the Account\'s import, with the settlement in it', async () => {
    let blob = null;
    vi.stubGlobal('URL', { createObjectURL: (b) => { blob = b; return 'blob:x'; }, revokeObjectURL: () => {} });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const hook = await bulkOver();
    await act(async () => { hook.result.current.exportBulk(); });
    const text = await new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsText(blob); });
    const admitted = validateAccountImport(text);
    expect(admitted.ok).toBe(true);
    expect(admitted.value.settlements.map((s) => s.name)).toEqual(['Ashford']);
  });

  test('when it cannot be made, the line says so', async () => {
    vi.stubGlobal('URL', { createObjectURL: () => { throw new Error('no'); }, revokeObjectURL: () => {} });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const hook = await bulkOver();
    await act(async () => { hook.result.current.exportBulk(); });
    expect(hook.result.current.exportError).toBe('The file was not made. Try again.');
  });
});
