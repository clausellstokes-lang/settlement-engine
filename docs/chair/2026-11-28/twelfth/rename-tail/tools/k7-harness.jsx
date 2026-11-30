// K7 MEASURE: on each birth, EVERY catalogue house (a house holding a catalogId) renamed by the one house writer
// (`institutionRename.js :: applyInstitutionRenameToSettlement`; no UI caller on this tree), then `causeHousesOf` before and
// after; for a town where any group stands at birth, the owner's page of the born and of the renamed town, in full.
import { ownerPage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyInstitutionRenameToSettlement } from 'TREE/src/domain/institutionRename.js';
import { causeHousesOf } from 'TREE/src/domain/facts/causeHouses.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const SMALL = (i) => (i < 100) || (i >= 150 && i < 250) || (i >= 300 && i < 400);
const WORDS = ['Ash', 'Bryn', 'Cor', 'Dun', 'Esk', 'Fal', 'Gar', 'Hol', 'Ith', 'Jor', 'Kel', 'Lun', 'Mor', 'Nar', 'Oss', 'Pel', 'Quor', 'Ryn', 'Sel', 'Tor', 'Ull', 'Vey', 'Wen', 'Yor', 'Zan'];
const NEW = (i) => `Greywater ${WORDS[i % WORDS.length]}${i >= WORDS.length ? WORDS[Math.floor(i / WORDS.length) % WORDS.length].toLowerCase() : ''} Hall`;
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (let idx = 0; idx < plan.length; idx += 1) {
    const row = plan[idx]; if (process.env.SMALLONLY && !SMALL(idx + Number(process.env.FROM || 0))) continue;
    let line; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const r = clone(born); const map = {}; let n = 0;
      for (const inst of born.institutions || []) {
        if (!inst || typeof inst !== 'object' || !inst.catalogId || !inst.name || map[inst.name]) continue;
        const nn = NEW(n); n += 1; const res = applyInstitutionRenameToSettlement(r, inst.name, nn); if (res?.changed) map[inst.name] = nn;
      }
      const gB = causeHousesOf(born); const gR = causeHousesOf(r);
      const anyB = Object.values(gB).some(Boolean);
      line = { seed: row.seed, size: row.size, bornSha: sha(born), renamedHouses: Object.keys(map).length, groupsBorn: gB, groupsRenamed: gR, groupsMoved: Object.keys(gB).filter((k) => gB[k] !== gR[k]), map };
      if (anyB) { line.bornPage = (await ownerPage(stamp(born))).views; line.renamedPage = (await ownerPage(stamp(r))).views; }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
