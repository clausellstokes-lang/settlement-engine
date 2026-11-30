// READER 124b 2: the coup-only town's pages in full for chosen views (env VIEWS, a regex; default World/Traditions): the world pulse's
// coup on the born town, no rename; the owner's page and the shared page. To lay one tree's page against another's line by line.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  const RE = new RegExp(process.env.VIEWS || 'World/Traditions');
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const g = governingFactionOf(born);
    const rival = (born.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
    const handed = clone(born);
    const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) }).settlement;
    const pick = (views) => Object.fromEntries(Object.entries(views).filter(([k]) => RE.test(k)));
    const P1o = await ownerPage(stamp(co)); const P1s = await sharePage(stamp(co));
    appendFileSync(out, JSON.stringify({ seed: row.seed, owner: pick(P1o.views), share: pick(P1s.views) }) + '\n');
  }
}
