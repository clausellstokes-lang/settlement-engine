/**
 * @vitest-environment jsdom
 *
 * institutionsRollProves.test.jsx: THE PROVING INSTITUTIONS TAB AGAINST ITS LIVE TWIN (LOOK HOUSES 1, 2026-12-11, on the
 * fifteenth chair's rulings on F2 with Institutions in Economics' place). The roll
 * (src/components/organic/proving/InstitutionsRoll.jsx) is built beside the live Institutions tab
 * (src/components/new/tabs/InstitutionsTab.jsx), unrouted; these guards hold it to the live tab before the owner's switch.
 * Towns: the two fixture towns born as tests/design/organicSampleTowns.test.jsx :: snapshotOf births them (seeds look-city,
 * look-thorp) and a corpus of sixty births (ten seeds on each of six sizes), each in two page states: the owner's page, and
 * the players' page stamped at rest with PublicDossierView's props; the fixture towns also in a third, the players' page
 * with every house the rest hides revealed.
 *
 * (a) THE WORDS, as tests/ui/economicsLedgerProves.test.jsx counts them (the multiset of the characters other than white
 *     space, in text and in the reader attributes): (a1) visible on first paint; (a2) every fold open. Both EQUAL to the
 *     live tab's less the PENDING list below, and on a players' page the roll prints no character more than the live tab
 *     but the owner's colons its PENDING line names (E-124 point 4, ruled for this guard at 02:02 UTC on 2026-12-13).
 * (b) THE TWINS: tests/ui/dossierHouseTwins.test.jsx's comparison run with the roll in place of the live tab.
 * (c) THE COUNTS: the roll prints one entry per card the live tab prints, in its order, each with the live card's service
 *     doors and status word, and prints no figure: it computes nothing the record does not carry.
 * (d) THE COUNTER: tests/design/dossierDeviceCeilings.test.jsx's structural definitions (mirrored from the Economics
 *     guard): each at or below the live tab's record in dossierDeviceCeilings.base.json; and THE TELLS at zero.
 * (e) EVERY NAME A LINK (the owner's X-20; the eighteenth chair's E-5 point 5): a link to a house lands on that house's
 *     own entry; every house keeps its own address and a run gets its own, on an element of its own.
 * THE PATTERN'S GUARD (E-34; LOOK HOUSES 3, unit 0): the module tests/ui/lookPatternGuard.js runs (a) and (c) in every state
 * of its table, on both fixture towns, the hand-built case and the whole corpus, with the order, every attribute and the
 * tracked reads beside them. Guard (b) stays as built; the security reader showed it proves nothing of the players' face.
 * THE RUN HOLDS NO TEXT OF ITS OWN (E-48 point 10 (c); LOOK HOUSES 4, unit A): in every state the table walks, and in the
 * wrapper's arm with the owner in edit mode, no text but spaces is a direct child of a run of names (`.lk-houses-links`).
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
import { tokenCase } from '../../src/components/new/labelLadder.js';
import InstitutionsTab, { institutionsWithServices } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import InstitutionsRoll, { runAddressOf } from '../../src/components/organic/proving/InstitutionsRoll.jsx';
import { housesAndFabricOf, marksOf, serviceMarkWords } from '../../src/components/organic/proving/institutionsView.js';
import { orderByGroup, orderByName } from '../../src/design/organic/lookOrder.js';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { useDossierEntityNav } from '../../src/components/dossier/useNavigateToEntity.js';
import {
  FACE_STATES, pagesOf, inputOf, figuresOf, figureOrderFaults, rowOrderFaults, carriedBy, attributesOf, attributeFaults, trackReads, readFaults,
} from './lookPatternGuard.js';
// the module's stand-in for the backend's reader (its head comment): the table's roads read their rows through it
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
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
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner', audience: 'owner' },
  'players stamped at rest': { project: playersAtRest, props: PLAYERS, voices: 'reader', audience: 'player' },
};
const FIXTURE_STATES = { ...STATES, 'players under a reveal': { project: playersRevealed, props: PLAYERS, voices: 'reader', audience: 'player' } };
const born = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });

/** UNIT 2's repeats: within each roll, the category word of every house whose category is the house above's. */
function repeatsOf(rec, audience) {
  const { houses, fabric } = housesAndFabricOf(rec, audience);
  return [houses, fabric].flatMap((roll) => roll.filter((e, i) => i > 0 && e.category && roll[i - 1].category === e.category).map((e) => tokenCase(e.category)));
}

/**
 * THE PENDING LIST: every way the roll's words may differ from the live tab's, by name. Each takes the two character
 * multisets (Maps) and the state's record, and moves the LIVE count to what the roll owes; nothing else may differ.
 */
// THE OWNER'S COLON (his word of 2026-12-12, E-124 point 4; ruled for this guard at 02:02 UTC on 2026-12-13 on E-129 point
// 3's precedent, the look's two ledger guards): MOVED WITH THE RULED CHANGE, before no line, now this one; counted from the
// roll's own label elements (`labelColonsOf`), never typed as a number.
const OWNERS_COLON = {
  what: 'the owner\'s colon: every label the roll prints through the kit\'s entry line ("Backs:", "Services:") ends in one colon, where the live card prints the label with none; the contact row\'s "Connection:" carries it on both sides',
  why: 'a capitals label that its value follows on the same line ends in one colon, so a copied card, a print and a reader of the screen part the label from its value (E-124 point 4 (b))',
  waits: 'nothing: the owner\'s own word; the live tab keeps its labels until the switch',
  apply: (live, rec, roll, ctx) => { if (ctx.labelColons > 0) live.set(':', (live.get(':') || 0) + ctx.labelColons); },
};
const PENDING = [
  OWNERS_COLON,
  {
    what: 'UNIT 2, A RUN PRINTS ITS CATEGORY ONCE: within a roll, a house whose category is the house above\'s prints none (city owner: 73 houses, the word printed on 11, gone from 62); the live card prints it on every house',
    why: 'the sixteenth chair\'s unit 2 of SECTION LIST 3 (the look STATE, "UNIT 2, A RUN PRINTS ITS CATEGORY ONCE"), for the owner\'s veto: the run says its category once',
    waits: 'the owner\'s veto on wordings; the live tab keeps the word on every card until the switch',
    apply: (live, rec, roll, ctx) => { for (const word of repeatsOf(rec, ctx.audience)) for (const ch of word.replace(/\s/g, '')) live.set(ch, live.get(ch) - 1); },
  },
  {
    what: 'BY GROUP, THEN A TO Z (the owner\'s words of 2026-12-12): in each roll the categories A to Z by the printed word and the houses A to Z by the printed label inside (on the corpus no page moves; the hand-built case moves); a house\'s Backs A to Z by the printed name (old: by share, a figure this tab does not print; 280 of 656 houses with two or more move); a house\'s Services A to Z by the printed name (old: the record\'s order; 566 of 2,239 move); the Backs editor\'s powers A to Z on the page, the stored choice written as today (old: the roster\'s order; 33 of 62 owner\'s pages move). The order arm holds the live members in the helper\'s order; no word moves',
    why: 'E-71 point 2 and E-73 point 2 (the owner\'s words of 01:13 and 01:36 UTC), the chair\'s pre-ruling in LOOK HOUSES 7\'s start file and its rulings of the houses\' table (I4, I5, I6), through the one helper src/design/organic/lookOrder.js',
    waits: 'the owner, who may strike any line of the rule; the live tab keeps today\'s order until the switch (E-71 point 2 (g))',
    apply: () => {},
  },
];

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

/** (a1)'s rule (the Economics guard's): is this element seen on first paint? */
function seen(el, root) {
  for (let a = el; a && a !== root; a = a.parentElement) {
    if (a.getAttribute('role') === 'tooltip' || a.hasAttribute('hidden') || a.style?.display === 'none') return false;
    const d = a.parentElement;
    if (d && d.tagName === 'DETAILS' && !d.open && a.tagName !== 'SUMMARY') return false;
  }
  return true;
}

/** The character multiset: every text node and reader attribute, or only those seen on first paint. */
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
function differ(live, roll) {
  const out = [];
  for (const ch of new Set([...live.keys(), ...roll.keys()])) {
    const a = live.get(ch) || 0; const b = roll.get(ch) || 0;
    if (a !== b) out.push(`${JSON.stringify(ch)}: live ${a}, roll ${b}`);
  }
  return out.sort();
}
/** A character the roll prints more often than the live tab (a players' page may print nothing the live page does not). */
const more = (live, roll) => [...roll.entries()].filter(([ch, n]) => n > (live.get(ch) || 0)).map(([ch, n]) => `${JSON.stringify(ch)}: live ${live.get(ch) || 0}, roll ${n}`);
/** The labels the roll prints with the owner's colon, seen on first paint or all: the kit's entry lines and field lists. */
const labelColonsOf = (container, visibleOnly) => [...container.querySelectorAll('.lk-entry__label, .lk-fields__label')]
  .filter((el) => /:$/.test(el.textContent) && (!visibleOnly || seen(el, container))).length;
/** The live count raised by the owner's colons alone: a players' page may print exactly those and no other character more. */
const withColonsOwed = (live, ctx) => { const m = new Map(live); OWNERS_COLON.apply(m, null, null, ctx); return m; };

async function mount(el, rec, voices) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>{el}</VoicesAudience>); });
  return view;
}

/** The live cards and the roll's entries, house by house: label, status word, service doors. */
const liveCardsOf = (c) => [...c.querySelectorAll('[data-testid="institution-card"]')].map((card) => ({
  id: card.id, status: card.querySelector('[data-testid="institution-status"]')?.textContent ?? null,
  doors: card.querySelectorAll('[data-testid="institution-service"]').length }));
/**
 * WHERE THE RUNS BREAK (the chair's E-21 point 3): each house's roll ('stack' or 'fabric') and whether its category differs
 * from the house above's in that roll. The live tab prints the category on every card (the header row's plain span); the
 * roll prints it on a run's first house only (a non-empty margin word): both read as the same list of breaks.
 */
const MARKS = new Set(['✦', 'YOU', 'WORLD', '→']);
function liveBreaksOf(c) {
  return [['stack', '[data-testid="institutions-stack"]'], ['fabric', '[data-testid="institutions-fabric"]']].flatMap(([roll, sel]) => {
    const cards = [...(c.querySelector(sel)?.querySelectorAll('[data-testid="institution-card"]') || [])];
    const cats = cards.map((card) => [...card.firstElementChild.children].slice(1).find((el) => !el.dataset.testid && !MARKS.has(el.textContent))?.textContent || '');
    return cats.map((cat, i) => `${roll}:${i === 0 || cat !== cats[i - 1] ? 'break' : 'same'}`);
  });
}
function rollBreaksOf(c) {
  const group = c.querySelector('h3.lk-group');
  return [...c.querySelectorAll('section.lk-entry')].map((e) => {
    const roll = group && (group.compareDocumentPosition(e) & 4) ? 'fabric' : 'stack';
    return `${roll}:${(e.querySelector('.lk-entry__key')?.textContent || e.querySelector('.lk-entry__parts')?.textContent) ? 'break' : 'same'}`;
  });
}
const rollEntriesOf = (c) => [...c.querySelectorAll('section.lk-entry')].map((e) => ({
  id: e.id, status: e.querySelector('.lk-word')?.textContent ?? null,
  doors: e.querySelector('[data-testid="institution-services"]')?.children.length ?? 0 }));

/** Both pins, the counts and the players' rule for one town in one state. */
async function wordsOf(T, states, state) {
  const { project, props, voices, audience } = states[state];
  const rec = project(T);
  const out = {};
  for (const [side, El] of [['live', InstitutionsTab], ['roll', InstitutionsRoll]]) {
    const view = await mount(<El settlement={rec} {...props} />, rec, voices);
    const visible = chars(view.container, true);
    const colonsSeen = labelColonsOf(view.container, true);
    const cards = side === 'live' ? liveCardsOf(view.container) : rollEntriesOf(view.container);
    const breaks = side === 'live' ? liveBreaksOf(view.container) : rollBreaksOf(view.container);
    const digits = (view.container.textContent.match(/\d/g) || []).length;
    await openEverything(view.container);
    out[side] = { visible, all: chars(view.container, false), labelColons: { visible: colonsSeen, all: labelColonsOf(view.container, false) }, cards, digits, breaks, ...(side === 'live' ? ruledLive(view.container, { cards, breaks }) : {}) };
    cleanup();
  }
  const faults = [];
  for (const pin of ['visible', 'all']) {
    const live = new Map(out.live[pin]);
    const ctx = { pin, audience, labelColons: out.roll.labelColons[pin] };
    if (audience === 'player') for (const d of more(withColonsOwed(live, ctx), out.roll[pin])) faults.push(`${pin}: the players' roll prints more: ${d}`);
    for (const p of PENDING) p.apply(live, rec, out.roll[pin], ctx);
    for (const d of differ(live, out.roll[pin])) faults.push(`${pin}: ${d}`);
  }
  // (c) the roll prints no figure the live tab does not: its digits are the live tab's
  if (out.live.digits !== out.roll.digits) faults.push(`figures: live ${out.live.digits} digit(s), roll ${out.roll.digits}`);
  // E-21 point 3: the runs are made from the houses this page is given: they break where the live page's break
  if (JSON.stringify(out.live.breaks) !== JSON.stringify(out.roll.breaks)) faults.push(`runs: live ${out.live.breaks.join(',')} roll ${out.roll.breaks.join(',')}`);
  // (c) one entry per live card, in its order, with its status word and its doors
  if (JSON.stringify(out.live.cards) !== JSON.stringify(out.roll.cards)) faults.push(`counts: live ${JSON.stringify(out.live.cards.map((x) => [x.status, x.doors]))} roll ${JSON.stringify(out.roll.cards.map((x) => [x.status, x.doors]))}`);
  const total = (m) => [...m.values()].reduce((a, b) => a + b, 0);
  return { faults, houses: out.roll.cards.length, size: { visible: total(out.roll.visible), all: total(out.roll.all) } };
}

describe('(a) THE WORDS and (c) THE COUNTS on the two fixture towns, three states: equal to the live tab\'s less the PENDING list', () => {
  const now = {};
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const state of Object.keys(FIXTURE_STATES)) now[`${t.seed} / ${state}`] = await wordsOf(T, FIXTURE_STATES, state);
    }
  }, 600000);
  test('every pending item names what, why and what it waits on', () => {
    for (const p of PENDING) for (const k of ['what', 'why', 'waits']) expect(String(p[k]).length, `${p.what}: ${k}`).toBeGreaterThan(10);
  });
  test('each fixture town, each state: no difference outside the pending list; one entry per live card; no figure', () => {
    const faults = Object.entries(now).flatMap(([at, r]) => r.faults.map((f) => `${at}: ${f}`));
    expect(Object.keys(now)).toHaveLength(6);
    // NON-VACUITY: the city's owner page prints its 73 houses and a full page of words.
    expect(now['look-city / owner'].houses).toBe(73);
    expect(now['look-city / owner'].size.all).toBeGreaterThan(10000);
    expect(now['look-city / players under a reveal'].houses).toBeGreaterThan(now['look-city / players stamped at rest'].houses);
    expect(faults).toEqual([]);
  });
});

describe.each(CORPUS_SIZES)('(a) THE WORDS and (c) THE COUNTS on the corpus: ten %s births, both states', (size) => {
  const now = {};
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (let i = 0; i < CORPUS_PER_SIZE; i++) {
      const seed = `houses-roll-${size}-${i}`;
      const T = born(size, seed);
      for (const state of Object.keys(STATES)) now[`${seed} / ${state}`] = await wordsOf(T, STATES, state);
    }
  }, 900000);
  test('no difference outside the pending list', () => {
    expect(Object.keys(now)).toHaveLength(CORPUS_PER_SIZE * 2);
    expect(Object.entries(now).flatMap(([at, r]) => r.faults.map((f) => `${at}: ${f}`))).toEqual([]);
  });
});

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
 * chair's E-21 point 3), counted apart as `voiceRules` and held to the DM lines the live tab prints for the same town.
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
        const live = await mount(<InstitutionsTab settlement={rec} {...props} />, rec, voices);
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
      if (k.pictographs || k.rounded || k.shadowed || k.otherRules || k.feigned.length || k.voiceRules !== liveDm[at]) left.push(`${at}: ${JSON.stringify(k)}`);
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
        for (const r of runs) if (r.matches('section.lk-entry') || r.id !== runAddressOf(r.textContent)) misses.push(`run ${r.id} is not its category word's own element`);
        now[`${t.seed} / ${state}`] = { misses, houses: entries.length, runs: runs.length };
        cleanup();
      }
    }
  }, 600000);
  test('each house\'s address on its own entry, the link landing there once, each run on its own element', () => {
    expect(now['look-city / owner'].houses).toBe(73);
    expect(now['look-city / owner'].runs).toBe(11);
    expect(Object.entries(now).flatMap(([at, r]) => r.misses.map((m) => `${at}: ${m}`))).toEqual([]);
  });
  test('the roll reads no width: the same tree at every width (no width read in the roll or its view)', () => {
    for (const f of ['src/components/organic/proving/InstitutionsRoll.jsx', 'src/components/organic/proving/institutionsView.js']) {
      const src = readFileSync(join(ROOT, f), 'utf8');
      expect(src, f).toMatch(/^export /m);
      expect(src, f).not.toMatch(/useIsMobile|matchMedia|innerWidth/); // anchored: the line above proves src is the module, which exports
    }
  });
});

// ── E-27 point 3 (P2): A FABRIC ROW NAMED AS A PERSON'S HOUSE ──────────────────────────────────────────────────────────
/**
 * THE HAND-BUILT CASE (the chair's E-27 points 3 and 4 (P2)): no generated town has a person whose card names a fabric row
 * as its house (an older save can), so neither the fixtures nor the corpus hold one. The thorp, with its first person's
 * card made to name its first fabric row as that person's house, public on the players' copy. The live tab hands a fabric
 * card its house, category, label and services and no contact; on both audiences the roll's words equal the live tab's.
 */
describe('E-27 (P2): a fabric row a person\'s card names as its house prints no contact, as the live tab prints none', () => {
  const now = {};
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    const T = born('thorp', 'look-thorp');
    const fabricRow = (T.institutions || []).find((inst) => housesAndFabricOf(T, 'owner').fabric.some((e) => e.inst === inst));
    const person = (T.npcs || [])[0];
    person.institution = { kind: 'house', key: fabricRow.name, title: 'Keeper', veiled: false };
    now.named = fabricRow.name;
    for (const state of Object.keys(STATES)) {
      const { project } = STATES[state];
      now[state] = await wordsOf(T, STATES, state);
      const rec = project(T);
      const { fabric } = housesAndFabricOf(rec, STATES[state].audience);
      now[`${state} faced`] = fabric.filter((e) => e.face && e.face.name).length;
    }
  }, 600000);
  test('on both audiences the fabric entry\'s words equal the live card\'s', () => {
    // NON-VACUITY: the record hands the fabric row a contact on both audiences, which the live card does not print.
    expect(now['owner faced']).toBe(1);
    expect(now['players stamped at rest faced']).toBe(1);
    expect([...now.owner.faults, ...now['players stamped at rest'].faults]).toEqual([]);
  });
});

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
        const runText = strayRunTextOf(view.container).stray;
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

// ── I6: THE BACKS EDITOR'S POWERS (the chair's ruling of LOOK HOUSES 7's table) ──────────────────────────────────────────
/**
 * The editor's powers stand A to Z on the page; the stored choice is written exactly as today. On the owner's page in edit
 * mode, each side opens the same house's editor, presses every power not yet chosen and then Done: the roll's powers are the
 * live editor's in the helper's order, and what the roll hands the store equals what the live tab hands it for the same
 * presses. NON-VACUITY: on some town the live editor's order is not A to Z, so the two orders part.
 */
async function editorOf(El, rec, label) {
  const calls = [];
  const was = useStore.getState().applyUserEditAction;
  await act(async () => { useStore.setState({ editMode: true, applyUserEditAction: (...a) => { calls.push(a); } }); });
  const view = await mount(<El settlement={rec} canAuthor publicDossier={false} playerView={false} />, rec, 'owner');
  const c = view.container;
  const opener = label ? c.querySelector(`button[aria-label="Edit who ${label} backs"]`) : c.querySelector('button[aria-label^="Edit who "]');
  const at = opener ? opener.getAttribute('aria-label').replace(/^Edit who /, '').replace(/ backs$/, '') : null;
  if (opener) await act(async () => { fireEvent.click(opener); });
  const editor = c.querySelector('[data-testid="institution-backs-editor"]');
  const powers = editor ? [...editor.querySelectorAll('button[aria-pressed]')] : [];
  const names = powers.map((b) => b.textContent);
  for (const b of powers) if (b.getAttribute('aria-pressed') !== 'true') await act(async () => { fireEvent.click(b); });
  const done = editor?.querySelector('button[aria-label^="Done editing who "]');
  if (done) await act(async () => { fireEvent.click(done); });
  cleanup();
  await act(async () => { useStore.setState({ editMode: false, applyUserEditAction: was }); });
  return { label: at, names, calls };
}
describe('I6: the Backs editor\'s powers A to Z on the page; the stored choice written as the live editor writes it', () => {
  const now = {};
  beforeAll(async () => {
    shim(); await loadGenerationLawPayloads(); await loadVoices();
    for (const t of FIXTURE_TOWNS) {
      const rec = born(t.settType, t.seed);
      const live = await editorOf(InstitutionsTab, rec, null);
      const roll = await editorOf(InstitutionsRoll, rec, live.label);
      now[t.seed] = { live, roll };
    }
  }, 600000);
  test('the roll\'s powers are the live editor\'s in the helper\'s order, and the store is handed the same', () => {
    const faults = [];
    for (const [at, { live, roll }] of Object.entries(now)) {
      if (!live.label) continue;
      if (JSON.stringify(roll.names) !== JSON.stringify(orderByName(live.names, (n) => n))) faults.push(`${at}: the roll's powers ${JSON.stringify(roll.names)}`);
      if (JSON.stringify(roll.calls) !== JSON.stringify(live.calls)) faults.push(`${at}: the roll hands the store ${JSON.stringify(roll.calls)}, the live tab ${JSON.stringify(live.calls)}`);
    }
    const parted = Object.values(now).filter(({ live }) => live.label && live.calls.length && JSON.stringify(live.names) !== JSON.stringify(orderByName(live.names, (n) => n)));
    expect(parted.length, 'NON-VACUITY: a town whose live editor is not A to Z, and a choice written').toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });
});

// ── E-28 point 6: THE LINK'S FORM ──────────────────────────────────────────────────────────────────────────────────────
/**
 * THE LINK'S FORM (the chair's E-28 point 6): on a rebuilt tab a name that is a link is drawn as the kit draws a link, in
 * the colour and weight of the words it stands in with the kit's hairline underline, never in the old link's gold and
 * bold. Mounted as the app mounts the tab (the dossier's entity index provided, so a name resolves to the live link), on
 * the owner's page and on a players' page at rest: every live link the roll draws reads the look's constant as its own
 * style. No link is exempt: the live voice draws no link (E-38 point 6), so a link inside the card's quote would be read
 * as any other, and the arm holds that none stands there.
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
        const links = [...view.container.querySelectorAll('button[data-entity-type], button[aria-haspopup="dialog"]')];
        const off = links.filter((b) => b.style.color !== 'inherit' || b.style.fontWeight !== 'inherit' || !/--_hairline/.test(b.style.textDecorationColor || ''));
        now[`${t.seed} / ${state}`] = { links: links.length, inVoice: links.filter((b) => b.closest('[data-testid="card-voice"]')).length, off: off.map((b) => `${b.textContent}: ${b.style.color} ${b.style.fontWeight}`) };
        cleanup();
      }
    }
  }, 600000);
  test('each link in the colour and weight of its words, with the hairline underline', () => {
    expect(now['look-city / owner'].links, 'NON-VACUITY: the city resolves its names to the live links').toBeGreaterThan(100);
    expect(now['look-city / players stamped at rest'].links).toBeGreaterThan(50);
    expect(Object.values(now).reduce((n, r) => n + r.inVoice, 0), 'the voice draws no link on any page of this arm').toBe(0);
    expect(Object.entries(now).flatMap(([at, r]) => r.off.slice(0, 3).map((x) => `${at}: ${x} (${r.off.length} in all)`))).toEqual([]);
  });
});

// ── THE PATTERN'S GUARD (E-34; the module tests/ui/lookPatternGuard.js, picked whole from the look's lane) ───────────────
/**
 * THE TABLE (LOOK HOUSES 3, unit 0): every state of the module's table (FACE_STATES, the reader's own names, each through
 * the product's own roads and the host's own step), on both fixture towns, on the hand-built case of E-27 (P2), and on
 * every birth of the corpus (E-40 point 4 (ii): measured on LOOK HOUSES 3's container, the whole table runs under five
 * minutes, the sixty births in 272 s and the fixture towns with the hand-built case in 16 s, so every run takes it whole).
 * Each page is mounted once a
 * side through the module's tracked reads, and held by: (a) the characters' comparison and its PENDING list as built,
 * first paint and every fold open, with the players' rule on every page that is not the owner's, and the counts, figures
 * and runs as (a) and (c) above hold them; (b) THE ORDER: the figures in the page's order (first paint and every fold
 * open), the runs in the live order, the houses of each run in the live order, the names of each Backs line and of each
 * Services line in the live order; (c) EVERY ATTRIBUTE on every page that is not the owner's, less the roll's constants;
 * (d) THE TRACKED READS: the roll reads no field the live tab does not read in the same state.
 */
const lower = (s) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
/** The live tab's lists, in its order: the runs, the houses of each run, the names of each Backs and Services line. */
function liveOrdersOf(c) {
  const lists = {};
  for (const [roll, sel] of [['stack', '[data-testid="institutions-stack"]'], ['fabric', '[data-testid="institutions-fabric"]']]) {
    const cards = [...(c.querySelector(sel)?.querySelectorAll('[data-testid="institution-card"]') || [])];
    const cats = cards.map((card) => [...card.firstElementChild.children].slice(1).find((el) => !el.dataset.testid && !MARKS.has(el.textContent))?.textContent || '');
    const runs = [];
    cards.forEach((card, i) => { if (i === 0 || cats[i] !== cats[i - 1]) runs.push({ word: lower(cats[i]), ids: [] }); runs[runs.length - 1].ids.push(card.id); });
    lists[`${roll}: the runs`] = runs.map((r) => r.word);
    runs.forEach((r, k) => { lists[`${roll}: run ${k}'s houses`] = r.ids; });
    for (const card of cards) {
      const backs = card.querySelector('[data-testid="institution-backs"]');
      if (backs) lists[`${card.id}: Backs`] = [...backs.children].slice(1).filter((el) => !el.dataset.testid && el.tagName !== 'BUTTON').map((el) => lower(el.textContent));
      const svc = [...card.querySelectorAll('[data-testid="institution-service"]')];
      if (svc.length) lists[`${card.id}: Services`] = svc.map((el) => lower(el.textContent));
    }
  }
  return lists;
}
/** The roll's lists, read as the live tab's are. */
function rollOrdersOf(c) {
  const lists = {};
  const group = c.querySelector('h3.lk-group');
  const entries = [...c.querySelectorAll('section.lk-entry')];
  for (const roll of ['stack', 'fabric']) {
    const mine = entries.filter((e) => (group && (group.compareDocumentPosition(e) & 4) ? 'fabric' : 'stack') === roll);
    const runs = [];
    for (const e of mine) {
      const word = e.querySelector('.lk-entry__key')?.textContent || e.querySelector('.lk-entry__parts')?.textContent;
      if (word || runs.length === 0) runs.push({ word: lower(word), ids: [] });
      runs[runs.length - 1].ids.push(e.id);
    }
    if (runs.length) lists[`${roll}: the runs`] = runs.map((r) => r.word);
    runs.forEach((r, k) => { lists[`${roll}: run ${k}'s houses`] = r.ids; });
    for (const e of mine) {
      const backs = e.querySelector('[data-testid="institution-backs"]');
      if (backs) lists[`${e.id}: Backs`] = [...backs.children].filter((el) => !el.matches('.lk-houses-mark, .lk-houses-verb')).map((el) => lower(el.textContent));
      const svc = [...e.querySelectorAll('[data-testid="institution-services"] > .lk-houses-name')];
      if (svc.length) lists[`${e.id}: Services`] = svc.map((el) => lower(el.textContent));
    }
  }
  return lists;
}
/**
 * THE OWNER'S ORDER (E-71 point 2, E-73 point 2; the chair's rulings of LOOK HOUSES 7's table): what the roll owes is the
 * LIVE page's members in the helper's order. Each roll's cards by their printed category word, then A to Z by their printed
 * label; each Backs and Services line's names A to Z. The live tab itself keeps today's order until its switch.
 */
function liveHousesOf(c) {
  return [['stack', '[data-testid="institutions-stack"]'], ['fabric', '[data-testid="institutions-fabric"]']].flatMap(([roll, sel]) =>
    [...(c.querySelector(sel)?.querySelectorAll('[data-testid="institution-card"]') || [])].map((card) => ({ roll, id: card.id,
      cat: [...card.firstElementChild.children].slice(1).find((el) => !el.dataset.testid && !MARKS.has(el.textContent))?.textContent || '',
      label: card.firstElementChild.firstElementChild?.textContent || '' })));
}
/**
 * The live page read with its cards SET IN THE RULED ORDER for the length of `read` (a figure inside a house's name or
 * card moves with the house), then put back as they stood before React renders again.
 */
function inRuledOrder(c, read) {
  const houses = liveHousesOf(c);
  const cards = [...c.querySelectorAll('[data-testid="institution-card"]')];
  const at = new Map(houses.map((h, i) => [h, i]));
  // each roll's cards are the only children of their stack (InstitutionsTab's FLUSH_STACK), so appending moves them in place
  const stacks = [...new Set(cards.map((card) => card.parentElement))];
  if (stacks.some((st) => [...st.children].some((ch) => !cards.includes(ch)))) throw new Error('a live stack holds more than its cards');
  for (const roll of ['stack', 'fabric']) {
    for (const h of orderByGroup(houses.filter((x) => x.roll === roll), { groupOf: (x) => x.cat, nameOf: (x) => x.label }).flatMap((g) => g.members)) {
      const card = cards[at.get(h)]; card.parentElement.appendChild(card);
    }
  }
  const out = read();
  for (const card of cards) card.parentElement.appendChild(card);
  return out;
}
/** The live page's cards, breaks and lists, each set in the ruled order. */
function ruledLive(c, { cards = null, breaks = null, orders = null }) {
  const houses = liveHousesOf(c).map((h, at) => ({ ...h, at }));
  const ruled = ['stack', 'fabric'].flatMap((roll) => orderByGroup(houses.filter((h) => h.roll === roll), { groupOf: (h) => h.cat, nameOf: (h) => h.label }).flatMap((g) => g.members));
  const out = {};
  if (cards) out.cards = ruled.map((h) => cards[h.at]);
  if (breaks) out.breaks = ruled.map((h, i) => `${h.roll}:${i === 0 || ruled[i - 1].roll !== h.roll || ruled[i - 1].cat !== h.cat ? 'break' : 'same'}`);
  if (orders) {
    out.orders = {};
    for (const [k, v] of Object.entries(orders)) {
      if (/^(stack|fabric): (the runs|run \d+'s houses)$/.test(k)) continue;
      out.orders[k] = /: (Backs|Services)$/.test(k) ? orderByName(v, (x) => x) : v;
    }
    for (const roll of ['stack', 'fabric']) {
      const mine = ruled.filter((h) => h.roll === roll);
      if (!mine.length) continue;
      const runs = [];
      mine.forEach((h, i) => { if (i === 0 || h.cat !== mine[i - 1].cat) runs.push({ word: lower(h.cat), ids: [] }); runs[runs.length - 1].ids.push(h.id); });
      out.orders[`${roll}: the runs`] = runs.map((r) => r.word);
      runs.forEach((r, k) => { out.orders[`${roll}: run ${k}'s houses`] = r.ids; });
    }
  }
  return out;
}
/**
 * THE ROLL'S CONSTANTS (c): the kit's and the roll's own classes (`lk-`, and the kit's surface `oc-surface`), the "?"
 * mark's role, the two marks of the Button primitive the kit's "?" is drawn with since K1 (E-57 point 6 (c): its classes
 * `oc-m-press` and `sf-btn`, the same on every button of the app, as Services' guard names them), the roll's test hooks that the live tab also
 * uses as hooks, and each run's address, which is built from the category word the page prints (runAddressOf). Nothing
 * else of the roll's markup is excused: every other value is one the live page carries or words it prints.
 */
function rollConstant(name, value) {
  if (name === 'class') return value.split(/\s+/).every((k) => !k || k.startsWith('lk-') || ['oc-surface', 'oc-m-press', 'sf-btn'].includes(k));
  if (name === 'role') return value === 'img'; // the kit's "?" mark, the same on every page (LOOK FACE CHECK 1's twin-only markup)
  if (name === 'id') return /^institutions-run-/.test(value);
  if (name === 'data-testid') return /^institution(s)?-/.test(value) || value === 'card-voice';
  return false;
}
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
/** One page of the table, both sides, every arm: its faults. */
async function tablePage(p) {
  const audience = p.props.publicDossier || p.props.playerView ? 'player' : 'owner';
  const out = {}; let carried = null; let attrFaults = []; let attrN = 0; let runText = { stray: [], runs: 0 };
  for (const [side, El] of [['live', InstitutionsTab], ['roll', InstitutionsRoll]]) {
    const tr = trackReads(p.record);
    const view = await mount(<El settlement={tr.record} {...p.props} />, tr.record, p.voices);
    const c = view.container;
    const visible = chars(c, true); const colonsSeen = labelColonsOf(c, true); const firstFigures = side === 'live' ? inRuledOrder(c, () => figuresOf(c, true)) : figuresOf(c, true);
    const cards = side === 'live' ? liveCardsOf(c) : rollEntriesOf(c);
    const breaks = side === 'live' ? liveBreaksOf(c) : rollBreaksOf(c);
    const digits = (c.textContent.match(/\d/g) || []).length;
    await openEverything(c);
    const orders = side === 'live' ? liveOrdersOf(c) : rollOrdersOf(c);
    const owed = side === 'live' ? ruledLive(c, { cards, breaks, orders }) : { cards, breaks, orders };
    if (side === 'live') carried = carriedBy(c);
    else if (p.players) { attrFaults = attributeFaults(carried, c, rollConstant); attrN = attributesOf(c).length; }
    if (side === 'roll') runText = strayRunTextOf(c);
    out[side] = { visible, all: chars(c, false), labelColons: { visible: colonsSeen, all: labelColonsOf(c, false) }, firstFigures, allFigures: side === 'live' ? inRuledOrder(c, () => figuresOf(c, false)) : figuresOf(c, false), ...owed, digits, fields: tr.fields };
    cleanup();
  }
  const faults = [];
  for (const pin of ['visible', 'all']) {
    const live = new Map(out.live[pin]);
    const ctx = { pin, audience, labelColons: out.roll.labelColons[pin] };
    if (p.players) for (const d of more(withColonsOwed(live, ctx), out.roll[pin])) faults.push(`${pin}: the players' roll prints more: ${d}`);
    for (const x of PENDING) x.apply(live, p.record, out.roll[pin], ctx);
    for (const d of differ(live, out.roll[pin])) faults.push(`${pin}: ${d}`);
  }
  if (out.live.digits !== out.roll.digits) faults.push(`figures: live ${out.live.digits} digit(s), roll ${out.roll.digits}`);
  if (JSON.stringify(out.live.breaks) !== JSON.stringify(out.roll.breaks)) faults.push(`runs: live ${out.live.breaks.join(',')} roll ${out.roll.breaks.join(',')}`);
  if (JSON.stringify(out.live.cards) !== JSON.stringify(out.roll.cards)) faults.push('counts: the entries are not the live cards, one for one');
  faults.push(...figureOrderFaults(out.live.firstFigures, out.roll.firstFigures).map((f) => `first paint: ${f}`));
  faults.push(...figureOrderFaults(out.live.allFigures, out.roll.allFigures).map((f) => `every fold open: ${f}`));
  for (const list of new Set([...Object.keys(out.live.orders), ...Object.keys(out.roll.orders)])) faults.push(...rowOrderFaults(list, out.live.orders[list] || [], out.roll.orders[list] || []));
  faults.push(...attrFaults.map((f) => `attribute: ${f}`));
  faults.push(...readFaults(out.live.fields, out.roll.fields));
  faults.push(...runText.stray.map((s) => `a run's own text: ${s}`));
  return { faults, houses: out.roll.cards.length, lists: Object.keys(out.live.orders).length, attributes: attrN, runs: runText.runs };
}
/** Every page of the table for one town, each distinct input once: { 'state / face': result }. */
async function tableOf(T) {
  const done = new Map(); const res = {};
  for (const p of await pagesOf(T, { vi })) {
    const key = `${inputOf(p)}|${p.players}`;
    if (!done.has(key)) done.set(key, await tablePage(p));
    res[`${p.state} / ${p.face}`] = done.get(key);
  }
  return res;
}
const faultsOf = (res, at) => Object.entries(res).flatMap(([k, r]) => r.faults.slice(0, 4).map((f) => `${at} / ${k}: ${f}${r.faults.length > 4 ? ` (${r.faults.length} in all)` : ''}`));

describe('THE PATTERN\'S GUARD on the two fixture towns and the hand-built case: every state of the table, every arm', () => {
  const now = {};
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (const t of FIXTURE_TOWNS) now[t.seed] = await tableOf(born(t.settType, t.seed));
    // E-27 (P2), the hand-built case, through every state (the module's HAND_BUILT_STATE)
    const T = born('thorp', 'look-thorp');
    const fabricRow = (T.institutions || []).find((inst) => housesAndFabricOf(T, 'owner').fabric.some((e) => e.inst === inst));
    T.npcs[0].institution = { kind: 'house', key: fabricRow.name, title: 'Keeper', veiled: false };
    now['hand-built: a fabric row named as a person\'s house'] = await tableOf(T);
    // E-52 point 4 (accepted E-56 point 5): THE THORP LAID UNDER SIEGE, the hand-built town Services' guard carries, so
    // that a stopped service's trailing mark stands in a Services run and its place is held (unit A's plant A2)
    const S = born('thorp', 'look-thorp');
    S.stress = [...(Array.isArray(S.stress) ? S.stress : S.stress ? [S.stress] : []), { type: 'under_siege', label: 'Under siege' }];
    now['hand-built: the thorp laid under siege'] = await tableOf(S);
    now.marks = (() => { const { entries } = housesAndFabricOf(S, 'owner'); const m = marksOf(S, entries);
      return entries.flatMap((e) => e.services || []).filter((svc) => serviceMarkWords(svc, m.serviceStoppedBy, m.serviceShortBy)).length; })();
    // LOOK HOUSES 7 (H2): WHERE THE RULE'S ORDER IS NOT THE LIVE TAB'S. No generated town names a house so that the two
    // orders part (the houses' table: no page of the corpus moves), so the thorp is given three houses in one of its
    // categories, a leading article and two runs of digits, which the live tab's comparison sets otherwise than the rule.
    const O = born('thorp', 'look-thorp');
    const cat = housesAndFabricOf(O, 'owner').houses[0].category;
    O.institutions = [...O.institutions, ...['The Almonry', 'Stall 9', 'Stall 10'].map((name) => ({ name, category: cat }))];
    now['hand-built: names the rule orders otherwise'] = await tableOf(O);
    now.moved = (() => { const live = institutionsWithServices(O, { audience: 'owner' }).filter((e) => !e.fabric).map((e) => e.label);
      const ruled = orderByGroup(institutionsWithServices(O, { audience: 'owner' }).filter((e) => !e.fabric), { groupOf: (e) => tokenCase(e.category), nameOf: (e) => e.label }).flatMap((g) => g.members).map((e) => e.label);
      return live.filter((l, i) => l !== ruled[i]).length; })();
  }, 900000);
  test('every state the module names is run on each town, and each page holds every arm', () => {
    const { marks, moved, ...towns } = now;
    expect(marks, 'NON-VACUITY: the siege marks services of the thorp\'s houses').toBeGreaterThan(0);
    expect(moved, 'NON-VACUITY: the hand-built houses stand otherwise in the live order than in the rule\'s').toBeGreaterThan(0);
    for (const [at, res] of Object.entries(towns)) {
      const states = new Set(Object.keys(res).map((k) => k.split(' / ')[0]));
      expect([...states], at).toEqual(FACE_STATES.map((s) => s.name));
    }
    // NON-VACUITY: the city's owner page prints its 73 houses and reads its lists; a players' page reads attributes
    expect(now['look-city']['the owner\'s page / the owner\'s own dossier'].houses).toBe(73);
    expect(now['look-city']['the owner\'s page / the owner\'s own dossier'].lists).toBeGreaterThan(100);
    expect(now['look-city']['players at rest, stamped / link'].attributes).toBeGreaterThan(100);
    // NON-VACUITY of unit A's arm: the city's owner page holds its runs of names, each read for text of its own
    expect(now['look-city']['the owner\'s page / the owner\'s own dossier'].runs).toBeGreaterThan(100);
    expect(Object.entries(towns).flatMap(([at, res]) => faultsOf(res, at))).toEqual([]);
  });
});

describe.each(CORPUS_SIZES)('THE PATTERN\'S GUARD on the corpus: ten %s births, every state of the table', (size) => {
  const now = {};
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (let i = 0; i < CORPUS_PER_SIZE; i++) now[`houses-roll-${size}-${i}`] = await tableOf(born(size, `houses-roll-${size}-${i}`));
  }, 1800000);
  test('no fault on any page of the table', () => {
    expect(Object.keys(now)).toHaveLength(CORPUS_PER_SIZE);
    expect(Object.entries(now).flatMap(([at, res]) => faultsOf(res, at))).toEqual([]);
  });
});
