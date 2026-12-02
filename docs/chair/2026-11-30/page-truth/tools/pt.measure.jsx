/** @vitest-environment jsdom */
/**
 * PAGE-TRUTH 128 (2026-11-30): the per-unit measure. For each C or V plan row (SAMENESS-MEASURE's corpora, born as that
 * seat births them: birth.shared.mjs :: bornAsSameness, the COLD-READ PILOT's copy), one jsonl line a town:
 *   - births: sha256 of the born record and of the stamped town;
 *   - the OWNER's page (the census walk, every group, sub-tab and disclosure), the SESSION screen and the PLAYERS' page
 *     (the product's own party-link read, default veil): a sha256 of each page's lines, and the lines that match the
 *     lane's probes (the party-placing words; the Foundations rows);
 *   - the grades on both records (social trust, criminal opportunity, law & order), with the trust contributors;
 *   - the "How they deal" lines of the born roster, so a within-town repeat is counted on the record.
 * A READER: it changes nothing in the tree. Run by pt-run.sh only (PT_OUT, PT_SHARD, PT_PLAN, PT_PARTS).
 */
import { afterEach, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { appendFileSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { storeFor } from '../../../../../tests/components/pageCensusWalk.shared.mjs';
import { walkCensus, linesWithHeading } from './walk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {}, unlisted: null }));
vi.mock('../../../../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../../../../src/lib/supabase.js', () => {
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
// PAGE-TRUTH 3 (128-S10): the PDF's text, read from the document the real exporter renders (the renderer's `pdf` captured).
const pdfCapture = vi.hoisted(() => ({ els: [] }));
vi.mock('@react-pdf/renderer', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, pdf: (element) => { pdfCapture.els.push(element); return { toBlob: async () => new Blob(['%PDF-'], { type: 'application/pdf' }) }; } };
});
vi.mock('../../../../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../../../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../../../../src/components/OutputContainer.jsx';
import SessionMode from '../../../../../src/components/session/SessionMode.jsx';
import PartyLinkView from '../../../../../src/components/PartyLinkView.jsx';
import { fetchPublicDossier } from '../../../../../src/lib/gallery.js';
import { deriveCausalState } from '../../../../../src/domain/causalState.js';
import { deriveSystemState } from '../../../../../src/domain/state/deriveSystemState.js';
import { bornAsSameness } from './birth.shared.mjs';
import { generateSettlementPDF } from '../../../../../src/utils/generateSettlementPDF.js';
import { SettlementPDF } from '../../../../../src/pdf/SettlementPDF.jsx';
import { composeSettlementQuickGuide } from '../../../../../src/domain/summary/settlementQuickGuide.js';

// PAGE-TRUTH 3 (128-S10, THE STORED-RECORD RENDER): PT_SAVE=<dir> writes each town's born and stamped record as born by
// THIS tree's code; PT_STORED=<dir> opens those stored records (JSON) instead of birthing; PT_LINES=<dir> writes every
// printed line of every surface (owner's page, session, players' page, the PDF's text, the quick guide) per town.
const SAVE = process.env.PT_SAVE || null; const STORED = process.env.PT_STORED || null; const LINES = process.env.PT_LINES || null;
for (const d of [SAVE, LINES]) if (d) mkdirSync(d, { recursive: true });
const recFile = (dir, row, ext) => `${dir}/${row.corpus}-${row.seed}.${ext}.json.gz`;
async function recordOf(row) {
  if (STORED) return JSON.parse(gunzipSync(readFileSync(recFile(STORED, row, 'rec'))).toString('utf8'));
  const { born, town } = await bornAsSameness(row);
  if (SAVE) writeFileSync(recFile(SAVE, row, 'rec'), gzipSync(JSON.stringify({ born, town })));
  return SAVE ? JSON.parse(JSON.stringify({ born, town })) : { born, town };
}
/** The text leaves of a react-pdf element tree, its hook-free function components executed. */
function pdfText(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) pdfText(n, out); return out; }
  if (typeof node === 'object') {
    if (typeof node.type === 'function') return pdfText(node.type(node.props), out);
    return pdfText(node.props?.children, out);
  }
  return out;
}
globalThis.URL.createObjectURL = () => 'blob:pdf'; globalThis.URL.revokeObjectURL = () => {};

const OUT = String(process.env.PT_OUT); const SHARD = String(process.env.PT_SHARD);
const PARTS = new Set(String(process.env.PT_PARTS || 'birth,owner,session,player').split(','));
const FILE = `${OUT}/pt.${SHARD}.jsonl`;
const PLAN = JSON.parse(readFileSync(String(process.env.PT_PLAN), 'utf8'));
const done = new Set(existsSync(FILE) ? readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map((l) => { try { const j = JSON.parse(l); return `${j.corpus}:${j.seed}`; } catch { return ''; } }) : []);
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });

const sha = (v) => createHash('sha256').update(typeof v === 'string' ? v : JSON.stringify(v)).digest('hex').slice(0, 16);
/** The probes: the party-placing words (the pilot's PARTY_RE widened by "a party could", "a clever party") and the Foundations rows. */
const PARTY_RE = /\b(the players|your party|the party|the PCs?|player characters?|adventurers like you|a (?:clever )?party (?:could|may)|you and your (?:companions|party|friends|group)|your (?:group|companions))\b/i;
const CAPTION = /^What the players (see|test) first/;
const FOUNDATION_RE = /^(Social trust|Criminal opportunity|Law & order|Strength of the powers)/;
// PAGE-TRUTH 3 (2026-12-01): PT_PROBE, a phrase whose printed lines are counted on each page (`probe`); off when unset.
const PROBE = process.env.PT_PROBE ? new RegExp(process.env.PT_PROBE, 'i') : null;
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
    out[k] = { s: v.score, b: v.band, ...(k === 'social_trust' ? { c: v.contributors.map((x) => `${x.source}:${x.delta}`) } : {}) };
  }
  return out;
}
/** Every printed line of a walked page, in order, view-prefixed, for one hash; and the probe hits. */
function pageOf(views) {
  const all = []; const party = []; const found = []; let probe = 0;
  for (const [v, lines] of Object.entries(views)) {
    for (const l of lines) {
      all.push(`${v}\t${l}`);
      if (PARTY_RE.test(l) && !CAPTION.test(l)) party.push(`${v}\t${l}`);
      if (FOUNDATION_RE.test(l)) found.push(`${v}\t${l}`);
      if (PROBE && PROBE.test(l)) probe++;
    }
  }
  return { h: sha(all.join('\n')), n: all.length, party, found, ...(PROBE ? { probe } : {}), ...(LINES ? { all } : {}) };
}
function dealingOf(born) {
  return (Array.isArray(born.npcs) ? born.npcs : []).map((n) => (typeof n?.presentation?.behaviour === "string" ? n.presentation.behaviour : null));
}

afterEach(cleanup);
let warmed = false;
test('warm-up (discarded)', async () => {
  const { born, town } = await bornAsSameness(PLAN[0]);
  if (PARTS.has('owner')) {
    mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
    const { container } = render(<OutputContainer settlement={town} />);
    await walkCensus(container);
  }
  warmed = true;
}, 900000);

for (const row of PLAN) {
  test(`${row.corpus}:${row.seed}`, async () => {
    if (!warmed) throw new Error('warm-up failed');
    if (done.has(`${row.corpus}:${row.seed}`)) return;
    const t0 = Date.now();
    const { born, town } = await recordOf(row);
    const line = { corpus: row.corpus, seed: row.seed, size: row.size, born: sha(born), town: sha(town), dealing: dealingOf(born), stress: [born.stress].flat().filter(Boolean).map((e) => e?.type ?? null) };
    if (PARTS.has('owner')) {
      mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
      const { container } = render(<OutputContainer settlement={town} />);
      line.owner = pageOf(await walkCensus(container));
      cleanup();
    }
    if (PARTS.has('session')) {
      mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
      const { container } = render(<SessionMode settlement={town} onClose={vi.fn()} />);
      await new Promise((r) => setTimeout(r, 20));
      line.session = pageOf({ session: linesWithHeading(container).map(([l]) => l) });
      cleanup();
    }
    if (PARTS.has('player')) {
      const d = await linked(town);
      line.grades = { owner: grades(town), players: grades(d.settlement) };
      mocks.store = playerStore(town);
      const { container } = render(<PartyLinkView dossier={d} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />);
      line.player = pageOf(await walkCensus(container));
      cleanup();
    }
    if (PARTS.has('pdf')) {
      pdfCapture.els.length = 0;
      await generateSettlementPDF(town, { phase: 'canon' });
      const el = pdfCapture.els[0];
      line.pdf = pageOf({ pdf: el ? pdfText(SettlementPDF(el.props)).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean) : ['(no document)'] });
    }
    if (PARTS.has('guide')) {
      const g = composeSettlementQuickGuide(town);
      const leaves = []; const walkG = (v) => { if (typeof v === 'string') leaves.push(v); else if (Array.isArray(v)) v.forEach(walkG); else if (v && typeof v === 'object') Object.values(v).forEach(walkG); }; walkG(g);
      line.guide = pageOf({ guide: leaves });
    }
    if (LINES) {
      const all = {}; for (const k of ['owner', 'session', 'player', 'pdf', 'guide']) if (line[k]) { all[k] = line[k].all; delete line[k].all; }
      writeFileSync(recFile(LINES, row, 'lines'), gzipSync(JSON.stringify(all)));
    }
    line.ms = Date.now() - t0;
    appendFileSync(FILE, `${JSON.stringify(line)}\n`);
  }, 900000);
}
