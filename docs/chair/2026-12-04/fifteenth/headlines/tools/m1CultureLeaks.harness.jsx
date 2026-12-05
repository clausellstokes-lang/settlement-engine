/** @vitest-environment jsdom */
// M1 CULTURE LEAKS (HEADLINES, 2026-12-05): the owner's page, the players' page (each walked whole) and the PDF's state prose,
// per town, judged by m1Words.mjs; each hit written with its line. Run as tools/README.md says (copy beside m1Words.mjs into
// tests/components/; M1_CULTURES=<list> PER=<n> FROM=<i> OUTDIR=<dir> SHARD=<name>).
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { writeFileSync } from 'node:fs';
import { storeFor, walkDossier } from './pageCensusWalk.shared.mjs';
import { printLinesOf } from './cultureTrueGrid.shared.mjs';
const mocks = vi.hoisted(() => ({ store: {}, unlisted: null }));
vi.mock('../../src/store/index.js', () => { const useStore = (selector) => selector(mocks.store); useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store; return { useStore }; });
vi.mock('../../src/lib/supabase.js', () => {
  const builder = () => { const b = {}; for (const m of ['select', 'eq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'update']) b[m] = () => b; b.then = (resolve) => resolve({ data: [], error: null, count: 0 }); return b; };
  return { supabase: { from: () => builder(), rpc: (name) => Promise.resolve(name === 'get_unlisted_dossier' ? { data: mocks.unlisted, error: null } : { data: name === 'get_gallery_dossier' ? [] : null, error: null }), auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } }, isConfigured: true };
});
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import OutputContainer from '../../src/components/OutputContainer.jsx';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { generateSettlementPipeline, carryLockedRosterThroughGenerate } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { createCustomContentSlice } from '../../src/store/customContentSlice.js';
import { loadSettlementContentRuntimeOptions } from '../../src/store/settlementContentRuntime.js';
import { activateLatentPantheon } from '../../src/domain/worldPulse/latentPantheon.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { resolveSettlementCulture } from '../../src/domain/resolveCulture.js';
import { printedQuotesOf } from '../../src/domain/voices/voicePlan.js';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { StateProse } from '../../src/pdf/primitives/StateProse.jsx';
import { CLASSES } from './m1Words.mjs';
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: () => {}, removeListener: () => {} })), {});
afterEach(cleanup);
const SLUG = 'u'.repeat(42);
const CULTURES = (process.env.M1_CULTURES || 'germanic,latin,celtic,arabic,norse,slavic,east_asian,mesoamerican,south_asian,steppe,greek').split(',');
const PER = Number(process.env.PER || 1); const FROM = Number(process.env.FROM || 0);
async function born(pre, seed) {
  let st; const slice = createCustomContentSlice(() => {}, () => st);
  st = { ...slice, activeCampaignId: null, campaigns: [], config: pre, configExplicitFields: {} };
  const config = birthConfig({ _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true, ...pre });
  const contentRuntime = await loadSettlementContentRuntimeOptions(st);
  let b = generateSettlementPipeline(config, null, { seed, ...contentRuntime });
  b = carryLockedRosterThroughGenerate(null, b, null).settlement;
  try { b = activateLatentPantheon(b); } catch { /* as the reader */ }
  return withPublicProse(b, composePublicProse(b));
}
const leaves = (obj, at = '', out = [], seen = new Set()) => { if (obj == null) return out; if (typeof obj === 'string') { out.push([at, obj]); return out; } if (typeof obj !== 'object' || seen.has(obj)) return out; seen.add(obj); if (Array.isArray(obj)) { for (const v of obj) leaves(v, `${at}[]`, out, seen); return out; } for (const [k, v] of Object.entries(obj)) leaves(v, at ? `${at}.${k}` : k, out, seen); return out; };
const out = [];
test('warm-up', async () => {
  await loadGenerationLawPayloads();
  const town = await born({ ...DEFAULT_CONFIG, culture: 'germanic' }, 'm1-warm');
  mocks.unlisted = { id: 'save-0', name: town.name, tier: town.tier, slug: SLUG, unlisted: true, author_name: '', dossier: town, gallery_share_dm: false, gallery_member_overrides: null, is_owner: false };
  const d = await fetchPublicDossier(SLUG);
  mocks.store = { ...storeFor(town, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null };
  const { container } = render(<PartyLinkView dossier={d} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />);
  await walkDossier(container, { fireEvent, waitFor, expect }).catch(() => null);
}, 300000);
for (const culture of CULTURES) for (let i = FROM; i < FROM + PER; i++) {
  test(`${culture}-${i}`, async () => {
    const seed = `m1-${culture}-${i}`;
    const row = { seed, dial: culture };
    try {
      const town = await born({ ...DEFAULT_CONFIG, culture }, seed);
      row.culture = resolveSettlementCulture(town); row.tier = town.tier; row.name = town.name;
      row.stored = leaves(town).filter(([p]) => !/^config\b/.test(p)).map(([p, t]) => [p, t]);
      const exp = expect;
      mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(town) };
      let r = render(<OutputContainer settlement={town} />);
      const owner = await walkDossier(r.container, { fireEvent, waitFor, expect: exp });
      owner.voices = Object.values(printedQuotesOf(town)).flatMap((q) => [q.text, q.role ? `${q.name}, ${q.role}` : q.name]);
      cleanup();
      mocks.unlisted = { id: 'save-1', name: town.name, tier: town.tier, slug: SLUG, unlisted: true, author_name: '', dossier: town, gallery_share_dm: false, gallery_member_overrides: null, is_owner: false };
      const d = await fetchPublicDossier(SLUG);
      mocks.store = { ...storeFor(town, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null };
      r = render(<PartyLinkView dossier={d} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />);
      const players = await walkDossier(r.container, { fireEvent, waitFor, expect: exp });
      cleanup();
      const s = printRecordOf(normalizeSettlement(town), { audience: 'owner' });
      const vm = buildViewModel({ settlement: s, aiSettlement: null, aiDailyLife: null, narrativeMode: false, systemState: null, eventLog: [], phase: 'draft', campaign: null, dmView: true });
      const pdf = { ...printLinesOf(buildPrintProse(normalizeSettlement(town), { faithUnlocked: true }), StateProse), vm: leaves(vm).map(([p, t]) => `${p}\u0001${t}`) };
      const stored = row.stored; delete row.stored;
      const storedLower = stored.map(([p, t]) => [p, t.toLowerCase()]);
      const hits = []; const seenLine = new Set();
      const surfaces = { owner, players, pdf };
      for (const [surface, views] of Object.entries(surfaces)) for (const [view, lines] of Object.entries(views)) for (const raw of lines) {
        const [vmPath, line] = raw.includes('\u0001') ? raw.split('\u0001') : [null, raw];
        for (const [cls, def] of Object.entries(CLASSES)) {
          const re = def.foreignTo(row.culture); if (!re) continue;
          const m = re.exec(line); if (!m) continue;
          // WHERE IT IS WRITTEN: stored where the word with >= 12 characters of its context stands in a string of the stored town
          const lc = line.toLowerCase(); const w = m[0].toLowerCase(); const at = m.index;
          const L = lc.slice(Math.max(0, at - 12), at + w.length); const Rr = lc.slice(at, at + w.length + 12);
          const wins = [L.length >= w.length + 12 ? L : null, Rr.length >= w.length + 12 ? Rr : null].filter(Boolean);
          const src = wins.length ? storedLower.find(([, t]) => wins.some((x) => t.includes(x))) : storedLower.find(([, t]) => t === lc || (t.includes(lc) && lc.length >= 4));
          const key = `${surface}|${cls}|${line}`; if (seenLine.has(key)) continue; seenLine.add(key);
          hits.push({ surface, view: vmPath ? `vm:${vmPath}` : view, cls, word: m[0], where2: src ? 'stored' : 'print', storedPath2: src ? src[0] : null, line: line.slice(0, 260) });
        }
      }
      row.hits = hits;
    } catch (e) { row.error = String(e?.stack || e).slice(0, 500); }
    out.push(row);
    writeFileSync(`${process.env.OUTDIR}/${process.env.SHARD || 'm1'}.json`, JSON.stringify(out));
  }, 600000);
}
