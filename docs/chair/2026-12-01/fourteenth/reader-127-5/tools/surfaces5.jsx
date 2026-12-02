// READER 127-5: THE PRINTERS THE THIRD SEAT'S INSTRUMENT DOES NOT REACH, rendered on TREE's code (bundled by bundle5.mjs with
// NOAI=1, so the template narrator is the real one): an inter-town link between her town and a partner town (built by the
// product's own `buildInterSettlementNPCs`), the jsPDF CAMPAIGN BOOK painted to a file and read back (tests/helpers'
// paintedText), the Relationships tab on the owner's page (saved towns in the store) and the players' (none), the quick guide,
// the template narrator's context, the AI persona slice, the event log's narration (ASSIGN popular, KILL, ADD), the successor
// prompt, the gallery visibility list, the names editor, the chronicle's full-entry modal. Run under jsdom by boot127.mjs.
import { cleanup, render, fireEvent } from '@testing-library/react';
import { createElement } from 'react';
import { readFileSync, appendFileSync, mkdtempSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { buildInterSettlementNPCs } from 'TREE/src/domain/relationships/neighbourBackLink.js';
import { generateCampaignPDF } from 'TREE/src/utils/generateCampaignPDF.js';
import { paintedText } from 'TREE/tests/helpers/jsPdfPaintedText.js';
import { RelationshipsTab } from 'TREE/src/components/new/tabs/RelationshipsTab.jsx';
import { composeSettlementQuickGuide } from 'TREE/src/domain/summary/settlementQuickGuide.js';
import { extractFullContext } from 'TREE/src/generators/aiLayer.js';
import { buildPersonaSlice } from 'TREE/src/domain/ai/personaSlicer.js';
import { applyEvent } from 'TREE/src/domain/events/applyEvent.js';
import { computePendingSuccession } from 'TREE/src/store/settlementSliceHelpers.js';
import SuccessorPrompt from 'TREE/src/components/settlement/SuccessorPrompt.jsx';
import GalleryMemberVisibility from 'TREE/src/components/GalleryMemberVisibility.jsx';
import SettlementDetailEditNames from 'TREE/src/components/settlementDetail/SettlementDetailEditNames.jsx';
import ChroniclePanel from 'TREE/src/components/ChroniclePanel.jsx';
import { storeFor, linesOf } from 'TREE/tests/components/pageCensusWalk.shared.mjs';
import { mocks } from 'mock:state';
const TREE_DIR = process.env.TREE_DIR;
const fn = () => () => undefined;
const flat = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => flat(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => flat(x, out)); return out; };
const safe = async (f) => { try { return await f(); } catch (e) { return [`[[ERR ${String(e?.message || e).slice(0, 200)}]]`]; } };
const loadFace = (face) => new Uint8Array(readFileSync(join(TREE_DIR, 'public/fonts', face.file)));
let evn = 0;
const ev = (type, targetId, payload) => ({ id: `ev_r5_${++evn}`, type, targetId, payload, cause: 'world_event', timestamp: '2026-12-02T00:00:00.000Z' });
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const line = { id: row.id }; const t0 = Date.now();
    try {
      const A = JSON.parse(gunzipSync(readFileSync(row.file)).toString('utf8'));
      const B = JSON.parse(gunzipSync(readFileSync(row.partnerFile)).toString('utf8'));
      const her = (A.npcs || []).find((n) => n.id === row.herId); const him = (B.npcs || []).find((n) => n.id === row.partnerId);
      // the link, by the product's own builder, her paired with the partner's person
      const { forA, forB } = buildInterSettlementNPCs({ ...A, npcs: [her] }, { ...B, npcs: [him] }, 'trade_partner', 'link-r5');
      A.interSettlementRelationships = [...(A.interSettlementRelationships || []), ...forA];
      B.interSettlementRelationships = [...(B.interSettlementRelationships || []), ...forB];
      line.linkStored = [...forA, ...forB].map((e) => `${e.npcName} | ${e.npcRole} | ${e.partnerName} | ${e.partnerRole} | ${e.description}`);
      const saves = [{ id: 's1', name: A.name, settlement: A }, { id: 's2', name: B.name, settlement: B }];
      line.campaignPdf = await safe(async () => { const d = mkdtempSync(join(tmpdir(), 'r5pdf-')); const cwd = process.cwd(); process.chdir(d); try { await generateCampaignPDF({ id: 'c1', name: 'Campaign R5', settlementIds: ['s1', 's2'] }, saves, { loadFace }); } finally { process.chdir(cwd); } const f = readdirSync(d).find((x) => x.endsWith('.pdf')); return paintedText(join(d, f)).split(/\n|\r|\)\s*Tj|\]\s*TJ/).map((s) => s.trim()).filter(Boolean); });
      line.relOwner = await safe(() => { mocks.store = { ...storeFor(A, fn), savedSettlements: saves, campaigns: [] }; const r = render(createElement(RelationshipsTab, { settlement: A, saveId: 's1' })); for (const b of r.container.querySelectorAll('[aria-expanded="false"]')) fireEvent.click(b); const l = linesOf(r.container); cleanup(); return l; });
      line.relPlayers = await safe(() => { mocks.store = { ...storeFor(A, fn), savedSettlements: [], campaigns: [] }; const r = render(createElement(RelationshipsTab, { settlement: A, playerView: true })); const l = linesOf(r.container); cleanup(); return l; });
      line.quickGuide = await safe(() => flat(composeSettlementQuickGuide(A)));
      line.templateNarr = await safe(() => flat(extractFullContext(A)));
      line.persona = await safe(() => flat(buildPersonaSlice({ entity: her, entityClass: 'npc', settlement: A })));
      // the event log: a popular assignment to her own office word, her death as a pillar, a new person to her office
      line.events = await safe(() => {
        const r1 = applyEvent({ settlement: JSON.parse(JSON.stringify(A)), systemState: null, event: ev('ASSIGN_NPC_TO_ROLE', her.id, { quality: 'popular', role: her.role, institutionId: String(((A.institutions || []).find((i) => i?.name && String(i.name).toLowerCase() === String(her.institution?.key || '').toLowerCase()) || {}).id || ((A.institutions || []).find((i) => i?.name && String(i.name).toLowerCase() === String(her.institution?.key || '').toLowerCase()) || {}).name || '') }), now: '2026-12-02T00:00:00.000Z' });
        const r2 = applyEvent({ settlement: JSON.parse(JSON.stringify(A)), systemState: null, event: ev('KILL_NPC', her.id, { importance: 'pillar' }), now: '2026-12-02T00:00:00.000Z' });
        const r3 = applyEvent({ settlement: JSON.parse(JSON.stringify(A)), systemState: null, event: ev('ADD_NPC', `New ${her.role}`, { importance: 'key', role: her.role }), now: '2026-12-02T00:00:00.000Z' });
        const descs = (s) => flat([(s?.institutions || []).map((i) => (i.impairments || []).map((x) => x.description)), (s?.powerStructure?.factions || []).map((f) => (f.impairments || []).map((x) => x.description))]);
        return [r1.logEntry?.narrativeSummary ?? r1.veto?.message ?? '[[no log]]', ...descs(r1.nextSettlement).filter((x) => /Popular new/.test(x)), r2.logEntry?.narrativeSummary ?? '[[no log]]', ...descs(r2.nextSettlement).filter((x) => /Lost key staff/.test(x)), r3.logEntry?.narrativeSummary ?? '[[no log]]'];
      });
      line.successor = await safe(() => { const pending = computePendingSuccession(A, ev('KILL_NPC', her.id, { importance: 'pillar' })); if (!pending) return ['[[no pending]]']; mocks.store = { ...storeFor(A, fn), pendingSuccession: pending, settlement: A, stageComposerIntent: fn, dismissPendingSuccession: fn }; const r = render(createElement(SuccessorPrompt)); const l = linesOf(r.container); cleanup(); return [`[pending.outgoingRole=${pending.outgoingRole}]`, ...l]; });
      line.gallery = await safe(() => { mocks.store = storeFor(A, fn); const r = render(createElement(GalleryMemberVisibility, { settlement: A, shareDm: false, importable: false, memberOverrides: null, setMemberOverrides: fn })); for (let k = 0; k < 3; k++) for (const b of r.container.querySelectorAll('[aria-expanded="false"]')) fireEvent.click(b); const l = linesOf(r.container); cleanup(); return l; });
      line.editNames = await safe(() => { mocks.store = storeFor(A, fn); const r = render(createElement(SettlementDetailEditNames, { settlement: A, editNamesOpen: true, setEditNamesOpen: fn, editingName: null, setEditingName: fn, editDraft: '', setEditDraft: fn, isCanonLocked: false, handleApplyRename: fn })); const l = linesOf(r.container); cleanup(); return l; });
      line.chronicle = await safe(() => { mocks.store = storeFor(A, fn); const r = render(createElement(ChroniclePanel, { entries: [{ id: 'e1', mode: 'full', reason: 'initial', createdAt: '2026-12-02T00:00:00.000Z', aiSettlement: { ...A, npcs: A.npcs } }] })); for (const b of [...r.container.querySelectorAll('button')]) fireEvent.click(b); for (const b of [...document.body.querySelectorAll('button')].filter((x) => /Read full/.test(x.textContent || ''))) fireEvent.click(b); for (let k = 0; k < 3; k++) for (const b of document.body.querySelectorAll('[aria-expanded="false"]')) fireEvent.click(b); const l = linesOf(document.body); cleanup(); return l; });
    } catch (e) { line.error = String(e?.stack || e).slice(0, 1500); }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
