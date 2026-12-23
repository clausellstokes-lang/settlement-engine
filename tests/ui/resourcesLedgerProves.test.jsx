/**
 * @vitest-environment jsdom
 *
 * resourcesLedgerProves.test.jsx: THE REBUILT RESOURCES TAB'S OWN GUARD (LOOK LEDGER 1, 2026-12-11), on Economics' pattern
 * (tests/ui/economicsLedgerProves.test.jsx). Its COMPARING ARMS, which held the ledger to the old Resources tab's words
 * before the owner's switch ((a) the words, (c) the counts and the pattern's arms on the fixture towns, the sixty-birth
 * corpus and the hand-built cases), LEFT WITH THE OLD TAB at the switch (TABS SWITCH A 2, 2026-12-14; T-19 point 2 (c),
 * T-27 point 1 (b)): nothing is left to compare with, and the old tab's own tests hold the tab from then on. The arm that
 * reads the tab alone stays:
 * (d) THE COUNTER: the ledger's boxes, stripes, stripe colours, pills, bars and sizes of writing at or below the old
 *     tab's record in tests/design/dossierDeviceCeilings.base.json (not edited here), and THE TELLS at zero.
 * (e) THE "NEEDS" LINE names each needed house as the old card named it, through the door handed the page (TABS SWITCH A 2).
 * The tab is imported under the ledger's name (src/components/new/tabs/ResourcesTab.jsx, its default export).
 */
import React, { act } from 'react';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
// THE PATTERN'S GUARD (tests/ui/lookPatternGuard.js): its roads read their rows through this stub, never the network.
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import ResourcesLedger from '../../src/components/new/tabs/ResourcesTab.jsx';

const HERE = dirname(fileURLToPath(import.meta.url));
// RE-AIMED (RUN 13, 2026-12-23): the thorp was 'look-thorp' until d15d6ac2ec moved the devices' record to 'look-thorp-14' (81215189b0, R126).
const FIXTURE_TOWNS = [{ settType: 'city', seed: 'look-city' }, { settType: 'thorp', seed: 'look-thorp-14' }];

const saved = (s) => withPublicProse(s, composePublicProse(s));
const playersAtRest = (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, []));
const PLAYERS = { publicDossier: true, playerView: true };
const STATES = {
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner' },
  'players stamped at rest': { project: playersAtRest, props: PLAYERS, voices: 'reader' },
};
const born = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });

const shim = () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
};
async function openEverything(container) {
  const opened = new Set();
  for (let round = 0; round < 12; round++) {
    const closed = [...container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
    if (closed.length === 0) break;
    for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
  }
  for (const d of container.querySelectorAll('details')) d.open = true;
}
async function mount(el, rec, voices) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>{el}</VoicesAudience>); });
  return view;
}

const ready = async () => { shim(); await loadGenerationLawPayloads(); await loadVoices(); };

// ── (d) THE COUNTER (tests/design/dossierDeviceCeilings.test.jsx's definitions, as economicsLedgerProves mirrors them) ──
const BLOCK = new Set(['DIV', 'P', 'UL', 'OL', 'LI', 'TABLE', 'TBODY', 'TR', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'ASIDE',
  'NAV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'DL', 'DT', 'DD', 'BLOCKQUOTE', 'DETAILS', 'FIGURE', 'FORM', 'PRE', 'TEXTAREA']);
const FORM = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON']);
const KEYWORD_PX = { thin: 1, medium: 3, thick: 5 };
const LINE_STYLES = new Set(['none', 'hidden', 'solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset']);
const lengthPx = (v) => (v in KEYWORD_PX ? KEYWORD_PX[v] : /^-?[\d.]+(px)?$/.test(v) ? parseFloat(v) : /^[\d.]+rem$/.test(v) ? parseFloat(v) * 16 : NaN);
const borderWords = (v) => (String(v || '').match(/[a-z-]+\([^)]*\)|[^\s()]+/gi) || []);
function side(st, which) {
  const w = st.getPropertyValue(`border-${which}-width`);
  const s = st.getPropertyValue(`border-${which}-style`);
  if (w || s) return [w ? lengthPx(w) : 3, s || 'none', st.getPropertyValue(`border-${which}-color`) || 'currentcolor'];
  const short = st.getPropertyValue(`border-${which}`) || st.getPropertyValue('border');
  if (!short) return [0, 'none', ''];
  let width = 3; let style = 'none'; let colour = 'currentcolor';
  for (const word of borderWords(short)) {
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
const offPage = (el) => el.hasAttribute('hidden') || el.style?.display === 'none' || el.getAttribute('role') === 'tooltip' || el.style?.position === 'fixed';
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
  return [boxes, stripes, colours.size, pills, bars, [...sizes]];
}
const SHEETS = ['src/styles/organicDevices.css', 'src/styles/organicEconomicsLedger.css'].map((f) => readFileSync(join(HERE, '..', '..', f), 'utf8'));
const FEIGNED_CAPS = [...SHEETS[0].matchAll(/(\.lk-[a-z_-]+)\s*\{[^}]*text-transform:\s*uppercase/g)].map((m) => m[1].slice(1));
const PLAIN_HERE = (/\.lk-ledger-page :is\(([^)]*)\)\s*\{\s*text-transform: none; letter-spacing: normal; \}/.exec(SHEETS[1])?.[1] || '').split(',').map((s) => s.trim().slice(1));
function tellsOf(root) {
  const text = root.textContent || '';
  const pictographs = [...text].filter((ch) => /\p{Extended_Pictographic}/u.test(ch) && ch !== '✦').length;
  let rounded = 0; let shadowed = 0;
  for (const el of root.querySelectorAll('*')) {
    if (el.closest('.lk-pill')) continue;
    const r = el.style?.borderRadius; const s = el.style?.boxShadow;
    if (r && !/^0(px)?$/.test(r) && (framed(el.style) || filled(el.style) || ['top', 'right', 'bottom', 'left'].some((w) => drawn(side(el.style, w))))) rounded++;
    if (s && s !== 'none') shadowed++;
  }
  const feigned = FEIGNED_CAPS.filter((c) => root.querySelector(`.${c}`) && !PLAIN_HERE.includes(c));
  return { pictographs, rounded, shadowed, feigned };
}

describe('(d) THE COUNTER: the ledger\'s devices at or below the live Resources tab\'s record, per fixture town and state', () => {
  const now = {};
  const tells = {};
  const record = JSON.parse(readFileSync(join(HERE, '..', 'design', 'dossierDeviceCeilings.base.json'), 'utf8'));
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(STATES)) {
        const rec = project(T);
        const view = await mount(<ResourcesLedger settlement={rec} narrativeNote={null} {...props} />, rec, voices);
        await openEverything(view.container);
        now[`${t.seed} / ${state}`] = devicesOf(view.container);
        tells[`${t.seed} / ${state}`] = tellsOf(view.container);
        cleanup();
      }
    }
  }, 600000);
  test('each count at or below the live tab\'s, and no more sizes of writing', () => {
    const rose = [];
    for (const [at, cell] of Object.entries(now)) {
      const [town, state] = at.split(' / ');
      const live = record[town][state].resources;
      ['boxes', 'stripes', 'stripe colours', 'pills', 'bars'].forEach((name, i) => { if (cell[i] > live[i]) rose.push(`${at}: ${name} ${live[i]} -> ${cell[i]}`); });
      if (cell[5].length > live[5].length) rose.push(`${at}: sizes ${live[5].length} -> ${cell[5].length} [${cell[5]}]`);
    }
    expect(Object.keys(now)).toHaveLength(4);
    expect(rose).toEqual([]);
  });
  test('THE TELLS: no box, stripe, pill or bar, no pictograph, no shadow or rounding, no feigned small capitals', () => {
    const left = [];
    for (const [at, cell] of Object.entries(now)) {
      ['boxes', 'stripes', 'stripe colours', 'pills', 'bars'].forEach((name, i) => { if (cell[i] !== 0) left.push(`${at}: ${name} ${cell[i]}`); });
      const k = tells[at];
      if (k.pictographs || k.rounded || k.shadowed || k.feigned.length) left.push(`${at}: ${JSON.stringify(k)}`);
    }
    // NON-VACUITY: the scan sees the kit's feigned capitals (the clerk's word, the entry's label) in the kit's sheet.
    expect(FEIGNED_CAPS).toEqual(expect.arrayContaining(['lk-word', 'lk-entry__label']));
    expect(left).toEqual([]);
  });
});

// ── (e) THE "NEEDS" LINE NAMES A HOUSE THROUGH THE OLD CARD'S DOOR (TABS SWITCH A 2; T-29 point 2 (b): no word of a tab changes
// at its switch). The old card named each needed house through the door handed the page's record
// (`institutionDisplayNameShownIn`); the ledger named it through the bare seam, so where the town's culture prints a house
// under another name the two said different words. A hand-built case on the maker's page: a born thorp set in a culture
// whose door renames a house the card needs, with that card filed unexploited. The ledger's line holds the old card's words.
describe('(e) THE "NEEDS" LINE: the ledger names each needed house as the old card does, through the door handed the page', () => {
  test('a house the town\'s culture renames: the ledger\'s words are the old card\'s', async () => {
    await ready();
    const { RESOURCE_CHAINS } = await import('../../src/data/resourceChains.js');
    const { institutionDisplayName, institutionDisplayNameShownIn } = await import('../../src/domain/display/institutionDisplayNameShown.js');
    const { ResourceChainCard } = await import('../../src/components/new/tabs/ResourcesTab.jsx');
    const chain = RESOURCE_CHAINS.camelCaravan;
    const town = structuredClone(born('thorp', 'look-thorp'));
    town.config = { ...town.config, culture: 'east_asian' };
    town.institutions = (town.institutions || []).filter((i) => !chain.processingInstitutions.includes(i?.name));
    town.resourceAnalysis.exploitation = { unexploited: [structuredClone(chain)], partiallyExploited: [], fullyExploited: [] };
    // NON-VACUITY: in this town the door prints the house under another name than the seam does
    const renamed = chain.processingInstitutions.filter((n) => institutionDisplayNameShownIn(n, town) !== institutionDisplayName(n));
    expect(renamed.length, 'anchored: the door renames a house the card needs').toBeGreaterThan(0);
    const old = render(<ResourceChainCard chain={chain} stage="unexploited" settlement={town} />);
    const oldNeeds = [...old.container.querySelectorAll('div')].map((d) => d.textContent || '').filter((t) => /^Needs: /.test(t));
    cleanup();
    expect(oldNeeds, 'anchored: the old card prints one "Needs" line').toHaveLength(1);
    const view = await mount(<ResourcesLedger settlement={town} narrativeNote={null} publicDossier={false} playerView={false} />, town, 'owner');
    const needs = [...view.container.querySelectorAll('.lk-entry__line')].map((p) => p.textContent.replace(/\s+/g, ' ').trim()).filter((t) => /^Needs:/.test(t));
    cleanup();
    expect(needs).toEqual([oldNeeds[0].replace(/\s+/g, ' ').trim()]);
  }, 120000);
});
