// READER 127-4: MY OWN TWIN, A DIFFERENT ROAD. The pair is not a record with her word put back: it is the SAME seed and config
// born twice, on the tip (the mint ON) and on the tip with `officeForHolder` returning the office (the mint OFF, nothing else),
// each record then run through every downstream consumer on ITS OWN tree's code (the people reroll and the history regen re-run
// castPowers, so each must mint, or not, as its tree does). Per town, per arm, a hash of the output with the office word folded
// ("Elder Priestess" -> "Elder Priest"); compare4.mjs compares the two trees' lines. Bundled per tree by bundle.mjs.
import { createHash } from 'node:crypto';
import { readFileSync, appendFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { regenNPCsPipeline, regenHistoryPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyUserEdit } from 'TREE/src/domain/userEdits.js';
import { dealRareSecrets } from 'TREE/src/generators/people/rareSecrets.js';
import { deriveCrisisCast } from 'TREE/src/domain/crisis/crisisCast.js';
import { crisisHookFor, crisisHooksOf } from 'TREE/src/domain/crisis/crisisHooks.js';
import { collectPlotHooks } from 'TREE/src/domain/dossier/plotHooks.js';
import { collectAllHooks, deriveAllStructuredHooks, deriveEscalationClocks, deriveHookOrigin } from 'TREE/src/domain/hookEscalation.js';
import { buildAccountExport } from 'TREE/src/lib/accountData.js';
import { validateAccountImport, prepareSettlementEntry, ensureNormalizeLoaded } from 'TREE/src/lib/accountImport.js';
import { STRESS_TYPE_MAP } from 'TREE/src/data/stressTypes.js';
const fold = (s) => s.replace(/Elder Priestess/g, 'Elder Priest');
const H = (v) => createHash('sha256').update(fold(JSON.stringify(v, (k, x) => (x instanceof Map ? [...x] : x instanceof Set ? [...x] : x)) ?? 'undefined')).digest('hex').slice(0, 12);
const OFFICE = new Set(['Elder Priest', 'Elder Priestess']);
const KINDS = Object.keys(STRESS_TYPE_MAP);
const clone = (x) => JSON.parse(JSON.stringify(x));
const safe = (f) => { try { return f(); } catch (e) { return { ERR: String(e?.message || e).slice(0, 200) }; } };
export async function run(plan, out, opts = {}) {
  await loadGenerationLawPayloads(); await ensureNormalizeLoaded();
  const N = { plain: opts.plain ?? 20, edit: opts.edit ?? 100, hist: opts.hist ?? 10, rare: opts.rare ?? 2000 };
  for (const row of plan) {
    const t0 = Date.now(); const line = { id: row.id };
    try {
      const town0 = JSON.parse(gunzipSync(readFileSync(row.file)).toString());
      const holderId = row.holderId;
      const cfg = town0.config || {};
      // (1) the people reroll, plain (no keeper)
      line.plain = []; for (let s = 0; s < N.plain; s++) line.plain.push(H(safe(() => regenNPCsPipeline(clone(town0), cfg, { seed: `r4-plain-${s}` }))));
      // (2) the people reroll over the holder the DM edited (`applyUserEdit`: kept by the 'rebalance' reroll)
      line.edit = []; line.editSlots = [];
      for (let s = 0; s < N.edit; s++) {
        const t = clone(town0); const her = t.npcs.find((n) => n.id === holderId);
        applyUserEdit(her, 'personality', `${her.personality || ''} Keeps the old rites.`, { editedAt: '2026-12-01T00:00:00.000Z' });
        const r = safe(() => regenNPCsPipeline(t, cfg, { seed: `r4-edit-${s}` }));
        line.edit.push(H(r));
        const npcs = r.npcs || []; const at = npcs.findIndex((n) => n?.name === her.name);
        line.editSlots.push([at, npcs[at]?.id, npcs[at]?.role, npcs.filter((n) => OFFICE.has(n?.role)).map((n) => `${n.name}|${n.gender}|${n.role}`)]);
      }
      // (3) the history section's regeneration
      line.hist = []; for (let s = 0; s < N.hist; s++) line.hist.push(H(safe(() => regenHistoryPipeline(clone(town0), cfg, { seed: `r4-hist-${s}` }))));
      // (4) the rare-secret deal over the final cast
      line.rare = []; for (let s = 0; s < N.rare; s++) { const d = safe(() => dealRareSecrets(town0, town0.npcs, town0.relationships, { seed: `r4-rare-${s}` })); line.rare.push(H(Array.isArray(d) ? d.map((c) => [c.id, c.secret]) : d)); }
      // (5) crisis casting under every crisis type (each alone), and its hooks
      line.cast = {}; line.chook = {};
      for (const K of KINDS) {
        const casts = safe(() => deriveCrisisCast(town0, [{ type: K, severity: 'major' }], String(town0._seed ?? row.id), { mintTemporary: () => null }));
        line.cast[K] = H(casts);
        const cast = casts instanceof Map ? casts.get(K) : null;
        line.chook[K] = H(safe(() => [crisisHookFor(town0, { type: K, cast }), crisisHooksOf(town0, { type: K, cast })]));
      }
      // (6) the hooks: the dossier's plot hooks, every hook, the structured hooks, the clocks, each hook's origin
      line.hooks = H(safe(() => { const ph = collectPlotHooks(town0); const all = collectAllHooks(town0); return [ph, all, deriveAllStructuredHooks(town0), deriveEscalationClocks(town0), (Array.isArray(all) ? all : []).map((h) => deriveHookOrigin(String(h?.text ?? h ?? '')))]; }));
      // (7) an import and a re-export (the account file: export, validate, prepare, export again)
      line.io = H(await (async () => { try {
        const save = { id: 's1', name: town0.name, settlement: town0, config: cfg, createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z' };
        const ex = buildAccountExport({ auth: {}, savedSettlements: [save], campaigns: [] });
        const text = JSON.stringify(ex); const v = validateAccountImport(text);
        const rawEntry = (v?.value?.settlements || v?.settlements || ex.settlements || [])[0];
        const prep = prepareSettlementEntry(rawEntry, { sourceName: 'twin', importedAt: '2026-12-01T00:00:00.000Z', sourceChecksum: 'x', sourceId: 'x' });
        const back = prep?.ok ? buildAccountExport({ auth: {}, savedSettlements: [{ ...save, settlement: prep.entry.settlement || prep.entry }], campaigns: [] }) : prep;
        const strip = (o) => JSON.parse(JSON.stringify(o, (k, x) => (/exportedAt|importedAt|generatedAt|checksum/i.test(k) ? undefined : x)));
        return [v?.ok ?? v?.valid ?? null, strip(prep), strip(back)];
      } catch (e) { return { ERR: String(e?.message || e).slice(0, 200) }; } })());
    } catch (e) { line.error = String(e?.stack || e).slice(0, 800); }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
