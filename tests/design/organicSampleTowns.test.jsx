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

async function printed(rec, el, voices) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>{el}</VoicesAudience>); });
  await openEverything(view.container);
  const runs = runsOf(view.container);
  cleanup();
  return runs;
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
    id, seed, settType, takenAt: 'e32398b0 + the look guards', record: trimmed(s),
    frame: { groups: TAB_GROUPS, labels: tabLabels() },
    printed: {
      economics: {
        owner: await printed(s, <EconomicsTab settlement={s} narrativeNote={null} saveId={null} {...owner} />, 'owner'),
        players: await printed(players, <EconomicsTab settlement={players} narrativeNote={null} saveId={null} {...reader} />, 'reader'),
      },
      history: {
        owner: await printed(s, <HistoryTab settlement={s} narrativeNote={null} recentEvents={[]} onReroll={null} {...owner} />, 'owner'),
        players: await printed(players, <HistoryTab settlement={players} narrativeNote={null} recentEvents={[]} onReroll={null} {...reader} />, 'reader'),
      },
      notes: {
        dm: await printed(s, <NotesTab saveId={null} notes={null} section="dm" />, 'owner'),
        ai: await printed(s, <NotesTab saveId={null} notes={null} section="ai" />, 'owner'),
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
      for (const key of ['economics', 'history', 'notes']) expect(snap.printed[key], key).toBeTruthy();
      expect(dirname(file)).toBe(DIR);
    });
  }
});
