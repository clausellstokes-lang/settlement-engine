/**
 * @vitest-environment jsdom
 *
 * dossierWordsHold.test.jsx — THE DOSSIER LOOK'S BUILD GUARD (the fifteenth chair's R1, 2026-12-05). The register redesign
 * changes how every dossier tab is laid out and must not change WHAT any tab prints to any audience. For a fixed set of
 * towns this renders every content tab for four page states — the owner's page; the players' page at rest of a row saved
 * WITH its public-prose stamp (`publicProse.js :: withPublicProse` over `publicProseCompose.js :: composePublicProse`, then
 * `toPublicSafe` and the default share veil); the same page of a row saved WITHOUT its stamp (`lib/saves.js`'s
 * failed-compose path); and the gallery's page of an unmarked row (the public projection alone) — with
 * PublicDossierView's props, opens every fold and every pill (each control whose `aria-expanded` is
 * false, clicked until none is left: Section and Collapsible bodies, InfoPill bodies, card drawers), and holds, per
 * (town, tab, audience), the multiset of the characters other than white space that the tab prints in text AND in the
 * attributes a reader is given (title, aria-label, aria-description, alt, placeholder). A re-layout, a re-nesting or a
 * moved paragraph leaves it equal; a word added, removed or changed moves it. The record also lists, per cell, how many
 * controls were opened, so a mount that appears or disappears is named.
 *
 * A word change the redesign is ALLOWED to make (the owner's veto list) is re-taken through the door with the change
 * named in the commit; nothing else moves it.
 *
 * THE DOOR (on purpose, never by hand; from a tree whose only look commit is this guard's own):
 *   DOSSIER_WORDS_RECORD=1 npx vitest run tests/ui/dossierWordsHold.test.jsx
 *
 * RETIRING IT is deleting this file and `dossierWordsHold.base.json`; nothing else reads either.
 */
import React from 'react';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { act } from 'react';
import { beforeAll, describe, expect, test, vi } from 'vitest';
// CURES LOOK 2, unit (29) (the chair's ruling of 04:03 UTC on 2026-12-16): this file needs the War and Faith tabs, so it turns their
// switches on for its own run (src/config/dossierWorldTabs.js ships both off); nothing else of the file changes.
vi.mock('../../src/config/dossierWorldTabs.js', async () => (await import('../helpers/worldTabsSwitch.jsx')).SWITCHES_MODULE);
import { worldTabsHiddenCase } from '../helpers/worldTabsSwitch.jsx';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe, veilPublicPayload } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import OverviewTab from '../../src/components/new/tabs/OverviewTab.jsx';
import CrisisTab from '../../src/components/new/tabs/CrisisTab.jsx';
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

const PINNED = join(dirname(fileURLToPath(import.meta.url)), 'dossierWordsHold.base.json');
const RECORD = process.env.DOSSIER_WORDS_RECORD === '1';
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const PER_SIZE = 3;

/** Each tab as OutputContainer :: renderTab mounts it (read-only: no authoring callbacks). */
const TABS = {
  overview: (s, a) => <OverviewTab settlement={s} narrativeNote={null} {...a} />,
  crisis: (s, a) => (a.publicDossier || a.playerView ? null : <CrisisTab settlement={s} canAuthor={false} />),
  substrate: (s, a) => <SubstrateTab settlement={s} reader={a.publicDossier || a.playerView} />,
  plot_hooks: (s, a) => <PlotHooksTab settlement={s} {...a} />,
  institutions: (s, a) => <InstitutionsTab settlement={s} canAuthor={false} {...a} />,
  services: (s, a) => <ServicesTab services={s.availableServices} settlement={s} narrativeNote={null} {...a} />,
  economics: (s, a) => <EconomicsTab settlement={s} narrativeNote={null} saveId={null} {...a} />,
  resources: (s, a) => <ResourcesTab settlement={s} narrativeNote={null} {...a} />,
  power: (s, a) => <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} {...a} />,
  defense: (s, a) => <DefenseTab settlement={s} narrativeNote={null} {...a} />,
  magic: (s, a) => <MagicTab settlement={s} {...a} />,
  viability: (s, a) => <ViabilityTab settlement={s} narrativeNote={null} {...a} />,
  npcs: (s, a) => <NPCsTab npcs={s.npcs} settlement={s} narrativeNote={null} saveId={null} {...a} />,
  relationships: (s, a) => <RelationshipsTab settlement={s} narrativeNote={null} saveId={null} {...a} />,
  daily_life: (s, a) => <DailyLifeTab settlement={s} aiSettlement={s} {...a} />,
  traditions: (s, a) => <TraditionsTab settlement={s} saveId={null} {...a} />,
  history: (s, a) => <HistoryTab settlement={s} narrativeNote={null} recentEvents={[]} onReroll={null} {...a} />,
  rumors: (s, a) => <RumorsTab settlement={s} saveId={null} {...a} />,
  war: (s, a) => <WarTab settlement={s} saveId={null} {...a} />,
  faith: (s, a) => <FaithTab settlement={s} saveId={null} {...a} />,
};

/** The owner's page and the players' pages (PublicDossierView: readOnly with no save → publicDossier; playerView). */
const AUDIENCES = {
  owner: { props: { publicDossier: false, playerView: false }, voices: 'owner' },
  'players stamped at rest': { props: { publicDossier: true, playerView: true }, voices: 'reader' },
  'players unstamped at rest': { props: { publicDossier: true, playerView: true }, voices: 'reader' },
  'gallery, unmarked': { props: { publicDossier: true, playerView: true }, voices: 'reader' },
};

/** The page states' records (the security reader's recipe: tests/security/houseChosenClausesOnPlayersPage.test.jsx). */
const saved = (s) => withPublicProse(s, composePublicProse(s));
const RECORDS = {
  owner: (s) => s,
  'players stamped at rest': (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, [])),
  'players unstamped at rest': (s) => projectShareVeil(toPublicSafe(s), writeShareVeil({}, [])),
  'gallery, unmarked': (s) => veilPublicPayload({ settlement: toPublicSafe(s, { full: false, memberOverrides: null }) }).settlement,
};
const READER_ATTRS = ['title', 'aria-label', 'aria-description', 'alt', 'placeholder'];

/** Opens every control whose aria-expanded is false, each once, until none is left; returns how many it opened. */
async function openEverything(container) {
  const opened = new Set();
  for (let round = 0; round < 12; round++) {
    // a house's link opens its card by aria-haspopup and carries no aria-expanded (NO FOLDS): opened here as it was
    const closed = [...container.querySelectorAll('[aria-expanded="false"], [aria-haspopup="dialog"][aria-label^="Go to "]')].filter((el) => !opened.has(el));
    if (closed.length === 0) break;
    for (const el of closed) {
      opened.add(el);
      await act(async () => { fireEvent.click(el); });
    }
  }
  for (const d of container.querySelectorAll('details')) d.open = true;
  return opened.size;
}

/** The printed characters other than white space (text and reader attributes), as a sorted multiset; and the word count. */
function printed(container) {
  const attrs = [...container.querySelectorAll('*')].flatMap((el) => READER_ATTRS.map((a) => el.getAttribute(a) || ''));
  const text = `${container.textContent || ''} ${attrs.join(' ')}`;
  const counts = new Map();
  for (const ch of text.replace(/\s+/g, '')) counts.set(ch, (counts.get(ch) || 0) + 1);
  const key = [...counts.entries()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(([c, n]) => `${c}${n}`).join('\u0001');
  return { sha: createHash('sha256').update(key).digest('hex').slice(0, 16), words: (text.match(/\S+/g) || []).length };
}

async function cellsOf(settlement) {
  /** @type {Record<string, [string, number, number]>} */
  const out = {};
  for (const [who, { props, voices }] of Object.entries(AUDIENCES)) {
    const s = RECORDS[who](settlement);
    for (const [tab, mount] of Object.entries(TABS)) {
      const el = mount(s, props);
      if (!el) continue;
      let view;
      await act(async () => {
        view = render(<VoicesAudience value={{ audience: voices, settlement: s, customTraditions: [] }}>{el}</VoicesAudience>);
      });
      const mounts = await openEverything(view.container);
      const { sha, words } = printed(view.container);
      out[`${tab}.${who}`] = [sha, words, mounts];
      cleanup();
    }
  }
  return out;
}

/** @type {Record<string, Record<string, [string, number, number]>>} */
const now = {};
let cells = 0;
beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  await loadVoices();
  for (const size of SIZES) for (let i = 0; i < PER_SIZE; i++) {
    const seed = `look-words-${size}-${i}`;
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size }), null, { seed, customContent: {} });
    now[seed] = await cellsOf(s);
    cells += Object.keys(now[seed]).length;
  }
  if (RECORD) writeFileSync(PINNED, `${JSON.stringify(now, null, 1)}\n`);
}, 1800000);

describe('the dossier look changes the layout of every tab and no word on the owner\'s page, the players\' page stamped at rest, the players\' page unstamped at rest or the gallery\'s unmarked page', () => {
  test('the record exists and covers every town', () => {
    expect(existsSync(PINNED)).toBe(true);
    expect(Object.keys(JSON.parse(readFileSync(PINNED, 'utf8'))).length).toBe(SIZES.length * PER_SIZE);
  });
  test('each (town, tab, audience) prints the characters it printed at the record', () => {
    const pinned = JSON.parse(readFileSync(PINNED, 'utf8'));
    const moved = [];
    for (const [seed, row] of Object.entries(now)) {
      const was = pinned[seed] || {};
      for (const key of new Set([...Object.keys(row), ...Object.keys(was)])) {
        if (was[key]?.[0] !== row[key]?.[0] || was[key]?.[2] !== row[key]?.[2]) {
          moved.push(`${seed} ${key} words ${was[key]?.[1] ?? '-'} -> ${row[key]?.[1] ?? '-'} opened ${was[key]?.[2] ?? '-'} -> ${row[key]?.[2] ?? '-'}`);
        }
      }
    }
    console.log(`DOSSIER WORDS: ${Object.keys(now).length} towns, ${cells} cells, ${moved.length} moved`);
    expect(moved).toEqual([]);
  });
});

// CURES LOOK 2, unit (29): with its two switches off, a settlement's page registers neither the War nor the Faith tab.
test('with the War and Faith switches off, the page registers neither tab (CURES LOOK 2, unit (29))', () => worldTabsHiddenCase());
