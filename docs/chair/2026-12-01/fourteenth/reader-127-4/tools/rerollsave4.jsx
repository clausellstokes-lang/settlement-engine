// READER 127-4: one edited-holder reroll written as a town (the record with the reroll's parts folded over it, as the store folds
// the parts it is handed), for the page harness. Bundled per tree.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { regenNPCsPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyUserEdit } from 'TREE/src/domain/userEdits.js';
export async function run({ file, holderId, seed, out }) {
  await loadGenerationLawPayloads();
  const town = JSON.parse(gunzipSync(readFileSync(file)).toString());
  const her = town.npcs.find((n) => n.id === holderId);
  applyUserEdit(her, 'personality', `${her.personality || ''} Keeps the old rites.`, { editedAt: '2026-12-01T00:00:00.000Z' });
  const { _preservation, ...parts } = regenNPCsPipeline(town, town.config || {}, { seed });
  const next = { ...town, ...parts };
  writeFileSync(out, gzipSync(JSON.stringify(next)));
  return { preserved: _preservation?.preserved, holders: (next.npcs || []).filter((n) => /^Elder Priest/.test(n.role || '')).map((n) => `${n.id}|${n.name}|${n.gender}|${n.title}|${n.role}`) };
}
