// READER 127 Q3: every surface's text for a town, bundled against TREE, run under jsdom (boot127-like)
import { cleanup, render } from '@testing-library/react';
import { createElement } from 'react';
import { appendFileSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { normalizeSettlement } from 'TREE/src/domain/normalizeSettlement.js';
import { buildViewModel } from 'TREE/src/pdf/lib/viewModel.js';
import { buildFoundryModuleFiles } from 'TREE/src/foundry/moduleBuilder.js';
import { composeTonightSheet } from 'TREE/src/domain/summary/tonightSheet.js';
import { searchDossier } from 'TREE/src/domain/dossier/dossierSearch.js';
import { buildAiGroundingPayload } from 'TREE/src/domain/aiGrounding.js';
import { printedQuotesOf } from 'TREE/src/domain/voices/voicePlan.js';
import { SettlementPDF } from 'TREE/src/pdf/SettlementPDF.jsx';
import SessionMode from 'TREE/src/components/session/SessionMode.jsx';
import { storeFor, linesOf } from 'TREE/tests/components/pageCensusWalk.shared.mjs';
import { mocks } from 'mock:state';
import { collectWorldBook } from 'TREE/src/utils/generateWorldBook.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
const MUTATE = {
  npc: (t, m) => { for (const n of t.npcs || []) if (n?.name === m.name) Object.assign(n, m.set); return t; },
  vacant: (t) => { for (const f of t.powerStructure?.factions || []) if (f?.isGoverning) f.modifiers = [...new Set([...(f.modifiers || []), 'vacant'])]; return t; },
};
const fn = () => () => undefined;
const collectText = (node, out = [], depth = 0) => {
  if (node == null || typeof node === 'boolean' || depth > 400) return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) collectText(n, out, depth + 1); return out; }
  if (typeof node === 'object') {
    if (typeof node.type === 'function') { let r; try { r = node.type(node.props || {}); } catch (e) { out.push(`[[ERR ${node.type.name}: ${String(e).slice(0, 80)}]]`); return out; } return collectText(r, out, depth + 1); }
    if (node.type && typeof node.type === 'object' && node.type.$$typeof && typeof node.type.type === 'function') { let r; try { r = node.type.type(node.props || {}); } catch (e) { out.push(`[[ERR memo]]`); return out; } return collectText(r, out, depth + 1); }
    return collectText(node.props?.children, out, depth + 1);
  }
  return out;
};
const flatText = (v) => { const out = []; (function w(x) { if (x == null) return; if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(w); else if (typeof x === 'object') Object.values(x).forEach(w); })(v); return out; };
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const line = { id: row.id }; const t0 = Date.now();
    try {
      let town = JSON.parse(gunzipSync(readFileSync(row.file)).toString('utf8'));
      if (row.plant) { for (const n of town.npcs || []) if (n?.name === row.plant.name) Object.assign(n, row.plant.set); }
      if (row.mutate) town = MUTATE[row.mutate.kind](town, row.mutate);
      const normalized = normalizeSettlement(town);
      const vm = buildViewModel({ settlement: normalized });
      try { line.pdfvm = flatText(vm); } catch (e) { line.pdfvmErr = String(e).slice(0, 300); }
      try { line.foundryDraft = buildFoundryModuleFiles({ settlement: normalized, vm, variant: 'draft_brief' }).pages.map((p) => `${p.name || ''}\n${typeof p.text === 'object' ? JSON.stringify(p.text) : (p.text || p.content || JSON.stringify(p))}`); } catch (e) { line.foundryDraftErr = String(e).slice(0, 300); }
      try { const wb = (mode) => collectWorldBook({ settlementIds: ['s1'] }, [{ id: 's1', name: town.name, settlement: town }], { mode }); const d = wb('dm'); const p = wb('player'); line.worldBook = (d.dossiers || []).flatMap((x) => (x.npcs || []).map((n) => `${n.name}${n.role ? ` - ${n.role}` : ''}`)); line.worldBookPlayer = (p.dossiers || []).flatMap((x) => (x.npcs || []).map((n) => `${n.name}${n.role ? ` - ${n.role}` : ''}`)); } catch (e) { line.worldBookErr = String(e).slice(0, 300); }
      try { line.tonightPlayers = flatText(composeTonightSheet(toPublicSafe(town))); } catch (e) { line.tonightPlayersErr = String(e).slice(0, 300); }
      try { line.foundry = buildFoundryModuleFiles({ settlement: normalized, vm }).pages.map((p) => `${p.name || ''}\n${typeof p.text === 'object' ? JSON.stringify(p.text) : (p.text || p.content || JSON.stringify(p))}`); } catch (e) { line.foundryErr = String(e).slice(0, 300); }
      try { line.pdf = collectText(createElement(SettlementPDF, { settlement: normalized, narrativeMode: false })); } catch (e) { line.pdfErr = String(e).slice(0, 300); }
      try { line.tonight = flatText(composeTonightSheet(town)); } catch (e) { line.tonightErr = String(e).slice(0, 300); }
      try { line.grounding = flatText(buildAiGroundingPayload(town)); } catch (e) { line.groundingErr = String(e).slice(0, 300); }
      try { line.voices = Object.values(printedQuotesOf(town)).map((q) => `${q.name}, ${q.role}`); } catch (e) { line.voicesErr = String(e).slice(0, 300); }
      try { line.search = {}; for (const n of (town.npcs || []).filter((x) => !row.names || row.names.includes(x.name)).slice(0, 400)) { const r = searchDossier(town, n.name, {}, {}); line.search[n.name] = flatText(r).filter((s) => s.includes(n.name.split(' ')[0])).slice(0, 6); } } catch (e) { line.searchErr = String(e).slice(0, 300); }
      try { mocks.store = storeFor(town, fn); const a = render(createElement(SessionMode, { settlement: town, onClose: fn })); line.session = linesOf(a.container); cleanup(); } catch (e) { try { cleanup(); } catch { /* */ } line.sessionErr = String(e).slice(0, 300); }
    } catch (e) { line.error = String(e?.stack || e).slice(0, 1200); }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
