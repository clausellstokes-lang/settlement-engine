// K3-2 (7), the chair's 06:21 case (RENAME-BUILD 2): every power renamed by the DM's writer, then a COUP seats the strongest
// non-governing power (transferRulingPower, cause 'coup'); the kinds after, and the owner's and the shared page.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement } from 'TREE/src/domain/factionRename.js';
import { nameOf, transferRulingPower, governingFactionOf } from 'TREE/src/domain/rulingPower.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  const pages = process.env.PAGES !== '0';
  for (const row of plan) {
    const line = { seed: row.seed, size: row.size };
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const r = clone(born);
      (born.powerStructure?.factions || []).forEach((f, i) => applyFactionRenameToSettlement(r, nameOf(f), `The Ashen Compact of P${i}`, { storeKind: true }));
      const g = governingFactionOf(r);
      const rivals = (r.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power));
      if (!rivals.length) { line.noCoup = true; appendFileSync(out, JSON.stringify(line) + '\n'); continue; }
      const winner = nameOf(rivals[0]);
      const res = transferRulingPower(r, winner, { cause: 'coup', demoteIncumbent: process.env.DEMOTE === '0' ? false : true });
      if (res.error) { line.coupError = res.error; appendFileSync(out, JSON.stringify(line) + '\n'); continue; }
      const s2 = res.settlement;
      const keys = (f) => (f?.kind ? Object.keys(f.kind).sort() : null);
      line.rows = (s2.powerStructure?.factions || []).map((f) => ({ name: nameOf(f), gov: f?.isGoverning === true, winner: nameOf(f) === winner, deposed: (f?.modifiers || []).includes('deposed'), mods: (f?.modifiers || []).slice(-2), kind: keys(f) }));
      const pub = toPublicSafe(s2, { full: false, memberOverrides: null });
      line.servedRows = (pub.powerStructure?.factions || []).map((f) => ({ name: nameOf(f), gov: f?.isGoverning === true, kind: keys(f) }));
      if (pages) { const t = stamp(s2); line.owner = (await ownerPage(t)).views; line.share = (await sharePage(t)).views; }
    } catch (e) { line.err = String(e?.stack || e).slice(0, 300); }
    appendFileSync(out, JSON.stringify(line) + '\n');
    console.log(row.seed);
  }
}
