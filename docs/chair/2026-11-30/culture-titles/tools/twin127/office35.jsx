// CULTURE-TITLES 3 (127-35 (2)): THE OFFICE'S REROLL BAR. READER 127's 158 holders of the Priestly Guidance's office (C/V, the soak,
// its H corpus), each born on THIS tree, the holder edited by the DM (`applyUserEdit`, kept by the 'rebalance' reroll), rerolled
// `n` seeds (`r4-edit-<s>`, the reader's): per reroll, how many hold the office and whether she does. The bar: one holder, she.
import { readFileSync } from 'node:fs';
import { generateSettlementPipeline, regenNPCsPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyUserEdit } from 'TREE/src/domain/userEdits.js';
import { birth, ensureLaws } from 'TREE/scripts/audit/soak-review/corpus.mjs';
const OFFICE = new Set(['Elder Priest', 'Elder Priestess']);
export async function run(rows, n, plans) {
  await loadGenerationLawPayloads(); await ensureLaws();
  const P = Object.fromEntries(Object.entries(plans).map(([k, f]) => [k, JSON.parse(readFileSync(f, 'utf8'))]));
  const out = [];
  for (const r of rows) {
    const [kind, seed] = r.id.split('/');
    let t0;
    if (kind === 'soak') { const i = Number(seed.replace('soak1k-', '')); t0 = birth(i).settlement; }
    else { const row = P[kind].find((x) => x.seed === seed); t0 = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }); }
    const her0 = (t0.npcs || []).find((c) => c.name === r.name);
    const res = { id: r.id, gender: r.gender, name: r.name, storedRole: her0?.role, two: 0, notHer: 0, n };
    if (!her0) { res.error = 'holder not found'; out.push(res); continue; }
    for (let s = 0; s < n; s++) {
      const t = JSON.parse(JSON.stringify(t0)); const her = t.npcs.find((c) => c.id === her0.id);
      applyUserEdit(her, 'personality', `${her.personality || ''} Keeps the old rites.`, { editedAt: '2026-12-01T00:00:00.000Z' });
      const x = regenNPCsPipeline(t, t.config || {}, { seed: `r4-edit-${s}` });
      const holders = (x.npcs || []).filter((c) => OFFICE.has(c?.role));
      if (holders.length > 1) { res.two++; (res.twoSeeds ||= []).push(s); res.twoNames = holders.map((c) => c.name); }
      if (!holders.some((c) => c.name === r.name)) res.notHer++;
    }
    out.push(res);
  }
  return out;
}
