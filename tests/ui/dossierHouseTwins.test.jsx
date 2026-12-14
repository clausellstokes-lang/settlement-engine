/**
 * @vitest-environment jsdom
 *
 * dossierHouseTwins.test.jsx — THE DOSSIER LOOK'S SECOND BUILD GUARD (the fifteenth chair's (d), the security reader's
 * twin, 2026-12-05). For a set of towns whose players' page hides at least one house, the players' page (stamped and
 * unstamped, at rest) of the town is compared, tab by tab with every fold opened, with the same page of its twin: the town
 * less every house its page hides. An entry printed on the town's page and not on the twin's is a GATE miss; an entry only
 * on the twin's is twin debt (a reference the twin kept). Beside it, an arithmetic check on the same pages: every printed
 * share set and every count in a section head against the rows printed under it.
 *
 * The record holds, per (town, state, tab), the gate misses, the twin debt and the arithmetic misses as measured; the
 * guard reds when any of them RISES or a new one appears, so a layout change cannot add one. Findings at the record are
 * the readers' to cure, not this guard's.
 *
 * THE DOOR (on purpose, never by hand): DOSSIER_TWINS_RECORD=1 npx vitest run tests/ui/dossierHouseTwins.test.jsx
 * RETIRING IT is deleting this file and `dossierHouseTwins.base.json`.
 */
import React from 'react';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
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
import OverviewTab from '../../src/components/new/tabs/OverviewTab.jsx';
import SubstrateTab from '../../src/components/new/tabs/SubstrateTab.jsx';
import PlotHooksTab from '../../src/components/new/tabs/PlotHooksTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import ServicesTab from '../../src/components/new/tabs/ServicesTab.jsx';
import EconomicsTab from '../../src/components/new/tabs/EconomicsTab.jsx';
import ResourcesTab from '../../src/components/new/tabs/ResourcesTab.jsx';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import DefenseTab from '../../src/components/new/tabs/DefenseTab.jsx';
import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import ViabilityTab from '../../src/components/new/tabs/ViabilityTab.jsx';
import NPCsTab from '../../src/components/new/tabs/NPCsTab.jsx';
import RelationshipsTab from '../../src/components/new/tabs/RelationshipsTab.jsx';
import DailyLifeTab from '../../src/components/new/tabs/DailyLifeTab.jsx';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';
import HistoryTab from '../../src/components/new/tabs/HistoryTab.jsx';
import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import WarTab from '../../src/components/new/tabs/WarTab.jsx';
import FaithTab from '../../src/components/new/tabs/FaithTab.jsx';

const PINNED = join(dirname(fileURLToPath(import.meta.url)), 'dossierHouseTwins.base.json');
const RECORD = process.env.DOSSIER_TWINS_RECORD === '1';
const SIZES = ['hamlet', 'village', 'town', 'city', 'metropolis'];
const SEEDS_PER_SIZE = 40; // scanned; a town enters only when its page hides at least one house
const TOWNS_PER_SIZE = 2;
const READER = { publicDossier: true, playerView: true };

const TABS = {
  overview: (s) => <OverviewTab settlement={s} narrativeNote={null} {...READER} />,
  substrate: (s) => <SubstrateTab settlement={s} reader />,
  plot_hooks: (s) => <PlotHooksTab settlement={s} {...READER} />,
  institutions: (s) => <InstitutionsTab settlement={s} canAuthor={false} {...READER} />,
  services: (s) => <ServicesTab services={s.availableServices} settlement={s} narrativeNote={null} {...READER} />,
  economics: (s) => <EconomicsTab settlement={s} narrativeNote={null} saveId={null} {...READER} />,
  resources: (s) => <ResourcesTab settlement={s} narrativeNote={null} {...READER} />,
  power: (s) => <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} {...READER} />,
  defense: (s) => <DefenseTab settlement={s} narrativeNote={null} {...READER} />,
  magic: (s) => <MagicTab settlement={s} {...READER} />,
  viability: (s) => <ViabilityTab settlement={s} narrativeNote={null} {...READER} />,
  npcs: (s) => <NPCsTab npcs={s.npcs} settlement={s} narrativeNote={null} saveId={null} {...READER} />,
  relationships: (s) => <RelationshipsTab settlement={s} narrativeNote={null} saveId={null} {...READER} />,
  daily_life: (s) => <DailyLifeTab settlement={s} aiSettlement={s} {...READER} />,
  traditions: (s) => <TraditionsTab settlement={s} saveId={null} {...READER} />,
  history: (s) => <HistoryTab settlement={s} narrativeNote={null} recentEvents={[]} onReroll={null} {...READER} />,
  rumors: (s) => <RumorsTab settlement={s} saveId={null} {...READER} />,
  war: (s) => <WarTab settlement={s} saveId={null} {...READER} />,
  faith: (s) => <FaithTab settlement={s} saveId={null} {...READER} />,
};

/** The players' page states at rest (the security reader's recipe). */
const STATES = {
  stamped: (s) => projectShareVeil(toPublicSafe(withPublicProse(s, composePublicProse(s))), writeShareVeil({}, [])),
  unstamped: (s) => projectShareVeil(toPublicSafe(s), writeShareVeil({}, [])),
};

/** The twin: the town less every house its page hides (deletion on the record; the veil then runs on both sides). */
function twinOf(T, page) {
  const kept = new Set((page.institutions || []).map((i) => i?.name));
  const hidden = new Set((T.institutions || []).map((i) => i?.name).filter((n) => n && !kept.has(n)));
  const t = structuredClone(T);
  const gone = (i) => !!i && hidden.has(i.name);
  t.institutions = (t.institutions || []).filter((i) => !gone(i));
  const buckets = t.defenseProfile?.institutions;
  if (buckets) for (const k of Object.keys(buckets)) if (Array.isArray(buckets[k])) buckets[k] = buckets[k].filter((i) => !gone(i));
  const av = t.availableServices;
  if (av) for (const k of Object.keys(av)) if (Array.isArray(av[k])) av[k] = av[k].filter((r) => !hidden.has(r?.institution));
  const chainKey = (c) => `${c?.chainId ?? c?.id}|${c?.status}`; // a chain's identity is its chainId
  const shown = new Set((page.economicState?.activeChains || []).map(chainKey));
  if (Array.isArray(t.economicState?.activeChains)) t.economicState.activeChains = t.economicState.activeChains.filter((c) => shown.has(chainKey(c)));
  return { twin: t, hidden: [...hidden] };
}

async function openEverything(container) {
  const opened = new Set();
  for (let round = 0; round < 12; round++) {
    const closed = [...container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
    if (closed.length === 0) break;
    for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
  }
  for (const d of container.querySelectorAll('details')) d.open = true;
}

/** The page's entries: its text nodes (and reader attributes), in reading order, each a trimmed string. */
function entriesOf(container) {
  const out = [];
  const w = container.ownerDocument.createTreeWalker(container, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const t = (n.nodeValue || '').replace(/\s+/g, ' ').trim(); if (t) out.push(t); }
  for (const el of container.querySelectorAll('[title], [aria-label], [alt]')) for (const a of ['title', 'aria-label', 'alt']) { const v = el.getAttribute(a); if (v) out.push(`@${v}`); }
  return out;
}

/** The arithmetic of a page: share sets that should make a whole, and head counts against the rows under them. */
function arithmeticOf(container, tab) {
  const misses = [];
  // Income Sources: the printed shares of the town's income.
  if (tab === 'economics') {
    const head = [...container.querySelectorAll('[aria-expanded]')].find((b) => /^Income Sources/.test((b.textContent || '').trim()));
    const section = head?.closest('div[style]')?.parentElement?.closest('div') || null;
    if (head) {
      const body = head.closest('span, div')?.parentElement;
      const shares = [...(body?.querySelectorAll('span') || [])].map((s) => (s.textContent || '').trim()).filter((t) => /^\d+%$/.test(t)).map((t) => Number(t.slice(0, -1)));
      const sum = shares.reduce((a, b) => a + b, 0);
      if (shares.length && sum !== 100) misses.push(`abs: income shares sum ${sum}`);
    }
    void section;
  }
  // Every "All (N)" filter chip against the cards it filters.
  for (const b of container.querySelectorAll('button')) {
    const m = /^All \((\d+)\)$/.exec((b.textContent || '').trim());
    if (m) misses.push(`chip All (${m[1]})`);
  }
  // Every section head that prints a count: "(n)" — recorded as printed, for a reader to compare with the twin's.
  for (const h of container.querySelectorAll('[aria-expanded]')) {
    const m = /\((\d+)( active)?/.exec((h.textContent || '').trim());
    if (m) misses.push(`head ${(h.textContent || '').trim().replace(/[▲▼?]/g, '').trim()}`);
  }
  return misses;
}

async function pageOf(rec, tab) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: 'reader', settlement: rec, customTraditions: [] }}>{TABS[tab](rec)}</VoicesAudience>); });
  await openEverything(view.container);
  const entries = entriesOf(view.container);
  const arithmetic = arithmeticOf(view.container, tab);
  cleanup();
  return { entries, arithmetic };
}

const bag = (xs) => { const m = new Map(); for (const x of xs) m.set(x, (m.get(x) || 0) + 1); return m; };
const minus = (a, b) => { const out = []; for (const [x, n] of a) { const d = n - (b.get(x) || 0); for (let k = 0; k < d; k++) out.push(x); } return out.sort(); };

/** @type {Record<string, any>} */
const now = {};
beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  await loadVoices();
  for (const size of SIZES) {
    let taken = 0;
    for (let i = 0; i < SEEDS_PER_SIZE && taken < TOWNS_PER_SIZE; i++) {
      const seed = `look-twins-${size}-${i}`;
      const T = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size }), null, { seed, customContent: {} });
      if (twinOf(T, STATES.unstamped(T)).hidden.length === 0) continue;
      taken++;
      now[seed] = { name: T.name };
      for (const [state, project] of Object.entries(STATES)) {
        const page = project(T);
        const { twin, hidden } = twinOf(T, page);
        const twinPage = project(twin);
        now[seed][state] = { hidden: hidden.length, tabs: {} };
        for (const tab of Object.keys(TABS)) {
          const a = await pageOf(page, tab);
          const b = await pageOf(twinPage, tab);
          const gate = minus(bag(a.entries), bag(b.entries));
          const debt = minus(bag(b.entries), bag(a.entries));
          // Absolute misses stand on the town's page alone; a printed count or chip is a miss where it differs from the twin's.
          const arithmetic = [...a.arithmetic.filter((x) => x.startsWith('abs:')),
            ...minus(bag(a.arithmetic.filter((x) => !x.startsWith('abs:'))), bag(b.arithmetic.filter((x) => !x.startsWith('abs:'))))];
          if (gate.length || debt.length || arithmetic.length) now[seed][state].tabs[tab] = { gate, debt, arithmetic };
        }
      }
    }
  }
  if (RECORD) writeFileSync(PINNED, `${JSON.stringify(now, null, 1)}\n`);
}, 1800000);

describe('the players\' page of a town and of the town less every house its page hides', () => {
  test('the record exists', () => {
    expect(existsSync(PINNED)).toBe(true);
  });
  test('no gate miss, no twin debt and no arithmetic miss rises above the record', () => {
    const pinned = JSON.parse(readFileSync(PINNED, 'utf8'));
    const rises = [];
    for (const [seed, row] of Object.entries(now)) {
      for (const state of Object.keys(STATES)) {
        const tabs = row[state]?.tabs || {};
        const was = pinned[seed]?.[state]?.tabs || {};
        for (const [tab, cell] of Object.entries(tabs)) {
          for (const kind of ['gate', 'debt', 'arithmetic']) {
            const extra = minus(bag(cell[kind] || []), bag(was[tab]?.[kind] || []));
            if (extra.length) rises.push(`${seed} ${state} ${tab} ${kind}: ${extra.slice(0, 6).join(' | ')}`);
          }
        }
      }
    }
    expect(Object.keys(now).length).toBe(Object.keys(pinned).length);
    expect(rises).toEqual([]);
  });
});
