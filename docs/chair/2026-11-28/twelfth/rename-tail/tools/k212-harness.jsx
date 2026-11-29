// K2-12 MEASURE: a 16-town campaign pulsed twelve months (observed-shape-corpus.mjs producer 2's recipe), then ONE town renamed
// at a time as renameSettlementImpl writes it (renameTownInRecord on the save's record; the row's name); every campaign surface
// rendered as the app mounts it (props as their parents pass them; the store mocked), and the town's own owner page; per
// surface the lines holding the OLD name (whole word) and the NEW one, before and after the rename.
import { cleanup, render, waitFor, fireEvent } from '@testing-library/react';
import { createElement } from 'react';
import { appendFileSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { mocks } from 'mock:state';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { simulateCampaignWorldPulse } from 'TREE/src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from 'TREE/src/domain/region/index.js';
import { buildSpatialDigest } from 'TREE/src/domain/spatial/index.js';
import { makeGridPack, placeSettlements } from 'TREE/tests/fixtures/spatialPackFixtures.js';
import { CONFIGS, SEEDS, discoverSimulationFlags } from 'TREE/scripts/lib/observed-shape-corpus.mjs';
import { renameTownInRecord, renameTownInCampaign, campaignOtherNames } from 'TREE/src/domain/townRename.js';
import { applyWorldPulseResultToState } from 'TREE/src/store/campaignPulseHelpers.js';
import { substituteWholeWord } from 'TREE/src/lib/wholeWord.js';
import { storeFor, linesOf } from 'TREE/tests/components/pageCensusWalk.shared.mjs';
import WizardNewsPanel from 'TREE/src/components/map/WizardNewsPanel.jsx';
import ChronicleScrollback from 'TREE/src/components/map/ChronicleScrollback.jsx';
import AdvanceReport from 'TREE/src/components/map/AdvanceReport.jsx';
import ChroniclersLetterPanel from 'TREE/src/components/map/ChroniclersLetterPanel.jsx';
import WorldPulsePanel from 'TREE/src/components/map/WorldPulsePanel.jsx';
import TimelapsePanel from 'TREE/src/components/map/TimelapsePanel.jsx';
import RealmDashboard from 'TREE/src/components/map/RealmDashboard.jsx';
import RealmStrip from 'TREE/src/components/settlements/RealmStrip.jsx';
import RumorsTab from 'TREE/src/components/new/tabs/RumorsTab.jsx';
import OutputContainer from 'TREE/src/components/OutputContainer.jsx';
const clone = (v) => JSON.parse(JSON.stringify(v));
const NEW = 'Quillmarsh';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (n) => new RegExp(`(?<![\\p{L}\\p{N}\\p{M}_])${esc(n)}(?![\\p{L}\\p{N}\\p{M}_])`, 'u');
const fn = () => () => undefined;

function buildCampaign(tree) {
  const domainFiles = []; (function walk(d) { for (const e of readdirSync(d)) { const p = join(d, e); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) domainFiles.push(p); } }(join(tree, 'src/domain')));
  const simulationRules = Object.fromEntries(discoverSimulationFlags(readFileSync, domainFiles).map((f) => [f, true])); simulationRules.advanceEpochEnabled = false;
  const generated = []; for (const cfg of CONFIGS) for (const seed of SEEDS) generated.push(generateSettlementPipeline(cfg, null, { seed, customContent: {} }));
  const ids = generated.map((_, i) => `osr${String(i).padStart(3, '0')}`);
  let saves = generated.map((settlement, i) => ({ id: ids[i], name: settlement.name, phase: 'canon', settlement, campaignState: { phase: 'canon', eventLog: [], locks: {} } }));
  const pack = makeGridPack({ cols: 10, rows: 8 }); const placed = placeSettlements(pack, ids.length);
  const spatialDigest = buildSpatialDigest({ pack, placements: placed.map((p, i) => ({ id: ids[i], cellId: p.cellId })) });
  const edges = []; const channels = [];
  for (let i = 1; i < ids.length; i += 1) { const relationshipType = i % 3 === 0 ? 'rival' : 'trade_partner'; edges.push({ id: `edge.${ids[0]}.${ids[i]}`, from: ids[0], to: ids[i], relationshipType }); if (relationshipType === 'trade_partner') channels.push({ from: ids[0], to: ids[i], type: 'trade_route', status: 'confirmed', strength: 0.6 }); }
  let campaign = { id: 'k212', name: 'K2-12 Campaign', settlementIds: [...ids], worldState: { rngSeed: 'observed-shape-corpus', tick: 1, simulationRules, calendar: { elapsedWeeks: 20, year: 1 }, spatialCanonVersion: 1, spatialDigest, relationshipStates: { [`edge.${ids[0]}.${ids[1]}`]: { relationshipType: 'trade_partner', trust: 0.4, resentment: 0.2 } }, stressors: [] }, regionalGraph: ensureRegionalGraph({ edges, channels }), wizardNews: { currentTick: 1, entries: [] } };
  for (let i = 0; i < 12; i += 1) {
    const out = simulateCampaignWorldPulse({ campaign, saves, interval: 'one_month', commit: true, now: '2026-01-01T00:00:00.000Z' });
    if (process.env.LIVED) { // READER 124's recipe: the store's own applier, so the towns live
      const state = { savedSettlements: saves.map((x) => ({ ...x })), activeSaveId: null, settlement: null, systemState: null, editedAt: null, phase: 'canon', eventLog: [] };
      applyWorldPulseResultToState(state, campaign, out, '2026-01-01T00:00:00.000Z'); saves = state.savedSettlements; continue;
    }
    if (out?.worldState) campaign = { ...campaign, worldState: out.worldState };
    if (out?.wizardNews) campaign = { ...campaign, wizardNews: out.wizardNews };
    if (out?.regionalGraph) campaign = { ...campaign, regionalGraph: out.regionalGraph };
    if (Array.isArray(out?.saves) && out.saves.length) saves = out.saves.map((s) => ({ ...s, name: s.settlement?.name || s.name }));
  }
  return { campaign: JSON.parse(JSON.stringify(campaign)), saves: JSON.parse(JSON.stringify(saves)) };
}

function storeWith(campaign, saves, town, saveId) {
  const base = { ...storeFor(town, fn), campaigns: [campaign], savedSettlements: saves, activeSaveId: saveId, activeCampaignId: campaign.id, selectedCampaignId: campaign.id, phase: 'canon', timelapseTick: null, auth: { tier: 'premium', user: { id: 'u' } }, worldState: campaign.worldState, creditBalance: 0 };
  return new Proxy(base, { get: (t, k) => (k in t ? t[k] : (typeof k === 'string' && /^(set|apply|dismiss|mark|resolve|record|canonize|append|clear|toggle|open|close|select|request|run|start|stop|undo|focus|queue|pin|unpin|update|load|fetch|refresh|ack|advance|propose|reject|accept|retry|cancel)/.test(k) ? fn() : undefined)) });
}

async function surface(name, el) {
  try { const r = render(el); await new Promise((res) => setTimeout(res, 0)); const lines = linesOf(r.container); cleanup(); return lines; } catch (e) { cleanup(); return [`[ERROR ${String(e?.message || e).slice(0, 160)}]`]; }
}

async function ownerLines(town) {
  try {
    const a = render(createElement(OutputContainer, { settlement: town }));
    const groupTabs = () => [...a.container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
    const subTabs = () => [...a.container.querySelectorAll('[aria-label="Dossier tabs"] [role="tab"]')];
    await waitFor(() => { if (!groupTabs().length) throw new Error('no groups'); });
    const acc = new Set();
    for (let g = 0; g < groupTabs().length; g++) { fireEvent.click(groupTabs()[g]); await waitFor(() => { if (!subTabs().length) throw new Error('x'); });
      for (let i = 0; i < subTabs().length; i++) { const tab = subTabs()[i]; const id = (tab.id || '').replace(/^sf-tab-/, ''); fireEvent.click(tab);
        try { await waitFor(() => { const p = a.container.querySelector(`#sf-panel-${id}`); if (!p || (p.textContent || '').length <= 15) throw new Error('e'); }, { timeout: 5000 }); } catch { /* */ }
        const p = a.container.querySelector(`#sf-panel-${id}`); if (p) for (const l of linesOf(p)) acc.add(l); } }
    cleanup(); return [...acc];
  } catch (e) { cleanup(); return [`[ERROR ${String(e?.message || e).slice(0, 160)}]`]; }
}

async function surfaces(campaign, saves, idx) {
  const save = saves[idx];
  const nameById = new Map(saves.map((s) => [String(s.id), s.name || s.settlement?.name]));
  const nameFor = (id) => nameById.get(String(id)) || String(id);
  mocks.store = storeWith(campaign, saves, save.settlement, save.id);
  const out = {};
  out.WizardNewsPanel = await surface('w', createElement(WizardNewsPanel, { campaign }));
  out.ChronicleScrollback = await surface('c', createElement(ChronicleScrollback, { campaign, nameFor }));
  out.AdvanceReport = await surface('a', createElement(AdvanceReport, { campaign, nameFor }));
  out.ChroniclersLetterPanel = await surface('l', createElement(ChroniclersLetterPanel, { campaign }));
  out.WorldPulsePanel = await surface('p', createElement(WorldPulsePanel, { campaign }));
  out.TimelapsePanel = await surface('t', createElement(TimelapsePanel, { campaign, nameFor }));
  out.RealmDashboard = await surface('r', createElement(RealmDashboard, { campaign, canManageCampaigns: true, tier: 'premium', nameById, hasCampaigns: true, onUpgrade: fn(), onSignIn: fn(), onCreateCampaign: fn(), onSelectCampaign: fn() }));
  out.RealmStrip = await surface('s', createElement(RealmStrip, { campaign, settlements: saves }));
  out.RumorsTab = await surface('u', createElement(RumorsTab, { settlement: save.settlement, saveId: save.id }));
  out.OwnerPage = await ownerLines(save.settlement);
  return out;
}

const count = (lines, re) => lines.filter((l) => re.test(l));
export async function run(_plan, outFile) {
  await loadGenerationLawPayloads();
  const { campaign, saves } = buildCampaign(process.env.TREE);
  const leaves = (v, re) => { let n = 0; const w = (x) => { if (typeof x === 'string') { if (re.test(x)) n += 1; } else if (Array.isArray(x)) x.forEach(w); else if (x && typeof x === 'object') Object.values(x).forEach(w); }; w(v); return n; };
  const from = Number(process.env.FROM || 0); const to = Number(process.env.TO || saves.length);
  for (let i = from; i < to; i += 1) {
    const old = saves[i].settlement.name; const re = wordRe(old); const reN = wordRe(NEW);
    const before = await surfaces(campaign, saves, i);
    const renamed = saves.map((s, j) => (j === i ? { ...s, name: NEW, settlement: renameTownInRecord(s.settlement, old, NEW) } : s));
    // AFTER K2-12: the campaign renamed in the same act, as the store's renameSettlementImpl does (process.env.CAMPAIGN_TOO)
    const campaignAfter = process.env.CAMPAIGN_TOO ? renameTownInCampaign(campaign, old, NEW, campaignOtherNames(saves.map((s) => s.settlement), old)) : campaign;
    const after = await surfaces(campaignAfter, renamed, i);
    // (c): the sentences rewritten, every town NAME FIELD left stale (copied back from the campaign as it was)
    const NAME_FIELD = /^(?:settlementName|townName)$|[a-z](?:SettlementName|TownName)$/;
    const restore = (orig, cur, key) => { if (NAME_FIELD.test(key) || key === 'settlementNames') return orig; if (Array.isArray(orig) && Array.isArray(cur)) return cur.map((x, q) => restore(orig[q], x, '')); if (orig && cur && typeof orig === 'object' && typeof cur === 'object') return Object.fromEntries(Object.entries(cur).map(([k2, x]) => [k2, restore(orig[k2], x, k2)])); return cur; };
    const campaignStale = process.env.CAMPAIGN_TOO ? { ...campaignAfter, wizardNews: restore(campaign.wizardNews, campaignAfter.wizardNews, 'wizardNews'), worldState: restore(campaign.worldState, campaignAfter.worldState, 'worldState'), regionalGraph: restore(campaign.regionalGraph, campaignAfter.regionalGraph, 'regionalGraph') } : campaignAfter;
    const stale = process.env.CAMPAIGN_TOO ? await surfaces(campaignStale, renamed, i) : after;
    const campaignLeavesOldAfter = { worldState: leaves(campaignAfter.worldState, re), wizardNews: leaves(campaignAfter.wizardNews, re), regionalGraph: leaves(campaignAfter.regionalGraph, re) };
    const paths = {}; const walkP = (x, path) => { if (typeof x === 'string') { if (re.test(x)) paths[path] = (paths[path] || 0) + 1; } else if (Array.isArray(x)) x.forEach((y) => walkP(y, path + '[]')); else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) walkP(y, path + '.' + (/^osr\d+$|^s_[0-9a-f]+$|^edge\./.test(k) ? '<id>' : k)); };
    walkP(campaign.worldState, 'worldState'); walkP(campaign.wizardNews, 'wizardNews'); walkP(campaign.regionalGraph, 'regionalGraph'); walkP(renamed[i].settlement, 'record');
    const rec = { idx: i, campaignLeavesOldAfter, paths, id: saves[i].id, old, campaignLeavesOld: { worldState: leaves(campaign.worldState, re), wizardNews: leaves(campaign.wizardNews, re), regionalGraph: leaves(campaign.regionalGraph, re) }, recordLeavesOldAfter: leaves(renamed[i].settlement, re), surfaces: {} };
    // THE JOIN PROBE (K2-12 (2)): one more month pulsed over the renamed saves against the same month over the un-renamed ones,
    // the new name put back: anything else that differs is the world joining on the town's NAME.
    if (!process.env.CAMPAIGN_TOO) try {
      const swapBack = (v) => JSON.parse(JSON.stringify(v).split(NEW).join(old));
      const p0 = simulateCampaignWorldPulse({ campaign, saves, interval: 'one_month', commit: true, now: '2026-01-01T00:00:00.000Z' });
      const p1 = simulateCampaignWorldPulse({ campaign, saves: renamed, interval: 'one_month', commit: true, now: '2026-01-01T00:00:00.000Z' });
      const a = JSON.stringify({ w: p0?.worldState, n: p0?.wizardNews, g: p0?.regionalGraph, s: (p0?.saves || []).map((x) => x.settlement) });
      const b = JSON.stringify(swapBack({ w: p1?.worldState, n: p1?.wizardNews, g: p1?.regionalGraph, s: (p1?.saves || []).map((x) => x.settlement) }));
      let firstDiff = -1; for (let q = 0; q < Math.min(a.length, b.length); q += 1) if (a[q] !== b[q]) { firstDiff = q; break; }
      // the same month with the campaign's stored text ALSO renamed (a plain whole-word pass, the probe of the cure's premise)
      const deep = (v) => (typeof v === 'string' ? substituteWholeWord(v, old, NEW) : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k2, x]) => [k2, deep(x)])) : v);
      const c2 = { ...campaign, worldState: deep(campaign.worldState), wizardNews: deep(campaign.wizardNews), regionalGraph: deep(campaign.regionalGraph) };
      const p2 = simulateCampaignWorldPulse({ campaign: c2, saves: renamed, interval: 'one_month', commit: true, now: '2026-01-01T00:00:00.000Z' });
      const b2 = JSON.stringify(swapBack({ w: p2?.worldState, n: p2?.wizardNews, g: p2?.regionalGraph, s: (p2?.saves || []).map((x) => x.settlement) }));
      rec.nextPulseStoresRenamed = { equal: a === b2, lenB: b2.length };
      rec.nextPulse = { equal: a === b, lenA: a.length, lenB: b.length, at: firstDiff >= 0 ? a.slice(Math.max(0, firstDiff - 120), firstDiff + 80) : null, atB: firstDiff >= 0 ? b.slice(Math.max(0, firstDiff - 120), firstDiff + 80) : null };
    } catch (e) { rec.nextPulse = { error: String(e?.message || e).slice(0, 200) }; }
    for (const k of Object.keys(after)) rec.surfaces[k] = { linesBefore: before[k].length, linesStale: stale[k].length, oldStale: count(stale[k], re).length, lines: after[k].length, oldBefore: count(before[k], re).length, oldAfter: count(after[k], re).length, newAfter: count(after[k], reN).length, err: after[k].find((l) => l.startsWith('[ERROR')) || null, ex: count(after[k], re).slice(0, 4).map((l) => l.slice(0, 200)) };
    appendFileSync(outFile, `${JSON.stringify(rec)}\n`);
  }
}
