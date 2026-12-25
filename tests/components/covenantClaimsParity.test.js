/**
 * covenantClaimsParity.test.js — R-7: the export and import claims are kept by the code.
 *
 * The /covenant page these arms began on is retired (the words rulings, RULED-4 1.2), and
 * its page-text arms went with it. The export and import arms stay as the proof of the
 * Account page's Data and privacy lines and of the Terms' "Your content" paragraph (RULED-5
 * L1): the account export is a working JSON exporter, and its output is accepted back by the
 * import validator.
 */
import { describe, it, expect } from 'vitest';
import * as accountData from '../../src/lib/accountData.js';
import { OPERATIONS } from '../../src/store/operationRegistry.js';


describe('R-7 export and import — claims parity', () => {
  it('the JSON-export claim is backed by a WORKING exporter (executed round-trip, not a symbol check)', () => {
    // SS4: `typeof === 'function'` proved a symbol existed, not that the claim
    // held — a gutted exporter returning {} kept the pin green. Execute it.
    expect(typeof accountData.downloadAccountExport).toBe('function');
    const out = accountData.buildAccountExport({
      auth: { user: { email: 'dm@example.test' }, displayName: 'DM', tier: 'free' },
      savedSettlements: [{ id: 's1', name: 'Bridgeford', settlement: { name: 'Bridgeford', tier: 'town' } }],
      campaigns: [{ id: 'c1', name: 'The Long Road' }],
    });
    const parsed = JSON.parse(JSON.stringify(out)); // the export is one JSON file
    expect(parsed.version).toBe(accountData.ACCOUNT_EXPORT_VERSION);
    expect(parsed.profile.email).toBe('dm@example.test');
    expect(parsed.settlements).toHaveLength(1);
    expect(parsed.settlements[0].settlement.name).toBe('Bridgeford');
    expect(parsed.campaigns).toHaveLength(1);
  });

  it('the import-it-back claim is backed by a WORKING import validator (the export round-trips)', async () => {
    expect(OPERATIONS.importAccountData).toBeTruthy();    // the store action exists
    // Executed half: the file the exporter produces must be ACCEPTED by the
    // import pipeline's validator — "export it… import that file back" as a
    // real round-trip, so gutting either side reddens this pin.
    const { validateAccountImport } = await import('../../src/lib/accountImport.js');
    const text = JSON.stringify(accountData.buildAccountExport({
      auth: { user: { email: 'dm@example.test' }, tier: 'free' },
      savedSettlements: [{ id: 's1', name: 'Bridgeford', settlement: { name: 'Bridgeford', tier: 'town' } }],
      campaigns: [],
    }), null, 2);
    const verdict = validateAccountImport(text);
    expect(verdict.ok, `exporter output rejected by the import validator: ${verdict.error || ''}`).toBe(true);
  });
});
