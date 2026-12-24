/**
 * @vitest-environment jsdom
 *
 * servicesBillProves.test.jsx: THE SERVICES TAB'S OWN GUARDS (drafted by LOOK HOUSES 2, born on the pattern's module by
 * LOOK HOUSES 4, 2026-12-11). The bill was built beside the old Services tab and held to its words by this file; at the
 * switch (T-19 of the twentieth chair, 2026-12-14) it took the old tab's path and name, and THE ARMS THAT COMPARED IT WITH
 * THE OLD TAB LEFT WITH THE OLD TAB (the pattern's guard, (a) to (e) on the table; S4; (j) the two states on all sixty):
 * the old tab's own tests hold the tab from then on. THE ARMS THAT READ THE TAB ALONE STAY: (f) THE TWINS (counted as no
 * proof); (g) THE COUNTER (against the record of tests/design/dossierDeviceCeilings.base.json) and THE TELLS; (h) EVERY
 * NAME A LINK; (i) THE LINK'S FORM; THE BAND'S SHEET.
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
import { entityAnchor, entityIdFor, serviceEntityOf } from '../../src/domain/dossier/entityLinks.js';
import ServicesTab from '../../src/components/new/tabs/ServicesTab.jsx';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import { servicesOf } from '../../src/components/new/tabs/servicesView.js';
import { institutionDisplayName } from '../../src/domain/display/institutionDisplayName.js';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { useDossierEntityNav } from '../../src/components/dossier/useNavigateToEntity.js';
import {
  FACE_STATES,
} from './lookPatternGuard.js';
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
/** The live tab's mount (OutputContainer :: case 'services'), the bill mounted the same way. */
const page = (El, rec, props) => <El services={rec.availableServices} settlement={rec} narrativeNote={null} {...props} />;


const shim = () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = function scrollIntoView() {};
};
const ready = async () => { shim(); await loadGenerationLawPayloads(); await loadVoices(); };

async function openEverything(container) {
  const opened = new Set();
  for (let round = 0; round < 12; round++) {
    const closed = [...container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
    if (closed.length === 0) break;
    for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
  }
  // the live tab's categories are buttons that are open on first paint; the bill's are <details>, open on first paint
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
/** A character the bill prints more often than the live tab (a players' page may print nothing the live page does not). */
const more = (live, bill) => [...bill.entries()].filter(([ch, n]) => n > (live.get(ch) || 0)).map(([ch, n]) => `${JSON.stringify(ch)}: live ${live.get(ch) || 0}, bill ${n}`);

async function mount(el, rec, voices) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>{el}</VoicesAudience>); });
  return view;
}





/**
 * THE SEARCH TYPED, SINCE THE PAGE'S OWN FIELD LEFT (the owner's word of 02:22 UTC on 2026-12-20, AA-8 point 6: the search at
 * the top is the dossier's only one). A found service is drawn among the dossier's results by the page's own piece; the
 * arms that typed into the page's field read those found forms instead: for the names of the page's own rows (at most
 * twelve), each query's results with every group's rest drawn by its press, handed to `read` and unmounted.
 */
const SERVICES_TAB = [{ id: 'services', label: 'Services' }];
async function eachFound(rec, { props, voices, audience }, read, wrap = (el) => el) {
  const names = [...new Set(Object.values(servicesOf(rec, rec.availableServices, audience) || {}).flat().map((r) => r?.name).filter(Boolean))].slice(0, 12);
  for (const q of names) {
    const view = await mount(wrap(<DossierSearchResults settlement={rec} query={q} tabs={SERVICES_TAB} publicDossier={props.publicDossier} playerView={props.playerView} onOpenTab={() => {}} />), rec, voices);
    for (const more of [...view.container.querySelectorAll('.lk-chrome-more button')]) await act(async () => { fireEvent.click(more); });
    read(view.container, q);
    view.unmount();
  }
}


// ── (f) THE TWINS ────────────────────────────────────────────────────────────────────────────────────────────────────
/** dossierHouseTwins.test.jsx :: twinOf, verbatim. */
function twinOf(T, pg) {
  const kept = new Set((pg.institutions || []).map((i) => i?.name));
  const hidden = new Set((T.institutions || []).map((i) => i?.name).filter((n) => n && !kept.has(n)));
  const t = structuredClone(T);
  const gone = (i) => !!i && hidden.has(i.name);
  t.institutions = (t.institutions || []).filter((i) => !gone(i));
  const buckets = t.defenseProfile?.institutions;
  if (buckets) for (const k of Object.keys(buckets)) if (Array.isArray(buckets[k])) buckets[k] = buckets[k].filter((i) => !gone(i));
  const av = t.availableServices;
  if (av) for (const k of Object.keys(av)) if (Array.isArray(av[k])) av[k] = av[k].filter((r) => !hidden.has(r?.institution));
  const chainKey = (c) => `${c?.chainId ?? c?.id}|${c?.status}`;
  const shown = new Set((pg.economicState?.activeChains || []).map(chainKey));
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

describe('(f) THE TWINS: the bill\'s players\' page against the town less every house its page hides', () => {
  const found = {};
  beforeAll(async () => {
    await ready();
    const seeds = Object.keys(JSON.parse(readFileSync(join(HERE, 'dossierHouseTwins.base.json'), 'utf8')));
    for (const seed of seeds) {
      const size = /^look-twins-([a-z]+)-\d+$/.exec(seed)[1];
      const T = born(size, seed);
      for (const [state, project] of Object.entries(TWIN_STATES)) {
        const pg = project(T);
        const { twin } = twinOf(T, pg);
        const pages = [];
        for (const rec of [pg, project(twin)]) {
          const view = await mount(page(ServicesTab, rec, { publicDossier: true, playerView: true }), rec, 'reader');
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

// ── (g) THE COUNTER (tests/design/dossierDeviceCeilings.test.jsx's definitions, as the Institutions guard mirrors them) ───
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
 * the kit's feigned small capitals that the bill's sheet does not set back to the plain word. The Services tab prints no
 * voice, so no rule is carved out: `voiceRules` and every other rule at zero.
 * THE PROVIDER'S LINK, NAMED: a row's provider is the live InstitutionLink (its trigger, the house's card it opens in
 * place), drawn as the live row draws it; its roundings are carved out BY THE LIVE COMPONENT'S OWN ELEMENTS (the trigger,
 * `aria-haspopup="dialog"`, and the card's `role="dialog"` with its `role="presentation"` ground; never by a style's
 * value: the chair's E-21 point 3), counted apart as `linkRounded` and held to the live tab's own count for the same town.
 */
// RE-AIMED (POP-UPS 9, P1): the trigger is known by its own mark (it claims no pop-up now; the profile is a page in the tab's place).
const ofTheLink = (el) => el.matches('[data-entity-type="institution"]') || !!el.closest('[role="dialog"], [role="presentation"]');
const FEIGNED_CAPS = [...readFileSync(join(ROOT, 'src/styles/organicDevices.css'), 'utf8').matchAll(/(\.lk-[a-z_-]+)\s*\{[^}]*text-transform:\s*uppercase/g)].map((m) => m[1].slice(1));
const PLAIN_HERE = []; // the bill's sheet sets no kit capitals back: the kit's labels are its labels
/** The kit's own label classes the bill prints as the kit prints them. */
const KIT_LABELS = ['lk-entry__key', 'lk-entry__label', 'lk-word', 'lk-group', 'lk-sechead__text'];
function tellsOf(root) {
  const text = root.textContent || '';
  const pictographs = [...text].filter((ch) => /\p{Extended_Pictographic}/u.test(ch) && ch !== '✦' && ch !== '✎').length;
  let rounded = 0; let linkRounded = 0; let shadowed = 0; let voiceRules = 0; let otherRules = 0;
  for (const el of root.querySelectorAll('*')) {
    if (el.closest('.lk-pill')) continue;
    const r = el.style?.borderRadius; const s = el.style?.boxShadow;
    if (r && !/^0(px)?$/.test(r) && (framed(el.style) || filled(el.style) || ['top', 'right', 'bottom', 'left'].some((w) => drawn(side(el.style, w))))) { if (ofTheLink(el)) linkRounded++; else rounded++; }
    if (s && s !== 'none') shadowed++;
    if (el.style && side(el.style, 'left')[0] >= 2 && drawn(side(el.style, 'left'))) { if (el.matches('[data-testid="card-voice-dm"]')) voiceRules++; else otherRules++; }
  }
  const feigned = FEIGNED_CAPS.filter((c) => root.querySelector(`.${c}`) && !PLAIN_HERE.includes(c) && !KIT_LABELS.includes(c));
  return { pictographs, rounded, linkRounded, shadowed, voiceRules, otherRules, feigned };
}

describe('(g) THE COUNTER: the bill\'s devices at or below the live Services tab\'s record, per fixture town and state', () => {
  const now = {}; const tells = {}; const liveLink = {}; const liveLinks = {}; const typed = {};
  const record = JSON.parse(readFileSync(join(ROOT, 'tests', 'design', 'dossierDeviceCeilings.base.json'), 'utf8'));
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, st] of Object.entries(STATES)) {
        const { project, props, voices } = st;
        const rec = project(T);
        const live = await mount(page(ServicesTab, rec, props), rec, voices);
        await openEverything(live.container);
        liveLink[`${t.seed} / ${state}`] = tellsOf(live.container).linkRounded;
        liveLinks[`${t.seed} / ${state}`] = live.container.querySelectorAll('[data-entity-type="institution"]').length;
        cleanup();
        const view = await mount(page(ServicesTab, rec, props), rec, voices);
        await openEverything(view.container);
        now[`${t.seed} / ${state}`] = devicesOf(view.container);
        tells[`${t.seed} / ${state}`] = tellsOf(view.container);
        // the page at rest draws no field and no clear control of its own (the owner's word of 02:22 UTC)
        const own = view.container.querySelectorAll('input, .lk-services-clear').length;
        cleanup();
        // the search typed: each found service as the one search draws it, no box, stripe, pill or bar (as the field's were)
        const found = [];
        await eachFound(rec, st, (c) => { if (c.querySelector('[data-search-object="service"]')) found.push({ cell: devicesOf(c), tells: tellsOf(c) }); });
        typed[`${t.seed} / ${state}`] = { found, own };
        cleanup();
      }
    }
  }, 600000);
  test('each count at or below the live tab\'s, and no more sizes of writing', () => {
    const rose = [];
    for (const [at, cell] of Object.entries(now)) {
      const [town, state] = at.split(' / ');
      const live = record[town][state].services;
      ['boxes', 'stripes', 'stripe colours', 'pills', 'bars'].forEach((name, i) => { if (cell[i] > live[i]) rose.push(`${at}: ${name} ${live[i]} -> ${cell[i]}`); });
      if (cell[5].length > live[5].length) rose.push(`${at}: sizes ${live[5].length} -> ${cell[5].length} [${cell[5]}]`);
    }
    expect(Object.keys(now)).toHaveLength(4);
    expect(rose).toEqual([]);
  });
  test('THE TELLS: no box, pill, bar or stripe of the bill\'s own, no pictograph, shadow, rounding or feigned capitals', () => {
    const left = [];
    for (const [at, cell] of Object.entries(now)) {
      const k = tells[at];
      if (cell[0] || cell[1] || cell[3] || cell[4]) left.push(`${at}: boxes ${cell[0]} stripes ${cell[1]} pills ${cell[3]} bars ${cell[4]}`);
      if (k.pictographs || k.rounded || k.shadowed || k.otherRules || k.voiceRules || k.feigned.length || k.linkRounded !== liveLink[at]) left.push(`${at}: ${JSON.stringify(k)} (the live link's roundings ${liveLink[at]})`);
    }
    expect(FEIGNED_CAPS).toEqual(expect.arrayContaining(['lk-entry__key', 'lk-word']));
    // RE-AIMED (POP-UPS 9, P1): a provider's profile is a page drawn in the tab's place, opened by no fold, so the live tab draws
    // no card in its flow and no rounding of one; the carve-out's subject, the providers' links, is anchored as drawn below.
    expect(liveLink['look-city / owner'], 'NON-VACUITY: the city\'s owner page opens its providers\' cards').toBe(0);
    expect(liveLinks['look-city / owner'], 'NON-VACUITY: the city\'s owner page draws its providers\' links').toBeGreaterThan(0);
    for (const [at, { found, own }] of Object.entries(typed)) {
      if (own !== 0) left.push(`${at}: the page draws ${own} field or clear control(s) of its own`);
      if (!found.length) left.push(`${at}, the search typed: NOT VACUOUS: no service found`);
      for (const { cell, tells: k } of found) {
        if (cell[0] || cell[1] || cell[3] || cell[4] || k.pictographs || k.rounded || k.shadowed || k.otherRules) left.push(`${at}, the search typed: boxes ${cell[0]} stripes ${cell[1]} pills ${cell[3]} bars ${cell[4]} ${JSON.stringify(k)}`);
      }
    }
    expect(left).toEqual([]);
  });
});

// ── (h) EVERY NAME A LINK ────────────────────────────────────────────────────────────────────────────────────────────
describe('(h) EVERY NAME A LINK: a link to a service lands on that service\'s own entry, every category open or shut', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices, audience }] of Object.entries(FIXTURE_STATES)) {
        const rec = project(T);
        const services = servicesOf(rec, rec.availableServices, audience);
        const rows = Object.values(services || {}).flat();
        const view = await mount(page(ServicesTab, rec, props), rec, voices);
        const c = view.container;
        const misses = [];
        const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView');
        for (const folds of ['open', 'shut']) {
          for (const svc of rows) {
            const entity = serviceEntityOf(svc);
            const anchor = entityAnchor('service', entity);
            if (folds === 'shut') for (const d of c.querySelectorAll('details')) d.open = false;
            const own = [...c.querySelectorAll('[id]')].filter((el) => el.id === anchor);
            if (own.length !== 1 || !own[0].matches('section.lk-entry')) { misses.push(`${anchor}: not one entry of its own`); continue; }
            scrolled.mockClear();
            await act(async () => { useStore.getState().focusEntity(entityIdFor('service', entity)); });
            const landed = scrolled.mock.contexts.filter((el) => el.querySelector?.(`[id="${anchor}"]`) === own[0]);
            const shutAround = own[0].closest('details') && !own[0].closest('details').open;
            if (scrolled.mock.calls.length !== 1 || landed.length !== 1 || shutAround) misses.push(`${anchor} (folds ${folds}): landed ${scrolled.mock.calls.length} time(s), ${landed.length} on its own entry${shutAround ? ', its category left shut' : ''}`);
            await act(async () => { useStore.getState().clearFocusedEntity(); });
          }
        }
        scrolled.mockRestore();
        const ids = [...c.querySelectorAll('[id]')].map((el) => el.id);
        if (new Set(ids).size !== ids.length) misses.push('an address is held twice');
        now[`${t.seed} / ${state}`] = { misses, rows: rows.length };
        cleanup();
      }
    }
  }, 600000);
  test('each service\'s address on its own entry, the link landing there once, its category opened if shut', () => {
    // RE-AIMED 2026-12-22 (RUN 2, a sample that moved, the law of the seat): the city of this seed offers 125 services today, was 121
    // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement): 121 again, was 125
    // RE-AIMED 2026-12-23 (RUN 25, 3d53e4737e, what stands where): 120, was 121
    // RE-AIMED 2026-12-24 (GOODS 2, every service rolled on its own key, orders 103, 109 to 118): 119, was 120
    expect(now['look-city / owner'].rows).toBe(119);
    expect(Object.entries(now).flatMap(([at, r]) => r.misses.map((m) => `${at}: ${m}`))).toEqual([]);
  });
});

// ── (i) THE LINK'S FORM ──────────────────────────────────────────────────────────────────────────────────────────────
/**
 * THE LINK'S FORM (the chair's E-28 point 6): on a rebuilt tab a name that is a link is drawn as the kit draws a link, in
 * the colour and weight of the words it stands in with the kit's hairline underline, never in the old link's form.
 * Mounted as the app mounts the tab (the dossier's entity index provided, so a desk line's mention resolves to the live
 * link), on the owner's page and on a players' page at rest, every fold open, and with the search typed (its found services
 * as the dossier's one search draws them, the page's own field gone on the owner's word of 02:22 UTC): every live link
 * the bill draws (a provider's house, a mention in a desk line) reads the look's constant as its own style. No link is
 * exempt (E-38 point 6).
 */
const TABS = [{ id: 'institutions' }, { id: 'services' }, { id: 'npcs' }, { id: 'power' }, { id: 'overview' }];
function AsTheApp({ settlement, viewer, children }) {
  const value = useDossierEntityNav(settlement, () => {}, TABS, viewer);
  return <DossierEntityContext.Provider value={value}>{children}</DossierEntityContext.Provider>;
}
const offForm = (c) => {
  const links = [...c.querySelectorAll('[role="link"][data-entity-type]')]; // RE-AIMED (POP-UPS 9, P1): the house link's own mark
  return { links: links.length, off: links.filter((b) => b.style.color !== 'inherit' || b.style.fontWeight !== 'inherit' || !/--_ink-secondary/.test(b.style.textDecorationColor || '')).map((b) => `${b.textContent}: ${b.style.color} ${b.style.fontWeight}`) };
};
describe('(i) THE LINK\'S FORM: every link the bill draws reads the look\'s link form', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, st] of Object.entries(STATES)) {
        const { project, props, voices } = st;
        const rec = project(T);
        const view = await mount(<AsTheApp settlement={rec} viewer={{ playerView: props.playerView, publicDossier: props.publicDossier }}>{page(ServicesTab, rec, props)}</AsTheApp>, rec, voices);
        await openEverything(view.container);
        const open = offForm(view.container);
        const desk = view.container.querySelectorAll('.lk-services-desk [role="link"][data-entity-type]').length;
        cleanup();
        // the search typed: the links of each found service as the one search draws it (the page's own field left, 02:22 UTC)
        const typed = { links: 0, off: [] };
        await eachFound(rec, st, (c) => { const o = offForm(c); typed.links += o.links; typed.off.push(...o.off); },
          (el) => <AsTheApp settlement={rec} viewer={{ playerView: props.playerView, publicDossier: props.publicDossier }}>{el}</AsTheApp>);
        now[`${t.seed} / ${state}`] = { links: open.links + typed.links, typedLinks: typed.links, desk, off: [...open.off, ...typed.off] };
        cleanup();
      }
    }
  }, 600000);
  test('each link in the colour and weight of its words, with the hairline underline', () => {
    expect(now['look-city / owner'].links, 'NON-VACUITY: the city\'s providers draw the live links').toBeGreaterThan(100);
    expect(now['look-city / players stamped at rest'].links).toBeGreaterThan(50);
    expect(now['look-city / owner'].typedLinks, 'NON-VACUITY: the found services draw the live links').toBeGreaterThan(0);
    expect(Object.entries(now).flatMap(([at, r]) => r.off.slice(0, 3).map((x) => `${at}: ${x} (${r.off.length} in all)`))).toEqual([]);
  });
});

// ── THE BAND'S SHEET (E-29 point 2 (a) to (c)) ─────────────────────────────────────────────────────────────────────────
describe('THE BILL\'S SHEET (RE-AIMED, row 558): the criminal services stand on the same paper as every other group', () => {
  const sheet = readFileSync(join(ROOT, 'src/styles/organicServicesBill.css'), 'utf8');
  test('no colour of its own is named, none of the band\'s four, and nothing is rounded', () => {
    expect(sheet, 'positive control: it is the bill\'s sheet').toContain('.lk-services-page');
    expect(sheet.match(/#[0-9a-fA-F]{3,8}\b/g) || []).toEqual([]);
    // anchored: the first line proves sheet is the bill's sheet
    expect(sheet).not.toMatch(/border-radius:\s*(?!0[;\s}])/);
  });
});
