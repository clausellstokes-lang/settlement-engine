/**
 * @vitest-environment jsdom
 *
 * powerRegisterProves.test.jsx: THE PROVING POWER TAB AGAINST ITS LIVE TWIN (LOOK HOUSES 6, 2026-12-12, born on the
 * pattern's module, tests/ui/lookPatternGuard.js, on the eighteenth chair's ten conditions of the pattern, E-34, and its
 * ruling of Power's measure, E-66 point 4). The register (src/components/organic/proving/PowerRegister.jsx) is built
 * beside the live Power tab (src/components/new/tabs/PowerTab.jsx, its strata from power/PowerStrata.jsx), unrouted; these
 * guards hold it to the live tab before any switch. Towns: the two fixture towns (seeds look-city, look-thorp, born as
 * tests/design/organicSampleTowns.test.jsx :: snapshotOf births them), a corpus of sixty births (ten seeds on each of six
 * sizes, `power-<size>-<i>`), and HAND-BUILT CASES (P2) for each kind the live tab treats apart that none of them holds.
 *
 * THE PATTERN'S GUARD (E-34): every state of the module's table (FACE_STATES, through the product's own roads and the
 * host's own step), on both fixture towns, on every hand-built case and on the corpus (THE TABLE'S BIRTHS below: three a
 * size, the whole corpus the long run), each distinct input mounted once a side through the module's tracked reads. On
 * every page, both sides, at first paint and with every fold open:
 * (a) THE WORDS: the multiset of the characters other than white space, in text and in the five reader attributes, EQUAL
 *     to the live tab's less the PENDING list (the measure's row 5, and one line for each figure E-66 point 4 leaves
 *     unprinted); on every page that is not the owner's the register prints no character more than the live tab but the
 *     owner's colons its PENDING line names (E-124 point 4, ruled for this guard at 02:02 UTC on 2026-12-13).
 * (b) THE ORDER: every figure in the page's order, less the figures E-66 leaves unprinted (each a NAMED line); the seat's
 *     powers, the roster, the web's kinds, each kind's ties, the ladder's powers and each power's rungs, the houses behind
 *     each power and the owner's panel's lists, as the live page holds them SET IN THE OWNER'S ORDER (inRuledOrder, below;
 *     LOOK HOUSES 8, on E-80 point 7 (c)).
 * (c) EVERY ATTRIBUTE on every page that is not the owner's, every fold open, less the register's constants, each named.
 * (d) THE TRACKED READS: the register reads no field the live tab does not read in the same state.
 * Beside it, as the Services guard carries them: (f) THE TWINS (counted as no proof); (g) THE COUNTER and THE TELLS;
 * (h) EVERY NAME A LINK (a link to a power lands on its own roster entry, opened); (i) THE LINK'S FORM (no link exempt);
 * (j) THE TWO STATES ON ALL SIXTY (the owner's page and the players' page stamped at rest).
 *
 * THE LIVE TAB'S ONE-AT-A-TIME FOLDS, READ WHOLE: a power card and a roster row open one at a time on the live tab (its
 * own state), so "every fold open" on the live side is read as the live page with each such detail opened in turn and
 * kept, each detail the live tab's own markup, in its own place. The register's folds open together.
 * NOT RUN, NAMED (the measure's row 6, accepted E-66 point 4): the blocs ("Sides and combinations"), which the host hands
 * no world to draw off a campaign, and the narrative note, which the host hands null on every face.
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
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { factionIdFromName } from '../../src/lib/entities.js';
import { LOOK_LINK_STYLE } from '../../src/design/organic/lookLink.js';
import { headIn } from '../../src/design/organic/deviceChoices.js';
import { derivePowerStrata, groupRelationships, rulingChainOf, liveSeatCandidatesOf } from '../../src/domain/dossier/powerStrata.js';
import { governingModifierWordsOf } from '../../src/domain/display/governingModifierWords.js';
import { governingFactionOf } from '../../src/domain/rulingPower.js';
import { leaderlessLineOf } from '../../src/domain/people/stressPowerFaces.js';
import { membersByRank } from '../../src/domain/people/membership.js';
import { hasLadder, ladderFactionKeyOf } from '../../src/domain/townMap/ladderRead.js';
import { highQuarrelPairsOf } from '../../src/components/new/tabs/power/PowerStrata.jsx';
import { dmPowerViewOf } from '../../src/domain/people/patronage.js';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import PowerRegister from '../../src/components/new/tabs/PowerTab.jsx'; // the register is the Power tab since TABS SWITCH F 1
import { rosterShownOf, ladderShownOf, panelShownOf } from '../../src/components/new/tabs/powerView.js';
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
 * THE TABLE'S BIRTHS (E-40 point 4 (ii), as E-66 point 4 accepts it for Power): every state on both fixture towns and on
 * the hand-built cases, and on the first three births of each size in the corpus's own order, in every run; the whole
 * corpus is the LONG RUN, the same arm over all ten births a size, started by
 * `LOOK_PATTERN_LONG=1 npx vitest run tests/ui/powerRegisterProves.test.jsx`, in no gate. The two-state arm (j) runs on
 * all sixty in every run.
 */
const TABLE_BIRTHS = process.env.LOOK_PATTERN_LONG === '1' ? CORPUS_PER_SIZE : 3;
const READER_ATTRS = ['title', 'aria-label', 'aria-description', 'alt', 'placeholder'];

const PLAYERS = { publicDossier: true, playerView: true };
const playersAtRest = (s) => projectShareVeil(toPublicSafe(withPublicProse(s, composePublicProse(s))), writeShareVeil({}, []));
const STATES = {
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner' },
  'players stamped at rest': { project: playersAtRest, props: PLAYERS, voices: 'reader' },
};
const born = (settType, seed, extra = {}) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, ...extra }), null, { seed, customContent: {} });
/** The live tab's mount (OutputContainer :: case 'power', off a campaign), the register mounted the same way. */
const page = (El, rec, props) => <El powerStructure={rec.powerStructure} settlement={rec} narrativeNote={null} {...props} />;

// ── WHAT THE LIVE PAGE PRINTS THAT THE REGISTER DOES NOT, READ OFF THE LIVE PAGE ITSELF ─────────────────────────────
/** The live tab's collapsible sections: { title, body } for each, in the page's order (Primitives :: Section). */
function liveSections(c) {
  return [...c.querySelectorAll('button[aria-expanded]:not([aria-haspopup])')].map((b) => {
    const title = b.firstElementChild?.textContent ?? '';
    const root = b.parentElement?.parentElement;
    return { title, body: root?.children?.[1] ?? null };
  }).filter((s) => s.body);
}
const sectionOf = (c, re) => liveSections(c).find((s) => re.test(s.title)) || null;
/** The web's kind glyphs (PowerStrata :: RELATIONSHIP_META, and metaFor's '·'). */
const WEB_GLYPHS = new Set(['⇌', '↔', '↓', '~', '×', '◆', '·']);
/**
 * What the live page prints that the register owes nothing of, each kind read off the live page: the score (its
 * "Public legitimacy" figure), the distribution bar (its segments' printed shares and spoken names and percents), each
 * rung's standing, each churn badge's figure, the web's glyphs, and each section's head (which the register spells by
 * DEVICE_CHOICES.headCase). Each element's figures are tagged by kind, for the order's named lines.
 */
function unprintedOf(c) {
  const out = { score: [], bar: [], standing: [], churn: [], glyphs: [], heads: [], names: [], marks: new Map() };
  for (const t of c.querySelectorAll('[role="button"][aria-controls][aria-label]')) out.names.push(t.getAttribute('aria-label'));
  const mark = (el, kind) => { out.marks.set(el, kind); };
  const label = [...c.querySelectorAll('div')].find((d) => d.textContent === 'Public legitimacy' && d.children.length === 0);
  const score = label?.nextElementSibling?.firstElementChild;
  if (score) { out.score.push(score.textContent); mark(score, 'score'); }
  for (const seg of c.querySelectorAll('div[role="img"]')) {
    if (seg.parentElement?.style?.height !== '18px') continue;
    out.bar.push(seg.textContent, seg.getAttribute('aria-label') || '');
    mark(seg, 'bar');
  }
  const ladder = sectionOf(c, /^The Ladder$/);
  for (const block of ladder?.body?.children?.[1]?.children || []) {
    const churn = block.querySelector('[aria-label^="Leadership churn"]');
    if (churn) { out.churn.push(churn.textContent.replace(/^unstable /, '')); mark(churn, 'churn'); }
    for (const rung of block.lastElementChild?.children || []) { const st = rung.lastElementChild; if (st) { out.standing.push(st.textContent); mark(st, 'standing'); } }
  }
  const web = sectionOf(c, /^The Web \(/);
  for (const g of web?.body?.querySelectorAll('span[aria-hidden="true"]') || []) if (WEB_GLYPHS.has(g.textContent)) out.glyphs.push(g.textContent);
  out.heads = liveSections(c).map((s) => s.title);
  return out;
}
/** Every figure in the page's order, each tagged with the unprinted kind its element is of (or null). */
function taggedFigures(c, visibleOnly, marks) {
  const figs = []; const kinds = [];
  const w = c.ownerDocument.createTreeWalker(c, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (visibleOnly && !seen(n.parentElement, c)) continue;
    let kind = null;
    for (let a = n.parentElement; a && a !== c; a = a.parentElement) if (marks.has(a)) { kind = marks.get(a); break; }
    for (const f of n.nodeValue.match(/\d(?:[\d,.]*\d)?/g) || []) { figs.push(f); kinds.push(kind); }
  }
  return { figs, kinds };
}

// ── THE PENDING LIST (the measure's row 5, accepted E-66 point 4; and one line for each figure E-66 leaves unprinted) ──
const minusChars = (live, s) => { for (const ch of String(s).replace(/\s+/g, '')) live.set(ch, (live.get(ch) || 0) - 1); };
const plusChars = (live, s) => { for (const ch of String(s).replace(/\s+/g, '')) live.set(ch, (live.get(ch) || 0) + 1); };
const dropAll = (live, chs) => { for (const ch of chs) live.delete(ch); };
/**
 * Every way the register's words may differ from the live tab's, by name. Each takes the live character multiset (a
 * Map) and the live page's unprinted parts (`u`, read off the live page) and moves the LIVE count to what the register
 * owes; nothing else may differ.
 */
// THE OWNER'S COLON (his word of 2026-12-12, E-124 point 4; ruled for this guard at 02:02 UTC on 2026-12-13 on E-129 point
// 3's precedent, the look's two ledger guards): MOVED WITH THE RULED CHANGE, before no line, now this one; counted from the
// register's own label elements (`labelColonsOf`), never typed as a number. Its third argument is the register's page read.
const OWNERS_COLON = {
  what: 'the owner\'s colon: every label the register prints through the kit\'s field list or entry line ("Stability:", "Public legitimacy:", "The seat:" and the rest) ends in one colon, where the live tab sets the label with none',
  why: 'a capitals label that its value follows on the same line ends in one colon, so a copied card, a print and a reader of the screen part the label from its value (E-124 point 4 (b))',
  waits: 'nothing: the owner\'s own word; the live tab keeps its labels until the switch',
  apply: (live, u, twin) => { if (twin?.labelColons > 0) live.set(':', (live.get(':') || 0) + twin.labelColons); },
};
const PENDING = [
  OWNERS_COLON,
  { what: 'the fold glyphs "▲" and "▼" on every section\'s head, a power card and a roster row',
    why: 'a fold\'s marker is drawn by a sheet, never printed (the fold device, F2, as the Economics and Services guards name it); the kit\'s marker is K5 (E-67 point 3)',
    waits: 'the chair, who rules the look in the owner\'s place (E-49 point 1); the live tab keeps its glyphs until the switch',
    apply: (live) => dropAll(live, ['▲', '▼']) },
  { what: 'the "↑" before "Holds power"', why: 'no icons that are not logos (E-54 point 2 (h)); the jump control is the kit\'s Verb, its words alone (E-66 point 4 (b), row 7 (g))',
    waits: 'the switch; the live tab keeps its glyph until then', apply: (live) => dropAll(live, ['↑']) },
  { what: 'the "↳" before the members line and the leaderless line', why: 'no icons that are not logos (E-54 point 2 (h)); each is a run-in line of the entry (the measure\'s row 5, accepted E-66 point 4)',
    waits: 'the switch, on the chair\'s order (E-49 point 1)', apply: (live) => dropAll(live, ['↳']) },
  { what: 'the "⚠" before a power in a legitimacy crisis', why: 'the Entry\'s one rubric rule stands for the live mark, tint and ground together (E-66 point 4 (b), row 7 (f))',
    waits: 'the switch, on the chair\'s order (E-49 point 1)', apply: (live) => dropAll(live, ['⚠']) },
  { what: 'the web\'s kind glyphs (⇌ ↔ ↓ ~ × ◆ ·), printed though hidden from a reader', why: 'the kind is its word on the group\'s label, with no glyph and no colour (E-66 point 4 (b), row 7 (d))',
    waits: 'the switch, on the chair\'s order (E-49 point 1)', apply: (live, u) => { for (const g of u.glyphs) minusChars(live, g); } },
  { what: 'the share printed inside the distribution bar, and the bar\'s spoken name and percent', why: 'the bar is not drawn; a power\'s share is said once, on its roster row (E-66 point 4 (b), the figures and row 7 (a))',
    waits: 'the switch, on the chair\'s order (E-49 point 1)', apply: (live, u) => { for (const s of u.bar) minusChars(live, s); } },
  { what: 'the heads ("The Seat and Its Contenders (3)") in the live case', why: 'a section fold\'s head is spelled by DEVICE_CHOICES.headCase (the kit\'s head device, as the Economics guard names it)',
    waits: 'the owner\'s choice of headCase', apply: (live, u) => { for (const h of u.heads) { minusChars(live, h); plusChars(live, headIn(h)); } } },
  { what: 'chips and badges in tinted boxes', why: 'each is the clerk\'s word, unboxed, in ink (E-66 point 4 (b), row 7 (e)): the same characters, so this line moves no count',
    waits: 'the switch, on the chair\'s order (E-49 point 1)', apply: () => {} },
  { what: 'a control named by its words alone (a card\'s toggle, a roster row\'s toggle, the jump)', why: 'a fold of the kit is the native disclosure, named by its summary\'s words, and a verb by its words; the live names of the two toggles leave with the live controls, and the jump\'s live name is its description (the chair\'s rulings of 00:50 and 00:58 UTC, E-70); the conditions are arm (k) and the list "the jumps\' descriptions"',
    waits: 'the switch, on the chair\'s order (E-49 point 1)', apply: (live, u) => { for (const s of u.names) minusChars(live, s); } },
  { what: 'the legitimacy score', why: 'not printed: the kit\'s Rating, its word the label, its measure drawn to the score (E-66 point 4 (b), the figures)',
    waits: 'the switch, on the chair\'s order (E-49 point 1)', apply: (live, u) => { for (const s of u.score) minusChars(live, s); } },
  { what: 'a rung\'s standing', why: 'not printed: a Schedule of rank and name with the Rating\'s measure alone (E-66 point 4 (b), the figures)',
    waits: 'the switch, on the chair\'s order (E-49 point 1)', apply: (live, u) => { for (const s of u.standing) minusChars(live, s); } },
  { what: 'the churn\'s figure', why: 'not printed: the churn word alone, a clerk\'s word (E-66 point 4 (b), the figures)',
    waits: 'the switch, on the chair\'s order (E-49 point 1)', apply: (live, u) => { for (const s of u.churn) minusChars(live, s); } },
  { what: 'BY GROUP, THEN A TO Z (the owner\'s words of 2026-12-12), Power\'s rows as ruled. The seat\'s list: the ruler first, the contenders A to Z whatever their word (old: by the coup\'s weight, a figure the page does not print; 12 of 66 pages move). The roster: by the share each row prints on the face that is looking, largest first, equal shares A to Z, and A to Z whole on a page where any row prints no share (old: the record\'s order; on each face 7 of the 44 pages with two or more rows move, one (power-metropolis-3) by the figure and six by equal shares now A to Z; no page of the corpus prints a row without a share, the hand-built old roster shape stands A to Z whole). The ladder\'s powers as the roster. The web\'s kinds A to Z by label, a tie of no kind under its catch-all word last (old: a fixed sequence; 54 of 60 pages with two kinds move); inside a kind the ties A to Z by the first name, then the second (old: the record\'s order; 18 of 78 kinds move). The houses behind a power A to Z inside each group, the groups as they stand (old: the record\'s order; 316 of 334 groups move). The owner\'s panel: the guilds, their handlers and agents, the boosts and a face\'s "also ... in" A to Z, the fronts by the house\'s label, then the face (old: the view\'s order; guilds 9 of 13 lists, handlers 8 of 13, agents 1 of 4, fronts 6 of 9, boosts 3 of 6); the ruling three by rank and what a face lends as they stand. The order arm reads the live page set in the ruled order; no word moves',
    why: 'E-71 point 2 and E-73 point 2 (the owner\'s words of 01:13 and 01:36 UTC), the chair\'s rulings of Power\'s rows (E-80 point 7 (c)), through the one helper src/design/organic/lookOrder.js',
    waits: 'the owner, who may strike any line of the rule; the live tab keeps today\'s order until the switch (E-71 point 2 (g))',
    apply: () => {} },
];
/** THE ORDER'S NAMED LINES: the figures E-66 point 4 (b) leaves unprinted, each removed from the live list by its kind. */
const byKind = (kind) => (want, ctx) => {
  const keep = []; const kinds = [];
  want.forEach((f, i) => { if (ctx.kinds[i] !== kind) { keep.push(f); kinds.push(ctx.kinds[i]); } });
  ctx.kinds = kinds;
  return keep;
};
const FIGURE_LINES = [
  { what: 'the legitimacy score', ruling: 'E-66 point 4 (b): the Rating\'s measure, no figure', apply: byKind('score') },
  { what: 'the share inside the distribution bar', ruling: 'E-66 point 4 (b): the bar is not drawn', apply: byKind('bar') },
  { what: 'a rung\'s standing', ruling: 'E-66 point 4 (b): the Rating\'s measure alone', apply: byKind('standing') },
  { what: 'the churn\'s figure', ruling: 'E-66 point 4 (b): the churn word alone', apply: byKind('churn') },
];

const shim = () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = function scrollIntoView() {};
};
const ready = async () => { shim(); await loadGenerationLawPayloads(); await loadVoices(); };

/** (a1)'s rule (the module's): is this element seen on first paint? */
function seen(el, root) {
  for (let a = el; a && a !== root; a = a.parentElement) {
    if (a.getAttribute('role') === 'tooltip' || a.hasAttribute('hidden') || a.style?.display === 'none') return false;
    const d = a.parentElement;
    if (d && d.tagName === 'DETAILS' && !d.open && a.tagName !== 'SUMMARY') return false;
  }
  return true;
}

/**
 * EVERY FOLD OPEN. The live side: every closed section opened; then each one-at-a-time fold (a power card, a roster row)
 * opened in turn by its own control and its detail kept in its place, so the page holds every detail at once, each the
 * live tab's own markup. The register's side: every <details> open.
 */
async function openEverything(c, side) {
  if (side === 'live') {
    for (const b of c.querySelectorAll('button[aria-expanded="false"]:not([aria-haspopup])')) await act(async () => { fireEvent.click(b); });
    const kept = [];
    for (const t of [...c.querySelectorAll('[role="button"][aria-expanded][aria-controls]')]) {
      if (t.getAttribute('aria-expanded') !== 'true') await act(async () => { fireEvent.click(t); });
      const d = c.querySelector(`[id="${t.getAttribute('aria-controls')}"]`);
      if (d) kept.push({ owner: t.parentElement, id: d.id, node: d.cloneNode(true) });
    }
    for (const k of kept) if (!c.querySelector(`[id="${k.id}"]`)) k.owner.appendChild(k.node);
    return;
  }
  for (const d of c.querySelectorAll('details')) d.open = true;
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
function differ(live, twin) {
  const out = [];
  for (const ch of new Set([...live.keys(), ...twin.keys()])) {
    const a = live.get(ch) || 0; const b = twin.get(ch) || 0;
    if (a !== b) out.push(`${JSON.stringify(ch)}: live ${a}, register ${b}`);
  }
  return out.sort();
}
/** A character the register prints more often than the live tab (a players' page may print nothing the live page does not). */
const more = (live, twin) => [...twin.entries()].filter(([ch, n]) => n > (live.get(ch) || 0)).map(([ch, n]) => `${JSON.stringify(ch)}: live ${live.get(ch) || 0}, register ${n}`);
/** The labels the register prints with the owner's colon, seen on first paint or all: the kit's field lists and entry lines. */
const labelColonsOf = (container, visibleOnly) => [...container.querySelectorAll('.lk-entry__label, .lk-fields__label')]
  .filter((el) => /:$/.test(el.textContent) && (!visibleOnly || seen(el, container))).length;
/** The live count raised by the owner's colons alone: a players' page may print exactly those and no other character more. */
const withColonsOwed = (live, twin) => { const m = new Map(live); OWNERS_COLON.apply(m, null, twin); return m; };

async function mount(el, rec, voices) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>{el}</VoicesAudience>); });
  return view;
}

// ── (b) THE LISTS, in each side's order ────────────────────────────────────────────────────────────────────────────
const words = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
function liveListsOf(c) {
  const lists = {};
  const seat = sectionOf(c, /^(The Seat|Contenders for the Seat)/);
  lists['the seat\'s powers'] = seat ? [...seat.body.querySelectorAll('[id^="power-card-"]')].map((e) => e.id).filter((id) => !/-detail$/.test(id)) : [];
  const roster = sectionOf(c, /^The Powers \(/);
  lists['the roster'] = [...(roster?.body?.children?.[1]?.children || [])].map((row) => words(row.firstElementChild?.querySelector(':scope > div')));
  const web = sectionOf(c, /^The Web \(/);
  const groups = [...(web?.body?.children?.[1]?.children || [])];
  lists['the web\'s kinds'] = groups.map((g) => words(g.firstElementChild?.children?.[1]));
  for (const g of groups) {
    lists[`the ties of ${words(g.firstElementChild?.children?.[1])}`] = [...(g.children[1]?.children || [])]
      .map((t) => `${words(t.firstElementChild?.children?.[0])} / ${words(t.firstElementChild?.children?.[2])}`);
  }
  const ladder = sectionOf(c, /^The Ladder$/);
  const blocks = [...(ladder?.body?.children?.[1]?.children || [])];
  lists['the ladder\'s powers'] = blocks.map((b) => words(b.firstElementChild?.children?.[1]));
  for (const b of blocks) lists[`the rungs of ${words(b.firstElementChild?.children?.[1])}`] = [...(b.lastElementChild?.children || [])].map((r) => words(r.children[1]));
  lists['the jumps\' descriptions'] = [...c.querySelectorAll('button[aria-label$="jump to its power card"]')].map((b) => b.getAttribute('aria-label'));
  // the houses behind each power, by the card's place in the seat's list: each group's sentence with each house
  [...(seat?.body?.querySelectorAll('[id^="power-card-"][id$="-detail"]') || [])].forEach((d, n) => {
    lists[`the houses behind card ${n + 1}`] = [...(d.children[1]?.children || [])].flatMap((g) => [...(g.children[1]?.children || [])].map((h) => `${words(g.children[0])} / ${words(h)}`));
  });
  // the owner's panel (WhoRunsThisTownPanel): "also ... in", the guilds, their handlers and agents, the fronts, the boosts
  const three = [...c.querySelectorAll('[data-testid="dm-ruling-face"]')];
  if (three.length) lists['the ruling three, by rank'] = three.map((f) => words(f.firstElementChild).split(' · ')[0]);
  three.forEach((f, n) => {
    const also = [...f.querySelectorAll('span')].map(words).find((t) => t.startsWith('· also ')) || '';
    if (also) lists[`also of ruling face ${n + 1}`] = orderByName(also.slice('· also '.length).split(', '), (it) => it.replace(ALSO_RANK, ''));
  });
  const guilds = [...c.querySelectorAll('[data-testid="dm-answers-group"]')];
  if (guilds.length) lists['the panel\'s guilds'] = guilds.map((g) => words(g.firstElementChild?.querySelector('strong')));
  for (const g of guilds) {
    const handlers = [...g.children].slice(1);
    lists[`the handlers of ${words(g.firstElementChild?.querySelector('strong'))}`] = handlers.map((h) => words(h.firstElementChild));
    for (const h of handlers) lists[`the agents of ${words(h.firstElementChild)}`] = [...h.children].slice(1).map(words);
  }
  const fronts = liveFrontsOf(c);
  if (fronts.length) lists['the fronts'] = fronts.map(words);
  const boosts = [...c.querySelectorAll('[data-testid="dm-boost"]')];
  if (boosts.length) lists['the boosts'] = boosts.map((b) => words(b.querySelector('strong')));
  return lists;
}
/** A ruling face's "also ... in" item, read for its power's name: the rank word and "in" before it. */
const ALSO_RANK = /^(?:(?:first|second|third) )?in /;
/** The live panel's fronts: each a row whose own words say "fronts for". */
const liveFrontsOf = (c) => [...c.querySelectorAll('div')].filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.startsWith(' · fronts for ')));

/**
 * THE OWNER'S ORDER (his words of 2026-12-12; E-71 point 2 as E-73 point 2 amends it; the chair's rulings of Power's rows,
 * E-80 point 7 (c)): what the register owes is the LIVE page's members in the ruled order. So the live page is read with
 * each list's members SET IN THAT ORDER, each moved whole by its top node under the members' common parent (its figures
 * and its kept detail with it), and put back as they stood. Each key is the one the live page prints on the face that is
 * looking: a roster row's share as the row prints it, a name as the page prints it. A list the page keeps in a string (a
 * ruling face's "also ... in") is ordered where it is read (liveListsOf). THE ROWS: the seat's list, the ruler first and the
 * contenders A to Z by name; the roster by the figure each row prints, largest first, equal figures A to Z, and A to Z
 * whole on a page where any row prints none; the ladder's powers as the roster; the web's kinds A to Z by label, the
 * kind of no type ("other") a catch-all last, and inside a kind the ties A to Z by the first name, then the second; the
 * houses behind a power A to Z inside each group, the groups as they stand; the owner's panel's guilds, handlers, agents
 * and boosts A to Z, its fronts by the house's printed label, then the face's name; the ruling three and what a face
 * lends as they stand.
 */
const CATCH_ALL_KINDS = new Set(['other', 'Other']);
function inRuledOrder(c, rec, read) {
  const touched = new Map();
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
  const keyed = (els, keys) => { const m = new Map(els.map((el, i) => [el, keys[i] ?? ''])); return (el) => m.get(el) ?? ''; };
  const { powers, roster } = derivePowerStrata(rec);
  // the seat: the ruler first, then the contenders A to Z by name
  const seat = sectionOf(c, /^(The Seat|Contenders for the Seat)/);
  const cardPower = new Map(powers.map((p) => [`power-card-${factionIdFromName(p.name) || 'x'}`, p]));
  const cards = [...(seat?.body?.querySelectorAll('[id^="power-card-"]') || [])].filter((e) => !/-detail$/.test(e.id));
  place(cards, (els) => {
    const rulers = els.filter((e) => cardPower.get(e.id)?.role === 'ruler');
    return [...rulers, ...orderByName(els.filter((e) => !rulers.includes(e)), (e) => cardPower.get(e.id)?.name ?? '')];
  });
  // the houses behind a power: A to Z inside each group, the groups as they stand
  for (const d of seat?.body?.querySelectorAll('[id^="power-card-"][id$="-detail"]') || []) {
    for (const g of d.children[1]?.children || []) place([...(g.children[1]?.children || [])], (els) => orderByName(els, words));
  }
  // the roster: by the figure each row prints, largest first, equal figures A to Z; A to Z whole where a row prints none
  const rosterSec = sectionOf(c, /^The Powers \(/);
  const rows = [...(rosterSec?.body?.children?.[1]?.children || [])];
  const nameOfRow = (row) => words(row.firstElementChild?.querySelector(':scope > div'));
  const shareOfRow = (row) => words(row.firstElementChild?.querySelector('[style*="text-align: right"]'));
  const rosterRuled = rows.some((row) => shareOfRow(row) === '') ? orderByName(rows, nameOfRow)
    : orderByName(rows, nameOfRow).sort((a, b) => Number(shareOfRow(b)) - Number(shareOfRow(a)));
  place(rows, () => rosterRuled);
  // the ladder's powers as the roster on this page (a live row stands at its record's place)
  const ruledNames = rosterRuled.map((row) => roster[rows.indexOf(row)]?.name);
  const ladder = sectionOf(c, /^The Ladder$/);
  const blocks = [...(ladder?.body?.children?.[1]?.children || [])];
  const at = (b) => { const i = ruledNames.indexOf(words(b.firstElementChild?.children?.[1])); return i < 0 ? ruledNames.length : i; };
  place(blocks, (els) => [...els].sort((a, b) => at(a) - at(b)));
  // the web: the kinds A to Z by label, the catch-all last; the ties A to Z by the first name, then the second
  const web = sectionOf(c, /^The Web \(/);
  const kinds = [...(web?.body?.children?.[1]?.children || [])];
  const labelOf = (g) => words(g.firstElementChild?.children?.[1]);
  place(kinds, (els) => [...orderByName(els.filter((g) => !CATCH_ALL_KINDS.has(labelOf(g))), labelOf), ...els.filter((g) => CATCH_ALL_KINDS.has(labelOf(g)))]);
  for (const g of kinds) {
    const party = (n) => (t) => words(t.firstElementChild?.children?.[n]);
    place([...(g.children[1]?.children || [])], (els) => orderByName(orderByName(els, party(2)), party(0)));
  }
  // the owner's panel: each live row stands at its place in the panel's view (dmPowerViewOf), so its name is the view's
  const view = dmPowerViewOf(rec);
  if (view) {
    const guilds = [...c.querySelectorAll('[data-testid="dm-answers-group"]')];
    guilds.forEach((g, i) => {
      const handlers = [...g.children].slice(1);
      const hv = view.answers[i]?.handlers || [];
      handlers.forEach((h, j) => { const agents = [...h.children].slice(1); place(agents, (els) => orderByName(els, keyed(agents, (hv[j]?.agents || []).map((a) => a.name)))); });
      place(handlers, (els) => orderByName(els, keyed(handlers, hv.map((h) => h.name))));
    });
    place(guilds, (els) => orderByName(els, keyed(guilds, view.answers.map((g) => g.guild))));
    const fronts = liveFrontsOf(c);
    const faceOf = keyed(fronts, view.fronts.map((f) => f.name));
    place(fronts, (els) => orderByName(orderByName(els, faceOf), (el) => words(el.querySelector('strong'))));
    const boosts = [...c.querySelectorAll('[data-testid="dm-boost"]')];
    place(boosts, (els) => orderByName(els, keyed(boosts, view.boosts.map((b) => b.powerName))));
  }
  const out = read();
  for (const [parent, kids] of touched) for (const n of kids) parent.appendChild(n);
  return out;
}
function twinListsOf(c) {
  const lists = {};
  lists['the seat\'s powers'] = [...c.querySelectorAll('.lk-power-seat section.lk-entry')].map((e) => e.id);
  lists['the roster'] = [...c.querySelectorAll('.lk-power-roster section.lk-entry')].map((e) => words(e.querySelector('.lk-entry__name')));
  const kinds = [...c.querySelectorAll('.lk-power-kind')];
  lists['the web\'s kinds'] = kinds.map((k) => words(k.querySelector('.lk-group__text')));
  for (const k of kinds) {
    lists[`the ties of ${words(k.querySelector('.lk-group__text'))}`] = [...k.querySelectorAll('section.lk-entry')]
      .map((t) => [...t.querySelectorAll('.lk-power-party')].map(words).join(' / '));
  }
  const blocks = [...c.querySelectorAll('.lk-power-rungs')];
  lists['the ladder\'s powers'] = blocks.map((b) => words(b.querySelector('.lk-group__text')));
  for (const b of blocks) lists[`the rungs of ${words(b.querySelector('.lk-group__text'))}`] = [...b.querySelectorAll('tbody tr')].map((r) => words(r.querySelector('td')));
  lists['the jumps\' descriptions'] = [...c.querySelectorAll('.lk-power-roster button.lk-verb')].map((b) => c.querySelector(`[id="${b.getAttribute('aria-describedby')}"]`)?.textContent ?? null);
  // a card's houses as the live card draws them: only from an open fold (a live card draws its detail only when opened)
  [...c.querySelectorAll('.lk-power-seat .lk-power-at')].filter((at) => at.querySelector('.lk-power-basis') && at.querySelector('details')?.open).forEach((at, n) => {
    lists[`the houses behind card ${n + 1}`] = [...at.querySelectorAll('.lk-power-basis')].flatMap((g) => [...g.querySelectorAll('.lk-roll__item')].map((h) => `${words(g.querySelector('.lk-power-why'))} / ${words(h)}`));
  });
  // the owner's panel, read by the group label each part stands under
  let part = ''; let face = 0; const boosts = []; const fronts = []; const guilds = [];
  for (const el of c.querySelector('.lk-power-dm')?.children || []) {
    if (el.classList.contains('lk-group')) { part = words(el); continue; }
    if (part === 'Who answers to whom' && el.tagName === 'DIV') guilds.push(el);
    else if (part === 'The fronts' && el.tagName === 'P') fronts.push(el);
    else if (part === 'The boosts' && el.tagName === 'DIV') boosts.push(el);
    else if (el.tagName === 'DIV' && part && !guilds.length && !fronts.length && !boosts.length && part !== 'The hall') {
      face++;
      (lists['the ruling three, by rank'] ||= []).push(words(el.firstElementChild).split(' · ')[0]);
      const also = [...el.firstElementChild.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue.replace(/\s+/g, ' ').trim()).find((t) => t.startsWith('· also ')) || '';
      if (also) lists[`also of ruling face ${face}`] = also.slice('· also '.length).split(', ');
    }
  }
  if (guilds.length) lists['the panel\'s guilds'] = guilds.map((g) => words(g.firstElementChild?.querySelector('strong')));
  for (const g of guilds) {
    const hs = [...g.children].slice(1);
    lists[`the handlers of ${words(g.firstElementChild?.querySelector('strong'))}`] = hs.map((h) => words(h.firstElementChild));
    for (const h of hs) lists[`the agents of ${words(h.firstElementChild)}`] = [...h.children].slice(1).map(words);
  }
  if (fronts.length) lists['the fronts'] = fronts.map(words);
  if (boosts.length) lists['the boosts'] = boosts.map((b) => words(b.querySelector('strong')));
  return lists;
}

/**
 * THE REGISTER'S CONSTANTS (c), each named: the kit's and the register's own classes (`lk-`, and the kit's surface
 * `oc-surface`); the two marks of the Button primitive the kit's controls are drawn with (its classes `oc-m-press` and
 * `sf-btn` and its `white-space: nowrap`, the same on every button of the app); the "?" mark's `role="img"` (the same on
 * every page); each declaration of the look's link form (E-28 point 6: `LOOK_LINK_STYLE`, the same on every page); and
 * the Rating's measure (E-66 point 4 (b)): its mark `data-look-bar="rule"` and its level `--lk-level: N%`, where N is a
 * figure the live page prints for the same page (the score, a rung's standing); and the Schedule's own table marks
 * (`scope="col"` and `scope="row"`, the same on every page); and the address of the jump's description
 * (`power-jump-<n>-hint` on the description and the verb's `aria-describedby`, by its row's place, carrying nothing of
 * the record). Nothing else of the register's markup is
 * excused: every other value is one the live page carries or words it prints.
 */
const LINK_DECLS = new Set(Object.entries(LOOK_LINK_STYLE).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${v}`));
const twinConstant = (liveFigures) => (name, value) => {
  if (name === 'class') return value.split(/\s+/).every((k) => !k || k.startsWith('lk-') || ['oc-surface', 'oc-m-press', 'sf-btn'].includes(k));
  if (name === 'role') return value === 'img';
  if (name === 'data-look-bar') return value === 'rule';
  if (name === 'scope') return value === 'col' || value === 'row';
  if (name === 'id' || name === 'aria-describedby') return /^power-jump-\d+-hint$/.test(value);
  if (name === 'style') {
    const level = /^--lk-level: (\d+)%$/.exec(value);
    return LINK_DECLS.has(value) || value === 'white-space: nowrap' || (!!level && liveFigures.has(level[1]));
  }
  return false;
};

/** One state of a mounted page, read: its words, its figures (tagged on the live side), its lists, what it carries. */
function readPage(c, side, visibleOnly = false, rec = null) {
  if (side === 'live') return inRuledOrder(c, rec, () => readLive(c, visibleOnly));
  return { chars: chars(c, visibleOnly), figures: figuresOf(c, visibleOnly), kinds: [], u: null, lists: twinListsOf(c), carried: null, labelColons: labelColonsOf(c, visibleOnly) };
}
/** The live page read as it stands (inRuledOrder sets its members in the ruled order around this read). */
function readLive(c, visibleOnly) {
  const u = unprintedOf(c);
  const tagged = taggedFigures(c, visibleOnly, u.marks);
  return { chars: chars(c, visibleOnly), figures: tagged.figs, kinds: tagged.kinds, u, lists: liveListsOf(c), carried: carriedBy(c) };
}

/** The faults of one pin: the words, against the live page less the pending list. */
function wordFaults(pin, live, twin, players) {
  const faults = [];
  const want = new Map(live.chars);
  if (players) for (const d of more(withColonsOwed(want, twin), twin.chars)) faults.push(`${pin}: the players' register prints more: ${d}`);
  for (const x of PENDING) x.apply(want, live.u, twin);
  for (const [ch, n] of want) if (n === 0) want.delete(ch);
  for (const d of differ(want, twin.chars)) faults.push(`${pin}: ${d}`);
  faults.push(...figureOrderFaults(live.figures, twin.figures, FIGURE_LINES, { kinds: [...live.kinds] }).map((f) => `${pin}: ${f}`));
  for (const list of new Set([...Object.keys(live.lists), ...Object.keys(twin.lists)])) faults.push(...rowOrderFaults(`${pin}: ${list}`, live.lists[list] || [], twin.lists[list] || []));
  return faults;
}

/** One page of the table, both sides, every arm: its faults. */
async function tablePage(p) {
  const out = {};
  for (const [side, El] of [['live', PowerTab], ['twin', PowerRegister]]) {
    const tr = trackReads(p.record);
    const view = await mount(page(El, tr.record, p.props), tr.record, p.voices);
    const c = view.container;
    const first = readPage(c, side, true, p.record);
    await openEverything(c, side);
    const open = readPage(c, side, false, p.record);
    if (side === 'twin' && p.players) {
      const liveFigures = new Set(out.live.open.figures);
      out.attrFaults = attributeFaults(out.live.open.carried, c, twinConstant(liveFigures)).map((f) => `every fold open: ${f}`);
      out.attrN = attributesOf(c).length;
    }
    out[side] = { first, open, fields: tr.fields };
    cleanup();
  }
  const faults = [
    ...wordFaults('first paint', out.live.first, out.twin.first, p.players),
    ...wordFaults('every fold open', out.live.open, out.twin.open, p.players),
    ...(out.attrFaults || []).map((f) => `attribute: ${f}`),
    ...readFaults(out.live.fields, out.twin.fields),
  ];
  const l = out.live.open.lists;
  return { faults, roster: l['the roster'].length, seat: l['the seat\'s powers'].length, kinds: l['the web\'s kinds'].length,
    rungs: Object.entries(l).filter(([k]) => k.startsWith('the rungs of')).reduce((n, [, v]) => n + v.length, 0), attributes: out.attrN || 0,
    unprinted: Object.fromEntries(['score', 'bar', 'standing', 'churn', 'glyphs'].map((k) => [k, out.live.open.u[k].length])) };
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

// ── (P2) THE HAND-BUILT CASES (the measure's row 6, accepted E-66 point 4) ───────────────────────────────────────────
/**
 * THE KINDS THE LIVE TAB TREATS APART THAT NO FIXTURE OR CORPUS TOWN HOLDS, each built from a birth and each run through
 * every state of the table, as the fixture towns are; each answers its own non-vacuity (`holds`) on the town it built.
 * Carried by the fixture towns and the corpus, named and not built: a criminal power (look-city), a holder apart from the
 * form (look-city), a contender bound to the ruler, the coup chip (players at rest, unstamped), criminal capture's words,
 * the panel of who runs the town (every owner's page), one power alone (look-thorp), a power in a legitimacy crisis
 * (`power-hamlet-2`, in every run's births).
 */
const isPower = (name) => (m) => !!m && typeof m === 'object' && m.power === name;
const HAND_BUILT = {
  'a power its maker has hidden': {
    town: () => born('city', 'look-city'),
    build: (T) => { const f = T.powerStructure.factions.find((x) => x.faction === 'The Commercial Circle'); f.hidden = true; },
    holds: (T) => T.powerStructure.factions.some((x) => x.hidden === true) },
  'a governing modifier, and the rule carried by another word': {
    town: () => born('thorp', 'look-thorp'),
    build: (T) => { governingFactionOf(T).modifier = 'corruption-riddled'; T.powerStructure.criminalCaptureState = 'corrupted'; T.powerStructure.government = 'council'; },
    holds: (T) => !!governingModifierWordsOf(T) && rulingChainOf(T).power?.government === 'council' },
  'an unrecorded seat': {
    town: () => born('thorp', 'look-thorp'),
    build: (T) => { for (const n of liveSeatCandidatesOf(T)) n.ousted = true; },
    holds: (T) => rulingChainOf(T).absence?.kind === 'unrecorded' },
  'a power with no member, its leaderless line': {
    town: () => born('town', 'power-stress-insurgency', { stressTypes: ['insurgency'] }),
    build: (T) => { for (const n of T.npcs) if (Array.isArray(n.memberships)) n.memberships = n.memberships.filter((m) => !isPower('People\'s Council')(m)); },
    holds: (T) => !!leaderlessLineOf(T, 'People\'s Council') && membersByRank(T.npcs, 'People\'s Council').length === 0 },
  'a share not known (the old roster shape)': {
    town: () => born('city', 'look-city'),
    build: (T) => { T.powerStructure.factions = T.powerStructure.factions.map(({ faction, power, powerLabel, ...rest }) => ({ ...rest, name: faction, power: String(powerLabel || 'minor').toLowerCase() })); },
    holds: (T) => derivePowerStrata(T).roster.length > 0 && T.powerStructure.factions.every((f) => typeof f.power === 'string') },
  'a stable direction withheld by a high quarrel': {
    town: () => born('city', 'look-city'),
    build: (T) => { T.powerStructure.conflicts = [...(T.powerStructure.conflicts || []), { parties: ['Merchant Guild Council', 'Merchant Guilds'], issue: 'The hall', stakes: 'The seat', intensity: 'high', desc: 'They quarrel.' }]; },
    holds: (T) => { const q = highQuarrelPairsOf(T.powerStructure.conflicts); return groupRelationships(T.powerStructure.factionRelationships).some((g) => g.edges.some((e) => e.direction === 'stable' && q.has(`${e.pair[0]}\u0000${e.pair[1]}`))); } },
  'a ladder': {
    town: () => born('city', 'look-city'),
    build: (T) => {
      const ruler = governingFactionOf(T);
      const rungs = membersByRank(T.npcs, ruler.faction).slice(0, 3).map((n, i) => ({ npcId: `nid-${i}`, name: n.name, standing: [0.9, 0.55, 0.2][i] }));
      T.npcLadder = { factions: { [ladderFactionKeyOf(ruler)]: { rungs, instability: 0.2 } }, goals: {} };
    },
    holds: (T) => hasLadder(T) },
  'a vacant seat': {
    town: () => born('village', 'power-stress-succession_void', { stressTypes: ['succession_void'] }),
    build: () => {},
    holds: (T) => rulingChainOf(T).absence?.kind === 'missing_seat' },
  // THE OWNER'S ORDER (E-80 point 7 (c)): a tie of no kind stands under its catch-all word, after every named kind, here
  // where a named kind ("Subordinate", "Symbiotic", "Tense") would stand after it by A to Z alone
  'a tie of no kind, the catch-all': {
    town: () => born('city', 'look-city'),
    build: (T) => { const [a, b] = T.powerStructure.factions.map((f) => f.faction); T.powerStructure.factionRelationships = [...(T.powerStructure.factionRelationships || []), { pair: [a, b], narrative: 'They deal, and no word names how.' }]; },
    holds: (T) => { const kinds = groupRelationships(T.powerStructure.factionRelationships).map((g) => g.kind); return kinds.includes('other') && kinds.some((k) => ['subordinate', 'symbiotic', 'tense'].includes(k)); } },
  // the ladder's powers as the roster: two powers' ladders, the later in the record the larger share (no birth of the corpus
  // holds a ladder of two powers: LOOK HOUSES 7's table)
  'a ladder of two powers, the record and the roster apart': {
    town: () => born('metropolis', 'power-metropolis-3'), // the corpus's one roster whose record order the share moves
    build: (T) => {
      const fs = T.powerStructure.factions;
      let pair = null;
      for (let i = 0; i < fs.length && !pair; i++) for (let j = i + 1; j < fs.length && !pair; j++) if (Number(fs[j].power) > Number(fs[i].power)) pair = [fs[i], fs[j]];
      const rungsOf = (f) => T.npcs.slice(fs.indexOf(f) * 2, fs.indexOf(f) * 2 + 2).map((n, k) => ({ npcId: `nid-${k}`, name: n.name, standing: [0.8, 0.4][k] }));
      T.npcLadder = { factions: Object.fromEntries(pair.map((f) => [ladderFactionKeyOf(f), { rungs: rungsOf(f), instability: 0 }])), goals: {} };
    },
    holds: (T) => { const fs = T.powerStructure.factions.filter((f) => T.npcLadder?.factions?.[ladderFactionKeyOf(f)]); return hasLadder(T) && fs.length === 2 && Number(fs[1].power) > Number(fs[0].power); } },
  // a ruling face also in two powers, written out of the order (no birth of the corpus holds two: LOOK HOUSES 7's table)
  'a ruling face also in two powers': {
    town: () => born('city', 'look-city'),
    build: (T) => {
      const face = dmPowerViewOf(T).rulingThree[0];
      const card = T.npcs.find((n) => String(n.id) === String(face.id));
      const ruler = governingFactionOf(T)?.faction;
      const held = new Set((card.memberships || []).map((m) => m?.power));
      const two = orderByName(T.powerStructure.factions.map((f) => f.faction).filter((n) => n && n !== ruler && !held.has(n)), (n) => n).slice(0, 2).reverse();
      card.memberships = [...(card.memberships || []), ...two.map((power) => ({ power }))];
    },
    holds: (T) => { const names = dmPowerViewOf(T).rulingThree[0].openPowers.map((m) => m.powerName); return names.length > 1 && orderByName(names, (n) => n).join('|') !== names.join('|'); } },
};
/** NOT RUN, NAMED (the measure's row 6, accepted E-66 point 4). */
const NOT_RUN = [
  { what: 'the blocs ("Sides and combinations")', why: 'the host hands no world to a page of the table off a campaign, so the bloc position is silent on every page' },
  { what: 'a narrative note', why: 'the host hands null on every face (OutputContainer :: case \'power\'), as for Services' },
];

describe('THE PATTERN\'S GUARD on the two fixture towns and the hand-built cases: every state of the table, every arm', () => {
  const now = {}; const held = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) now[t.seed] = await tableOf(born(t.settType, t.seed));
    for (const [kind, { town, build, holds }] of Object.entries(HAND_BUILT)) {
      const T = town();
      build(T);
      held[kind] = holds(T);
      now[`hand-built: ${kind}`] = await tableOf(T);
    }
  }, 2400000);
  test('every pending item and every named line names what, why and what it waits on', () => {
    for (const p of PENDING) for (const k of ['what', 'why', 'waits']) expect(String(p[k]).length, `${p.what}: ${k}`).toBeGreaterThan(10);
    for (const n of [...FIGURE_LINES.map((x) => ({ what: x.what, why: x.ruling })), ...NOT_RUN]) for (const k of ['what', 'why']) expect(String(n[k]).length, `${n.what}: ${k}`).toBeGreaterThan(10);
  });
  test('every state the module names is run on each town, and each page holds every arm', () => {
    expect(Object.entries(held).filter(([, ok]) => !ok).map(([k]) => k), 'NON-VACUITY: each hand-built town carries its kind').toEqual([]);
    for (const [at, res] of Object.entries(now)) {
      const states = new Set(Object.keys(res).map((k) => k.split(' / ')[0]));
      expect([...states], at).toEqual(FACE_STATES.map((s) => s.name));
    }
    // NON-VACUITY: the city's owner page prints its seat and its roster, its web, its score and its bar; a players' page
    // reads its attributes; the ladder's town prints its rungs and its churn
    const owner = now['look-city']['the owner\'s page / the owner\'s own dossier'];
    expect(owner.seat).toBeGreaterThan(1);
    expect(owner.roster).toBeGreaterThan(3);
    expect(owner.kinds).toBeGreaterThan(1);
    expect(owner.unprinted.score).toBe(1);
    expect(owner.unprinted.bar).toBeGreaterThan(3);
    expect(owner.unprinted.glyphs).toBeGreaterThan(3);
    expect(now['look-city']['players at rest, stamped / link'].attributes).toBeGreaterThan(100);
    const ladder = now['hand-built: a ladder']['the owner\'s page / the owner\'s own dossier'];
    expect(ladder.rungs).toBeGreaterThan(1);
    expect(ladder.unprinted.standing).toBe(ladder.rungs);
    expect(ladder.unprinted.churn).toBe(1);
    expect(Object.entries(now).flatMap(([at, res]) => faultsOf(res, at))).toEqual([]);
  });
});

describe.each(CORPUS_SIZES)('THE PATTERN\'S GUARD on the corpus: the table\'s %s births, every state of the table', (size) => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (let i = 0; i < TABLE_BIRTHS; i++) now[`power-${size}-${i}`] = await tableOf(born(size, `power-${size}-${i}`));
  }, 2400000);
  test('no fault on any page of the table', () => {
    expect(Object.keys(now)).toHaveLength(TABLE_BIRTHS);
    if (size === 'hamlet') expect(born('hamlet', 'power-hamlet-2').powerStructure.factions.some((f) => f.legitimacyCrisis), 'NON-VACUITY: a power in a legitimacy crisis').toBe(true);
    expect(Object.entries(now).flatMap(([at, res]) => faultsOf(res, at))).toEqual([]);
  });
});

// ── (j) THE TWO STATES ON ALL SIXTY ──────────────────────────────────────────────────────────────────────────────────
async function twoStatesOf(T, state) {
  const { project, props, voices } = STATES[state];
  const rec = project(T);
  const out = {};
  for (const [side, El] of [['live', PowerTab], ['twin', PowerRegister]]) {
    const view = await mount(page(El, rec, props), rec, voices);
    const first = readPage(view.container, side, true, rec);
    await openEverything(view.container, side);
    out[side] = { first, open: readPage(view.container, side, false, rec) };
    cleanup();
  }
  const players = state !== 'owner';
  return [...wordFaults('first paint', out.live.first, out.twin.first, players), ...wordFaults('every fold open', out.live.open, out.twin.open, players)];
}
describe.each(CORPUS_SIZES)('(j) THE TWO STATES on the corpus: ten %s births, the owner\'s page and the players\' page at rest', (size) => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (let i = 0; i < CORPUS_PER_SIZE; i++) {
      const seed = `power-${size}-${i}`;
      const T = born(size, seed);
      for (const state of Object.keys(STATES)) now[`${seed} / ${state}`] = await twoStatesOf(T, state);
    }
  }, 1200000);
  test('no difference outside the pending list', () => {
    expect(Object.keys(now)).toHaveLength(CORPUS_PER_SIZE * 2);
    expect(Object.entries(now).flatMap(([at, f]) => f.slice(0, 4).map((x) => `${at}: ${x}`))).toEqual([]);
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

describe('(f) THE TWINS: the register\'s players\' page against the town less every house its page hides', () => {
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
          const view = await mount(page(PowerRegister, rec, PLAYERS), rec, 'reader');
          await openEverything(view.container, 'twin');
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

// ── (g) THE COUNTER (tests/design/dossierDeviceCeilings.test.jsx's definitions, as the Services guard mirrors them) ───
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
 * THE TELLS (the chair's ruling TELLS, 2026-12-05): pictographs (the "✦" and "✎" are the owner's legend-backed marks,
 * counted apart), an inline shadow, a rounding drawn on an edge or a ground, and the kit's feigned small capitals that the
 * register's sheet does not set back to the plain word. THE VOICE, NAMED: a roster row's quote is the live CardVoice,
 * mounted as the live row mounts it; its left rule (`data-testid="card-voice-dm"`) is counted apart as `voiceRules` and
 * held to the live tab's own count for the same town. THE HOUSE'S LINK, NAMED: a support or roster name is the live
 * InstitutionLink, drawn as the live row draws it; its roundings are carved out by the live component's own elements (the
 * trigger, `aria-haspopup="dialog"`, and the card's `role="dialog"` with its `role="presentation"` ground; never by a
 * style's value: the chair's E-21 point 3), counted apart as `linkRounded` and held to the live tab's own count. No house's
 * card is opened on either side (every fold open opens the live sections and folds, never a house's popover), so the
 * count is held equal at rest.
 */
const ofTheLink = (el) => el.matches('[aria-haspopup="dialog"]') || !!el.closest('[role="dialog"], [role="presentation"]');
const FEIGNED_CAPS = [...readFileSync(join(ROOT, 'src/styles/organicDevices.css'), 'utf8').matchAll(/(\.lk-[a-z_-]+)\s*\{[^}]*text-transform:\s*uppercase/g)].map((m) => m[1].slice(1));
const KIT_LABELS = ['lk-entry__key', 'lk-entry__label', 'lk-word', 'lk-group', 'lk-group__text', 'lk-sechead__text', 'lk-fields__label', 'lk-schedule__th'];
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
  const feigned = FEIGNED_CAPS.filter((c) => root.querySelector(`.${c}`) && !KIT_LABELS.includes(c));
  return { pictographs, rounded, linkRounded, shadowed, voiceRules, otherRules, feigned };
}

describe('(g) THE COUNTER: the register\'s devices at or below the live Power tab\'s record, per fixture town and state', () => {
  const now = {}; const tells = {}; const liveTells = {};
  const record = JSON.parse(readFileSync(join(ROOT, 'tests', 'design', 'dossierDeviceCeilings.base.json'), 'utf8'));
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(STATES)) {
        const rec = project(T);
        const live = await mount(page(PowerTab, rec, props), rec, voices);
        await openEverything(live.container, 'live');
        liveTells[`${t.seed} / ${state}`] = tellsOf(live.container);
        cleanup();
        const view = await mount(page(PowerRegister, rec, props), rec, voices);
        await openEverything(view.container, 'twin');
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
      const live = record[town][state].power;
      ['boxes', 'stripes', 'stripe colours', 'pills', 'bars'].forEach((name, i) => { if (cell[i] > live[i]) rose.push(`${at}: ${name} ${live[i]} -> ${cell[i]}`); });
      if (cell[5].length > live[5].length) rose.push(`${at}: sizes ${live[5].length} -> ${cell[5].length} [${cell[5]}]`);
    }
    expect(Object.keys(now)).toHaveLength(4);
    expect(rose).toEqual([]);
  });
  test('THE TELLS: no box, pill, bar or stripe of the register\'s own, no pictograph, shadow, rounding or feigned capitals', () => {
    const left = [];
    for (const [at, cell] of Object.entries(now)) {
      const k = tells[at]; const l = liveTells[at];
      if (cell[0] || cell[1] || cell[3] || cell[4]) left.push(`${at}: boxes ${cell[0]} stripes ${cell[1]} pills ${cell[3]} bars ${cell[4]}`);
      if (k.pictographs || k.rounded || k.shadowed || k.otherRules || k.feigned.length || k.linkRounded !== l.linkRounded || k.voiceRules !== l.voiceRules) left.push(`${at}: ${JSON.stringify(k)} (the live tab's ${JSON.stringify(l)})`);
    }
    expect(FEIGNED_CAPS).toEqual(expect.arrayContaining(['lk-entry__key', 'lk-word']));
    expect(left).toEqual([]);
  });
});

// ── (h) EVERY NAME A LINK ────────────────────────────────────────────────────────────────────────────────────────────
describe('(h) EVERY NAME A LINK: a link to a power lands on its own roster entry, opened, once', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(STATES)) {
        const rec = project(T);
        const roster = derivePowerStrata(rec).roster;
        const view = await mount(page(PowerRegister, rec, props), rec, voices);
        const c = view.container;
        const misses = [];
        const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView');
        for (const [i, r] of roster.entries()) {
          for (const d of c.querySelectorAll('details')) d.open = false;
          // the roster stands in the owner's order, so a power's own entry is found by its name, once
          const owns = [...c.querySelectorAll('.lk-power-roster section.lk-entry')].filter((e) => words(e.querySelector('.lk-entry__name')) === words({ textContent: r.name }));
          const own = owns[0];
          if (owns.length !== 1) { misses.push(`${r.name}: ${owns.length} roster entries of its name (row ${i} of the record)`); continue; }
          scrolled.mockClear();
          await act(async () => { useStore.getState().focusEntity(factionIdFromName(r.name)); });
          const landed = scrolled.mock.contexts.filter((el) => el === own || el.contains?.(own));
          const shut = own.closest('details') && !own.closest('details').open;
          if (scrolled.mock.calls.length !== 1 || landed.length !== 1 || shut) misses.push(`${r.name}: landed ${scrolled.mock.calls.length} time(s), ${landed.length} on its own entry${shut ? ', left shut' : ''}`);
          await act(async () => { useStore.getState().clearFocusedEntity(); });
        }
        scrolled.mockRestore();
        const ids = [...c.querySelectorAll('[id]')].map((el) => el.id);
        if (new Set(ids).size !== ids.length) misses.push('an address is held twice');
        now[`${t.seed} / ${state}`] = { misses, rows: roster.length };
        cleanup();
      }
    }
  }, 600000);
  test('each power\'s link lands on its own roster entry once, its fold opened', () => {
    expect(now['look-city / owner'].rows).toBeGreaterThan(3);
    expect(Object.entries(now).flatMap(([at, r]) => r.misses.map((m) => `${at}: ${m}`))).toEqual([]);
  });
});

// ── (i) THE LINK'S FORM ──────────────────────────────────────────────────────────────────────────────────────────────
/**
 * THE LINK'S FORM (the chair's E-28 point 6): on a rebuilt tab a name that is a link is drawn as the kit draws a link, in
 * the colour and weight of the words it stands in with the kit's hairline underline. Mounted as the app mounts the tab
 * (the dossier's entity index provided, so every live link resolves), on the owner's page and on a players' page at rest,
 * every fold open: every live link the register draws reads the look's constant as its own style. No link is exempt
 * (E-38 point 6).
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
describe('(i) THE LINK\'S FORM: every link the register draws reads the look\'s link form', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(STATES)) {
        const rec = project(T);
        const view = await mount(<AsTheApp settlement={rec} viewer={{ playerView: props.playerView, publicDossier: props.publicDossier }}>{page(PowerRegister, rec, props)}</AsTheApp>, rec, voices);
        await openEverything(view.container, 'twin');
        now[`${t.seed} / ${state}`] = offForm(view.container);
        cleanup();
      }
    }
  }, 600000);
  test('each link in the colour and weight of its words, with the hairline underline', () => {
    expect(now['look-city / owner'].links, 'NON-VACUITY: the city\'s powers and houses draw the live links').toBeGreaterThan(20);
    expect(now['look-city / players stamped at rest'].links).toBeGreaterThan(10);
    expect(Object.entries(now).flatMap(([at, r]) => r.off.slice(0, 3).map((x) => `${at}: ${x} (${r.off.length} in all)`))).toEqual([]);
  });
});

// ── (k) THE CONTROLS' NAMES (the chair's ruling of 00:50 UTC, E-70: a control named by its words alone) ─────────────
/**
 * The ruling's two conditions, each an arm line, on both fixture towns, the owner's page and the players' page at rest:
 * the words a reader hears for a card's toggle and a roster row's toggle (each fold's summary) contain the power's name;
 * the jump stands in its roster entry's line, which opens on the power's name, and a press on it lands once on its power's
 * card. The jump's description is the live label word for word (the chair's ruling of 00:58 UTC): held as the list "the
 * jumps' descriptions" on every page of the table and of arm (j), against the live tab's own labels.
 */
describe('(k) THE CONTROLS\' NAMES: each fold\'s words name its power; the jump stands on its power\'s line and lands on its card', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(STATES)) {
        const rec = project(T);
        const { powers, roster } = derivePowerStrata(rec);
        const view = await mount(page(PowerRegister, rec, props), rec, voices);
        const c = view.container;
        const misses = []; let toggles = 0; let jumps = 0;
        const named = (summary, name) => { toggles++; if (!words(summary).includes(name)) misses.push(`a toggle does not name ${name}: "${words(summary)}"`); };
        // the lists stand in the owner's order: a card is its power by its address, a roster row by its name
        const rowPower = (at) => roster.find((r) => r.name === words(at.querySelector('.lk-entry__name')));
        [...c.querySelectorAll('.lk-power-seat .lk-power-at')].forEach((at) => { const sm = at.querySelector('details > summary'); if (sm) named(sm, powers.find((p) => `power-card-${factionIdFromName(p.name) || 'x'}` === at.querySelector('section.lk-entry')?.id)?.name); });
        [...c.querySelectorAll('.lk-power-roster .lk-power-at')].forEach((at) => { const sm = at.querySelector('details > summary'); if (sm) named(sm, rowPower(at)?.name); });
        const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView');
        for (const at of c.querySelectorAll('.lk-power-roster .lk-power-at')) {
          const verb = at.querySelector('button.lk-verb');
          if (!verb) continue;
          jumps++;
          const r = rowPower(at);
          if (!r) { misses.push(`a jump stands on a row of no power: "${words(at.querySelector('.lk-entry__name'))}"`); continue; }
          const line = verb.closest('section.lk-entry');
          if (!line || words(line.querySelector('.lk-entry__name')) !== r.name) misses.push(`the jump of ${r.name} does not stand on its line`);
          scrolled.mockClear();
          await act(async () => { fireEvent.click(verb); });
          const card = c.querySelector(`[id="power-card-${factionIdFromName(r.name) || 'x'}"]`);
          if (scrolled.mock.calls.length !== 1 || scrolled.mock.contexts[0] !== card) misses.push(`the jump of ${r.name} landed ${scrolled.mock.calls.length} time(s), ${card && scrolled.mock.contexts[0] === card ? 'on' : 'not on'} its card`);
        }
        scrolled.mockRestore();
        now[`${t.seed} / ${state}`] = { misses, toggles, jumps };
        cleanup();
      }
    }
  }, 600000);
  test('each toggle names its power; each jump stands on its power\'s line and lands on its card once', () => {
    expect(now['look-city / owner'].toggles, 'NON-VACUITY: the city\'s cards and rows fold').toBeGreaterThan(3);
    expect(now['look-city / owner'].jumps, 'NON-VACUITY: the city\'s powers jump').toBeGreaterThan(1);
    expect(Object.entries(now).flatMap(([at, r]) => r.misses.map((m) => `${at}: ${m}`))).toEqual([]);
  });
});

/**
 * (l) THE PRINTED NAME SORTS (JOIN CURES 11, unit 2; N-143 point 4 (c)): the roster and the owner's panel's fronts print each
 * house through the door (InstitutionLink; `institutionHouseLabelShownIn`), so each sorts by the name it prints, as the
 * houses behind a power do since JOIN CURES 10's unit 2. A town of the Arabic-inspired culture, where the door prints
 * "Grove Circle" for the Druid Circle and "Foreign merchants' hall" for the International trade center: the stored labels
 * and the printed names sort the two the other way round. The ladder's powers follow the roster as it stands on the page.
 */
describe('(l) THE PRINTED NAME SORTS: the roster, the ladder and the owner\'s fronts by the name the door prints', () => {
  const record = { config: { culture: 'arabic' } };
  test('the roster at equal shares, and the ladder after it, by the printed name', () => {
    const roster = [{ name: 'Druid Circle', faction: { power: 5 } }, { name: 'International trade center', faction: { power: 5 } }];
    const shown = rosterShownOf(roster, record);
    expect(shown.map((x) => x.row.name)).toEqual(['International trade center', 'Druid Circle']);
    expect(shown.map((x) => x.at)).toEqual([1, 0]);
    const ladder = ladderShownOf([{ f: { faction: 'Druid Circle' } }, { f: { faction: 'International trade center' } }], shown);
    expect(ladder.map((r) => r.f.faction)).toEqual(['International trade center', 'Druid Circle']);
  });
  test('the owner\'s fronts by the printed name of the house', () => {
    const view = { rulingThree: [], answers: [], boosts: [], fronts: [{ house: 'Druid Circle', name: 'Ada' }, { house: 'International trade center', name: 'Bel' }] };
    expect(panelShownOf(view, record).fronts.map((f) => f.house)).toEqual(['International trade center', 'Druid Circle']);
  });
});
