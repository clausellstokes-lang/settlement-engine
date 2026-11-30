// K4 PROOF, THE CONFLICT ARM (corrected): a conflict's card hide (`card:conflict:<id>`) hides its DEPTH (stakes, description,
// hooks: galleryVeil.js :: resolveVeil reads a non-institution card delta as its depth addresses), not the card. Per birth:
// every conflict whose parties name the governing power; its card hidden before the governing power's rename (the writer
// renameFactionImpl calls); after the rename, on the served record, how many of those conflicts still hold depth they held
// unveiled, without the carry and with it (`veilRename.js :: carryVeilAcrossRename`).
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement } from 'TREE/src/domain/factionRename.js';
import { governingFactionOf, nameOf } from 'TREE/src/domain/rulingPower.js';
import { CARD_KINDS, writeShareVeil, projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { carryVeilAcrossRename } from 'TREE/src/domain/display/veilRename.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const served = (t, ov) => projectShareVeil(toPublicSafe(t, { full: false, memberOverrides: ov }), ov);
const DEPTH = Object.values(CARD_KINDS.conflict.fields).flat();
const deep = (c) => DEPTH.some((k) => { const x = c?.[k]; return x != null && x !== '' && !(Array.isArray(x) && !x.length); });
const listsOf = (s) => CARD_KINDS.conflict.lists.map((p) => p.reduce((cur, seg) => (cur && typeof cur === 'object' ? cur[seg] : undefined), s)).map((a) => (Array.isArray(a) ? a : []));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const g = governingFactionOf(born); const gname = g ? nameOf(g) : null;
      line = { seed: row.seed, size: row.size };
      if (gname) {
        const after = clone(born); applyFactionRenameToSettlement(after, gname, 'The Ashen Compact');
        // the conflicts naming the power, by list and position; the depth each shows unveiled
        const naming = []; listsOf(born).forEach((list, li) => list.forEach((c, ci) => { if ((c?.parties || []).includes(gname)) naming.push([li, ci, CARD_KINDS.conflict.idOf(c)]); }));
        const ov = writeShareVeil(null, naming.map(([, , id]) => ({ address: `card:conflict:${id}`, hidden: true })));
        const ov2 = carryVeilAcrossRename(ov, born, after);
        const at = (s, o) => listsOf(served(s, o)); const unveiledB = at(born, writeShareVeil(null, [])); const unveiledA = at(after, writeShareVeil(null, []));
        const hidB = at(born, ov); const hidA = at(after, ov); const hidA2 = at(after, ov2);
        const count = (L, ref) => naming.filter(([li, ci]) => deep(ref[li]?.[ci]) && deep(L[li]?.[ci])).length;
        line.conflicts = { naming: naming.length, deepUnveiledBefore: naming.filter(([li, ci]) => deep(unveiledB[li]?.[ci])).length, deepUnveiledAfter: naming.filter(([li, ci]) => deep(unveiledA[li]?.[ci])).length,
          shownBefore: count(hidB, unveiledB), shownAfterNoCarry: count(hidA, unveiledA), shownAfterCarried: count(hidA2, unveiledA) };
      } else line.skip = true;
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1200) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
