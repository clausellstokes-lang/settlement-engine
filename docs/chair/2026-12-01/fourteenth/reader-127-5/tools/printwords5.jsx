// READER 127-5 (10): EVERY PRINTED WORD 127 CHANGES on the hand-over surfaces (PDF model, PDF elements, Foundry, World Book DM and
// players, Tonight owner and players, the grounding, voices), unmasked: one jsonl line per town per tree of the surfaces' text.
import { cleanup } from '@testing-library/react';
import { createElement } from 'react';
import { readFileSync, appendFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { normalizeSettlement } from 'TREE/src/domain/normalizeSettlement.js';
import { buildViewModel } from 'TREE/src/pdf/lib/viewModel.js';
import { buildFoundryModuleFiles } from 'TREE/src/foundry/moduleBuilder.js';
import { composeTonightSheet } from 'TREE/src/domain/summary/tonightSheet.js';
import { buildAiGroundingPayload } from 'TREE/src/domain/aiGrounding.js';
import { printedQuotesOf } from 'TREE/src/domain/voices/voicePlan.js';
import { collectWorldBook } from 'TREE/src/utils/generateWorldBook.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
const flat = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => flat(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => flat(x, out)); return out; };
const safe = (f) => { try { return f(); } catch (e) { return [`[[ERR ${String(e?.message || e).slice(0, 120)}]]`]; } };
export async function run(rows, out) {
  await loadGenerationLawPayloads();
  for (const row of rows) {
    const t = JSON.parse(gunzipSync(readFileSync(row.file)).toString('utf8'));
    const n = normalizeSettlement(t); const vm = buildViewModel({ settlement: n });
    const line = { id: row.id,
      pdfvm: safe(() => flat(vm)), foundry: safe(() => flat(buildFoundryModuleFiles({ settlement: n, vm }).pages)),
      worldBook: safe(() => flat(['dm', 'player'].map((mode) => collectWorldBook({ settlementIds: ['s1'] }, [{ id: 's1', name: t.name, settlement: t }], { mode }).dossiers))),
      tonight: safe(() => flat([composeTonightSheet(t), composeTonightSheet(toPublicSafe(t))])), grounding: safe(() => flat(buildAiGroundingPayload(t))),
      voices: safe(() => Object.values(printedQuotesOf(t) || {}).map((q) => `${q.name}, ${q.role}`)) };
    appendFileSync(out, JSON.stringify(line) + '\n');
  }
  cleanup();
}
