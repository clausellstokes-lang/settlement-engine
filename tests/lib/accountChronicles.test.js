/**
 * @vitest-environment jsdom
 *
 * tests/lib/accountChronicles.test.js: THE CHRONICLES IN A MAKER'S OWN DATA FILE (CHRONICLE 2): beside each settlement, as plain text, with what still waits
 * in this browser; in a file of their own where one would be too large to come back in; and never read back from a file.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const cap = vi.hoisted(() => ({ bytes: 0 }));
vi.mock('../../src/lib/accountTransferContract.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return new Proxy(real, { get: (t, key) => (key === 'MAX_IMPORT_BYTES' && cap.bytes ? cap.bytes : t[key]) });
});

import { planAccountExportDownloads } from '../../src/lib/accountData.js';
import { validateAccountImport, prepareSettlementEntry } from '../../src/lib/accountImport.js';
import { chroniclesAsText } from '../../src/components/changeLog/chronicleText.js';
import { nowReads } from '../../src/copy/townPages.js';
import { momentWords } from '../../src/components/changeLog/changeLogWords.js';
import { addChange } from '../../src/lib/settlementChanges.js';
import { changeWaiting, forgetHeld } from '../../src/lib/changesWaiting.js';

const AT = ['2026-12-24T10:00:00.000Z', '2026-12-24T11:30:00.000Z', '2026-12-24T12:00:00.000Z'];
const saves = [{ id: 's1', name: 'Ash', createdAt: '2026-12-01T09:00:00.000Z', settlement: { name: 'Ash' } }, { id: 's2', name: 'Elm', createdAt: '2026-12-02T09:00:00.000Z', settlement: { name: 'Elm' } }];
const state = { auth: { user: { id: 'maker-1', email: 'maker@example.com' } }, savedSettlements: saves, campaigns: [], customContent: {} };
const get = () => state;

beforeEach(async () => {
  localStorage.clear(); forgetHeld(); cap.bytes = 0;
  await addChange('s1', { id: 'created', at: AT[0], kinds: ['settlement'], acts: [{ act: 'add', of: 'settlement' }], own: [{ now: 'Forged on the Create page.', op: 'add' }, { label: 'Size', now: 'Town', op: 'add' }], things: [] });
  await addChange('s1', { id: 'b', at: AT[1], kinds: ['people'], acts: [{ act: 'change', of: 'person', id: 'p1', name: 'Fridwald' }], own: [{ label: 'Flaw', was: 'Proud', now: 'Greedy' }], things: [{ op: 'change', page: 'npcs', lines: [{ now: 'SEEN ONLY UNDER SHOW' }] }] });
  changeWaiting('sending', 'maker-1', () => [{ saveId: 's1', entry: { id: 'c', at: AT[2], kinds: ['sharing'], acts: [{ act: 'remove', of: 'share' }], own: [], things: [] } }]);
});

describe('the data file', () => {
  it('has each settlement\'s Chronicle beside it: day and time, the sentence, the own lines', async () => {
    const chronicles = await chroniclesAsText(get, saves);
    const [file, ...more] = planAccountExportDownloads({ ...state, chronicles });
    expect(more).toEqual([]);
    const [ash, elm] = JSON.parse(file.json).settlements;
    expect(ash.chronicle).toEqual([
      `${momentWords(AT[2])}: Stopped sharing the settlement.`,
      `${momentWords(AT[1])}: Changed Fridwald.`, `    Flaw: ${nowReads('Proud', 'Greedy')}`,
      `${momentWords(AT[0])}: Created the settlement.`, '    Forged on the Create page.', '    Size: Town',
    ]);
    expect(elm.chronicle, 'one older than its Chronicle tells the day it was made').toEqual([`${momentWords(saves[1].createdAt)}: Created the settlement.`]);
    expect(file.json).not.toContain('SEEN ONLY UNDER SHOW');
  });

  it('another account\'s waiting entries are not in it', async () => {
    const other = { ...state, auth: { user: { id: 'maker-2' } } };
    expect((await chroniclesAsText(() => other, saves)).s1.join('\n')).not.toContain('Stopped sharing');
  });

  it('too large to come back in with them, the settlements stay importable and the Chronicles have a file of their own', async () => {
    const chronicles = await chroniclesAsText(get, saves);
    chronicles.s1.push('x'.repeat(200_000));
    cap.bytes = 100_000;
    const [account, told, ...more] = planAccountExportDownloads({ ...state, chronicles });
    expect(more).toEqual([]);
    expect(account).toMatchObject({ importable: true });
    expect(JSON.parse(account.json).settlements.every((/** @type {any} */ s) => !('chronicle' in s))).toBe(true);
    expect(told).toMatchObject({ importable: false, filename: account.filename.replace('.json', '-chronicles.json') });
    expect(JSON.parse(told.json).settlements[0]).toEqual({ id: 's1', name: 'Ash', chronicle: chronicles.s1 });
  });

  it('is read whole by an import, which takes no Chronicle from it', async () => {
    const [file] = planAccountExportDownloads({ ...state, chronicles: await chroniclesAsText(get, saves) });
    const read = /** @type {any} */ (validateAccountImport(file.json));
    expect(read.ok, read.error).toBe(true);
    const [entry] = JSON.parse(file.json).settlements;
    expect(entry.chronicle.length).toBeGreaterThan(0);
    expect(JSON.stringify(prepareSettlementEntry(entry))).not.toContain('Created the settlement');
  });
});
