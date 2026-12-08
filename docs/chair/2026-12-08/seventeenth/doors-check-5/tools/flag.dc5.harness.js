/**
 * DOORS CHECK 5, guarantee 5 (the store file's two reads of one flag made one): the function's whole answer in every
 * state of the flag, the door and the campaign, written to DC5_OUT. Copied into a tree's tests/store/ for one run and
 * removed. DC5_MODE 'closed' (the registry as it stands) or 'opened' (custom content opened by tests/helpers/openDoors.js).
 */
import { writeFileSync } from 'node:fs';
import { describe, it, vi } from 'vitest';
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  if ((process.env.DC5_MODE || 'closed') !== 'opened') return actual;
  return (await import('../helpers/openDoors.js')).openDoors(actual, ['custom-content']);
});
import { settlementContentRuntimeOptions } from '../../src/store/settlementContentRuntime.js';

const LIB = { traditions: [{ id: 'dc5-rite', name: 'The Weirward Vigil Five' }] };
const FLAGS = ['absent-config', undefined, true, false, null, 0, '', 'false', 1];
describe('dc5 flag', () => {
  it('answers every state', () => {
    const rows = [];
    for (const flag of FLAGS) for (const campaign of [false, true]) for (const runtimeFn of [false, true]) {
      const calls = [];
      const state = {
        ...(flag === 'absent-config' ? {} : { config: { useCustomContent: flag, settType: 'town' } }),
        customContent: LIB, configExplicitFields: { a: 1 },
        activeCampaignId: campaign ? 'c1' : null,
        campaigns: [{ id: 'c1', contentBinding: { bindingHash: 'bh1' } }],
        ...(runtimeFn ? { getActiveCustomContentRuntime: () => ({ customContent: LIB, tunables: { t: 1 }, environment: { id: 'env1' } }) } : {}),
      };
      const out = settlementContentRuntimeOptions(
        state,
        (binding) => { calls.push(['project', binding]); return { customContent: LIB, tunables: { c: 1 }, environment: { id: 'cenv' } }; },
        (content, opts) => { calls.push(['eligible', content, opts]); return { eligible: content }; },
      );
      rows.push({ flag: String(flag), campaign, runtimeFn, out, calls });
    }
    writeFileSync(process.env.DC5_OUT, JSON.stringify(rows));
  });
});
