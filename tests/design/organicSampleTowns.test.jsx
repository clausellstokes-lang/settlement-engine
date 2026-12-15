/**
 * @vitest-environment jsdom
 *
 * organicSampleTowns.test.jsx — THE SAMPLE BENCH'S REAL TOWNS (DOSSIER-LOOK bench prep, the fifteenth chair's D3,
 * 2026-12-05). The taste-veto samples (src/components/organic/samples/) typeset authored fiction, frozen so their byte
 * goldens never drift. The compositions the owner has not yet seen (the dossier's frame and tabs, Economics as the Systems
 * ledger, History as the World annals, the Notes) are to be shown on REAL generated towns: a rich one and a thin one, so the
 * empty section is seen as honestly as the full one. This file is their snapshot tool and their guard.
 *
 * THE TOOL (on purpose only; it writes the frozen fixtures from the tree as it stands):
 *   LOOK_SAMPLE_TOWNS=1 npx vitest run tests/design/organicSampleTowns.test.jsx
 * It generates each town, keeps only the record fields those compositions read, and renders each live tab for the owner's
 * page and the players' page (stamped, at rest) with every fold opened, keeping the PRINTED text runs in reading order (each
 * with whether it sits in a heading, in bold, in italic), so a sample typesets the words the page prints, not new ones.
 *
 * Overview, Institutions, People and the Chronicle (the samples seat's extension, 2026-12-05) are kept as an OUTLINE of the
 * owner's page as well: the same runs nested under the elements that carry a test id, an anchor id or a heading's tag, each
 * marked with the left stripe's colour and a bar's filled width where the live page draws one, so a composition can find
 * one entry's words without re-deriving them from the record. Only the owner's page of these four is kept.
 *
 * THE GUARD (every run): each fixture exists, names its town and base, holds its fields and stays under its size bound.
 * The fixtures are frozen: a generator change does not move them, and nothing here compares them with a fresh birth.
 */
import React from 'react';
import { existsSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { act } from 'react';
import { beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { TAB_GROUPS } from '../../src/components/OutputContainer.jsx';
import EconomicsTab from '../../src/components/new/tabs/EconomicsTab.jsx';
import HistoryTab from '../../src/components/new/tabs/HistoryTab.jsx';
import NotesTab from '../../src/components/new/tabs/NotesTab.jsx';
import OverviewTab from '../../src/components/new/tabs/OverviewTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import NPCsTab from '../../src/components/new/tabs/NPCsTab.jsx';
import ChronicleTab from '../../src/components/new/tabs/ChronicleTab.jsx';

const RECORD = process.env.LOOK_SAMPLE_TOWNS === '1';
const ROOT = process.cwd();
const DIR = resolve(ROOT, 'src', 'components', 'organic', 'samples', 'towns');
const MAX_BYTES = 400_000;
const TOWNS = [
  { id: 'city', settType: 'city', seed: 'look-city' },
  { id: 'thorp', settType: 'thorp', seed: 'look-thorp' },
];

/** The record fields the four compositions read; everything else is dropped. */
function trimmed(s) {
  const e = s.economicState || {};
  const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o && o[k] !== undefined).map((k) => [k, o[k]]));
  return {
    name: s.name, tier: s.tier, population: s.population,
    config: pick(s.config || {}, ['tradeRouteAccess', 'monsterThreat', 'culture', 'magicExists', 'settlementAge']),
    stress: [s.stress].flat().filter(Boolean).map((x) => pick(x, ['type', 'label'])),
    economicState: pick(e, ['tier', 'prosperity', 'prosperityStanding', 'situationDesc', 'incomeSources', 'primaryExports',
      'primaryImports', 'transit', 'isEntrepot', 'localProduction', 'necessityImports', 'tradeAccess', 'foodSecurity',
      'activeChains', 'institutionalServices', 'economicComplexity']),
    history: s.history ?? null,
  };
}

const saved = (s) => withPublicProse(s, composePublicProse(s));
const playersAtRest = (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, []));

async function openEverything(container) {
  const opened = new Set();
  for (let round = 0; round < 12; round++) {
    const closed = [...container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
    if (closed.length === 0) break;
    for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
  }
  for (const d of container.querySelectorAll('details')) d.open = true;
}

/** The printed text runs in reading order: [text, flags] where flags holds h (heading), b (bold), i (italic). */
function runsOf(container) {
  const out = [];
  const walker = container.ownerDocument.createTreeWalker(container, 4);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = (n.nodeValue || '').replace(/\s+/g, ' ').trim();
    if (!text) continue;
    let flags = '';
    const el = n.parentElement;
    if (el?.closest('[aria-expanded], h1, h2, h3, h4, h5, h6, summary')) flags += 'h';
    for (let a = el; a && a !== container; a = a.parentElement) {
      const w = a.style?.fontWeight; if (w && Number(w) >= 700 && !flags.includes('b')) flags += 'b';
      if ((a.style?.fontStyle === 'italic' || a.tagName === 'EM' || a.tagName === 'I') && !flags.includes('i')) flags += 'i';
      if (a.tagName === 'STRONG' || a.tagName === 'B') { if (!flags.includes('b')) flags += 'b'; }
    }
    out.push(flags ? [text, flags] : [text]);
  }
  return out;
}

async function printed(rec, el, voices, shape = runsOf) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>{el}</VoicesAudience>); });
  await openEverything(view.container);
  const runs = shape(view.container);
  cleanup();
  return runs;
}

/**
 * The imports the live Economics tab marks by colour alone (EconomicsTab.jsx: a terrain-critical import is drawn in
 * #7a0a0a on #fdf0f0, a settlement necessity in #8b1a1a on #fdf4f4, keyed "Terrain cannot produce" / "Settlement
 * necessity"): the frozen runs keep words, not colours, so the marks are kept beside them (F1, the chair's L2).
 */
function importMarksOf(container) {
  const out = { terrain: [], necessity: [] };
  for (const el of container.querySelectorAll('span')) {
    const c = el.style?.color; const bg = el.style?.backgroundColor;
    if (c === 'rgb(122, 10, 10)' && bg === 'rgb(253, 240, 240)') out.terrain.push(el.textContent.trim());
    else if (c === 'rgb(139, 26, 26)' && bg === 'rgb(253, 244, 244)') out.necessity.push(el.textContent.trim());
  }
  return out;
}

const KEPT_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SECTION', 'BUTTON', 'SUMMARY', 'P', 'LI']);

/**
 * The runs as an outline: an element is kept as a node when it carries a test id, an anchor id or one of KEPT_TAGS; every
 * other element is flattened into its parent. A node is { k: its test id, '#' + its id, or its tag }, with `bl` (the left
 * stripe's colour) and `w` (a width set in per cent: a bar's fill) where the live page sets them, and `c` (its children:
 * nodes and [text, flags] runs, in reading order).
 */
function treeOf(container) {
  const runs = new Map(runsOf(container).map((r, i) => [i, r]));
  let next = 0;
  const visit = (el) => {
    const out = [];
    for (const n of el.childNodes) {
      if (n.nodeType === 3) {
        if ((n.nodeValue || '').replace(/\s+/g, ' ').trim()) out.push(runs.get(next++));
        continue;
      }
      if (n.nodeType !== 1) continue;
      const kids = visit(n);
      const tid = n.getAttribute('data-testid');
      const keep = tid || n.id || KEPT_TAGS.has(n.tagName);
      const style = n.getAttribute('style') || '';
      const stripe = parseFloat(n.style?.borderLeftWidth || '0') >= 2 && n.style.borderLeftStyle !== 'none' ? n.style.borderLeftColor : null;
      const width = style.match(/(?:^|;)\s*width:\s*([\d.]+)%/);
      if (!keep && !stripe && !width) { out.push(...kids); continue; }
      if (!kids.length && !width) continue;
      const node = { k: tid || (n.id ? `#${n.id}` : n.tagName.toLowerCase()) };
      if (stripe) node.bl = stripe;
      if (width) node.w = Number(width[1]);
      node.c = kids;
      out.push(node);
    }
    return out;
  };
  return visit(container);
}

/** The tab labels as the dossier's router spells them (OutputContainer.jsx :: TABS), read from the source. */
function tabLabels() {
  const src = readFileSync(resolve(ROOT, 'src', 'components', 'OutputContainer.jsx'), 'utf8');
  return Object.fromEntries([...src.matchAll(/\{ id: '([a-z_]+)',\s*label: '([^']+)'/g)].map((m) => [m[1], m[2]]));
}

async function snapshotOf({ id, settType, seed }) {
  const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });
  const players = playersAtRest(s);
  const owner = { publicDossier: false, playerView: false };
  const reader = { publicDossier: true, playerView: true };
  return {
    id, seed, settType, takenAt: 'e32398b0 + the look guards; Overview, Institutions, People and the Chronicle at fd7d67a3', record: trimmed(s),
    frame: { groups: TAB_GROUPS, labels: tabLabels() },
    printed: {
      economics: {
        owner: await printed(s, <EconomicsTab settlement={s} narrativeNote={null} saveId={null} {...owner} />, 'owner'),
        players: await printed(players, <EconomicsTab settlement={players} narrativeNote={null} saveId={null} {...reader} />, 'reader'),
        importMarks: {
          owner: await printed(s, <EconomicsTab settlement={s} narrativeNote={null} saveId={null} {...owner} />, 'owner', importMarksOf),
          players: await printed(players, <EconomicsTab settlement={players} narrativeNote={null} saveId={null} {...reader} />, 'reader', importMarksOf),
        },
      },
      history: {
        owner: await printed(s, <HistoryTab settlement={s} narrativeNote={null} recentEvents={[]} onReroll={null} {...owner} />, 'owner'),
        players: await printed(players, <HistoryTab settlement={players} narrativeNote={null} recentEvents={[]} onReroll={null} {...reader} />, 'reader'),
      },
      notes: {
        dm: await printed(s, <NotesTab saveId={null} notes={null} section="dm" />, 'owner'),
        ai: await printed(s, <NotesTab saveId={null} notes={null} section="ai" />, 'owner'),
        chronicle: await printed(s, <ChronicleTab entries={[]} />, 'owner'),
      },
      overview: {
        ownerTree: await printed(s, <OverviewTab settlement={s} narrativeNote={null} onNavigateTab={() => {}} worldState={null} {...owner} />, 'owner', treeOf),
      },
      institutions: {
        ownerTree: await printed(s, <InstitutionsTab settlement={s} canAuthor={false} {...owner} />, 'owner', treeOf),
      },
      people: {
        ownerTree: await printed(s, <NPCsTab npcs={s.npcs} settlement={s} narrativeNote={null} onRerollNPCs={null} pinnedIds={[]}
          onTogglePin={() => {}} canAuthorNpc={false} saveId={null} {...owner} />, 'owner', treeOf),
      },
    },
  };
}

const fileOf = (id) => join(DIR, `${id}.town.json`);

beforeAll(async () => {
  if (!RECORD) return;
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  await loadVoices();
  mkdirSync(DIR, { recursive: true });
  for (const t of TOWNS) {
    const snap = await snapshotOf(t);
    writeFileSync(fileOf(t.id), `${JSON.stringify({ _doc: 'FROZEN sample town: written by tests/design/organicSampleTowns.test.jsx (LOOK_SAMPLE_TOWNS=1), never by hand.', ...snap })}\n`);
  }
}, 600000);

describe('the sample bench holds two real towns, frozen, for the compositions the owner has not seen', () => {
  for (const t of TOWNS) {
    test(`the ${t.id} fixture exists, names its town and stays under its size bound`, () => {
      const file = fileOf(t.id);
      expect(existsSync(file), `missing: run LOOK_SAMPLE_TOWNS=1 npx vitest run tests/design/organicSampleTowns.test.jsx`).toBe(true);
      expect(statSync(file).size).toBeLessThan(MAX_BYTES);
      const body = readFileSync(file, 'utf8');
      const snap = JSON.parse(body);
      expect(snap.seed).toBe(t.seed);
      for (const key of ['record', 'frame', 'printed']) expect(snap[key], key).toBeTruthy();
      for (const key of ['economics', 'history', 'notes', 'overview', 'institutions', 'people']) expect(snap.printed[key], key).toBeTruthy();
      expect(dirname(file)).toBe(DIR);
    });
  }
});
