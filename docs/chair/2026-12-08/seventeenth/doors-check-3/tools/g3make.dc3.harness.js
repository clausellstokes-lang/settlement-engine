/**
 * DOORS CHECK 3, guarantee 3: writes three account exports to DC3_DIR, each with one settlement:
 * no archive (the older envelope), an empty archive (the export's own writer), an archive that holds
 * custom content (the repository's own archive fixture). Copied into a tree's tests/store/ for one run and removed.
 */
import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { ACCOUNT_EXPORT_VERSION } from '../../src/lib/accountTransferContract.js';
import { exportCustomContentArchive } from '../../src/lib/customContentArchiveService.js';
import { makeCustomContentArchiveFixture } from '../fixtures/customContentArchiveFixtures.js';

const SETTLEMENT = { name: 'Old Harbor', tier: 'town', settlement: { name: 'Old Harbor', tier: 'town' } };
const head = { exportedAt: '2026-12-08T00:00:00Z', profile: { displayName: 'Reader', tier: 'premium' }, settlements: [SETTLEMENT], campaigns: [] };
it('writes the three exports', async () => {
  const dir = process.env.DC3_DIR;
  writeFileSync(`${dir}/x-none.json`, JSON.stringify({ version: 2, ...head }));
  writeFileSync(`${dir}/x-empty.json`, JSON.stringify({ version: ACCOUNT_EXPORT_VERSION, ...head, customContentArchive: await exportCustomContentArchive({ purpose: 'account-export', ownerId: 'SOURCE-ID' }) }));
  writeFileSync(`${dir}/x-holds.json`, JSON.stringify({ version: ACCOUNT_EXPORT_VERSION, ...head, customContentArchive: makeCustomContentArchiveFixture() }));
});
