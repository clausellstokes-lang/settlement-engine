/** @vitest-environment jsdom */
/**
 * READER 128 DELTA (2026-12-02): THE STORED-RECORD RENDER (the chair's 128-S10 class). Exactly rd.measure.jsx but for the
 * BIRTH: each town is the STORED record another tree wrote (RD_STORED/t/<corpus>-<seed>.json.gz, field `town`: born by THAT
 * tree's code and stamped with its public prose, as a save holds it), opened and rendered here by THIS tree's code, never
 * re-born and never re-stamped; the store's systemState derived here from it (as a load derives it).
 * (The header below is rd.measure.jsx's, READER 128's.)
 * READER 128 (2026-12-01): the reader's own corpus measure. A READER: it changes nothing in the tree it runs in.
 * Built on PAGE-TRUTH 2's pt.measure.jsx (its mocks, its birth, its walk) with three changes, so a moved LEAF can be named:
 *   1. every printed line is KEPT (per view, in order, with multiplicity; accordion-only lines appended once), with the
 *      chrome outside the panels, for the owner's page, the session screen and the players' page;
 *   2. the stamped town and the players' record are stored whole, per town, gzipped (`t/<corpus>-<seed>.json.gz`);
 *   3. the builder's own hashes are ALSO computed (born, town, and pageOf over walkCensus's de-duplicated lines), so this
 *      run can be checked against the builder's stored runs town by town.
 * Run by rd-run.sh only (RD_OUT, RD_SHARD, RD_PLAN).
 */
import { afterEach, test, vi } from 'vitest';
import { cleanup, render, fireEvent, waitFor } from '@testing-library/react';
import { appendFileSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { storeFor } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { linesWithHeading } from './walk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {}, unlisted: null }));
vi.mock('../../../../../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../../../../../src/lib/supabase.js', () => {
  const builder = () => {
    const b = {};
    for (const m of ['select', 'eq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'update']) b[m] = () => b;
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    supabase: {
      from: () => builder(),
      rpc: (name) => Promise.resolve(
        name === 'get_gallery_dossier' ? { data: [], error: null }
          : name === 'get_unlisted_dossier' ? { data: mocks.unlisted, error: null }
            : { data: null, error: null }),
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
    isConfigured: true,
  };
});
vi.mock('../../../../../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../../../../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../../../../../src/components/OutputContainer.jsx';
import SessionMode from '../../../../../../src/components/session/SessionMode.jsx';
import PartyLinkView from '../../../../../../src/components/PartyLinkView.jsx';
import { fetchPublicDossier } from '../../../../../../src/lib/gallery.js';
import { deriveCausalState } from '../../../../../../src/domain/causalState.js';
import { deriveSystemState } from '../../../../../../src/domain/state/deriveSystemState.js';
import { gunzipSync } from 'node:zlib';
const STORED = String(process.env.RD_STORED);
const storedOf = (row) => JSON.parse(gunzipSync(readFileSync(`${STORED}/t/${row.corpus}-${row.seed}.json.gz`)).toString('utf8')).town;

const OUT = String(process.env.RD_OUT); const SHARD = String(process.env.RD_SHARD);
const FILE = `${OUT}/rd.${SHARD}.jsonl`;
const TDIR = `${OUT}/t`;
mkdirSync(TDIR, { recursive: true });
const PLAN = JSON.parse(readFileSync(String(process.env.RD_PLAN), 'utf8'));
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });

const sha = (v) => createHash('sha256').update(typeof v === 'string' ? v : JSON.stringify(v)).digest('hex').slice(0, 16);
const SLUG = 'u'.repeat(42);
const playerStore = (town) => ({ ...storeFor(town, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null });
async function linked(town) {
  mocks.unlisted = { id: 'save-1', name: town.name, tier: town.tier, slug: SLUG, unlisted: true, author_name: '', dossier: town, gallery_share_dm: false, gallery_member_overrides: null, is_owner: false };
  const d = await fetchPublicDossier(SLUG);
  if (!d) throw new Error('fetchPublicDossier returned nothing');
  return d;
}
const GRADED = ['social_trust', 'criminal_opportunity', 'law_order', 'faction_power'];
function grades(rec) {
  const m = deriveCausalState(rec); const out = {};
  for (const k of GRADED) {
    const v = m.variables[k];
    out[k] = { s: v.score, b: v.band, c: v.contributors.map((x) => `${x.source}:${x.delta}`) };
  }
  return out;
}
const until = async (pred, timeout = 10000) => waitFor(() => { if (!pred()) throw new Error('not yet'); }, { timeout });

/**
 * Every group, sub-tab and disclosure (the builder's walkCensus), returning BOTH: `full` (every line of the all-open
 * snapshot, in order, with multiplicity, then the lines only an accordion prints, each once) and `dedup` (walkCensus's
 * own per-tab de-duplicated list, for the builder's hash).
 */
async function walkFull(container) {
  const groupTabs = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
  const subTabs = () => [...container.querySelectorAll('[aria-label="Dossier tabs"] [role="tab"]')];
  await until(() => groupTabs().length > 0);
  const chrome = [];
  {
    const clone = container.cloneNode(true);
    for (const p of clone.querySelectorAll('[id^="sf-panel-"]')) p.remove();
    for (const [l] of linesWithHeading(clone)) chrome.push(l);
  }
  const full = {}; const dedup = {};
  for (let g = 0; g < groupTabs().length; g++) {
    const groupName = (groupTabs()[g].textContent || '').trim();
    fireEvent.click(groupTabs()[g]);
    await until(() => subTabs().length > 0);
    for (let i = 0; i < subTabs().length; i++) {
      const tab = subTabs()[i]; const tabName = (tab.textContent || '').trim(); const id = (tab.id || '').replace(/^sf-tab-/, '');
      fireEvent.click(tab);
      try { await until(() => { const p = container.querySelector(`#sf-panel-${id}`); return !!p && (p.textContent || '').length > 15; }); } catch { /* an empty panel is read as it is */ }
      const panel = container.querySelector(`#sf-panel-${id}`);
      const name = `${groupName}/${tabName}`;
      if (!panel) { full[name] = []; dedup[name] = []; continue; }
      const seen = new Set(); const acc = [];
      const disclosures = () => [...panel.querySelectorAll('[aria-expanded]')].filter((e) => !e.hasAttribute('aria-haspopup'));
      for (let pass = 0; pass < 4; pass++) {
        const closed = disclosures().filter((e) => e.getAttribute('aria-expanded') === 'false');
        if (!closed.length) break;
        for (const e of closed) fireEvent.click(e);
      }
      const open = linesWithHeading(panel).map(([l]) => l);
      for (const l of open) if (!seen.has(l)) { seen.add(l); acc.push(l); }
      const extra = [];
      const n = disclosures().length;
      for (let k = 0; k < n; k++) {
        const e = disclosures()[k];
        if (!e || e.getAttribute('aria-expanded') !== 'false') continue;
        fireEvent.click(e);
        if (e.getAttribute('aria-expanded') === 'true') {
          for (const [l] of linesWithHeading(panel)) if (!seen.has(l)) { seen.add(l); acc.push(l); extra.push(l); }
        }
      }
      full[name] = [...open, ...extra.map((l) => `[acc] ${l}`)];
      dedup[name] = acc;
    }
  }
  return { chrome, full, dedup };
}
/** The builder's pageOf hash, over the de-duplicated views (so a run can be compared with PAGE-TRUTH 2's). */
function builderHash(views) {
  const all = [];
  for (const [v, lines] of Object.entries(views)) for (const l of lines) all.push(`${v}\t${l}`);
  return sha(all.join('\n'));
}
function dealingOf(born) {
  return (Array.isArray(born.npcs) ? born.npcs : []).map((n) => (typeof n?.presentation?.behaviour === 'string' ? n.presentation.behaviour : null));
}

afterEach(cleanup);
let warmed = false;
test('warm-up (discarded)', async () => {
  const town = storedOf(PLAN[0]); const born = town;
  mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
  const { container } = render(<OutputContainer settlement={town} />);
  await walkFull(container);
  warmed = true;
}, 900000);

for (const row of PLAN) {
  test(`${row.corpus}:${row.seed}`, async () => {
    if (!warmed) throw new Error('warm-up failed');
    const tfile = `${TDIR}/${row.corpus}-${row.seed}.json.gz`;
    if (existsSync(tfile)) return;
    const t0 = Date.now();
    const town = storedOf(row); const born = town;
    const rec = { corpus: row.corpus, seed: row.seed, size: row.size, born: sha(born), town: sha(town), dealing: dealingOf(born) };
    mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
    let r = render(<OutputContainer settlement={town} />);
    const owner = await walkFull(r.container);
    cleanup();
    mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
    r = render(<SessionMode settlement={town} onClose={vi.fn()} />);
    await new Promise((res) => setTimeout(res, 20));
    const session = linesWithHeading(r.container).map(([l]) => l);
    cleanup();
    const d = await linked(town);
    const g = { owner: grades(town), players: grades(d.settlement) };
    mocks.store = playerStore(town);
    r = render(<PartyLinkView dossier={d} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />);
    const player = await walkFull(r.container);
    cleanup();
    const summary = {
      ...rec, playersRec: sha(d.settlement), grades: g,
      bOwner: builderHash(owner.dedup), bSession: sha(session.map((l) => `session\t${l}`).join('\n')), bPlayer: builderHash(player.dedup),
      hOwner: sha({ c: owner.chrome, f: owner.full }), hSession: sha(session), hPlayer: sha({ c: player.chrome, f: player.full }),
      ms: Date.now() - t0,
    };
    writeFileSync(tfile, gzipSync(JSON.stringify({ summary, town, playersRec: d.settlement, owner: { chrome: owner.chrome, full: owner.full }, session, player: { chrome: player.chrome, full: player.full } })));
    appendFileSync(FILE, `${JSON.stringify(summary)}\n`);
  }, 900000);
}
