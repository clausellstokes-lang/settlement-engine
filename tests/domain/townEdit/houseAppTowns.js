/**
 * TOWN HOUSE 5: THE TOWNS FORGED AS THE APP FORGES THEM. The store's generate action
 * (settlementGenerateAction.js) asks the generation core (workers/generationRequest.js :: runGenerationRequest, op
 * `settlement`) with the content runtime the store projects for the account
 * (settlementContentRuntime.js :: loadSettlementContentRuntimeOptions): while the custom content page is closed, the
 * vanilla environment's stamp, so even a plain town carries `customContentProvenance` (environment `system:vanilla`,
 * no materialized definition). The fourteen specs of townEditTowns.js (the people's file, not changed here), each
 * forged that way, for the file that asks.
 */
import { TOWN_SPECS } from './townEditTowns.js';
import { loadSettlementContentRuntimeOptions } from '../../../src/store/settlementContentRuntime.js';
import { runGenerationRequest } from '../../../src/workers/generationRequest.js';
import { GENERATION_PROTOCOL_VERSION, GENERATION_REQUEST_KIND } from '../../../src/lib/generationProtocol.js';

/** One spec forged as the app forges it. @param {{ seed: string, config: object }} spec */
export async function forgeAppTown(spec) {
  const contentRuntime = await loadSettlementContentRuntimeOptions({ config: { ...spec.config } });
  const r = runGenerationRequest({
    kind: GENERATION_REQUEST_KIND, v: GENERATION_PROTOCOL_VERSION, op: 'settlement', requestId: `app-${spec.seed}`,
    payload: { fullConfig: { ...spec.config }, neighbour: null, seed: spec.seed, contentRuntime, previousSettlement: null, locks: null },
  });
  return r.settlement;
}

/** Every spec of TOWN_SPECS forged as the app forges it. */
export async function forgeAppTowns() {
  const out = [];
  for (const spec of TOWN_SPECS) out.push({ ...spec, settlement: await forgeAppTown(spec) });
  return out;
}
