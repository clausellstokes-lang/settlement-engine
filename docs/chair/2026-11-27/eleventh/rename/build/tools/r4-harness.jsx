// R4 PROOF (RENAME-BUILD 3, point 124b): on each birth, EVERY power renamed through THE STORE's OWN ACTION
// (`store/settlementRenameHelpers.js :: renameFactionImpl`, over an immer store as the slice drives it), then the OWNER page
// and the SHARED page rendered (every tab walked) and compared against the BORN town's. One jsonl line per birth: the born
// record's sha, the names (old -> new, by position), and each view's {gone, came} against the born.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { resolveFactionForRename } from 'TREE/src/domain/factionRename.js';
import { renameFactionImpl } from 'TREE/src/store/settlementRenameHelpers.js';
import { produce } from 'immer';
import { powerSentenceName, powerNameWithArticle } from 'TREE/src/data/people/powerSentenceName.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const SUFFIX = ['Ost', 'Varn', 'Delm', 'Quor', 'Brisk', 'Tolm', 'Yarr', 'Fenk', 'Holt', 'Jusk', 'Mirn', 'Nolt', 'Pell', 'Rusk', 'Senk', 'Torv', 'Ulm', 'Wenk', 'Zorn', 'Kalb'];
const newName = (i) => `The Ashen Compact of ${SUFFIX[i % SUFFIX.length]}${i >= SUFFIX.length ? Math.floor(i / SUFFIX.length) + 1 : ''}`;
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone, came }; } return d; }
async function renameEvery(born) {
  let state = { settlement: clone(born), phase: 'draft', savedSettlements: [], activeSaveId: null };
  const get = () => state;
  const set = (fn) => { state = produce(state, fn); };
  const n = (born.powerStructure?.factions || []).length;
  const names = [];
  for (let i = 0; i < n; i++) {
    const r = resolveFactionForRename(state.settlement, i);
    if (!r) { names.push([null, null, 'unresolved']); continue; }
    const to = newName(i);
    const res = await renameFactionImpl(get, set, i, to);
    const forms = (n) => { try { return [...new Set([powerSentenceName(n), powerNameWithArticle(n, true), powerNameWithArticle(n, false)].filter((x) => typeof x === 'string' && x))]; } catch { return []; } };
    names.push([r.currentName, to, res.changed ? 1 : 0, forms(r.currentName), forms(to)]);
  }
  return { rec: state.settlement, names };
}
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const t0 = Date.now(); let line = { seed: row.seed, size: row.size };
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line.bornSha = sha(born);
      const B = await ownerPage(stamp(born)); const SB = await sharePage(stamp(born));
      const R = await renameEvery(born);
      line.names = R.names;
      line.kinds = (R.rec.powerStructure?.factions || []).map((f) => f?.kind ?? null);
      const O = await ownerPage(stamp(R.rec)); const SO = await sharePage(stamp(R.rec));
      line.owner = diffViews(B.views, O.views); line.share = diffViews(SB.views, SO.views);
    } catch (e) { line.error = String(e?.stack || e).slice(0, 1500); }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    console.log(row.seed, line.ms);
  }
}
