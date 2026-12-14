/**
 * @vitest-environment jsdom
 *
 * servicesBillProves.test.jsx: THE PROVING SERVICES TAB AGAINST ITS LIVE TWIN (drafted by LOOK HOUSES 2, born on the
 * pattern's module by LOOK HOUSES 4, 2026-12-11, on the fifteenth chair's rulings on F2 with Services in Economics' place
 * and the eighteenth chair's ten conditions of the pattern, E-34). The bill (src/components/organic/proving/ServicesBill.jsx)
 * is built beside the live Services tab (src/components/new/tabs/ServicesTab.jsx), unrouted; these guards hold it to the
 * live tab before any switch. Towns: the two fixture towns (seeds look-city, look-thorp, born as
 * tests/design/organicSampleTowns.test.jsx :: snapshotOf births them), a corpus of sixty births (ten seeds on each of six
 * sizes), and HAND-BUILT CASES (P2) for each kind of row the live tab treats apart that none of them holds.
 *
 * THE PATTERN'S GUARD (E-34; the module tests/ui/lookPatternGuard.js, picked whole from the look's lane): every state of
 * the module's table (FACE_STATES, through the product's own roads and the host's own step), on both fixture towns, on
 * every hand-built case and on the corpus (THE TABLE'S BIRTHS below: three a size, the whole corpus the long run), each
 * distinct input mounted once a side through the module's tracked reads. On every page, both sides, first paint, every fold open and the search typed (a hit and a miss):
 * (a) THE WORDS: the multiset of the characters other than white space, in text and in the five reader attributes, EQUAL
 *     to the live tab's less the PENDING list (one line, the folds' glyphs); on every page that is not the owner's the bill
 *     prints no character more than the live tab; one entry per live row, in its order, under its category, with its
 *     status word; the same count of digits.
 * (b) THE ORDER: every figure in the page's order (first paint, every fold open, the search typed); the categories in the
 *     live order; the rows of each category in the live order; the search's hits in the live order.
 * (c) EVERY ATTRIBUTE on every page that is not the owner's, at rest with every fold open and with the search typed,
 *     less the bill's constants, each named below.
 * (d) THE TRACKED READS: the bill reads no field the live tab does not read in the same state.
 * (e) THE BAND (E-29 point 2 as E-53 point 3 corrects it): exactly one band on every page where the live tab prints the
 *     criminal category, in every state, and none anywhere else (with the search typed no category stands, so none).
 * Beside it, as the Institutions guard carries them: (f) THE TWINS (tests/ui/dossierHouseTwins.test.jsx's comparison,
 * which the security reader showed proves nothing of the players' face: counted as no proof); (g) THE COUNTER
 * (tests/design/dossierDeviceCeilings.test.jsx's definitions) and THE TELLS; (h) EVERY NAME A LINK (a link to a service
 * lands on its own entry, every category open or shut); (i) THE LINK'S FORM (E-28 point 6; no link exempt, E-38 point 6);
 * (j) THE TWO STATES ON ALL SIXTY (the owner's page and the players' page stamped at rest), the search typed.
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
import { Ts } from '../../src/components/new/tabConstants';
import { LOOK_LINK_STYLE } from '../../src/design/organic/lookLink.js';
import ServicesTab from '../../src/components/new/tabs/ServicesTab.jsx';
import ServicesBill from '../../src/components/organic/proving/ServicesBill.jsx';
import { servicesOf, billOf } from '../../src/components/organic/proving/servicesView.js';
import { tokenCase } from '../../src/components/new/labelLadder.js';
import { institutionDisplayName } from '../../src/domain/display/institutionDisplayName.js';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { rowShortOf, rowStoppedBy, stoppingCrisesOf } from '../../src/domain/display/crisisStoppedRow.js';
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
/**
 * THE TABLE'S BIRTHS (E-40 point 4 (ii): Services' whole table passes five minutes on LOOK HOUSES 4's container, its
 * figures in the houses' STATE): every state on both fixture towns and on the hand-built cases, and on the first three
 * births of each size in the corpus's own order, in every run; the whole corpus is the LONG RUN, the same arm over all
 * ten births a size, started by `LOOK_PATTERN_LONG=1 npx vitest run tests/ui/servicesBillProves.test.jsx`, in no gate.
 * The two-state arm (j) runs on all sixty in every run.
 */
const TABLE_BIRTHS = process.env.LOOK_PATTERN_LONG === '1' ? CORPUS_PER_SIZE : 3;
const READER_ATTRS = ['title', 'aria-label', 'aria-description', 'alt', 'placeholder'];
/** The search typed on every page: a query every town answers with rows, and one none answers. */
const TYPED = ['a', 'zzqx'];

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

/**
 * THE PENDING LIST: every way the bill's words may differ from the live tab's, by name. Each takes the two character
 * multisets (Maps) and moves the LIVE count to what the bill owes; nothing else may differ.
 */
const PENDING = [
  {
    what: 'the fold glyphs "▲" and "▼" of each category\'s header button',
    why: 'the live tab prints a glyph in each fold\'s header button; a SectionFold draws its marker in the sheet, never as text (the fifteenth chair\'s fold device, F2, as the Economics guard names it)',
    waits: 'the chair, who rules the look in the owner\'s place (E-49 point 1); the live tab keeps its glyphs until the switch',
    apply: (live) => { live.delete('▲'); live.delete('▼'); },
  },
  {
    what: 'BY GROUP, THEN A TO Z (the owner\'s words of 2026-12-12): the categories A to Z by the printed label (old: by their key, so "Goods & crafts" before "Food & drink"; 84 of 124 pages move); the search\'s hits in that order, by category label and A to Z inside (old: the record\'s order; every page\'s hits move, 124 of 124); a missing-categories sentence\'s names A to Z by the printed label (old: the tier\'s fixed sequence; no page of the corpus names two, the hand-built village moves). The order arm reads the live page set in the helper\'s order; no word moves',
    why: 'E-71 point 2 and E-73 point 2 (the owner\'s words of 01:13 and 01:36 UTC), the chair\'s pre-ruling in LOOK HOUSES 7\'s start file and its ruling of the houses\' table (S4), through the one helper src/design/organic/lookOrder.js',
    waits: 'the owner, who may strike any line of the rule; the live tab keeps today\'s order until the switch (E-71 point 2 (g))',
    apply: () => {},
  },
  {
    what: 'Services: inside a category the services stand A to Z by name. A service marked Impaired or Reduced no longer stands first in its category (old: the state word Impaired, then Reduced, then the rest; 4 categories over the 124 pages move, each by that word alone). A line printed on the first row that carries it (a shared impact, the impaired house\'s desk line) stands on the first such row of the new order (no page of the corpus moves it)',
    why: 'the chair\'s words for this line (its ruling of the houses\' table, S2), on E-74 point 6 (b): a state orders nothing, and the row\'s state stays the clerk\'s word on its line',
    waits: 'the owner, with the pictures old beside new; the live tab keeps its rank until the switch',
    apply: () => {},
  },
];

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
function differ(live, bill) {
  const out = [];
  for (const ch of new Set([...live.keys(), ...bill.keys()])) {
    const a = live.get(ch) || 0; const b = bill.get(ch) || 0;
    if (a !== b) out.push(`${JSON.stringify(ch)}: live ${a}, bill ${b}`);
  }
  return out.sort();
}
/** A character the bill prints more often than the live tab (a players' page may print nothing the live page does not). */
const more = (live, bill) => [...bill.entries()].filter(([ch, n]) => n > (live.get(ch) || 0)).map(([ch, n]) => `${JSON.stringify(ch)}: live ${live.get(ch) || 0}, bill ${n}`);

async function mount(el, rec, voices) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>{el}</VoicesAudience>); });
  return view;
}

/** The live rows and the bill's entries, row by row: their address, the status word, the category they stand under. */
// MOVED WITH THE RULED CHANGE (LOOK HOUSES 10, unit 2; W2 and W3, the owner's words): before, /(Impaired|Reduced|Vulnerable)/;
// now the words the live row prints for the three states: "Supply disrupted", "Reduced", and a mark's word by its needs
// (tabHelpers.js :: markWordOf: "Trade dependent" or "Strained").
const STATUS = /(Supply disrupted|Reduced|Trade dependent|Strained)/;
const liveRowsOf = (c) => [...c.querySelectorAll('[data-testid="service-row"]')].map((row) => ({
  id: row.id, cat: row.closest('[id^="svc-cat-"]')?.id ?? null, status: (STATUS.exec(row.firstElementChild?.firstElementChild?.textContent || '') || [null])[0] }));
const billRowsOf = (c) => [...c.querySelectorAll('section.lk-entry')].map((e) => ({
  id: e.id, cat: e.closest('[data-cat]') ? `svc-cat-${e.closest('[data-cat]').dataset.cat}` : null, status: e.querySelector('.lk-word')?.textContent ?? null }));

/** (b) THE LISTS, in each side's order: the categories, the rows of each, the search's hits. */
function liveOrdersOf(c) {
  const cats = [...c.querySelectorAll('[id^="svc-cat-"]')];
  const lists = { 'the categories': cats.map((el) => el.id) };
  for (const el of cats) lists[`${el.id}: its rows`] = [...el.querySelectorAll('[data-testid="service-row"]')].map((r) => r.id);
  lists['the search\'s hits'] = [...c.querySelectorAll('[data-testid="service-row"]')].filter((r) => !r.closest('[id^="svc-cat-"]')).map((r) => r.id);
  return lists;
}
function billOrdersOf(c) {
  const cats = [...c.querySelectorAll('[data-cat]')];
  const lists = { 'the categories': cats.map((el) => `svc-cat-${el.dataset.cat}`) };
  for (const el of cats) lists[`svc-cat-${el.dataset.cat}: its rows`] = [...el.querySelectorAll('section.lk-entry')].map((e) => e.id);
  lists['the search\'s hits'] = [...c.querySelectorAll('section.lk-entry')].filter((e) => !e.closest('[data-cat]')).map((e) => e.id);
  return lists;
}

/**
 * THE OWNER'S ORDER (E-71 point 2, E-73 point 2; the chair's rulings of LOOK HOUSES 7's table): what the bill owes is the
 * LIVE page's members in the helper's order, so the live page is read with its categories, its rows and its search's hits
 * SET IN THAT ORDER (each moved whole, a figure with its row) and put back as they stood before React renders again.
 */
function ruledServicesOf(rec, audience) {
  const services = servicesOf(rec, rec?.availableServices, audience) || {};
  const labelOf = (cat) => tokenCase((Ts[cat] || { label: cat }).label);
  const nameById = new Map();
  for (const list of Object.values(services)) for (const svc of list || []) nameById.set(entityAnchor('service', serviceEntityOf(svc)), institutionDisplayName(typeof svc === 'string' ? svc : svc?.name || ''));
  const all = orderByName(Object.keys(services).filter((k) => services[k]?.length), labelOf)
    .flatMap((cat) => orderByName(services[cat], (svc) => institutionDisplayName(typeof svc === 'string' ? svc : svc?.name || '')).map((svc) => entityAnchor('service', serviceEntityOf(svc))));
  return { labelOf, nameById, all };
}
function inRuledOrder(c, R, read) {
  const touched = new Map();
  // each member is moved by its own top node under the members' lowest common parent (a live hit stands in a wrapper with
  // its category word), so a member moves whole
  const place = (els, order) => {
    if (els.length < 2) return;
    let parent = els[0].parentElement;
    while (parent && !els.every((el) => parent.contains(el))) parent = parent.parentElement;
    const topOf = (el) => { let n = el; while (n.parentElement !== parent) n = n.parentElement; return n; };
    const tops = new Map(els.map((el) => [el, topOf(el)]));
    if (new Set(tops.values()).size !== els.length) throw new Error('two members of a live list share one node');
    if (!touched.has(parent)) touched.set(parent, [...parent.childNodes]);
    const anchor = tops.get(els[els.length - 1]).nextSibling;
    for (const el of order(els)) parent.insertBefore(tops.get(el), anchor);
  };
  const cats = [...c.querySelectorAll('[id^="svc-cat-"]')];
  place(cats, (els) => orderByName(els, (el) => R.labelOf(el.id.slice('svc-cat-'.length))));
  for (const cat of cats) place([...cat.querySelectorAll('[data-testid="service-row"]')], (els) => orderByName(els, (el) => R.nameById.get(el.id) ?? ''));
  const hits = [...c.querySelectorAll('[data-testid="service-row"]')].filter((r) => !r.closest('[id^="svc-cat-"]'));
  place(hits, (els) => { const left = [...R.all]; return els.map((el) => ({ el, at: (() => { const i = left.indexOf(el.id); if (i >= 0) left[i] = null; return i; })() })).sort((x, y) => x.at - y.at).map((x) => x.el); });
  const out = read();
  for (const [parent, kids] of touched) for (const n of kids) parent.appendChild(n);
  return out;
}

/** (e) THE BAND: the category bands a page draws. */
const bandsOf = (c) => c.querySelectorAll('.lk-services-cat--criminal').length;

/** Type into the search field of a mounted page. */
async function typeSearch(c, text) {
  const field = c.querySelector('input[aria-label="Search services"]');
  if (!field) return; // a town with no service prints no field, on either side
  await act(async () => { fireEvent.change(field, { target: { value: text } }); });
}

/**
 * THE BILL'S CONSTANTS (c), each named: the kit's and the bill's own classes (`lk-`, and the kit's surface `oc-surface`);
 * the "?" mark's `role="img"` (the same on every page); a category's key on its fold (`data-cat`), one of the app's own
 * category keys (tabConstants :: Ts), never the record's; and each declaration of the look's link form (E-28 point 6:
 * `LOOK_LINK_STYLE`, the same on every page), which the live link draws on a provider it cannot resolve as a span with no
 * style; and the clear control's two marks of the Button primitive it is drawn with (its classes `oc-m-press` and `sf-btn`
 * and its `white-space: nowrap`, the same on every button of the app). Nothing else of the bill's markup is excused: every
 * other value is one the live page carries or words it prints.
 */
const LINK_DECLS = new Set(Object.entries(LOOK_LINK_STYLE).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${v}`));
function billConstant(name, value) {
  if (name === 'class') return value.split(/\s+/).every((k) => !k || k.startsWith('lk-') || ['oc-surface', 'oc-m-press', 'sf-btn'].includes(k));
  if (name === 'role') return value === 'img';
  if (name === 'data-cat') return Object.prototype.hasOwnProperty.call(Ts, value);
  if (name === 'style') return LINK_DECLS.has(value) || value === 'white-space: nowrap';
  return false;
}

/** One state of a mounted page, read: its words, figures, rows, lists and (on a players' page) what it carries. */
function readPage(c, side) {
  return { all: chars(c, false), figures: figuresOf(c, false), orders: side === 'live' ? liveOrdersOf(c) : billOrdersOf(c), carried: side === 'live' ? carriedBy(c) : null };
}

/** One page of the table, both sides, every arm: its faults. */
async function tablePage(p) {
  const out = {};
  const R = ruledServicesOf(p.record, p.players ? 'player' : 'owner');
  for (const [side, El] of [['live', ServicesTab], ['bill', ServicesBill]]) {
    const tr = trackReads(p.record);
    const view = await mount(page(El, tr.record, p.props), tr.record, p.voices);
    const c = view.container;
    const asOwed = (read) => (side === 'live' ? inRuledOrder(c, R, read) : read());
    const first = asOwed(() => ({ visible: chars(c, true), figures: figuresOf(c, true) }));
    const rows = side === 'live' ? asOwed(() => liveRowsOf(c)) : billRowsOf(c);
    const digits = (c.textContent.match(/\d/g) || []).length;
    await openEverything(c);
    const states = { 'every fold open': asOwed(() => readPage(c, side)) };
    // the band at rest, against the live tab's criminal category; with the search typed no category stands on either side
    const bands = side === 'bill' ? { bands: bandsOf(c), typed: 0 } : { live: c.querySelectorAll('[id="svc-cat-criminal"]').length };
    for (const q of TYPED) {
      await typeSearch(c, q);
      states[`the search "${q}"`] = asOwed(() => readPage(c, side));
      if (side === 'bill') bands.typed += bandsOf(c);
      if (side === 'bill' && p.players) out.attrFaults = [...(out.attrFaults || []), ...attributeFaults(out.live.states[`the search "${q}"`].carried, c, billConstant).map((f) => `the search "${q}": ${f}`)];
    }
    if (side === 'bill' && p.players) {
      await typeSearch(c, '');
      await openEverything(c);
      out.attrFaults = [...(out.attrFaults || []), ...attributeFaults(out.live.states['every fold open'].carried, c, billConstant).map((f) => `every fold open: ${f}`)];
      out.attrN = attributesOf(c).length;
    }
    out[side] = { first, rows, digits, states, bands, fields: tr.fields };
    cleanup();
  }
  const audience = p.players ? 'player' : 'owner';
  const faults = [];
  const pins = [['visible', out.live.first.visible, out.bill.first.visible],
    ...Object.keys(out.live.states).map((s) => [s, out.live.states[s].all, out.bill.states[s].all])];
  for (const [pin, liveChars, billChars] of pins) {
    const live = new Map(liveChars);
    if (p.players) for (const d of more(live, billChars)) faults.push(`${pin}: the players' bill prints more: ${d}`);
    for (const x of PENDING) x.apply(live, p.record, billChars, { pin, audience });
    for (const d of differ(live, billChars)) faults.push(`${pin}: ${d}`);
  }
  if (out.live.digits !== out.bill.digits) faults.push(`figures: live ${out.live.digits} digit(s), bill ${out.bill.digits}`);
  if (JSON.stringify(out.live.rows) !== JSON.stringify(out.bill.rows)) faults.push('counts: the entries are not the live rows, one for one, under their categories, with their status words');
  faults.push(...figureOrderFaults(out.live.first.figures, out.bill.first.figures).map((f) => `first paint: ${f}`));
  for (const s of Object.keys(out.live.states)) {
    faults.push(...figureOrderFaults(out.live.states[s].figures, out.bill.states[s].figures).map((f) => `${s}: ${f}`));
    const lo = out.live.states[s].orders; const bo = out.bill.states[s].orders;
    for (const list of new Set([...Object.keys(lo), ...Object.keys(bo)])) faults.push(...rowOrderFaults(`${s}: ${list}`, lo[list] || [], bo[list] || []));
  }
  faults.push(...(out.attrFaults || []).map((f) => `attribute: ${f}`));
  faults.push(...readFaults(out.live.fields, out.bill.fields));
  // (e) THE BAND (E-53 point 3): one wherever the live tab prints the criminal category, none anywhere else
  if (out.bill.bands.bands !== out.live.bands.live || out.bill.bands.typed) faults.push(`band: live ${out.live.bands.live} criminal category, bill ${out.bill.bands.bands} band(s) at rest and ${out.bill.bands.typed} with the search typed`);
  return { faults, rows: out.bill.rows.length, lists: Object.keys(out.live.states['every fold open'].orders).length, attributes: out.attrN || 0, bands: out.bill.bands.bands };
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

// ── (P2) THE HAND-BUILT CASES ────────────────────────────────────────────────────────────────────────────────────────
/**
 * THE KINDS OF ROW THE LIVE TAB TREATS APART THAT NO FIXTURE OR CORPUS TOWN HOLDS (the chair's E-27 point 4, P2), each
 * built on the thorp: a custom row (the "✦" and the page's "custom content" word), a row whose provider slot holds a
 * provenance word (no provider line), a row given as a bare string, a town with no service at all (the page's one
 * sentence), and (E-52 point 4) a STOPPED service: the thorp laid under siege, which stops three of its rows (each marked
 * before its description, the page's ordinary-times line at its head). A SHORT service (its house short of an input) is
 * carried by no hand-built town: it is carried by the birth `services-bill-village-2` (two rows of its cooper, short of
 * timber), run here beside the hand-built cases and in the table's every-run births. Each runs through every state of the
 * table, as the fixture towns do.
 */
const firstCat = (T) => Object.keys(T.availableServices).find((c) => T.availableServices[c]?.length);
const HAND_BUILT = {
  'a custom row': (T) => { const k = firstCat(T); T.availableServices[k] = [...T.availableServices[k], { name: 'Lantern mending', desc: 'Wicks trimmed and glass set.', institution: T.availableServices[k][0].institution, custom: true }]; },
  'a provider slot holding a provenance word': (T) => { const k = firstCat(T); T.availableServices[k] = [...T.availableServices[k], { name: 'Quiet passage', desc: 'Through the back lanes.', institution: '(smuggling)' }]; },
  'a row given as a bare string': (T) => { const k = firstCat(T); T.availableServices[k] = [...T.availableServices[k], 'Ferry crossing']; },
  'a town with no service': (T) => { for (const k of Object.keys(T.availableServices)) T.availableServices[k] = []; },
  'a stopped service (the thorp laid under siege)': (T) => { T.stress = [...(Array.isArray(T.stress) ? T.stress : T.stress ? [T.stress] : []), { type: 'under_siege', label: 'Under siege' }]; },
};
const SHORT_BIRTH = { settType: 'village', seed: 'services-bill-village-2' };
const rowsOf = (T) => Object.values(T.availableServices || {}).flat().filter((r) => r && typeof r === 'object');

describe('THE PATTERN\'S GUARD on the two fixture towns and the hand-built cases: every state of the table, every arm', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) now[t.seed] = await tableOf(born(t.settType, t.seed));
    for (const [kind, build] of Object.entries(HAND_BUILT)) {
      const T = born('thorp', 'look-thorp');
      build(T);
      now[`hand-built: ${kind}`] = await tableOf(T);
      if (kind.startsWith('a stopped service')) now.stopped = rowsOf(T).filter((r) => rowStoppedBy(T, 'service', r, stoppingCrisesOf(T))).length;
    }
    const S = born(SHORT_BIRTH.settType, SHORT_BIRTH.seed);
    now.short = rowsOf(S).filter((r) => rowShortOf(S, 'service', r)).length;
    now[`a short service: ${SHORT_BIRTH.seed}`] = await tableOf(S);
  }, 1800000);
  test('every pending item names what, why and what it waits on', () => {
    for (const p of PENDING) for (const k of ['what', 'why', 'waits']) expect(String(p[k]).length, `${p.what}: ${k}`).toBeGreaterThan(10);
  });
  test('every state the module names is run on each town, and each page holds every arm', () => {
    const { stopped, short, ...towns } = now;
    expect(stopped, 'NON-VACUITY: the siege stops rows of the thorp').toBeGreaterThan(0);
    expect(short, 'NON-VACUITY: the birth carries short rows').toBeGreaterThan(0);
    for (const [at, res] of Object.entries(towns)) {
      const states = new Set(Object.keys(res).map((k) => k.split(' / ')[0]));
      expect([...states], at).toEqual(FACE_STATES.map((s) => s.name));
    }
    // NON-VACUITY: the city's owner page prints its 121 services in 11 categories under its one band; a players' page
    // reads its attributes; each hand-built case prints its row
    const owner = now['look-city']['the owner\'s page / the owner\'s own dossier'];
    expect(owner.rows).toBe(121);
    expect(owner.lists).toBe(13);
    expect(owner.bands).toBe(1);
    expect(now['look-city']['players at rest, stamped / link'].attributes).toBeGreaterThan(100);
    expect(now['hand-built: a custom row']['the owner\'s page / the owner\'s own dossier'].rows).toBeGreaterThan(0);
    expect(Object.entries(towns).flatMap(([at, res]) => faultsOf(res, at))).toEqual([]);
  });
});

describe.each(CORPUS_SIZES)('THE PATTERN\'S GUARD on the corpus: the table\'s %s births, every state of the table', (size) => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (let i = 0; i < TABLE_BIRTHS; i++) now[`services-bill-${size}-${i}`] = await tableOf(born(size, `services-bill-${size}-${i}`));
  }, 1800000);
  test('no fault on any page of the table', () => {
    expect(Object.keys(now)).toHaveLength(TABLE_BIRTHS);
    expect(Object.entries(now).flatMap(([at, res]) => faultsOf(res, at))).toEqual([]);
  });
});

// ── S4: A MISSING-CATEGORIES SENTENCE'S NAMES A TO Z (the chair's ruling of LOOK HOUSES 7's table) ─────────────────────
/**
 * Both sentences that name a tier's missing categories ("Not available for a ...:" at rest, "Missing categories:" under a
 * search no row answers) name them A to Z by the printed label. No town of the corpus misses two, so a village is built
 * without its healing and its goods (its tier expects food, healing and goods, in that sequence): the live sentence names
 * them in the tier's sequence, the bill's A to Z. NON-VACUITY: the live names are two and not A to Z.
 */
describe('S4: a missing-categories sentence names its categories A to Z by the printed label', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    const V = born('village', 'services-bill-village-0');
    const stored = { ...(V.availableServices || {}) }; delete stored.healing; delete stored.equipment; V.availableServices = stored;
    now.missing = billOf(V, servicesOf(V, V.availableServices, 'owner')).missing.length;
    for (const [side, El] of [['live', ServicesTab], ['bill', ServicesBill]]) {
      const view = await mount(page(El, V, { publicDossier: false, playerView: false }), V, 'owner');
      const names = (re) => (re.exec(view.container.textContent.replace(/\s+/g, ' ')) || [null, ''])[1].split(', ').filter(Boolean);
      const atRest = names(/Not available for a [a-z]+: ([^.]*)\./);
      await typeSearch(view.container, 'zzqx');
      now[side] = { atRest, searched: names(/Missing categories: ([^.]*)\./) };
      cleanup();
    }
  }, 300000);
  test('the bill names the live sentence\'s categories in the helper\'s order, at rest and under a search', () => {
    expect(now.missing, 'NON-VACUITY: the village misses two categories').toBe(2);
    expect(now.live.atRest.length).toBe(2);
    expect(now.live.atRest, 'NON-VACUITY: the live sentence is not A to Z').not.toEqual(orderByName(now.live.atRest, (n) => n));
    expect(now.bill.atRest).toEqual(orderByName(now.live.atRest, (n) => n));
    expect(now.bill.searched).toEqual(orderByName(now.live.searched, (n) => n));
    expect(now.live.searched.length).toBe(2);
  });
});

// ── (j) THE TWO STATES ON ALL SIXTY ──────────────────────────────────────────────────────────────────────────────────
/** Both pins, the counts and the players' rule for one town in one state; `typed` adds the search typed. */
async function wordsOf(T, states, state, typed = []) {
  const { project, props, voices, audience } = states[state];
  const rec = project(T);
  const out = {};
  for (const [side, El] of [['live', ServicesTab], ['bill', ServicesBill]]) {
    const view = await mount(page(El, rec, props), rec, voices);
    const visible = chars(view.container, true);
    const rows = side === 'live' ? inRuledOrder(view.container, ruledServicesOf(rec, audience), () => liveRowsOf(view.container)) : billRowsOf(view.container);
    const digits = (view.container.textContent.match(/\d/g) || []).length;
    await openEverything(view.container);
    out[side] = { visible, all: chars(view.container, false), rows, digits };
    for (const q of typed) {
      await typeSearch(view.container, q);
      out[side][`search "${q}"`] = chars(view.container, false);
    }
    cleanup();
  }
  const faults = [];
  for (const pin of ['visible', 'all', ...typed.map((q) => `search "${q}"`)]) {
    const live = new Map(out.live[pin]);
    if (audience === 'player') for (const d of more(live, out.bill[pin])) faults.push(`${pin}: the players' bill prints more: ${d}`);
    for (const p of PENDING) p.apply(live, rec, out.bill[pin], { pin, audience });
    for (const d of differ(live, out.bill[pin])) faults.push(`${pin}: ${d}`);
  }
  if (out.live.digits !== out.bill.digits) faults.push(`figures: live ${out.live.digits} digit(s), bill ${out.bill.digits}`);
  if (JSON.stringify(out.live.rows) !== JSON.stringify(out.bill.rows)) faults.push(`counts: live ${JSON.stringify(out.live.rows)} bill ${JSON.stringify(out.bill.rows)}`);
  return { faults, rows: out.bill.rows.length };
}

describe.each(CORPUS_SIZES)('(j) THE TWO STATES on the corpus: ten %s births, the owner\'s page and the players\' page at rest', (size) => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (let i = 0; i < CORPUS_PER_SIZE; i++) {
      const seed = `services-bill-${size}-${i}`;
      const T = born(size, seed);
      for (const state of Object.keys(STATES)) now[`${seed} / ${state}`] = await wordsOf(T, STATES, state, TYPED);
    }
  }, 900000);
  test('no difference outside the pending list', () => {
    expect(Object.keys(now)).toHaveLength(CORPUS_PER_SIZE * 2);
    expect(Object.entries(now).flatMap(([at, r]) => r.faults.map((f) => `${at}: ${f}`))).toEqual([]);
  });
});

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
          const view = await mount(page(ServicesBill, rec, { publicDossier: true, playerView: true }), rec, 'reader');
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
const ofTheLink = (el) => el.matches('[aria-haspopup="dialog"]') || !!el.closest('[role="dialog"], [role="presentation"]');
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
  const now = {}; const tells = {}; const liveLink = {}; const typed = {};
  const record = JSON.parse(readFileSync(join(ROOT, 'tests', 'design', 'dossierDeviceCeilings.base.json'), 'utf8'));
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(STATES)) {
        const rec = project(T);
        const live = await mount(page(ServicesTab, rec, props), rec, voices);
        await openEverything(live.container);
        liveLink[`${t.seed} / ${state}`] = tellsOf(live.container).linkRounded;
        cleanup();
        const view = await mount(page(ServicesBill, rec, props), rec, voices);
        await openEverything(view.container);
        now[`${t.seed} / ${state}`] = devicesOf(view.container);
        tells[`${t.seed} / ${state}`] = tellsOf(view.container);
        // the search typed: the clear control stands, its mark drawn by the sheet (it stays no box and no pill)
        await typeSearch(view.container, 'a');
        typed[`${t.seed} / ${state}`] = { cell: devicesOf(view.container), tells: tellsOf(view.container), clear: view.container.querySelectorAll('.lk-services-clear').length };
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
    expect(liveLink['look-city / owner'], 'NON-VACUITY: the city\'s owner page opens its providers\' cards').toBeGreaterThan(0);
    for (const [at, { cell, tells: k, clear }] of Object.entries(typed)) {
      if (clear !== 1) left.push(`${at}, the search typed: ${clear} clear control(s)`);
      if (cell[0] || cell[1] || cell[3] || cell[4] || k.pictographs || k.rounded || k.shadowed || k.otherRules) left.push(`${at}, the search typed: boxes ${cell[0]} stripes ${cell[1]} pills ${cell[3]} bars ${cell[4]} ${JSON.stringify(k)}`);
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
        const view = await mount(page(ServicesBill, rec, props), rec, voices);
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
    expect(now['look-city / owner'].rows).toBe(121);
    expect(Object.entries(now).flatMap(([at, r]) => r.misses.map((m) => `${at}: ${m}`))).toEqual([]);
  });
});

// ── (i) THE LINK'S FORM ──────────────────────────────────────────────────────────────────────────────────────────────
/**
 * THE LINK'S FORM (the chair's E-28 point 6): on a rebuilt tab a name that is a link is drawn as the kit draws a link, in
 * the colour and weight of the words it stands in with the kit's hairline underline, never in the old link's form.
 * Mounted as the app mounts the tab (the dossier's entity index provided, so a desk line's mention resolves to the live
 * link), on the owner's page and on a players' page at rest, every fold open and with the search typed: every live link
 * the bill draws (a provider's house, a mention in a desk line) reads the look's constant as its own style. No link is
 * exempt (E-38 point 6).
 */
const TABS = [{ id: 'institutions' }, { id: 'services' }, { id: 'npcs' }, { id: 'power' }, { id: 'overview' }];
function AsTheApp({ settlement, viewer, children }) {
  const value = useDossierEntityNav(settlement, () => {}, TABS, viewer);
  return <DossierEntityContext.Provider value={value}>{children}</DossierEntityContext.Provider>;
}
const offForm = (c) => {
  const links = [...c.querySelectorAll('button[data-entity-type], button[aria-haspopup="dialog"]')];
  return { links: links.length, off: links.filter((b) => b.style.color !== 'inherit' || b.style.fontWeight !== 'inherit' || !/--_hairline/.test(b.style.textDecorationColor || '')).map((b) => `${b.textContent}: ${b.style.color} ${b.style.fontWeight}`) };
};
describe('(i) THE LINK\'S FORM: every link the bill draws reads the look\'s link form', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(STATES)) {
        const rec = project(T);
        const view = await mount(<AsTheApp settlement={rec} viewer={{ playerView: props.playerView, publicDossier: props.publicDossier }}>{page(ServicesBill, rec, props)}</AsTheApp>, rec, voices);
        await openEverything(view.container);
        const open = offForm(view.container);
        const desk = view.container.querySelectorAll('.lk-services-desk button[data-entity-type]').length;
        await typeSearch(view.container, 'a');
        const typed = offForm(view.container);
        now[`${t.seed} / ${state}`] = { links: open.links + typed.links, desk, off: [...open.off, ...typed.off] };
        cleanup();
      }
    }
  }, 600000);
  test('each link in the colour and weight of its words, with the hairline underline', () => {
    expect(now['look-city / owner'].links, 'NON-VACUITY: the city\'s providers draw the live links').toBeGreaterThan(100);
    expect(now['look-city / players stamped at rest'].links).toBeGreaterThan(50);
    expect(Object.entries(now).flatMap(([at, r]) => r.off.slice(0, 3).map((x) => `${at}: ${x} (${r.off.length} in all)`))).toEqual([]);
  });
});

// ── THE BAND'S SHEET (E-29 point 2 (a) to (c)) ─────────────────────────────────────────────────────────────────────────
describe('THE BAND\'S SHEET: its four colours each declared once at the head of the bill\'s sheet, and nothing rounded', () => {
  const sheet = readFileSync(join(ROOT, 'src/styles/organicServicesBill.css'), 'utf8');
  test('each of the live band\'s four colours is named once, at the head, and is written nowhere else; no rounding', () => {
    const colours = sheet.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(colours.map((x) => x.toLowerCase()).sort()).toEqual(['#1a0808', '#1a0a0a', '#4a1a1a', '#c06060']);
    const head = sheet.slice(0, sheet.indexOf('}') + 1);
    for (const c of ['#1a0a0a', '#4a1a1a', '#c06060', '#1a0808']) expect(head).toContain(c);
    // anchored: the lines above prove sheet is the bill's sheet, its four colours read
    expect(sheet).not.toMatch(/border-radius:\s*(?!0[;\s}])/);
  });
});
