/**
 * @vitest-environment jsdom
 *
 * resourcesLedgerProves.test.jsx — THE PROVING RESOURCES TAB AGAINST ITS LIVE TWIN (LOOK LEDGER 1, 2026-12-11), on
 * Economics' pattern (tests/ui/economicsLedgerProves.test.jsx). The ledger (src/components/organic/proving/
 * ResourcesLedger.jsx) is built beside the live Resources tab (src/components/new/tabs/ResourcesTab.jsx), unrouted; these
 * guards hold it to the live tab before the owner's switch. Towns: the two fixture towns (look-city, look-thorp) in three
 * states (the owner's page; the players' page stamped at rest; the players' page under a reveal of every house the rest
 * hides, as tests/ui/institutionsRollProves.test.jsx reveals them), the sixty-birth corpus in the first two, and THE
 * HAND-BUILT CASES of the pattern's condition P2 (the chair's E-27 point 4) on both audiences: every kind of entry the
 * live tab treats differently of which the fixture towns and the corpus hold none (measured: no failed card, no moved
 * card, no siege, no custom ground, no Terrain Effects in any of them).
 *
 * (a) THE WORDS, as economicsLedgerProves counts them (the multiset of the characters other than white space, in text and
 *     in the reader attributes), (a1) visible on first paint and (a2) with every fold open: each EQUAL to the live tab's
 *     less the PENDING list below. Since no audience differs on the live tab (unit 2's measure), the players' pages are
 *     held to the live players' pages by the same comparison: nothing the twin's players' page prints is absent from the
 *     live players' page for the same town.
 * (c) THE COUNTS: the tab prints no figure of its own; every entry and every roll item the twin prints is one the live tab
 *     prints (each card, each gap, each export, each chip, one for one), and the twin prints no digit the live tab lacks.
 * (d) THE COUNTER: the ledger's boxes, stripes, stripe colours, pills, bars and sizes of writing at or below the live
 *     tab's record in tests/design/dossierDeviceCeilings.base.json (not edited here), and THE TELLS at zero.
 * (b), the census and mirror rows, is held by the walkers that carry them (STATE names each row).
 */
import React, { act } from 'react';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { projectShareVeil, writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import ResourcesTab from '../../src/components/new/tabs/ResourcesTab.jsx';
import ResourcesLedger from '../../src/components/organic/proving/ResourcesLedger.jsx';
import { sentenceCase } from '../../src/design/organic/deviceChoices.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURE_TOWNS = [{ settType: 'city', seed: 'look-city' }, { settType: 'thorp', seed: 'look-thorp' }];
const CORPUS_SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CORPUS_PER_SIZE = 10;
const READER_ATTRS = ['title', 'aria-label', 'aria-description', 'alt', 'placeholder'];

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
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner' },
  'players stamped at rest': { project: playersAtRest, props: PLAYERS, voices: 'reader' },
};
const FIXTURE_STATES = { ...STATES, 'players under a reveal': { project: playersRevealed, props: PLAYERS, voices: 'reader' } };
const born = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });
/** A crisis birth, as tests/components/resourcesNoPlentyUnderSiege.test.jsx births its reader's towns. */
const bornUnder = (settType, stresses, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, selectedStressesRandom: false,
  selectedStresses: stresses, _randomizePriorities: true }), null, { seed, customContent: {} });

/**
 * THE HAND-BUILT CASES (P2). Each names the kinds it carries; its own test asserts the live page shows them (no case is
 * vacuous). The crisis births were measured for their kinds (STATE, unit 2's build).
 */
const HAND_BUILT = [
  { name: 'a siege and a famine: a full card takes the siege\'s word, the grounds print unlabelled, a failed food is marked',
    town: () => bornUnder('city', ['under_siege', 'famine'], 'rr2s-city-under_siege+famine-rand-1'), shows: [/Commodities available/], lacks: [/Abundant/] },
  { name: 'a siege and a famine: a failed card, a moved card',
    town: () => bornUnder('city', ['under_siege', 'famine'], 'rr2s-city-under_siege+famine-rand-2'), shows: [/Failed this year/] },
  { name: 'a famine without a siege: a failed card, two moved cards, the word of plenty kept',
    town: () => bornUnder('village', ['famine'], 'rr2s-village-famine-rand-2'), shows: [/Failed this year/, /Abundant/] },
  { name: 'custom grounds, one abundant and one depleted, with Terrain Effects',
    town: () => {
      const t = structuredClone(born('thorp', 'look-thorp'));
      t.config.nearbyResources = [...(t.config.nearbyResources || []), 'moon_well'];
      t.config.nearbyResourcesDepleted = [...(t.config.nearbyResourcesDepleted || []), 'old_tin_pit'];
      t.config.nearbyResourcesCustom = ['moon_well', 'old_tin_pit'];
      t.resourceAnalysis.featureEffects = [{ feature: 'Tidal causeway', effect: 'Carts cross only at low water.' }];
      return t;
    }, shows: [/✦.*✦/, /Tidal causeway/, /Depleted/] },
  { name: 'no resource record', town: () => ({ ...born('thorp', 'look-thorp'), resourceAnalysis: null }), shows: [/No resource data available\./] },
];

/**
 * THE PENDING LIST: every way the ledger's words may differ from the live tab's, by name, each on a ruling Economics'
 * twin already carries. Each takes the two character multisets and moves the LIVE count to what the ledger owes.
 */
const PENDING = [
  {
    what: 'the fold glyphs "▲" and "▼"',
    why: 'the live Section prints a glyph in each fold\'s header button; a SectionFold draws its marker in the sheet (::after), never as text',
    waits: 'the fifteenth chair\'s fold device (F2); the owner sees it on the sample pages',
    apply: (live) => { live.delete('▲'); live.delete('▼'); },
  },
  {
    what: 'the section heads in sentence case: "Resource Exploitation" -> "Resource exploitation", "Nearby Resources" -> "Nearby resources", "Gaps & Opportunities" -> "Gaps & opportunities", "Export Potential" -> "Export potential", "Terrain Effects" -> "Terrain effects"',
    why: 'the device\'s head is spelled by DEVICE_CHOICES.headCase, the chair\'s choice "sentence" (roadmap 6.4); each capital that opens a later word is lowered, no other character moves',
    waits: 'the owner\'s veto on wordings (roadmap 6.4, "sentence-case heads")',
    apply: (live, ctx) => {
      for (const head of ctx.liveHeads) {
        if (!RES_HEADS.test(head)) continue;
        const now = sentenceCase(head);
        for (let i = 0; i < head.length; i++) if (head[i] !== now[i]) { live.set(head[i], live.get(head[i]) - 1); live.set(now[i], (live.get(now[i]) || 0) + 1); }
      }
    },
  },
  {
    what: 'the grade glyphs: "✓ Fully exploited" -> "Fully exploited", "✗ Failed this year" -> "Failed this year"',
    why: 'a glyph beside a status word says the word twice in a picture (the sixteenth chair\'s ruling MIRROR ROWS 2, as Economics\' "✓ Running"); the word stays',
    waits: 'the owner\'s veto on wordings (roadmap 6.4); the live tab keeps its glyphs until the switch',
    apply: (live, ctx) => { live.delete('✗'); if (ctx.facts.gradeTicks > 0) live.set('✓', live.get('✓') - ctx.facts.gradeTicks); },
  },
  {
    what: 'the tick before each strength: "✓ Fur trade" -> "Fur trade"',
    why: 'a picture before a label, keyed by nothing (MIRROR ROWS 2, as Economics\' "↔ Trade with neighbours"); the strength\'s words stay',
    waits: 'the owner\'s veto on wordings (roadmap 6.4); the live tab keeps it until the switch',
    apply: (live, ctx) => { if (ctx.facts.strengthTicks > 0) live.set('✓', live.get('✓') - ctx.facts.strengthTicks); if (live.get('✓') === 0) live.delete('✓'); },
  },
  {
    what: 'a card\'s labels "Needs:" and "Draws on:" -> "Needs", "Draws on" (the entry\'s label, no colon)',
    why: 'the label\'s capitals already part it from its value (the sixteenth chair\'s ruling of unit 5, one form for a label, as Economics\' "Via:" -> "Via")',
    waits: 'the owner\'s veto on wordings; the live tab keeps its colons until the switch',
    apply: (live, ctx) => { const n = ctx.facts.labels; if (n > 0) live.set(':', live.get(':') - n); },
  },
  {
    what: 'a commodity\'s case: "game meat" (shown "Game Meat" by display) -> "Game meat", the first letter raised and the rest as the catalogue has it',
    why: 'the live tab\'s capitals are the display\'s (text-transform: capitalize); the twin\'s are the characters\' own, on the first letter only (the sixteenth chair\'s ruling F2 SHOWN A1, as Economics\' "Produced locally")',
    waits: 'the owner\'s veto on wordings (roadmap 6.4); the live tab keeps its display case until the switch',
    apply: (live, ctx) => { for (const ch of ctx.facts.commodLower) { live.set(ch, live.get(ch) - 1); const up = ch.toUpperCase(); live.set(up, (live.get(up) || 0) + 1); } },
  },
];

/** The heads the ledger spells by the head case (its SectionFolds). */
const RES_HEADS = /^(Resource Exploitation|Nearby Resources|Gaps & Opportunities|Export Potential|Terrain Effects)/;
/** The live Section primitive's heads: the title span in each fold's header button (src/components/new/Primitives.jsx). */
const liveHeadsOf = (container) => [...container.querySelectorAll('button[aria-expanded] > span:first-child')].map((el) => el.textContent);
const norm = (el) => el.textContent.replace(/\s+/g, ' ').trim();
/** What the live tab prints that the PENDING list re-sets, read from its own page, seen or all. */
function liveFactsOf(container, visibleOnly) {
  const ok = (el) => !visibleOnly || seen(el, container);
  const leaves = [...container.querySelectorAll('span, div')].filter((el) => ok(el) && el.children.length === 0);
  const commodLabel = [...container.querySelectorAll('div')].find((d) => d.children.length === 0 && d.textContent === 'Commodities available');
  const commods = commodLabel?.nextElementSibling ? [...commodLabel.nextElementSibling.querySelectorAll('span')].filter(ok) : [];
  return {
    gradeTicks: leaves.filter((el) => norm(el) === '✓ Fully exploited').length,
    strengthTicks: leaves.filter((el) => /^✓ /.test(norm(el)) && norm(el) !== '✓ Fully exploited').length,
    labels: [...container.querySelectorAll('div')].filter((el) => ok(el) && /^(Needs|Draws on): /.test(norm(el)) && ![...el.querySelectorAll('div')].length).length,
    commodLower: commods.map((c) => c.textContent.trim()[0]).filter((ch) => /[a-z]/.test(ch || '')),
  };
}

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
/** (a1)'s rule (economicsLedgerProves :: seen): is this element seen on first paint? */
function seen(el, root) {
  for (let a = el; a && a !== root; a = a.parentElement) {
    if (a.getAttribute('role') === 'tooltip' || a.hasAttribute('hidden') || a.style?.display === 'none') return false;
    const d = a.parentElement;
    if (d && d.tagName === 'DETAILS' && !d.open && a.tagName !== 'SUMMARY') return false;
  }
  return true;
}
function chars(container, visibleOnly) {
  let text = '';
  const w = container.ownerDocument.createTreeWalker(container, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (!visibleOnly || seen(n.parentElement, container)) text += ` ${n.nodeValue}`;
  for (const el of container.querySelectorAll('*')) {
    if (visibleOnly && !seen(el, container)) continue;
    for (const a of READER_ATTRS) text += ` ${el.getAttribute(a) || ''}`;
  }
  const m = new Map();
  for (const ch of text.replace(/\s+/g, '')) m.set(ch, (m.get(ch) || 0) + 1);
  return m;
}
function differ(live, ledger) {
  const out = [];
  for (const ch of new Set([...live.keys(), ...ledger.keys()])) {
    const a = live.get(ch) || 0; const b = ledger.get(ch) || 0;
    if (a !== b) out.push(`${JSON.stringify(ch)}: live ${a}, ledger ${b}`);
  }
  return out.sort();
}
async function mount(el, rec, voices) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>{el}</VoicesAudience>); });
  return view;
}

/** (c)'s rows: the live tab's cards, gaps, exports and chips, and the ledger's entries and roll items, by section. */
const liveRowsOf = (c) => ({
  entries: [...c.querySelectorAll('div')].filter((el) => el.style.borderLeftWidth === '3px' && !el.querySelector('button[aria-expanded]')).length, // a card, a gap, an export each draws a 3 px rule (a Section's accent rule holds its fold's button)
  chips: [...c.querySelectorAll('span[style*="padding: 2px 9px"]')].length,
  digits: (c.textContent.match(/\d+/g) || []).sort().join(','),
});
const ledgerRowsOf = (c) => ({
  entries: c.querySelectorAll('.lk-entry').length,
  chips: c.querySelectorAll('.lk-roll__item').length,
  digits: (c.textContent.match(/\d+/g) || []).sort().join(','),
});

/** Both pins, the counts and the reveal for one record in one state. */
async function wordsOf(rec, { props, voices }) {
  const out = {};
  for (const [side, El] of [['live', ResourcesTab], ['ledger', ResourcesLedger]]) {
    const view = await mount(<El settlement={rec} narrativeNote={null} {...props} />, rec, voices);
    const visible = chars(view.container, true);
    const factsSeen = side === 'live' ? liveFactsOf(view.container, true) : null;
    await openEverything(view.container);
    out[side] = { visible, all: chars(view.container, false), heads: side === 'live' ? liveHeadsOf(view.container) : null,
      facts: side === 'live' ? { visible: factsSeen, all: liveFactsOf(view.container, false) } : null,
      rows: side === 'live' ? liveRowsOf(view.container) : ledgerRowsOf(view.container), text: view.container.textContent };
    cleanup();
  }
  const faults = [];
  for (const pin of ['visible', 'all']) {
    const live = new Map(out.live[pin]);
    for (const p of PENDING) p.apply(live, { pin, liveHeads: out.live.heads, facts: out.live.facts[pin] });
    for (const d of differ(live, out.ledger[pin])) faults.push(`${pin}: ${d}`);
  }
  const counts = [];
  for (const k of ['entries', 'chips', 'digits']) if (out.live.rows[k] !== out.ledger.rows[k]) counts.push(`${k}: live ${out.live.rows[k]}, ledger ${out.ledger.rows[k]}`);
  const total = (m) => [...m.values()].reduce((a, b) => a + b, 0);
  return { faults, counts, liveText: out.live.text, size: { visible: total(out.ledger.visible), all: total(out.ledger.all) } };
}

const ready = async () => { shim(); await loadGenerationLawPayloads(); await loadVoices(); };

describe('(a) THE WORDS and (c) THE COUNTS on the two fixture towns, three states: equal to the live tab\'s less the PENDING list', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, st] of Object.entries(FIXTURE_STATES)) now[`${t.seed} / ${state}`] = await wordsOf(st.project(T), st);
    }
  }, 600000);
  test('every pending item names what, why and what it waits on', () => {
    for (const p of PENDING) for (const k of ['what', 'why', 'waits']) expect(String(p[k]).length, `${p.what}: ${k}`).toBeGreaterThan(10);
  });
  test('each fixture town, each state: no difference outside the pending list; one entry and one item per live card and chip', () => {
    expect(Object.keys(now)).toHaveLength(6);
    // NON-VACUITY: the thorp's owner page prints a page, and the city's first paint hides a shut fold's worth of it.
    expect(now['look-thorp / owner'].size.all).toBeGreaterThan(400);
    expect(now['look-city / owner'].size.visible).toBeLessThan(now['look-city / owner'].size.all);
    expect(Object.entries(now).flatMap(([at, r]) => [...r.faults, ...r.counts].map((f) => `${at}: ${f}`))).toEqual([]);
  });
});

describe.each(CORPUS_SIZES)('(a) THE WORDS and (c) THE COUNTS on the corpus: ten %s births, both states', (size) => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (let i = 0; i < CORPUS_PER_SIZE; i++) {
      const T = born(size, `f2-ledger-${size}-${i}`);
      for (const [state, st] of Object.entries(STATES)) now[`${size}-${i} / ${state}`] = await wordsOf(st.project(T), st);
    }
  }, 900000);
  test('no difference outside the pending list', () => {
    expect(Object.keys(now)).toHaveLength(CORPUS_PER_SIZE * 2);
    expect(Object.entries(now).flatMap(([at, r]) => [...r.faults, ...r.counts].map((f) => `${at}: ${f}`))).toEqual([]);
  });
});

describe('(a) THE WORDS and (c) THE COUNTS on the hand-built cases (P2), both audiences', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const h of HAND_BUILT) { const T = h.town(); for (const [state, st] of Object.entries(STATES)) now[`${h.name} / ${state}`] = { h, r: await wordsOf(st.project(T), st) }; }
  }, 600000);
  test('each case shows its kind on the live page, and the twin\'s words equal the live tab\'s less the pending list', () => {
    expect(Object.keys(now)).toHaveLength(HAND_BUILT.length * 2);
    const vacuous = Object.entries(now).filter(([, { h, r }]) => (h.shows || []).some((re) => !re.test(r.liveText)) || (h.lacks || []).some((re) => re.test(r.liveText))).map(([at]) => at);
    expect(vacuous).toEqual([]);
    expect(Object.entries(now).flatMap(([at, { r }]) => [...r.faults, ...r.counts].map((f) => `${at}: ${f}`))).toEqual([]);
  });
});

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
