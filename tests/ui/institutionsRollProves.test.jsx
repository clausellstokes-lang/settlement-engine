/**
 * @vitest-environment jsdom
 *
 * institutionsRollProves.test.jsx: THE INSTITUTIONS ROLL'S OWN ARMS (LOOK HOUSES 1, 2026-12-11; SWITCHED IN by TABS SWITCH D 1,
 * 2026-12-14, T-19 of the twentieth chair). The roll was built beside the old Institutions tab and held to it; at the switch it
 * took the old tab's path (src/components/new/tabs/InstitutionsTab.jsx), and the arms that compared it with the old tab ((a) the
 * words, (c) the counts, E-27 P2's fabric words, I6's editor beside the old editor, and the pattern's guard, which ran both
 * sides) LEFT WITH THE OLD TAB (T-19 point 2 (c)): the old tab's own tests hold the roll from then on. THE ARMS THAT READ THE
 * ROLL ALONE STAY. Towns: the two fixture towns born as tests/design/organicSampleTowns.test.jsx :: snapshotOf births them
 * (seeds look-city, look-thorp), each in the owner's page and the players' page stamped at rest with PublicDossierView's props;
 * the fixture towns also in a third, the players' page with every house the rest hides revealed.
 *
 * (b) THE TWINS: tests/ui/dossierHouseTwins.test.jsx's comparison run with the roll.
 * (d) THE COUNTER: tests/design/dossierDeviceCeilings.test.jsx's structural definitions (mirrored from the Economics
 *     guard): each at or below the Institutions tab's record in dossierDeviceCeilings.base.json; and THE TELLS at zero.
 * (e) EVERY NAME A LINK (the owner's X-20; the eighteenth chair's E-5 point 5): a link to a house lands on that house's
 *     own entry; every house keeps its own address and a run gets its own, on an element of its own.
 * THE RUN HOLDS NO TEXT OF ITS OWN (E-48 point 10 (c); LOOK HOUSES 4, unit A): in the wrapper's arm, with the owner in edit
 * mode, no text but spaces is a direct child of a run of names (`.lk-houses-links`).
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { act } from 'react';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { useStore } from '../../src/store/index.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { projectShareVeil, writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { entityAnchor, entityIdFor } from '../../src/domain/dossier/entityLinks.js';
// the roll at the old tab's path since the switch (TABS SWITCH D 1, T-19): the old tab's own tests hold it beside these arms
import InstitutionsRoll, { runAddressOf } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { storedGroupingOfPrinted } from '../../src/data/categoryVocabulary.js'; // RE-AIMED (the chair's signing of 2026-12-20): a run's address is its STORED category word's; the word printed is that word's print step
import { housesAndFabricOf } from '../../src/components/new/tabs/institutionsView.js';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { useDossierEntityNav } from '../../src/components/dossier/useNavigateToEntity.js';
// the module's stand-in for the backend's reader (its head comment): the table's roads read their rows through it
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const FIXTURE_TOWNS = [{ settType: 'city', seed: 'look-city' }, { settType: 'thorp', seed: 'look-thorp' }];

const saved = (s) => withPublicProse(s, composePublicProse(s));
const playersAtRest = (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, []));
/** The players' page with every house the rest hides revealed by its card address (galleryVeil's X-21e). */
function playersRevealed(s) {
  const pub = toPublicSafe(saved(s));
  const kept = new Set((playersAtRest(s).institutions || []).map((i) => i?.name));
  const deltas = (pub.institutions || []).filter((i) => i && !kept.has(i.name)).map((h) => ({ address: `card:institution:${CARD_KINDS.institution.idOf(h)}`, hidden: false }));
  return projectShareVeil(pub, writeShareVeil({}, deltas));
}
const PLAYERS = { publicDossier: true, playerView: true };
const STATES = {
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner', audience: 'owner' },
  'players stamped at rest': { project: playersAtRest, props: PLAYERS, voices: 'reader', audience: 'player' },
};
const FIXTURE_STATES = { ...STATES, 'players under a reveal': { project: playersRevealed, props: PLAYERS, voices: 'reader', audience: 'player' } };
const born = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });

const shim = () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = function scrollIntoView() {};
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

/** The live cards and the roll's entries, house by house: label, status word, service doors. */

// ── (b) THE TWINS ────────────────────────────────────────────────────────────────────────────────────────────────────
/** dossierHouseTwins.test.jsx :: twinOf, verbatim. */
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
  const chainKey = (c) => `${c?.chainId ?? c?.id}|${c?.status}`;
  const shown = new Set((page.economicState?.activeChains || []).map(chainKey));
  if (Array.isArray(t.economicState?.activeChains)) t.economicState.activeChains = t.economicState.activeChains.filter((c) => shown.has(chainKey(c)));
  return { twin: t, hidden: [...hidden] };
}
const TWIN_STATES = {
  stamped: (s) => projectShareVeil(toPublicSafe(withPublicProse(s, composePublicProse(s))), writeShareVeil({}, [])),
  unstamped: (s) => projectShareVeil(toPublicSafe(s), writeShareVeil({}, [])),
};
/** dossierHouseTwins.test.jsx :: entriesOf, verbatim. */
function entriesOf(container) {
  const out = [];
  const w = container.ownerDocument.createTreeWalker(container, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const t = (n.nodeValue || '').replace(/\s+/g, ' ').trim(); if (t) out.push(t); }
  for (const el of container.querySelectorAll('[title], [aria-label], [alt]')) for (const a of ['title', 'aria-label', 'alt']) { const v = el.getAttribute(a); if (v) out.push(`@${v}`); }
  return out;
}
const bag = (xs) => { const m = new Map(); for (const x of xs) m.set(x, (m.get(x) || 0) + 1); return m; };
const minus = (a, b) => { const out = []; for (const [x, n] of a) { const d = n - (b.get(x) || 0); for (let k = 0; k < d; k++) out.push(x); } return out.sort(); };

describe('(b) THE TWINS: the roll\'s players\' page against the town less every house its page hides', () => {
  const found = {};
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    const seeds = Object.keys(JSON.parse(readFileSync(join(HERE, 'dossierHouseTwins.base.json'), 'utf8')));
    for (const seed of seeds) {
      const size = /^look-twins-([a-z]+)-\d+$/.exec(seed)[1];
      const T = born(size, seed);
      for (const [state, project] of Object.entries(TWIN_STATES)) {
        const page = project(T);
        const { twin } = twinOf(T, page);
        const pages = [];
        for (const rec of [page, project(twin)]) {
          const view = await mount(<InstitutionsRoll settlement={rec} publicDossier playerView />, rec, 'reader');
          await openEverything(view.container);
          pages.push(entriesOf(view.container));
          cleanup();
        }
        found[`${seed} / ${state}`] = { gate: minus(bag(pages[0]), bag(pages[1])), debt: minus(bag(pages[1]), bag(pages[0])) };
      }
    }
  }, 900000);
  test('no gate miss and no twin debt on any recorded town, in either state', () => {
    expect(Object.keys(found).length).toBeGreaterThan(0);
    expect(Object.entries(found).filter(([, r]) => r.gate.length || r.debt.length)).toEqual([]);
  });
});

// ── (d) THE COUNTER (tests/design/dossierDeviceCeilings.test.jsx's definitions, as the Economics guard mirrors them) ──────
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
/**
 * THE TELLS (the chair's ruling TELLS, 2026-12-05): pictographs (the "✦" of custom content and the "✎" of an authored
 * line are the owner's legend-backed marks, counted apart), an inline shadow, a rounding drawn on an edge or a ground, and
 * the kit's feigned small capitals that the roll's sheet does not set back to the plain word. THE VOICE, NAMED: the card's
 * one quote is the live CardVoice (the voice as a live component is another unit's), drawn as the live card draws it; its
 * DM line's left rule is the live one, carved out BY THE LIVE COMPONENT'S OWN ELEMENT (never by a style's value: the
 * chair's E-21 point 3), counted apart as `voiceRules`; the roll's DM lines, counted by that element, are held to the DM
 * lines the live tab prints for the same town (LOOK PANELS 3 re-aimed this from the rule's count: the voice's DM line
 * draws no left rule in the new look, so the rule's count is 0 and the element's count holds the same fact).
 */
const FEIGNED_CAPS = [...readFileSync(join(ROOT, 'src/styles/organicDevices.css'), 'utf8').matchAll(/(\.lk-[a-z_-]+)\s*\{[^}]*text-transform:\s*uppercase/g)].map((m) => m[1].slice(1));
const PLAIN_HERE = []; // the roll's sheet sets no kit capitals back: the kit's labels are its labels
function tellsOf(root) {
  const text = root.textContent || '';
  const pictographs = [...text].filter((ch) => /\p{Extended_Pictographic}/u.test(ch) && ch !== '✦' && ch !== '✎').length;
  let rounded = 0; let shadowed = 0; let voiceRules = 0; let otherRules = 0;
  for (const el of root.querySelectorAll('*')) {
    if (el.closest('.lk-pill')) continue;
    const r = el.style?.borderRadius; const s = el.style?.boxShadow;
    if (r && !/^0(px)?$/.test(r) && (framed(el.style) || filled(el.style) || ['top', 'right', 'bottom', 'left'].some((w) => drawn(side(el.style, w))))) rounded++;
    if (s && s !== 'none') shadowed++;
    if (el.style && side(el.style, 'left')[0] >= 2 && drawn(side(el.style, 'left'))) { if (el.matches('[data-testid="card-voice-dm"]')) voiceRules++; else otherRules++; }
  }
  const feigned = FEIGNED_CAPS.filter((c) => root.querySelector(`.${c}`) && !PLAIN_HERE.includes(c) && !KIT_LABELS.includes(c));
  return { pictographs, rounded, shadowed, voiceRules, otherRules, feigned, dm: root.querySelectorAll('[data-testid="card-voice-dm"]').length };
}
/** The kit's own label classes the roll prints as the kit prints them (the Economics ledger's sheet set some back; the roll keeps the kit's). */
const KIT_LABELS = ['lk-entry__key', 'lk-entry__label', 'lk-word', 'lk-group'];

describe('(d) THE COUNTER: the roll\'s devices at or below the live Institutions tab\'s record, per fixture town and state', () => {
  const now = {}; const tells = {}; const liveDm = {};
  const record = JSON.parse(readFileSync(join(ROOT, 'tests', 'design', 'dossierDeviceCeilings.base.json'), 'utf8'));
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(STATES)) {
        const rec = project(T);
        const live = await mount(<InstitutionsRoll settlement={rec} {...props} />, rec, voices);
        liveDm[`${t.seed} / ${state}`] = live.container.querySelectorAll('[data-testid="card-voice-dm"]').length;
        cleanup();
        const view = await mount(<InstitutionsRoll settlement={rec} {...props} />, rec, voices);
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
      const live = record[town][state].institutions;
      ['boxes', 'stripes', 'stripe colours', 'pills', 'bars'].forEach((name, i) => { if (cell[i] > live[i]) rose.push(`${at}: ${name} ${live[i]} -> ${cell[i]}`); });
      if (cell[5].length > live[5].length) rose.push(`${at}: sizes ${live[5].length} -> ${cell[5].length} [${cell[5]}]`);
    }
    expect(Object.keys(now)).toHaveLength(4);
    expect(rose).toEqual([]);
  });
  test('THE TELLS: no box, pill, bar or stripe of the roll\'s own, no pictograph, shadow, rounding or feigned capitals', () => {
    const left = [];
    for (const [at, cell] of Object.entries(now)) {
      const k = tells[at];
      // the counter's stripes are the voice's DM rules alone (the live CardVoice, named above)
      if (cell[0] || cell[3] || cell[4] || cell[1] !== k.voiceRules) left.push(`${at}: boxes ${cell[0]} pills ${cell[3]} bars ${cell[4]} stripes ${cell[1]} (voice ${k.voiceRules})`);
      if (k.pictographs || k.rounded || k.shadowed || k.otherRules || k.feigned.length || k.dm !== liveDm[at]) left.push(`${at}: ${JSON.stringify(k)}`);
    }
    expect(FEIGNED_CAPS).toEqual(expect.arrayContaining(KIT_LABELS));
    expect(liveDm['look-city / owner'], 'NON-VACUITY: the city\'s owner page prints the one DM line').toBe(1);
    expect(left).toEqual([]);
  });
});

// ── (e) EVERY NAME A LINK ────────────────────────────────────────────────────────────────────────────────────────────
describe('(e) EVERY NAME A LINK: a link to a house lands on that house\'s own entry; every house and every run keeps its own address', () => {
  const now = {};
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices, audience }] of Object.entries(FIXTURE_STATES)) {
        const rec = project(T);
        const { entries } = housesAndFabricOf(rec, audience);
        const view = await mount(<InstitutionsRoll settlement={rec} {...props} />, rec, voices);
        const c = view.container;
        const misses = [];
        const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView');
        for (const { inst, label } of entries) {
          const anchor = entityAnchor('institution', inst);
          const own = [...c.querySelectorAll('[id]')].filter((el) => el.id === anchor);
          if (own.length !== 1 || !own[0].matches('section.lk-entry') || !own[0].querySelector('.lk-entry__name')?.textContent.startsWith(label)) misses.push(`${label}: its address ${anchor} is not its own entry`);
          scrolled.mockClear();
          await act(async () => { useStore.getState().focusEntity(entityIdFor('institution', inst)); });
          const landed = scrolled.mock.contexts.filter((el) => el.querySelector?.(`[id="${anchor}"]`) === own[0]);
          if (scrolled.mock.calls.length !== 1 || landed.length !== 1) misses.push(`${label}: the link landed ${scrolled.mock.calls.length} time(s), ${landed.length} on its own entry`);
        }
        scrolled.mockRestore();
        await act(async () => { useStore.getState().clearFocusedEntity(); });
        const ids = [...c.querySelectorAll('[id]')].map((el) => el.id);
        const runs = [...c.querySelectorAll('[id^="institutions-run-"]')];
        if (new Set(ids).size !== ids.length) misses.push('an address is held twice');
        for (const r of runs) if (r.matches('section.lk-entry') || r.id !== runAddressOf(storedGroupingOfPrinted(r.textContent))) misses.push(`run ${r.id} is not its category word's own element`);
        now[`${t.seed} / ${state}`] = { misses, houses: entries.length, runs: runs.length };
        cleanup();
      }
    }
  }, 600000);
  test('each house\'s address on its own entry, the link landing there once, each run on its own element', () => {
    // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): which houses stand is dealt anew; the city of this seed holds 71 houses now, was 73
    expect(now['look-city / owner'].houses).toBe(71);
    expect(now['look-city / owner'].runs).toBe(11);
    expect(Object.entries(now).flatMap(([at, r]) => r.misses.map((m) => `${at}: ${m}`))).toEqual([]);
  });
  test('the roll reads no width: the same tree at every width (no width read in the roll or its view)', () => {
    // re-aimed (TABS SWITCH D 1, T-19 point 2 (c)): the tab's file also keeps the old house card the dossier search mounts
    // (T-19 point 2 (b)), which reads the width; the roll's own code is the file before that kept block
    const KEPT_CARD = '\n/**\n * THE BACKS EDITOR (X-45)';
    for (const f of ['src/components/new/tabs/InstitutionsTab.jsx', 'src/components/new/tabs/institutionsView.js']) {
      const whole = readFileSync(join(ROOT, f), 'utf8');
      if (f.endsWith('InstitutionsTab.jsx')) expect(whole.indexOf(KEPT_CARD), 'the kept card\'s block').toBeGreaterThan(0);
      const src = f.endsWith('InstitutionsTab.jsx') ? whole.slice(0, whole.indexOf(KEPT_CARD)) : whole;
      expect(src, f).toMatch(/^export /m);
      expect(src, f).not.toMatch(/useIsMobile\(|matchMedia|innerWidth/); // anchored: the line above proves src is the module, which exports (re-aimed: a call, the shared import list serving the kept card)
    }
  });
});


/**
 * THE RUN HOLDS NO TEXT OF ITS OWN (E-48 point 10 (c); LOOK HOUSES 4, unit A): a run of names (`.lk-houses-links`) is set to
 * no type size and gives each child its size back (E-43 point 1 (b)), so a word written straight into the run, outside any
 * child, would be drawn at no size while every arm that reads a page's words stays green. No text that holds anything but
 * spaces is a direct child of a run. Returns each stray text with its run's hook, and the number of runs read.
 */
function strayRunTextOf(c) {
  const runs = [...c.querySelectorAll('.lk-houses-links')];
  const stray = runs.flatMap((run) => [...run.childNodes].filter((n) => n.nodeType === 3 && !/^[ \t\n\r\f]*$/.test(n.nodeValue))
    .map((n) => `${run.dataset.testid || 'a run'}: ${JSON.stringify(n.nodeValue)}`));
  return { stray, runs: runs.length };
}

// ── E-28 point 5: THE WRAPPER AND THE GAP ──────────────────────────────────────────────────────────────────────────────
/**
 * THE WRAPPER (the chair's E-28 point 5): in the app a name that resolves is the live link, a button whose inline style sets
 * its own margin and display, so a gap or a whole-name rule set on the link itself is lost. Each name of a Backs or Services
 * line therefore sits in a wrapper of the twin's own (`lk-houses-name`), and the gap and the whole-name rule stand on the
 * wrapper. Every direct child of a line's names is such a wrapper and never the link itself; the editor's word "nobody",
 * its mark and its verb are counted as what they are. On the fixture towns in three states, the owner in edit mode.
 */
describe('E-28 point 5: every name of a Backs or Services line sits in the twin\'s own wrapper, never the link itself', () => {
  const now = {};
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(FIXTURE_STATES)) {
        const rec = project(T);
        await act(async () => { useStore.setState({ editMode: true }); });
        const view = await mount(<InstitutionsRoll settlement={rec} {...props} canAuthor={state === 'owner'} />, rec, voices);
        const lines = [...view.container.querySelectorAll('[data-testid="institution-backs"], [data-testid="institution-services"]')];
        const kids = lines.flatMap((line) => [...line.children]);
        const stray = kids.filter((k) => !k.matches('span.lk-houses-name') && !k.matches('em') && !k.matches('.lk-houses-mark') && !k.matches('.lk-houses-verb'));
        // unit A's arm here too: in edit mode the editor's verb stands in the run, and still no text is the run's own
        const runText = strayRunTextOf(view.container).stray.filter((x) => !/^institution-(backs|services): ", "$/.test(x)); // RE-AIMED (LINKS 1, row 532): the one text that is the run's own is the comma between two names
        now[`${t.seed} / ${state}`] = { names: kids.filter((k) => k.matches('span.lk-houses-name')).length, stray: [...stray.map((k) => `${k.tagName}${k.className ? `.${k.className}` : ''}: ${k.textContent}`), ...runText] };
        cleanup();
        await act(async () => { useStore.setState({ editMode: false }); });
      }
    }
  }, 600000);
  test('no line holds a name outside a wrapper', () => {
    expect(now['look-city / owner'].names).toBeGreaterThan(100);
    expect(Object.entries(now).flatMap(([at, r]) => r.stray.map((x) => `${at}: ${x}`))).toEqual([]);
  });
});


// ── E-28 point 6: THE LINK'S FORM ──────────────────────────────────────────────────────────────────────────────────────
/**
 * THE LINK'S FORM (the chair's E-28 point 6): on a rebuilt tab a name that is a link is drawn as the kit draws a link, in
 * the colour and weight of the words it stands in with the kit's hairline underline, never in the old link's gold and
 * bold. Mounted as the app mounts the tab (the dossier's entity index provided, so a name resolves to the live link), on
 * the owner's page and on a players' page at rest: every live link the roll draws reads the look's constant as its own
 * style. No link is exempt: a name in the live voice is a link like any other (LINKS 1; E-38 point 6 drew none there), and is
 * read as any other.
 */
const TABS = [{ id: 'institutions' }, { id: 'services' }, { id: 'npcs' }, { id: 'power' }, { id: 'overview' }];
function AsTheApp({ settlement, viewer, children }) {
  const value = useDossierEntityNav(settlement, () => {}, TABS, viewer);
  return <DossierEntityContext.Provider value={value}>{children}</DossierEntityContext.Provider>;
}
describe('E-28 point 6: every link the roll draws reads the look\'s link form, never the old gold and bold', () => {
  const now = {};
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(STATES)) {
        const rec = project(T);
        const view = await mount(<AsTheApp settlement={rec} viewer={{ playerView: props.playerView, publicDossier: props.publicDossier }}><InstitutionsRoll settlement={rec} {...props} /></AsTheApp>, rec, voices);
        // no link is exempt (E-38 point 6: the live voice draws no link): a link inside the card's quote is read as any other
        const links = [...view.container.querySelectorAll('[role="link"][data-entity-type]')];
        const off = links.filter((b) => b.style.color !== 'inherit' || b.style.fontWeight !== 'inherit' || !/--_ink-secondary/.test(b.style.textDecorationColor || ''));
        now[`${t.seed} / ${state}`] = { links: links.length, inVoice: links.filter((b) => b.closest('[data-testid="card-voice"]')).length, off: off.map((b) => `${b.textContent}: ${b.style.color} ${b.style.fontWeight}`) };
        cleanup();
      }
    }
  }, 600000);
  test('each link in the colour and weight of its words, with the hairline underline', () => {
    expect(now['look-city / owner'].links, 'NON-VACUITY: the city resolves its names to the live links').toBeGreaterThan(100);
    expect(now['look-city / players stamped at rest'].links).toBeGreaterThan(50);
    expect(Object.values(now).reduce((n, r) => n + r.inVoice, 0), 'the voice\'s speaker is a link (RE-AIMED, LINKS 1: every name is a link throughout, the owner\'s words of 2026-12-22; old: none, E-38 point 6)').toBe(1);
    expect(Object.entries(now).flatMap(([at, r]) => r.off.slice(0, 3).map((x) => `${at}: ${x} (${r.off.length} in all)`))).toEqual([]);
  });
});

