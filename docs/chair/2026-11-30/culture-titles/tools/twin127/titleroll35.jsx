// READER 127-4: does the people reroll (chooseSlot) part 127's minted TITLE-roles (M-1b: a face's role is its title) the way it
// parts the office? A kept woman face whose stored role is 127's form ("the priestess", "the senior priestess", "the chief
// priestess"), edited by the DM, rerolled N seeds; then the SAME with her stored role planted as the line's word (her face's,
// "the priest" …), her title untouched. Per seed: how many cards stand for her house afterwards (1: she took its face's slot; 2: a
// duplicate face of one house).
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { regenNPCsPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyUserEdit } from 'TREE/src/domain/userEdits.js';
const FORMS = { 'the priestess': 'the priest', 'the senior priestess': 'the dean', 'the chief priestess': 'the bishop' };
export async function run(files, n) {
  await loadGenerationLawPayloads();
  const out = [];
  for (const f of files) {
    const t0 = JSON.parse(gunzipSync(readFileSync(f)).toString());
    const her = (t0.npcs || []).find((c) => ['the priest', 'the dean', 'the bishop'].includes(c.institution?.title) && c.gender === 'female' && (c.role === c.title || c.role === c.institution?.title) && c.institution?.kind === 'house');
    if (!her) continue;
    const key = her.institution.key; const face = her.institution.title;
    const row = { file: f.split('/').slice(-2).join('/'), name: her.name, role: her.role, face, asBorn: 0, asLine: 0, seeds: n };
    for (const mode of ['asBorn', 'asLine']) for (let s = 0; s < n; s++) {
      const t = JSON.parse(JSON.stringify(t0)); const h = t.npcs.find((c) => c.id === her.id);
      if (mode === 'asLine') h.role = face; // her stored role as the line stored it (the face's word); her title kept
      applyUserEdit(h, 'personality', `${h.personality || ''} Keeps the old rites.`, { editedAt: '2026-12-01T00:00:00.000Z' });
      const r = regenNPCsPipeline(t, t.config || {}, { seed: `r4-title-${s}` });
      const same = (r.npcs || []).filter((c) => c?.institution?.key === key && c?.institution?.kind === 'house').length;
      if (same > 1) row[mode]++;
    }
    out.push(row);
  }
  return out;
}
