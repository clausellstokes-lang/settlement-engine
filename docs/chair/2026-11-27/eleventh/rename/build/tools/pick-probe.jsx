// is a moved line a pick keyed on the name? the governing power renamed to several names; the views compared by canon
import { ownerPage, sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { resolveFactionForRename } from 'TREE/src/domain/factionRename.js';
import { renameFactionImpl } from 'TREE/src/store/settlementRenameHelpers.js';
import { produce } from 'immer';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const NAMES = ['The Ashen Compact of Ost', 'The Quiet Hand', 'The Ashen Compact', 'The Velvet Board', 'The Lantern Moot'];
const WANT = (process.env.PROBE_RE && new RegExp(process.env.PROBE_RE)) || /Elde|Governor|want|secret|temperament/;
async function renameAll(born, k) { let state = { settlement: clone(born), phase: 'draft', savedSettlements: [], activeSaveId: null };
  const get = () => state; const set = (fn) => { state = produce(state, fn); };
  const n = (born.powerStructure?.factions || []).length; const names = [];
  for (let i = 0; i < n; i++) { const r = resolveFactionForRename(state.settlement, i); const to = `${NAMES[k]}${i ? ` ${i}` : ''}`; await renameFactionImpl(get, set, i, to); names.push([r?.currentName, to]); }
  return { rec: state.settlement, names }; }
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const B = await ownerPage(stamp(born));
    const res = { seed: row.seed, born: Object.fromEntries(Object.entries(B.views).map(([k, v]) => [k, v.filter((l) => WANT.test(l))]).filter(([, v]) => v.length)), renamed: [] };
    for (let k = 0; k < NAMES.length; k++) { const R = await renameAll(born, k); const O = await ownerPage(stamp(R.rec));
      res.renamed.push({ names: R.names, views: Object.fromEntries(Object.entries(O.views).map(([kk, v]) => [kk, v.filter((l) => WANT.test(l))]).filter(([, v]) => v.length)) }); }
    appendFileSync(out, JSON.stringify(res) + '\n'); console.log(row.seed);
  }
}
