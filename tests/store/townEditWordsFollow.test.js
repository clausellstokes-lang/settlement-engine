/**
 * QUILLS 1, (g): A RENAMED POWER KEEPS ITS MAKER'S WORDS. The server moves them with the record; after the save the row's own list is read
 * back, only where a power's name moved and the row holds words; a read that fails leaves the save saved.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve('save-1')), read: vi.fn(), isConfigured: false } }));
import { saves } from '../../src/lib/saves.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { writeSavedRecord } from '../../src/store/townEditSession.js';

const words = (id) => [{ part: `card:faction:${id}`, field: ['desc'], html: 'Mine.', font: 'lora', size: 'body', ink: 'ink' }];
const town = (name) => ({ name: 'Ashford', npcs: [], powerStructure: { factions: [{ faction: name, desc: 'They buy.' }] } });
const store = (edits) => {
  const row = { id: 'save-1', name: 'Ashford', timestamp: '2026-12-18T10:00:00.000Z', settlement: town('Merchants'), dossier_edits: edits };
  const held = create(immer((set, get) => ({ ...createSettlementSlice(set, get), savedSettlements: [row] })));
  return { row, get: held.getState, set: held.setState };
};
beforeEach(() => { vi.mocked(saves.read).mockReset(); });

describe('after a save that renames a power', () => {
  it('the row\'s list is read back, at the new address', async () => {
    vi.mocked(saves.read).mockResolvedValue({ id: 'save-1', dossier_edits: words('faction.traders') });
    const { row, get, set } = store(words('faction.merchants'));
    expect(await writeSavedRecord(get, set, row, town('Traders'))).toEqual({ ok: true });
    expect(get().savedSettlements[0].dossier_edits).toEqual(words('faction.traders'));
  });

  it('a read that fails leaves the save saved and the words as they were; no name moved, or no words: nothing is read', async () => {
    vi.mocked(saves.read).mockRejectedValue(new Error('offline'));
    const one = store(words('faction.merchants'));
    expect(await writeSavedRecord(one.get, one.set, one.row, town('Traders'))).toEqual({ ok: true });
    expect(one.get().savedSettlements[0].dossier_edits).toEqual(words('faction.merchants'));
    expect(saves.read).toHaveBeenCalledTimes(1);
    await writeSavedRecord(one.get, one.set, one.row, { ...town('Merchants'), signs: ['Inn'] });
    const two = store([]);
    await writeSavedRecord(two.get, two.set, two.row, town('Traders'));
    expect(saves.read).toHaveBeenCalledTimes(1);
  });
});
