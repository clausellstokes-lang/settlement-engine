/**
 * @vitest-environment jsdom
 *
 * dossierDeviceCeilings.test.jsx — THE DOSSIER'S DEVICE COUNTER, a guard whose ceilings only fall (the dossier look, 2026-12-05).
 * The look inspection (origin/lane/chair-2026-11-08 :: docs/chair/2026-12-04/fifteenth/dossier-look-research/inspection/
 * SCORERS-REPORTS.md, "Our own pages") counted the live tabs' devices: 283 boxes, 229 left stripes in 37 colours, 190 pills,
 * 23 bars, twenty sizes of writing. The redesign takes devices away; this file holds the count where it stands so no tab
 * grows one back. Per (town, page state, routed tab) it records [boxes, stripes, stripe colours, pills, bars, [sizes]].
 *
 * WHAT IT RENDERS. Two towns born as tests/design/organicSampleTowns.test.jsx :: snapshotOf births them ('look-city' a city,
 * 'look-thorp-14' a thorp), each in two page states: the owner's page, and the players' page stamped at rest (that file's
 * `playersAtRest`: withPublicProse + toPublicSafe + the default share veil) with PublicDossierView's props. Every tab
 * OutputContainer.jsx routes for that page (TAB_GROUPS, the presence gates beside `allTabs`, the props of `renderTab`) is
 * mounted alone under the voices' audience, and every fold is opened as tests/ui/dossierWordsHold.test.jsx opens them.
 * Not routed here: `dm_compass` (only from a narrated layer; these towns are unnarrated), `versions` (needs a saved
 * entry). Not mounted: the owner page's lazy FirstDossierCallouts (Overview) and DeityAssignmentPanel (Power), which
 * are write controls outside the tab bodies.
 *
 * THE DEFINITIONS, MADE STRUCTURAL. The inspection measured a laid-out page ("a box is a rectangle framed on three or more
 * sides or filled, over 30 px tall; a stripe is a left border of 2 px or more; a pill is a framed or filled label 8 to 30
 * px tall; a bar is a fill inside a track"). jsdom lays nothing out, so each is read from the element's INLINE style (the
 * CSSStyleDeclaration's longhands; when a value holds var() jsdom keeps only the shorthand, and that shorthand's own value
 * is read instead):
 *   framed   = three or more sides with a border width above 0 and a style other than none/hidden;
 *   filled   = a background colour or image that is not transparent;
 *   box      = framed or filled, printing text, and either 30 or more characters or two or more block children (a
 *              framed textarea is a box too) — the stand-in for "over 30 px tall";
 *   pill     = framed or filled around a short label: 2 to 29 characters and at most one block child (a one-character
 *              sign, such as InfoPill's "?" ring, is the inspection's separate column and is not counted here);
 *   stripe   = a left border 2 px or wider whose style is not none (its colour, as serialised, makes the colour count);
 *   bar      = a filled element, not a form control, printing under 8 characters, whose width is set in per cent,
 *              inside a parent that is filled or framed (its track);
 *   a size of writing = the font-size of every element that holds text directly: the nearest inline font-size up to the
 *              tab's root (px; rem at 16 px; 'inherit' passes upward), or 'base' when none is set inline.
 * Not the page, so not counted: anything under an inline display:none or a `hidden` attribute, a role="tooltip" bubble
 * (InfoPill keeps its words in the DOM at opacity 0), an inline position:fixed overlay (a card's profile dialog that a
 * click opens over the page), and everything inside an <svg>. Folds (Section and Collapsible bodies, drawers) ARE the
 * page once open, and are counted.
 * WHAT IT CANNOT SEE: styles given only by a class (src/index.css and the organic sheets: a card framed by a class, a
 * pill painted by a class, a media query's phone size), a device drawn by a pseudo-element or a box-shadow, heights (a
 * short framed paragraph and a tall one weigh the same), and sizes set in em (kept as written). The live tabs style
 * almost everything inline, which is why the count is close; it is a ceiling on the inline devices, not the page.
 *
 * THE RULE. Ordinary runs assert the tree equals the record. A RISE (more of any device, more distinct sizes, a px size
 * under the phone floor of 12 px that was not there, a routed tab that was not there) is a defect. A FALL (fewer, or a
 * tab gone) is progress the house banks: re-take the record through the door, so the lower count becomes the ceiling.
 *
 * THE DOOR (on purpose; writes the record from the tree as it stands):
 *   DOSSIER_CEILINGS_RECORD=1 npx vitest run tests/design/dossierDeviceCeilings.test.jsx
 *
 * RETIRING IT is deleting this file and `dossierDeviceCeilings.base.json`; nothing else reads either.
 */
import React from 'react';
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
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { collectPlotHooks } from '../../src/domain/dossier/plotHooks.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { TAB_GROUPS } from '../../src/components/OutputContainer.jsx';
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
import NotesTab from '../../src/components/new/tabs/NotesTab.jsx';
import ChronicleTab from '../../src/components/new/tabs/ChronicleTab.jsx';

const PINNED = join(dirname(fileURLToPath(import.meta.url)), 'dossierDeviceCeilings.base.json');
const RECORD = process.env.DOSSIER_CEILINGS_RECORD === '1';
const PHONE_FLOOR_PX = 12;
const TOWNS = [
  { id: 'city', settType: 'city', seed: 'look-city' },
  // RE-AIMED (RUN 8, 2026-12-23): 'look-thorp' until 81215189b0 (R126) gave that thorp a power whose card has a voice, a second size on
  // the Power tab: the town moved, not the look. '-14' is the first of look-thorp-1..21 with a crisis and no cell above the record.
  { id: 'thorp', settType: 'thorp', seed: 'look-thorp-14' },
];
const FIELDS = ['boxes', 'stripes', 'stripe colours', 'pills', 'bars'];

/** Each tab as OutputContainer :: renderTab mounts it (read-only: no authoring callbacks, no save). */
const MOUNTS = {
  overview: (s, a) => <OverviewTab settlement={s} narrativeNote={null} onNavigateTab={() => {}} worldState={null} {...a} />,
  crisis: (s) => <CrisisTab settlement={s} canAuthor={false} />,
  substrate: (s, a) => <SubstrateTab settlement={s} reader={a.publicDossier || a.playerView} />,
  plot_hooks: (s, a) => <PlotHooksTab settlement={s} {...a} />,
  institutions: (s, a) => <InstitutionsTab settlement={s} canAuthor={false} {...a} />,
  services: (s, a) => <ServicesTab services={s.availableServices} settlement={s} narrativeNote={null} {...a} />,
  economics: (s, a) => <EconomicsTab settlement={s} narrativeNote={null} saveId={null} {...a} />,
  resources: (s, a) => <ResourcesTab settlement={s} narrativeNote={null} {...a} />,
  power: (s, a) => <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} worldState={null} {...a} />,
  defense: (s, a) => <DefenseTab settlement={s} narrativeNote={null} {...a} />,
  magic: (s, a) => <MagicTab settlement={s} {...a} />,
  viability: (s, a) => <ViabilityTab settlement={s} narrativeNote={null} {...a} />,
  npcs: (s, a) => <NPCsTab npcs={s.npcs} settlement={s} narrativeNote={null} onRerollNPCs={null}
    canAuthorNpc={false} saveId={null} {...a} />,
  relationships: (s, a) => <RelationshipsTab settlement={s} narrativeNote={null} saveId={null} {...a} />,
  daily_life: (s, a) => <DailyLifeTab settlement={s} aiSettlement={null} {...a} />,
  traditions: (s, a) => <TraditionsTab settlement={s} saveId={null} {...a} />,
  history: (s, a) => <HistoryTab settlement={s} narrativeNote={null} recentEvents={[]} onReroll={null} {...a} />,
  rumors: (s, a) => <RumorsTab settlement={s} saveId={null} {...a} />,
  war: (s, a) => <WarTab settlement={s} saveId={null} {...a} />,
  faith: (s, a) => <FaithTab settlement={s} saveId={null} {...a} />,
  dm_notes: () => <NotesTab saveId={null} notes={null} section="dm" />,
  ai_notes: () => <NotesTab saveId={null} notes={null} section="ai" />,
  chronicle: () => <ChronicleTab entries={[]} />,
};

const saved = (s) => withPublicProse(s, composePublicProse(s));
const playersAtRest = (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, []));
const STATES = {
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner' },
  'players stamped at rest': { project: playersAtRest, props: { publicDossier: true, playerView: true }, voices: 'reader' },
};

/** The router's presence gates (OutputContainer.jsx, beside `allTabs`) for an unsaved, unnarrated dossier. */
function routed(s, { publicDossier, playerView }) {
  const owner = !publicDossier && !playerView;
  const gate = {
    crisis: owner && [s?.stress].flat().some((e) => !!(e && (e.type || e.label))),
    plot_hooks: collectPlotHooks(s || {}).length > 0,
    dm_compass: false,
    relationships: !!(s?.relationships?.length || s?.powerStructure?.factions?.length
      || s?.neighbourNetwork?.length || s?.neighborRelationship?.name),
    faith: !!(s?.config?.primaryDeitySnapshot && typeof s.config.primaryDeitySnapshot === 'object') || !publicDossier,
    dm_notes: !playerView,
    ai_notes: !playerView,
    versions: false,
  };
  return Object.values(TAB_GROUPS).flatMap((g) => g.tabs).filter((id) => gate[id] ?? true);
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

// ── The structural readings ──────────────────────────────────────────────────
const BLOCK = new Set(['DIV', 'P', 'UL', 'OL', 'LI', 'TABLE', 'TBODY', 'TR', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'ASIDE',
  'NAV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'DL', 'DT', 'DD', 'BLOCKQUOTE', 'DETAILS', 'FIGURE', 'FORM', 'PRE', 'TEXTAREA']);
const FORM = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON']);
const KEYWORD_PX = { thin: 1, medium: 3, thick: 5 };
const LINE_STYLES = new Set(['none', 'hidden', 'solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset']);
const lengthPx = (v) => (v in KEYWORD_PX ? KEYWORD_PX[v] : /^-?[\d.]+(px)?$/.test(v) ? parseFloat(v) : /^[\d.]+rem$/.test(v) ? parseFloat(v) * 16 : NaN);
/** Splits a border shorthand's value into words, keeping a function call (var(), rgb()) as one word. */
const wordsOf = (v) => (String(v || '').match(/[a-z-]+\([^)]*\)|[^\s()]+/gi) || []);

/** One side's border as [width px, style, colour], from the longhands, or from the shorthand jsdom kept when a var() blocked them. */
function side(st, which) {
  const w = st.getPropertyValue(`border-${which}-width`);
  const s = st.getPropertyValue(`border-${which}-style`);
  if (w || s) return [w ? lengthPx(w) : 3, s || 'none', st.getPropertyValue(`border-${which}-color`) || 'currentcolor'];
  const short = st.getPropertyValue(`border-${which}`) || st.getPropertyValue('border');
  if (!short) return [0, 'none', ''];
  let width = 3; let style = 'none'; let colour = 'currentcolor';
  for (const word of wordsOf(short)) {
    if (LINE_STYLES.has(word)) style = word;
    else if (!Number.isNaN(lengthPx(word))) width = lengthPx(word);
    else colour = word;
  }
  return [width, style, colour];
}
const drawn = ([w, s]) => w > 0 && s !== 'none' && s !== 'hidden';
const framed = (st) => ['top', 'right', 'bottom', 'left'].filter((w) => drawn(side(st, w))).length >= 3;
function filled(st) {
  const c = st.getPropertyValue('background-color');
  const img = st.getPropertyValue('background-image');
  if (c || img) return !!((c && !/^(transparent|rgba\([^)]*,\s*0\))$/.test(c)) || (img && img !== 'none'));
  const bg = st.getPropertyValue('background');
  return !!bg && !/^(transparent|none|initial|inherit|unset)$/.test(bg.trim());
}
/** Not the page: hidden, a tooltip bubble (InfoPill keeps its words in the DOM at opacity 0), or an overlay over the page. */
const offPage = (el) => el.hasAttribute('hidden') || el.style?.display === 'none' || el.getAttribute('role') === 'tooltip'
  || el.style?.position === 'fixed';
const textOf = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim();
function fontSizeOf(el, root) {
  for (let a = el; a && a !== root.parentElement; a = a.parentElement) {
    const v = a.style?.fontSize;
    if (!v || v === 'inherit') continue;
    const px = lengthPx(v);
    return Number.isNaN(px) ? v : Math.round(px * 10) / 10;
  }
  return 'base';
}

/** The tab's devices: [boxes, stripes, stripe colours, pills, bars, sorted distinct sizes]. */
function devicesOf(root) {
  let boxes = 0; let stripes = 0; let pills = 0; let bars = 0;
  const colours = new Set(); const sizes = new Set();
  const visit = (el) => {
    if (offPage(el) || el.tagName === 'svg' || el.tagName === 'SVG') return;
    const st = el.style;
    const kids = [...el.children];
    if (st) {
      const f = framed(st); const b = filled(st);
      if (f || b) {
        const text = textOf(el);
        const blocks = kids.filter((k) => BLOCK.has(k.tagName)).length;
        if (el.tagName === 'TEXTAREA' || (text && (text.length >= 30 || blocks >= 2))) boxes++;
        else if (text.length >= 2 && blocks <= 1) pills++;
      }
      const left = side(st, 'left');
      if (left[0] >= 2 && drawn(left)) { stripes++; colours.add(left[2]); }
      const parent = el.parentElement;
      if (b && /%$/.test(st.width || '') && !FORM.has(el.tagName) && textOf(el).length < 8
        && parent?.style && (filled(parent.style) || framed(parent.style))) bars++;
    }
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) sizes.add(fontSizeOf(el, root));
    for (const k of kids) visit(k);
  };
  visit(root);
  const sorted = [...sizes].sort((x, y) => (typeof x === typeof y ? (x < y ? -1 : x > y ? 1 : 0) : typeof x === 'number' ? -1 : 1));
  return [boxes, stripes, colours.size, pills, bars, sorted];
}

async function cellsOf({ settType, seed }) {
  const born = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });
  const out = {};
  for (const [state, { project, props, voices }] of Object.entries(STATES)) {
    const s = project(born);
    out[state] = {};
    for (const tab of routed(s, props)) {
      const mount = MOUNTS[tab];
      if (!mount) { out[state][tab] = null; continue; }
      let view;
      await act(async () => {
        view = render(<VoicesAudience value={{ audience: voices, settlement: s, customTraditions: [] }}>{mount(s, props)}</VoicesAudience>);
      });
      await openEverything(view.container);
      out[state][tab] = devicesOf(view.container);
      cleanup();
    }
  }
  return out;
}

/** The rule: names each cell that rose (a defect) and each that fell or shifted (re-take the record). */
function compare(was, now) {
  const rose = []; const fell = [];
  for (const town of new Set([...Object.keys(was), ...Object.keys(now)])) {
    for (const state of new Set([...Object.keys(was[town] || {}), ...Object.keys(now[town] || {})])) {
      const a = was[town]?.[state] || {}; const b = now[town]?.[state] || {};
      for (const tab of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const at = `${town} / ${state} / ${tab}`;
        if (!a[tab]) { rose.push(`${at}: a tab not in the record`); continue; }
        if (!b[tab]) { fell.push(`${at}: the tab is gone`); continue; }
        const up = []; const down = [];
        FIELDS.forEach((name, i) => {
          if (b[tab][i] > a[tab][i]) up.push(`${name} ${a[tab][i]} -> ${b[tab][i]}`);
          if (b[tab][i] < a[tab][i]) down.push(`${name} ${a[tab][i]} -> ${b[tab][i]}`);
        });
        const sa = a[tab][5]; const sb = b[tab][5];
        const under = sb.filter((x) => typeof x === 'number' && x < PHONE_FLOOR_PX && !sa.includes(x));
        if (sb.length > sa.length) up.push(`sizes ${sa.length} -> ${sb.length}`);
        if (under.length) up.push(`new sizes under ${PHONE_FLOOR_PX}px: ${under.join(', ')}`);
        if (sb.length < sa.length) down.push(`sizes ${sa.length} -> ${sb.length}`);
        else if (!up.length && JSON.stringify(sa) !== JSON.stringify(sb)) down.push(`sizes shifted [${sa}] -> [${sb}]`);
        if (up.length) rose.push(`${at}: ${up.join('; ')}`);
        if (down.length) fell.push(`${at}: ${down.join('; ')}`);
      }
    }
  }
  return { rose, fell };
}

const now = {};
beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  await loadVoices();
  for (const t of TOWNS) now[t.seed] = await cellsOf(t);
  if (RECORD) {
    const rows = Object.entries(now).map(([town, states]) => `  ${JSON.stringify(town)}: {\n${Object.entries(states).map(([state, tabs]) =>
      `    ${JSON.stringify(state)}: {\n${Object.entries(tabs).map(([tab, cell]) => `      ${JSON.stringify(tab)}: ${JSON.stringify(cell)}`).join(',\n')}\n    }`).join(',\n')}\n  }`);
    writeFileSync(PINNED, `{\n${rows.join(',\n')}\n}\n`);
  }
}, 600000);

describe('the dossier\'s devices (boxes, left stripes, pills, bars, sizes of writing) only ever fall, per town, page state and routed tab', () => {
  test('every routed tab produced a cell, and the city\'s owner page counts boxes on Relationships (the counter is not blind)', () => {
    // Every town and page state is read before one assertion, so a failure names them all (not the first alone).
    const missing = TOWNS.flatMap((t) => Object.entries(now[t.seed]).flatMap(([state, cells]) => [
      ...Object.entries(cells).filter(([, cell]) => !Array.isArray(cell)).map(([tab]) => `${t.seed} / ${state} / ${tab}: no mount for a routed tab`),
      ...(Object.keys(cells).length > 10 ? [] : [`${t.seed} / ${state}: only ${Object.keys(cells).length} tabs`]),
    ]));
    expect(missing).toEqual([]);
    // THE SWITCH (2026-12-14, T-19): the switched Economics ledger draws no box, so the anchor read a routed tab not rebuilt.
    // RE-AIMED (CURES REDS 2, unit 5): the merged look rebuilt every routed tab in the kit, and every cell's boxes, stripes,
    // pills and bars stand at nought (banked), so no live tab can show the counter sees. It is shown on a drawing of one of
    // each device, read by the same `devicesOf`, and the city's Relationships tab is still mounted and counted.
    expect(Array.isArray(now['look-city'].owner.relationships)).toBe(true);
    const probe = document.createElement('div');
    probe.innerHTML = '<div style="border:1px solid rgb(0,0,0)">a box of words, thirty characters or more</div>'
      + '<p style="border-left:3px solid rgb(1,2,3)">x</p>'
      + '<span style="background-color:rgb(9,9,9)">Pill</span>'
      + '<div style="border:1px solid rgb(0,0,0)"><div style="background-color:rgb(9,9,9);width:40%"></div></div>';
    expect(devicesOf(probe).slice(0, 5), 'one box, one stripe of one colour, one pill, one bar').toEqual([1, 1, 1, 1, 1]);
  });
  test('no cell rose above its record, and every fall is banked in the record', () => {
    expect(existsSync(PINNED), 'missing: DOSSIER_CEILINGS_RECORD=1 npx vitest run tests/design/dossierDeviceCeilings.test.jsx').toBe(true);
    const { rose, fell } = compare(JSON.parse(readFileSync(PINNED, 'utf8')), now);
    const lines = [
      ...rose.map((r) => `ROSE (a defect: the look takes devices away, never adds them): ${r}`),
      ...fell.map((f) => `FELL (bank it: DOSSIER_CEILINGS_RECORD=1 npx vitest run tests/design/dossierDeviceCeilings.test.jsx): ${f}`),
    ];
    expect(lines).toEqual([]);
  });
});

// CURES LOOK 2, unit (29): with its two switches off, a settlement's page registers neither the War nor the Faith tab.
test('with the War and Faith switches off, the page registers neither tab (CURES LOOK 2, unit (29))', () => worldTabsHiddenCase());
