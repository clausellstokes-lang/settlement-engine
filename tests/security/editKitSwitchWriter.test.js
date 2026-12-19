/**
 * editKitSwitchWriter.test.js (security, by guarantee; EDIT KIT 3, the chair's ruling of 01:41 UTC on 2026-12-19): THE LAST
 * CLOSE WRITES THE SERVER'S ROW by the Sharing form's own path; the default writer sets the row's switch at Yes.
 */
import { describe, it, expect, vi } from 'vitest';

vi.mock('../../src/lib/gallery.js', () => ({ updateGalleryMetadata: vi.fn(async () => ({})) }));
import { updateGalleryMetadata } from '../../src/lib/gallery.js';
import { writeSwitchToRow } from '../../src/lib/dossierEdits.js';

describe('the default writer of the switch', () => {
  it('Yes writes the row by updateGalleryMetadata with shareDm false; No with shareDm true', async () => {
    await writeSwitchToRow('s1', true);
    await writeSwitchToRow('s2', false);
    expect(updateGalleryMetadata.mock.calls).toEqual([['s1', { shareDm: false }], ['s2', { shareDm: true }]]);
  });
  it('a refusal of the row reaches the caller', async () => {
    updateGalleryMetadata.mockRejectedValueOnce(new Error('refused'));
    await expect(writeSwitchToRow('s1', true)).rejects.toThrow('refused');
  });
});
