/**
 * @vitest-environment jsdom
 *
 * economicsLedgerProves.test.jsx — THE PROVING ECONOMICS TAB AGAINST ITS LIVE TWIN (F2, 2026-12-05; the chair's order and
 * his ruling of 20:57 UTC). The ledger (src/components/organic/proving/EconomicsLedger.jsx) is built beside the live
 * Economics tab (src/components/new/tabs/EconomicsTab.jsx), unrouted; these guards hold it to the live tab before the
 * owner's switch. Towns: the two fixture towns born as tests/design/organicSampleTowns.test.jsx :: snapshotOf births them
 * (seeds look-city, look-thorp) and a corpus of sixty births (ten seeds on each of six sizes), each in two page states:
 * the owner's page, and the players' page stamped at rest (that file's `playersAtRest`) with PublicDossierView's props.
 *
 * (a) THE WORDS, two pins, as tests/ui/dossierWordsHold.test.jsx counts them (the multiset of the characters other than
 *     white space, in text and in the reader attributes title, aria-label, aria-description, alt, placeholder):
 *     (a1) VISIBLE ON FIRST PAINT: what a reader sees with no click. An element is not visible when it, or an ancestor,
 *          is a role="tooltip" bubble (a "?" pill's words, shown only on hover or tap), carries `hidden` or an inline
 *          display:none, or sits inside a <details> that is not open other than in that details' own <summary>. The live
 *          tab's shut sections emit no children at all, so the same rule reads both sides.
 *     (a2) EVERY FOLD OPEN: each control whose aria-expanded is false clicked, every <details> opened.
 *     Both equal the live tab's, less the PENDING list below (each item named, with what it waits on).
 * (b) THE TWINS: tests/ui/dossierHouseTwins.test.jsx's comparison (the players' page against the town less every house its
 *     page hides) run with the ledger in place of the live tab, on the towns that file records: no gate miss, no twin debt.
 * (c) THE ARITHMETIC (written new; the roadmap's section 8): every count the ledger prints in a head or a filter word
 *     equals the rows printed under it, and every printed share is the record's. The players' shares are the record's
 *     too, and a players' page whose shares do not make a whole is the FIGURES lane's known item (its record carries
 *     the served rows' shares; lane/figures-2026-12-05 makes it carry computed ones): asserted EQUAL TO THE RECORD here.
 * (d) THE COUNTER: tests/design/dossierDeviceCeilings.test.jsx's structural definitions, mirrored: the ledger's boxes,
 *     stripes, stripe colours, pills, bars and sizes of writing are each at or below the live tab's record in
 *     dossierDeviceCeilings.base.json for the same town and state (that record is not edited here).
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { act } from 'react';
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
import EconomicsTab from '../../src/components/new/tabs/EconomicsTab.jsx';
import EconomicsLedger from '../../src/components/organic/proving/EconomicsLedger.jsx';
import { economicsViewOf, isTransit, shadowOf } from '../../src/components/organic/proving/economicsView.js';
import { TRANSIT_KEYS, sentenceCase } from '../../src/design/organic/deviceChoices.js';
import { PRINTED_FIGURE_WORDS } from '../../src/data/printedFigureWords.js';
import { pagesOf, inputOf, figuresOf, figureOrderFaults, rowOrderFaults, carriedBy, attributeFaults, trackReads, readFaults } from './lookPatternGuard.js';
import { orderByGroup, orderByName } from '../../src/design/organic/lookOrder.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURE_TOWNS = [{ settType: 'city', seed: 'look-city' }, { settType: 'thorp', seed: 'look-thorp' }];
const CORPUS_SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CORPUS_PER_SIZE = 10;
const READER_ATTRS = ['title', 'aria-label', 'aria-description', 'alt', 'placeholder'];

const saved = (s) => withPublicProse(s, composePublicProse(s));
const playersAtRest = (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, []));
const STATES = {
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner' },
  'players stamped at rest': { project: playersAtRest, props: { publicDossier: true, playerView: true }, voices: 'reader' },
};
const born = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });

/**
 * THE PENDING LIST: every way the ledger's words may differ from the live tab's, by name. Each takes the two character
 * multisets (Maps) and the state's record, and moves the LIVE count to what the ledger owes; nothing else may differ.
 */
const PENDING = [
  {
    what: 'the fold glyphs "▲" and "▼"',
    why: 'the live tab prints a glyph in each fold\'s header button; a SectionFold or Fold draws its marker in the sheet (::after), never as text',
    waits: 'the chair\'s fold device (F2); the owner sees it on the F2 sample pages',
    apply: (live) => { live.delete('▲'); live.delete('▼'); },
  },
  {
    what: 'the per-cent sign of Income Sources, set once as the account\'s unit',
    why: 'the account device prints the unit once in its head ("%"), where the live rows print "N%" each',
    waits: 'the chair\'s order (BRIEF-F2: "the account with its unit line"); the roadmap\'s account device',
    apply: (live, rec) => { const n = rec?.economicState?.incomeSources?.length || 0; if (n > 1) live.set('%', live.get('%') - (n - 1)); },
  },
  {
    what: 'L2\'s mark "*" on each import the terrain cannot produce, and once in its key',
    why: 'the live tab tells those imports apart by ink alone (#7a0a0a), keyed "Terrain cannot produce"',
    waits: 'the chair\'s L2 (FOUNDATION-NOTES, "the chair\'s look"); counted against the live tab\'s own terrain ink below',
    apply: (live, rec, ledger) => { if (ledger.has('*')) live.set('*', (live.get('*') || 0) + ledger.get('*')); },
  },
  {
    what: 'the section heads in sentence case: "Income Sources" -> "Income sources", "Trade Profile" -> "Trade profile", "Food Security" -> "Food security", "Economic Flows (…)" -> "Economic flows (…)", "Shadow Economy: …" -> "Shadow economy: …", "Custom Supply Chains (…)" -> "Custom supply chains (…)", "Live Trade Flow" -> "Live trade flow"',
    why: 'the device\'s head is spelled by DEVICE_CHOICES.headCase, the chair\'s choice "sentence" (roadmap 6.4); each capital that opens a later word is lowered, no other character moves',
    waits: 'the owner\'s veto on wordings (roadmap 6.4, "sentence-case heads"); the list goes to him in the STATE',
    apply: (live, rec, ledger, ctx) => {
      for (const head of ctx.liveHeads) {
        if (!LEDGER_HEADS.test(head)) continue;
        const now = sentenceCase(head);
        for (let i = 0; i < head.length; i++) if (head[i] !== now[i]) { live.set(head[i], live.get(head[i]) - 1); live.set(now[i], (live.get(now[i]) || 0) + 1); }
      }
    },
  },
  {
    what: 'the transit key "Blue = re-exported transit goods" -> "† re-exported transit goods", and a "†" on each re-exported transit good',
    why: 'the key\'s form is DEVICE_CHOICES.transitKey, the chair\'s choice "dagger" (roadmap 6.4): the goods are told apart by a mark, not by ink',
    waits: 'the owner\'s veto on wordings (roadmap 6.4)',
    apply: (live, rec, ledger) => {
      if (!ledger.has('†')) return;
      for (const ch of 'Blue=') live.set(ch, live.get(ch) - 1);
      live.set('†', (live.get('†') || 0) + ledger.get('†'));
    },
  },
  {
    what: 'a level stated once: the Shadow Economy block\'s "N%" over "Off-book" (the head already says "N% of trade unrecorded")',
    why: 'the chair\'s choice "a level stated once" (roadmap 6.4); the share is the head\'s and is not printed a second time inside the fold',
    waits: 'the owner\'s veto on wordings (roadmap 6.4)',
    apply: (live, rec, ledger, ctx) => {
      const sh = shadowOf(rec);
      if (!sh || (ctx.pin === 'visible' && !(sh.bmc >= 15))) return; // the live fold prints its body only while open
      for (const ch of `${sh.bmc}%Off-book`) live.set(ch, live.get(ch) - 1);
    },
  },
  // MIRROR ROWS 2 (the sixteenth chair's ruling of 2026-12-06): the machine-made signs, on the twin only.
  {
    what: 'the status glyphs: "✓ Running" -> "Running", "○ Operational" -> "Operational", the filter "✓ Productive (N)" -> "Productive (N)"',
    why: 'a glyph beside a status word says the word twice in a picture (the chair\'s ruling MIRROR ROWS 2); the word stays, so the ledger prints neither glyph anywhere',
    waits: 'the owner\'s veto on wordings (roadmap 6.4); the live tab keeps its glyphs until the switch',
    apply: (live) => { live.delete('✓'); live.delete('○'); },
  },
  {
    what: 'the arrow as a picture: "↔ Trade with neighbours" -> "Trade with neighbours"',
    why: 'the arrow before the label is a picture, keyed by nothing (the chair\'s ruling MIRROR ROWS 2); the label\'s words stay',
    waits: 'the owner\'s veto on wordings (roadmap 6.4); the live tab keeps it until the switch',
    apply: (live) => { live.delete('↔'); },
  },
  {
    what: 'the hyphen standing for a dash: "Contributes to X - N% of income" -> "Contributes to X, N% of income", one per such line the live tab prints',
    why: 'a hyphen between spaces stands in for a dash; the clause takes a comma (the chair\'s ruling MIRROR ROWS 2), no long dash in its place',
    waits: 'the owner\'s veto on wordings (roadmap 6.4)',
    apply: (live, rec, ledger, ctx) => { const n = ctx.contributes || 0; if (n > 0) { live.set('-', live.get('-') - n); live.set(',', (live.get(',') || 0) + n); } },
  },
  {
    what: '"Produced locally" (F2 SHOWN A1, the chair\'s ruling corrected): each good with its first letter in upper case and the rest as the catalogue has it ("grain" -> "Grain", "Furs and pelts" kept), where the live tab forces every word ("Grain", "Furs And Pelts") by display',
    why: 'the roll read half lower case, half capitalised, beside sentence-case exports; the live tab\'s capitals were the display\'s (text-transform: capitalize), the twin\'s are the characters\' own, on the first letter only: one lower-case first letter of the live text becomes its capital, per item',
    waits: 'the owner\'s veto on wordings (roadmap 6.4); the live tab keeps its display case until the switch',
    apply: (live, rec, ledger, ctx) => { for (const ch of ctx.facts.localLower) { live.set(ch, live.get(ch) - 1); const up = ch.toUpperCase(); live.set(up, (live.get(up) || 0) + 1); } },
  },
  {
    what: 'Food security\'s account (F2 SHOWN A3, L7, the chair\'s ruling; the owner may veto): "Production: N lbs/day", "+ N imported", "+ N by X provision", "Need: N lbs/day", "Short: N lbs/day" -> the labels "Production", "Imported", "By X provision", "Need", "Short" in sentence case with no colon, the unit "lbs/day" once in the account\'s head, bare figures, no "+"',
    why: 'as printed it read as a broken table (three labels with a colon, two in lower case with none; two or three figures with the unit, the rest bare; a bare "+"); the same labels, the same figures, the same order, the rule before "Need" kept: no new word',
    waits: 'the owner\'s veto (L7 was his pending item; the chair ruled it on the F2 pages)',
    apply: (live, rec, ledger, ctx) => {
      const f = ctx.facts.food;
      const take = (str, n) => { for (let k = 0; k < n; k++) for (const ch of str.replace(/\s/g, '')) live.set(ch, live.get(ch) - 1); };
      take(':', f.colon); take('+', f.plus); if (f.colon > 1) take('lbs/day', f.colon - 1);
      for (const [lo, n] of [['i', f.imported], ['b', f.byProv]]) if (n > 0) { take(lo, n); live.set(lo.toUpperCase(), (live.get(lo.toUpperCase()) || 0) + n); }
    },
  },
  // UNIT 5, ONE FORM FOR A LABEL (the sixteenth chair's ruling of 2026-12-06), on the twin only.
  {
    what: 'the service economy\'s label "Via:" -> "Via" (no colon after a capitals label), one per service the live tab prints',
    why: 'the label\'s capitals already part it from its value; the flows\' own "Via" carries no colon, so the page printed one label two ways',
    waits: 'the owner\'s veto on wordings (the chair\'s table of unit 5); the live tab keeps its colon until the switch',
    apply: (live, rec, ledger, ctx) => { const n = ctx.facts.via; if (n > 0) live.set(':', live.get(':') - n); },
  },
  // THE OWNER'S COLON (his word of 2026-12-12, ruled by the eighteenth chair, E-124 point 4; it reverses unit 5 but for
  // "Via"): the twin's "Inbound:" and "Outbound:" now equal the live tab's, so unit 5's line for them is gone.
  {
    what: 'the owner\'s colon: every label the twin prints through the kit (an entry\'s line, a field list) ends in one colon, "From:", "Outputs:", "Trade:" and the rest, where the live tab sets the label above its value with none; "Inbound:" and "Outbound:" carry it on both sides; "Via" on neither side of the twin (the line above)',
    why: 'a capitals label that its value follows on the same line ends in one colon, so a copied card, a print and a reader of the screen part the label from its value (E-124 point 4 (b))',
    waits: 'nothing: the owner\'s own word; the live tab keeps its labels until the switch',
    apply: (live, rec, ledger, ctx) => { const n = ctx.labelColons - ctx.facts.drift; if (n !== 0) live.set(':', (live.get(':') || 0) + n); },
  },
  // UNIT 6, A CARD SAYS A THING ONCE, KIND 4 (the sixteenth chair's word of 2026-12-06), on the twin only.
  {
    what: 'a flow line that names its own card: "Contributes to X - N% of income" (the twin\'s "Contributes to X, N% of income") -> "Contributes N% of income" where X is the card\'s own name; a line naming another card\'s income keeps the name',
    why: 'the card\'s head prints its name one line above; the line said it twice (the owner\'s order of unit 2, read by the chair as a rule: a card says a thing once). Only removes: "to", the name and the comma',
    waits: 'the owner\'s veto on wordings (the chair\'s table of unit 6); the live tab keeps its line until the switch (another lane carries the live cards)',
    apply: (live, rec, ledger, ctx) => { for (const x of ctx.facts.contributesOwn) for (const ch of `to${x},`.replace(/\s/g, '')) live.set(ch, live.get(ch) - 1); },
  },
  // THE OWNER'S WORD ON ORDER (2026-12-12; E-71 point 2, E-72 point 4, E-73 point 2), on the twin only.
  {
    what: 'by group, then A to Z (the owner\'s word of 2026-12-12): the flows by kind, the kinds A to Z by label and the cards A to Z inside; the rolls (Exports, Imports, Produced locally, the criminal supply chains), the needs line, the neighbours and their goods, and the custom chains A to Z; Income sources by share, the food account, a flow\'s own lines and "Also earned" as today',
    why: 'the owner\'s word: "organized by grouping and then alphabetically wherever possible", and the groups A to Z too; an order moves no character, so this line moves no count (the order arm holds it, with the named figure line)',
    waits: 'the owner\'s veto (he was shown the flows\' preview, E-73 point 3); the live tab keeps its order until the switch',
    apply: () => {},
  },
  {
    what: 'a flow\'s kind said once, by its group\'s label with its count: each card\'s kind in its header ("Trade & entrepôt") -> one label over the kind\'s cards ("Trade & entrepôt 8"); the service economy\'s label takes its count ("Service economy" -> "Service economy 7")',
    why: 'a category is said once, by a group label (E-71 point 2 (d)); a label\'s words are the kind as the card prints it today, no word new (E-72 point 4 (b)); the count is the cards drawn under it',
    waits: 'the owner\'s veto (E-73 point 3\'s preview); the live tab prints a kind on each card until the switch',
    apply: (live, rec, ledger, ctx) => {
      const by = new Map();
      for (const c of ctx.facts.flows.cards) if (c.kind !== SERVICE_KIND && c.kind) by.set(c.kind, (by.get(c.kind) || 0) + 1);
      const services = ctx.facts.flows.cards.filter((c) => c.kind === SERVICE_KIND).length;
      for (const [kind, n] of by) { takeChars(live, kind, n - 1); addChars(live, String(n)); }
      if (services > 0) addChars(live, String(services));
    },
  },
  {
    what: 'a service\'s card without the word "Service" (the label "Service economy" says it); its "Export", or the tag that its export has stopped, after the clerk\'s word as the entry\'s particular',
    why: 'the card stands under its group\'s label and says its kind no more (E-72 point 4 (c)); "Export" keeps today\'s words',
    waits: 'the owner\'s veto (E-73 point 3\'s preview); the live tab prints "Service" on each card until the switch',
    apply: (live, rec, ledger, ctx) => takeChars(live, SERVICE_KIND, ctx.facts.flows.cards.filter((c) => c.kind === SERVICE_KIND).length),
  },
];
/** The word a live service's card prints where a flow's card prints its kind. */
const SERVICE_KIND = 'Service';
/** The flows' order (E-71 point 2, E-73 point 2): a card's group is the kind it prints, a service's the service economy. */
const FLOW_ORDER = Object.freeze({ nameOf: (c) => c.name, groupOf: (c) => (c.kind === SERVICE_KIND ? 'Service economy' : c.kind) });
function takeChars(m, str, n) { for (let k = 0; k < n; k++) for (const ch of str.replace(/\s/g, '')) m.set(ch, (m.get(ch) || 0) - 1); }
function addChars(m, str) { for (const ch of str.replace(/\s/g, '')) m.set(ch, (m.get(ch) || 0) + 1); }
const FIGURE = /\d(?:[\d,.]*\d)?/g;
/**
 * The live flows' cards in the live order (EconomicsTab :: EconomicFlowsSection): each card's name (its header's bold span
 * with no ground), the kind its header prints (its bold span on a ground: the need's label, or "Service" on a service's
 * card) and its figures, seen or all; and `before`, the page's figures ahead of the first card.
 */
function liveFlowsOf(container, visibleOnly) {
  const head = [...container.querySelectorAll('button[aria-expanded] > span:first-child')].find((t) => /^Economic Flows/.test(t.textContent));
  const root = head?.parentElement?.parentElement?.parentElement;
  const bold = (el) => el.tagName === 'SPAN' && el.style.fontWeight === '700';
  const ground = (el) => !!(el.style.background || el.style.backgroundColor);
  const rows = root ? [...root.querySelectorAll('div')].filter((d) => [...d.children].some((el) => bold(el) && !ground(el)) && (!visibleOnly || seen(d, container))) : [];
  const cardOf = (row) => { let a = row; while (a && a !== root && a.style?.borderLeftWidth !== '3px') a = a.parentElement; return a && a !== root ? a : row; };
  const figs = (el) => { let t = ''; const w = el.ownerDocument.createTreeWalker(el, 4); for (let n = w.nextNode(); n; n = w.nextNode()) if (!visibleOnly || seen(n.parentElement, container)) t += ` ${n.nodeValue}`; return t.match(FIGURE) || []; };
  const cards = rows.map((row) => ({ name: [...row.children].find((el) => bold(el) && !ground(el)).textContent,
    kind: [...row.children].find((el) => bold(el) && ground(el))?.textContent ?? '', figures: figs(cardOf(row)), el: cardOf(row) }));
  let before = 0;
  if (cards.length) {
    const w = container.ownerDocument.createTreeWalker(container, 4);
    for (let n = w.nextNode(); n && !(cards[0].el.compareDocumentPosition(n) & 16); n = w.nextNode()) if (!visibleOnly || seen(n.parentElement, container)) before += (n.nodeValue.match(FIGURE) || []).length;
  }
  return { cards: cards.map(({ el, ...c }) => c), before };
}

/**
 * The live tab's "Contributes to X - N% of income" lines (the ones MIRROR ROWS 2 re-punctuates), seen or all. On a players'
 * page the live line ends in the FIGURES words instead ("N% of the income listed", `PRINTED_FIGURE_WORDS.chainIncomeTail`),
 * read from the same one place (LOOK MERGE 2): either ending, and nothing else, is such a line.
 */
const escapeRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const CONTRIBUTES = new RegExp(`^Contributes to .+ - \\d+(?:% of income|${escapeRe(PRINTED_FIGURE_WORDS.chainIncomeTail)})$`);
const isContributes = (el) => CONTRIBUTES.test(el.textContent.replace(/\s+/g, ' ').trim());
const contributesOf = (container, visibleOnly) => [...container.querySelectorAll('div, p')]
  .filter((el) => isContributes(el) && ![...el.querySelectorAll('div, p')].some(isContributes) && (!visibleOnly || seen(el, container))).length;
/** UNIT 6 kind 4: the live card's own name, the header row's name span (bold, no ground; EconomicsTab :: EconomicFlowsSection). */
const cardNameOf = (line) => [...(line.parentElement?.firstElementChild?.children || [])]
  .find((el) => el.tagName === 'SPAN' && el.style.fontWeight === '700' && !el.style.backgroundColor && !el.style.background)?.textContent ?? null;
/** The Contributes lines that name their own card (each the name it carries), seen or all. */
const contributesOwnOf = (container, visibleOnly) => [...container.querySelectorAll('div, p')]
  .filter((el) => isContributes(el) && ![...el.querySelectorAll('div, p')].some(isContributes) && (!visibleOnly || seen(el, container)))
  .map((el) => [el.querySelector('strong')?.textContent ?? null, cardNameOf(el)]).filter(([x, own]) => x != null && x === own).map(([x]) => x);
/** What the live tab prints that F2 SHOWN re-sets, read from its own page, seen or all: the Contributes lines, the
 * service economy's "Via:" labels (unit 5), the lower-case first letters of its "Produced locally" goods, and the food
 * stat line's pieces. */
function liveFactsOf(container, visibleOnly) {
  const ok = (el) => !visibleOnly || seen(el, container);
  const label = [...container.querySelectorAll('div')].find((d) => d.textContent === 'Produced locally');
  const goods = label?.nextElementSibling ? [...label.nextElementSibling.querySelectorAll('span')].filter(ok) : [];
  const spans = [...container.querySelectorAll('span')].filter((el) => el.children.length === 0 && ok(el)).map((el) => el.textContent.replace(/\s+/g, ' ').trim());
  return {
    contributes: contributesOf(container, visibleOnly),
    via: spans.filter((t) => t === 'Via:').length,
    drift: spans.filter((t) => t === 'Inbound:' || t === 'Outbound:').length,
    contributesOwn: contributesOwnOf(container, visibleOnly),
    flows: liveFlowsOf(container, visibleOnly),
    localLower: goods.map((g) => g.textContent.trim()[0]).filter((ch) => /[a-z]/.test(ch || '')),
    food: {
      colon: spans.filter((t) => /^(Production|Need|Short): [\d,]+ lbs\/day$/.test(t)).length,
      plus: spans.filter((t) => /^\+ [\d,]+ (imported|by \w+ provision)$/.test(t)).length,
      imported: spans.filter((t) => /^\+ [\d,]+ imported$/.test(t)).length,
      byProv: spans.filter((t) => /^\+ [\d,]+ by \w+ provision$/.test(t)).length,
    },
  };
}

/** The heads the ledger spells by the head case (its SectionFolds); MarketPricesSection is the live component, drawn as is. */
const LEDGER_HEADS = /^(Income Sources|Trade Profile|Food Security|Economic Flows|Shadow Economy|Custom Supply Chains|Live Trade Flow)/;
/** The live Section primitive's heads: the title span in each fold's header button (src/components/new/Primitives.jsx). */
const liveHeadsOf = (container) => [...container.querySelectorAll('button[aria-expanded] > span:first-child')].map((el) => el.textContent);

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

/** (a1)'s rule: is this element seen on first paint? */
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

/** The difference of two multisets, as readable lines (`x: live 3, ledger 2`). */
function differ(live, ledger) {
  const out = [];
  for (const ch of new Set([...live.keys(), ...ledger.keys()])) {
    const a = live.get(ch) || 0; const b = ledger.get(ch) || 0;
    if (a !== b) out.push(`${JSON.stringify(ch)}: live ${a}, ledger ${b}`);
  }
  return out.sort();
}

/** The labels the twin prints with the owner's colon (E-124 point 4), seen or all: the kit's entry lines and field lists. */
const labelColonsOf = (container, visibleOnly) => [...container.querySelectorAll('.lk-entry__label, .lk-fields__label')]
  .filter((el) => /:$/.test(el.textContent) && (!visibleOnly || seen(el, container))).length;

/** The imports the live tab draws in the terrain's ink (organicSampleTowns.test.jsx :: importMarksOf). */
const terrainInked = (container) => [...container.querySelectorAll('span')].filter((el) => el.style?.color === 'rgb(122, 10, 10)' && el.style?.backgroundColor === 'rgb(253, 240, 240)').length;

async function mount(el, rec, voices) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>{el}</VoicesAudience>); });
  return view;
}

/** Both pins and the L2 count for one town in one state (the two-state arm). */
const wordsOf = (T, state) => wordsOfPage({ record: STATES[state].project(T), props: STATES[state].props, voices: STATES[state].voices, players: state !== 'owner' });

/** Both pins and the L2 count for one page; with `arms`, the pattern's arms beside them in the same render. */
async function wordsOfPage(p, arms = false) {
  const out = {};
  for (const [side, El] of [['live', EconomicsTab], ['ledger', EconomicsLedger]]) {
    const tracked = arms ? trackReads(p.record) : { record: p.record, fields: null };
    const rec = tracked.record;
    const view = await mount(<El settlement={rec} narrativeNote={null} saveId={null} {...p.props} />, rec, p.voices);
    const visible = chars(view.container, true);
    const factsSeen = side === 'live' ? liveFactsOf(view.container, true) : null;
    const colonsSeen = side === 'ledger' ? labelColonsOf(view.container, true) : null;
    const figVisible = arms ? figuresOf(view.container, true) : null;
    await openEverything(view.container);
    out[side] = { visible, all: chars(view.container, false), inked: side === 'live' ? terrainInked(view.container) : null,
      heads: side === 'live' ? liveHeadsOf(view.container) : null,
      marks: [...view.container.querySelectorAll('.lk-mark')].filter((m) => m.textContent === '*').length,
      facts: side === 'live' ? { visible: factsSeen, all: liveFactsOf(view.container, false) } : null,
      capitalised: side === 'ledger' ? view.container.querySelectorAll('.lk-roll .lk-ledger-cap').length : null,
      labelColons: side === 'ledger' ? { visible: colonsSeen, all: labelColonsOf(view.container, false) } : null };
    if (arms) {
      Object.assign(out[side], { fields: tracked.fields, figures: { visible: figVisible, all: figuresOf(view.container, false) } });
      if (side === 'live') Object.assign(out.live, { carried: carriedBy(view.container), sections: liveSectionsOf(view.container) });
      else Object.assign(out.ledger, { attrs: p.players ? attributeFaults(out.live.carried, view.container, TWIN_CONSTANT) : [],
        order: [...rowListFaults(out.live.sections, view.container), ...flowGroupFaults(out.live.facts.all.flows.cards, view.container)] });
    }
    cleanup();
  }
  const rec = p.record;
  const faults = [];
  for (const pin of ['visible', 'all']) {
    const live = new Map(out.live[pin]);
    for (const p of PENDING) p.apply(live, rec, out.ledger[pin], { pin, liveHeads: out.live.heads, contributes: out.live.facts[pin].contributes, facts: out.live.facts[pin], labelColons: out.ledger.labelColons[pin] });
    for (const d of differ(live, out.ledger[pin])) faults.push(`${pin}: ${d}`);
  }
  // L2: one "*" per import the live tab inks as the terrain's, and one in the key where there is any.
  const want = out.live.inked + (out.live.inked > 0 ? 1 : 0);
  if (out.ledger.marks !== want) faults.push(`L2: the ledger prints ${out.ledger.marks} "*", the live tab inks ${out.live.inked} terrain import(s)`);
  // MIRROR ROWS 2: the rolls print their goods in the catalogue's case (no capitalising class inside a roll)
  if (out.ledger.capitalised > 0) faults.push(`case: ${out.ledger.capitalised} roll item(s) forced to title case`);
  const total = (m) => [...m.values()].reduce((a, b) => a + b, 0);
  const result = { faults, inked: out.live.inked, size: { visible: total(out.ledger.visible), all: total(out.ledger.all) } };
  if (!arms) return result;
  const order = [...['visible', 'all'].flatMap((pin) => figureOrderFaults(out.live.figures[pin], out.ledger.figures[pin], FIGURE_LINES, { pin, rec, flows: out.live.facts[pin].flows })
    .map((f) => `${pin} ${f}`)), ...out.ledger.order];
  return { ...result, order, attrs: out.ledger.attrs, reads: readFaults(out.live.fields, out.ledger.fields) };
}

// ── THE PATTERN'S ARMS (E-34; tests/ui/lookPatternGuard.js), beside (a) in the same render ─────────────────────────────
/**
 * (b) ORDER: every figure the page prints, in the page's order, first paint and every fold open, against the live page;
 *     ONE NAMED LINE, below. And every list of rows the twin prints, in the live tab's order: in each of its sections,
 *     THE ROLLS (Exports, Imports, Produced locally, the criminal supply chains), THE ACCOUNTS (Income sources, the food
 *     account) and THE ENTRIES (the flows' cards, the custom chains), each row found by its name in the live tab's section
 *     of the same head, the names standing in the live section in the twin's order.
 * (c) EVERY ATTRIBUTE on a players' page, against the live page for the same town in the same state, less the twin's
 *     own constants below.
 * (d) THE TRACKED READS: the twin reads no field of the record that the live tab does not read in the same state.
 * THE TABLE (E-40 point 4 (ii): Economics' whole table passes five minutes): every state on both fixture towns and on
 * the first three births of each size, in every run; the whole corpus is the LONG RUN, the same arm over all ten births
 * a size, started by `LOOK_PATTERN_LONG=1 npx vitest run tests/ui/economicsLedgerProves.test.jsx`, in no gate.
 */
const TABLE_BIRTHS = process.env.LOOK_PATTERN_LONG === '1' ? CORPUS_PER_SIZE : 3;
const FIGURE_LINES = [{
  what: 'the flows in the ruled order: by the kind each card prints, the kinds A to Z by label, each label\'s count before its cards, the cards A to Z inside, each card\'s figures in its own order',
  ruling: 'the owner\'s word of 2026-12-12 (E-71 point 2 (e) and (h), E-72 point 4 (b) to (e), E-73 point 2); the live cards read from the live page',
  apply: (figures, { flows }) => {
    if (!flows || flows.cards.length === 0) return figures;
    const block = flows.cards.flatMap((c) => c.figures);
    const at = flows.before;
    if (block.some((f, i) => figures[at + i] !== f)) return figures;
    const ruled = orderByGroup(flows.cards, FLOW_ORDER).flatMap((g) => [...(g.label ? [String(g.members.length)] : []), ...g.members.flatMap((c) => c.figures)]);
    return [...figures.slice(0, at), ...ruled, ...figures.slice(at + block.length)];
  },
}, {
  what: 'the Shadow economy block\'s level, printed once: the figure over "Off-book" leaves (the PENDING list\'s "a level stated once")',
  ruling: 'the chair\'s choice "a level stated once" (roadmap 6.4); the same line as the PENDING item, its figure only',
  apply: (figures, { pin, rec }) => {
    const sh = shadowOf(rec);
    if (!sh || (pin === 'visible' && !(sh.bmc >= 15))) return figures;
    const at = figures.lastIndexOf(String(sh.bmc));
    return at < 0 ? figures : [...figures.slice(0, at), ...figures.slice(at + 1)];
  },
}];
const TWIN_IDS = new Set(['economics-flows', 'economics-live-trade', 'economics-income', 'economics-trade', 'economics-food',
  'dossier-stores-economy-food-stores', 'economics-shadow', 'economics-custom-chains']);
const COLOUR = /^(#[0-9a-f]{3,8}|rgba?\([\d., ]+\))$/i;
/** The twin's own constants: the kit's and the ledger's class names, its section ids, its roles, its colours by a name. */
const TWIN_CONSTANT = (name, value) => (name === 'class' && value.split(/\s+/).every((c) => /^(lk|oc|sf)-[a-z0-9_-]+$/.test(c)))
  || (name === 'id' && TWIN_IDS.has(value)) || (name === 'role' && ['img', 'tooltip'].includes(value))
  || (name === 'type' && value === 'button') || (name === 'open' && value === '') || (name === 'scope' && ['col', 'row'].includes(value))
  || (name === 'colspan' && /^\d$/.test(value)) || (name === 'aria-pressed' && ['true', 'false'].includes(value))
  || (name === 'style' && /^--lk-[a-z-]+:\s*(\S+)$/.test(value) && COLOUR.test(/:\s*(\S+)$/.exec(value)[1]));
const lower = (t) => String(t || '').replace(/\s+/g, ' ').trim().toLowerCase();
/** The live tab's sections: each head's words in the twin's case, and the words each element of the section sets
 * itself (its own text, not its children's), in the page's order, every fold open. */
const ownWords = (el) => lower([...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(' ')).replace(/^[✓○↔✦*†▲▼]\s*/u, '');
const liveSectionsOf = (c) => [...c.querySelectorAll('button[aria-expanded] > span:first-child')].map((t) => {
  const root = t.parentElement?.parentElement?.parentElement;
  return { head: sentenceCase(t.textContent), words: root ? [...root.querySelectorAll('*')].map(ownWords).filter(Boolean) : [] };
});
/** A row's name in the twin: its first words (a roll item's word before its tail, an account's or an entry's name). */
const nameOf = (el) => { const w = el.ownerDocument.createTreeWalker(el, 4); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) return lower(n.nodeValue); return ''; };
/** The live element that sets a row's name: the name itself, or the name with its colon and figure ("Need: 30 lbs/day"),
 * or a figure before it ("+ 340 imported"), as the live food account prints its rows. */
const names = (w, n) => w === n || w.startsWith(`${n}:`) || w.endsWith(` ${n}`);
/** A row's words that are its own: an entry's name less the pictures beside it (a flow's resource and need icons). */
const ownText = (el) => lower([...(el?.childNodes || [])].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(''));
const NEEDS = 'Needed, and not brought in: ';
/**
 * THE ORDER OF EVERY LIST (the owner's word of 2026-12-12; E-71 point 2 (h)). The accounts (Income sources by share, the
 * food account) stand in the live tab's order, each row found by its name in the live section after the row before it.
 * Every other list stands in the ruled order: each row the live section's (found by its name), and the rows in the
 * helper's order (src/design/organic/lookOrder.js): the rolls, the needs line and the custom chains A to Z (a chain's state
 * orders nothing, E-76 point 3 (a)). The flows are held by flowGroupFaults.
 */
function rowListFaults(liveSections, twin) {
  const faults = [];
  for (const d of twin.querySelectorAll('details')) {
    const head = d.querySelector('summary h2')?.textContent;
    const flows = /^Economic flows/.test(head || '');
    const lists = [...d.querySelectorAll('.lk-roll')].map((r) => [lower(r.querySelector('.lk-roll__label')?.textContent), [...r.querySelectorAll('.lk-roll__item')], 'roll'])
      .concat([...d.querySelectorAll('.lk-account')].map((a) => [null, [...a.querySelectorAll('.lk-account__name')], 'account']))
      .concat(flows ? [] : [[null, [...d.querySelectorAll('.lk-entry__name')], 'entries']]);
    const needs = [...d.querySelectorAll('p.lk-ledger-line')].filter((p) => p.textContent.startsWith(NEEDS))
      .map((p) => p.textContent.slice(NEEDS.length).replace(/\.$/, '').split(', '));
    for (const n of needs) faults.push(...rowOrderFaults(`rows ${head} / the needs line (by group, then A to Z)`, orderByName(n, (x) => x), n));
    if (!lists.some(([, rows]) => rows.length)) continue;
    const live = liveSections.find((x) => head && (x.head === head || head.startsWith(x.head) || x.head.startsWith(head.replace(/ \(.*$/, ''))));
    if (!live) { faults.push(`rows: the twin's section "${head}" has no live section`); continue; }
    for (const [label, rows, form] of lists) {
      const ns = rows.map(nameOf).filter(Boolean);
      if (form === 'account') {
        // Each row in turn, found in the live section after the row before it.
        let at = 0;
        for (const n of ns) {
          const next = live.words.findIndex((w, i) => i >= at && names(w, n));
          if (next < 0) { faults.push(...rowOrderFaults(`rows ${head} / ${label || 'entries'}`, ['(the live order)'], [n])); break; }
          at = next + 1;
        }
        continue;
      }
      for (const n of ns) if (!live.words.some((w) => names(w, n))) faults.push(`rows ${head} / ${label || 'entries'}: "${n}" is not the live section's`);
      const want = orderByName(ns, (x) => x);
      faults.push(...rowOrderFaults(`rows ${head} / ${label || 'entries'} (by group, then A to Z)`, want, ns));
    }
  }
  return faults;
}

/**
 * THE FLOWS BY GROUP (E-71 point 2 (e), E-72 point 4, E-73 point 2): the live cards, each by the kind it prints (a
 * service's by the service economy), in the helper's order; the twin prints each group once, its label the kind's words
 * with the count of its cards, its cards in that order, and no card under a label prints its kind.
 */
function flowGroupFaults(cards, twin) {
  const flows = [...twin.querySelectorAll('details')].find((d) => /^Economic flows/.test(d.querySelector('summary')?.textContent || ''));
  if (!flows) return cards.length ? ['flows: the twin draws no flows section'] : [];
  const want = orderByGroup(cards, FLOW_ORDER).map((g) => `${lower(g.label)} ${g.members.length}: ${g.members.map((c) => lower(c.name)).join(' | ')}`);
  const got = [];
  const faults = [];
  let cur = null;
  for (const el of flows.querySelectorAll('.lk-group, .lk-entry')) {
    if (el.classList.contains('lk-group')) {
      cur = { label: lower(el.querySelector('.lk-group__text')?.textContent), count: el.querySelector('.lk-group__count')?.textContent ?? '', names: [] };
      got.push(cur);
      continue;
    }
    const name = ownText(el.querySelector('.lk-entry__name'));
    if (!cur) { faults.push(`flows: the card "${name}" stands under no label`); continue; }
    cur.names.push(name);
    const parts = lower(el.querySelector('.lk-entry__parts')?.textContent);
    if (el.querySelector('.lk-entry__key') || /^service\b/.test(parts) || (cur.label && parts.includes(cur.label))) faults.push(`flows: the card "${name}" prints its kind under the label "${cur.label}"`);
  }
  const shown = got.map((g) => `${g.label} ${g.count}: ${g.names.join(' | ')}`);
  if (JSON.stringify(shown) !== JSON.stringify(want)) faults.push(`flows by group: live in the ruled order ${JSON.stringify(want)}, twin ${JSON.stringify(shown)}`);
  return faults;
}

describe.each(['fixture towns', ...CORPUS_SIZES])('THE PATTERN\'S ARMS over every state of the table: %s', (which) => {
  const now = {};
  const towns = which === 'fixture towns' ? FIXTURE_TOWNS.map((t) => [t.settType, t.seed])
    : Array.from({ length: TABLE_BIRTHS }, (_, i) => [which, `f2-ledger-${which}-${i}`]);
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (const [settType, seed] of towns) {
      const byInput = new Map();
      for (const p of await pagesOf(born(settType, seed), { vi })) {
        const key = inputOf(p);
        if (!byInput.has(key)) byInput.set(key, await wordsOfPage(p, true));
        now[`${seed} / ${p.state} / ${p.face}`] = byInput.get(key);
      }
    }
  }, 3600000);
  test('the words, the figures and rows in the live order, every attribute and every read, in every state', () => {
    expect(Object.keys(now)).toHaveLength(towns.length * 20);
    expect(Object.entries(now).flatMap(([at, r]) => [...r.faults, ...r.order, ...r.attrs, ...r.reads].map((f) => `${at}: ${f}`))).toEqual([]);
  });
});

describe('(a) THE WORDS on the two fixture towns: visible on first paint and every fold open, equal to the live tab\'s less the PENDING list', () => {
  const now = {};
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const state of Object.keys(STATES)) now[`${t.seed} / ${state}`] = await wordsOf(T, state);
    }
  }, 600000);
  test('every pending item names what, why and what it waits on', () => {
    for (const p of PENDING) for (const k of ['what', 'why', 'waits']) expect(String(p[k]).length, `${p.what}: ${k}`).toBeGreaterThan(10);
  });
  test('each fixture town, each state: no difference outside the pending list', () => {
    const faults = Object.entries(now).flatMap(([at, r]) => r.faults.map((f) => `${at}: ${f}`));
    expect(Object.keys(now)).toHaveLength(4);
    console.log(`F2 WORDS (fixture towns): ${Object.entries(now).map(([at, r]) => `${at} visible ${r.size.visible} all ${r.size.all} inked ${r.inked}`).join('; ')}`);
    // NON-VACUITY: the city's owner page prints a full page, and its first paint hides a fold's worth of it.
    expect(now['look-city / owner'].size.all).toBeGreaterThan(2000);
    expect(now['look-city / owner'].size.visible).toBeLessThan(now['look-city / owner'].size.all);
    expect(faults).toEqual([]);
  });
});

describe.each(CORPUS_SIZES)('(a) THE WORDS on the corpus: ten %s births, both states', (size) => {
  const now = {};
  let ms = 0;
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    const t0 = Date.now();
    for (let i = 0; i < CORPUS_PER_SIZE; i++) {
      const seed = `f2-ledger-${size}-${i}`;
      const T = born(size, seed);
      for (const state of Object.keys(STATES)) now[`${seed} / ${state}`] = await wordsOf(T, state);
    }
    ms = Date.now() - t0;
  }, 900000);
  test('no difference outside the pending list', () => {
    console.log(`F2 CORPUS ${size}: ${Object.keys(now).length} pages in ${Math.round(ms / 1000)} s; terrain-inked imports ${Object.values(now).reduce((a, r) => a + r.inked, 0)}`);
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

describe('(b) THE TWINS: the ledger\'s players\' page against the town less every house its page hides', () => {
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
          const view = await mount(<EconomicsLedger settlement={rec} narrativeNote={null} saveId={null} publicDossier playerView />, rec, 'reader');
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

// ── (c) THE ARITHMETIC ───────────────────────────────────────────────────────────────────────────────────────────────
/** How often the live tab's known Productive mismatch was met (named below, at its test). */
const KNOWN_PRODUCTIVE = { count: 0 };

/** Every count against its rows, and every printed share against the record, on one rendered ledger. */
async function arithmeticOf(rec, props, voices) {
  const misses = [];
  const view = await mount(<EconomicsLedger settlement={rec} narrativeNote={null} saveId={null} {...props} />, rec, voices);
  await openEverything(view.container);
  const c = view.container;
  // The shares: Income Sources' figures, in order, are the record's.
  // The income head: "Income sources" on the owner's page, the FIGURES words in the head's case on a players' page.
  const incomeHeads = ['Income sources', sentenceCase(PRINTED_FIGURE_WORDS.incomeTitle)];
  const shares = [...c.querySelectorAll('.lk-account__fig')].filter((td) => incomeHeads.includes(td.closest('details')?.querySelector('summary')?.textContent)).map((td) => td.textContent);
  const record = (rec.economicState?.incomeSources || []).map((src) => String(src.percentage));
  if (JSON.stringify(shares) !== JSON.stringify(record)) misses.push(`shares ${shares.join(',')} are not the record's ${record.join(',')}`);
  // The flows: the head's count and every filter word against the entries it shows.
  const flows = [...c.querySelectorAll('details')].find((d) => /^Economic flows/.test(d.querySelector('summary')?.textContent || ''));
  if (flows) {
    const entries = () => [...flows.querySelectorAll('.lk-ledger-flow')];
    const wordOf = (e) => e.querySelector('.lk-word')?.textContent || null;
    const all = entries();
    const impaired = all.filter((e) => wordOf(e) === 'Impaired').length;
    const active = all.filter((e) => wordOf(e) && wordOf(e) !== 'Impaired').length;
    const head = flows.querySelector('summary h2').textContent;
    const want = active > 0 ? ` (${active} active${impaired > 0 ? ` · ${impaired} impaired` : ''})` : impaired > 0 ? ` (${impaired} impaired)` : '';
    if (head !== `Economic flows${want}`) misses.push(`flows head "${head}" over ${active} active, ${impaired} impaired`);
    for (const button of [...flows.querySelectorAll('.lk-ledger-filter')]) {
      const m = /^(.*) \((\d+)\)$/.exec(button.textContent);
      await act(async () => { fireEvent.click(button); });
      const shown = entries();
      // Each label's count is the cards drawn under it, and a label stands over at least one (E-72 point 4 (d)).
      const under = new Map();
      let label = null;
      for (const el of flows.querySelectorAll('.lk-group, .lk-ledger-flow')) {
        if (el.classList.contains('lk-group')) { label = el; under.set(el, 0); } else if (label) under.set(label, under.get(label) + 1);
      }
      for (const [g, n] of under) if (g.querySelector('.lk-group__count')?.textContent !== String(n) || n === 0) misses.push(`filter "${button.textContent}": the label "${g.textContent}" over ${n} card(s)`);
      const services = shown.filter((e) => { let a = e.previousElementSibling; while (a && !a.classList.contains('lk-group')) a = a.previousElementSibling; return a?.querySelector('.lk-group__text')?.textContent === 'Service economy'; }).length;
      const n = /Services/.test(m[1]) ? services : /^All/.test(m[1]) ? shown.length : shown.length - (/^All/.test(m[1]) ? 0 : services);
      if (Number(m[2]) === n) continue;
      // KNOWN, the live tab's own (EconomicsTab :: EconomicFlowsSection): "✓ Productive (N)" counts the RUNNING cards
      // (`runningCount`) and its filter shows the running AND the resource-activated ones (`c.activatedByResource ||
      // c.status === 'running'`). The ledger mirrors both and computes nothing new; the cure is the chair's to order
      // on the live tab (one rule for the word and the filter). It may only ever show MORE than it counts.
      if (/Productive$/.test(m[1]) && n > Number(m[2])) { KNOWN_PRODUCTIVE.count += 1; continue; }
      misses.push(`filter "${button.textContent}" shows ${n}`);
    }
  }
  cleanup();
  return misses;
}

describe('(c) THE ARITHMETIC on the two fixture towns, both states (and the corpus\'s city births)', () => {
  const now = {};
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (const t of [...FIXTURE_TOWNS, ...Array.from({ length: CORPUS_PER_SIZE }, (_, i) => ({ settType: 'city', seed: `f2-ledger-city-${i}` }))]) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(STATES)) now[`${t.seed} / ${state}`] = await arithmeticOf(project(T), props, voices);
    }
  }, 900000);
  test('every count equals the rows printed under it, and every share is the record\'s (the players\' too: the FIGURES lane\'s item)', () => {
    expect(Object.keys(now).length).toBe((FIXTURE_TOWNS.length + CORPUS_PER_SIZE) * 2);
    expect(Object.entries(now).filter(([, m]) => m.length)).toEqual([]);
    // The known live mismatch is measured, not hidden: it was met on these pages (the city births all print it).
    expect(KNOWN_PRODUCTIVE.count).toBeGreaterThan(0);
  });
});

// ── (e) THE CUSTOM CHAINS A TO Z (E-76 point 3 (a)): no birth holds one, so a hand-built town ─────────────────────────
describe('(e) THE CUSTOM CHAINS: A to Z by the printed name, whatever their state', () => {
  test('three chains of two states stand A to Z, each keeping its clerk\'s word', async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    const T = born('thorp', 'look-thorp');
    const chains = [['Zinc works', 'active'], ['Amber road', 'blocked'], ['Mead hall', 'active']].map(([label, state], i) => ({ chainId: `look-custom-${i}`, label, activation: { state, reasons: [] } }));
    const rec = { ...T, economicState: { ...T.economicState, customChains: chains } };
    const view = await mount(<EconomicsLedger settlement={rec} narrativeNote={null} saveId={null} {...STATES.owner.props} />, rec, 'owner');
    await openEverything(view.container);
    const fold = [...view.container.querySelectorAll('details')].find((d) => /^Custom supply chains/.test(d.querySelector('summary')?.textContent || ''));
    const rows = [...fold.querySelectorAll('.lk-entry__lead')].map((p) => [ownText(p.querySelector('.lk-entry__name')), p.querySelector('.lk-word')?.textContent]);
    cleanup();
    expect(rows).toEqual([['amber road', 'Blocked'], ['mead hall', 'Active'], ['zinc works', 'Active']]);
  }, 120000);
});

// ── (d) THE COUNTER (tests/design/dossierDeviceCeilings.test.jsx's definitions, mirrored) ─────────────────────────────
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
 * THE TELLS the counter does not count (the chair's ruling TELLS, 2026-12-05, on the owner's "make sure to avoid and remove
 * any of the tell tell signs of being constructed by AI"): emoji and pictographs (the "✦" mark of a custom endpoint is the
 * owner's legend-backed data mark, kept by the icon sweep, and counted apart), an inline shadow, or a rounding drawn on an
 * edge or a ground (the "?" pill's
 * painted circle, ruled by the owner, is counted apart), and the classes the ledger renders that its sheets set as feigned
 * small capitals (capitals and spacing at the small size) without the ledger's sheet setting them back to the plain word.
 */
const SHEETS = ['src/styles/organicDevices.css', 'src/styles/organicEconomicsLedger.css'].map((f) => readFileSync(join(HERE, '..', '..', f), 'utf8'));
const FEIGNED_CAPS = [...SHEETS[0].matchAll(/(\.lk-[a-z_-]+)\s*\{[^}]*text-transform:\s*uppercase/g)].map((m) => m[1].slice(1));
const PLAIN_HERE = (/\.lk-ledger-page :is\(([^)]*)\)\s*\{\s*text-transform: none; letter-spacing: normal; \}/.exec(SHEETS[1])?.[1] || '').split(',').map((s) => s.trim().slice(1));
function tellsOf(root) {
  const text = root.textContent || '';
  const pictographs = [...text].filter((ch) => /\p{Extended_Pictographic}/u.test(ch) && ch !== '✦').length;
  const ruledMarks = [...text].filter((ch) => ch === '✦').length;
  let rounded = 0; let shadowed = 0;
  for (const el of root.querySelectorAll('*')) {
    if (el.closest('.lk-pill')) continue;
    const r = el.style?.borderRadius; const s = el.style?.boxShadow;
    // A rounded CARD: rounding is drawn only on an element with a drawn edge or a ground (the counter's own tests).
    if (r && !/^0(px)?$/.test(r) && (framed(el.style) || filled(el.style) || ['top', 'right', 'bottom', 'left'].some((w) => drawn(side(el.style, w))))) rounded++;
    if (s && s !== 'none') shadowed++;
  }
  const feigned = FEIGNED_CAPS.filter((c) => root.querySelector(`.${c}`) && !PLAIN_HERE.includes(c));
  return { pictographs, ruledMarks, rounded, shadowed, feigned };
}

describe('(d) THE COUNTER: the ledger\'s devices at or below the live Economics tab\'s record, per fixture town and state', () => {
  const now = {};
  const tells = {};
  const record = JSON.parse(readFileSync(join(HERE, '..', 'design', 'dossierDeviceCeilings.base.json'), 'utf8'));
  beforeAll(async () => {
    shim();
    await loadGenerationLawPayloads();
    await loadVoices();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const [state, { project, props, voices }] of Object.entries(STATES)) {
        const rec = project(T);
        const view = await mount(<EconomicsLedger settlement={rec} narrativeNote={null} saveId={null} {...props} />, rec, voices);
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
      const live = record[town][state].economics;
      ['boxes', 'stripes', 'stripe colours', 'pills', 'bars'].forEach((name, i) => { if (cell[i] > live[i]) rose.push(`${at}: ${name} ${live[i]} -> ${cell[i]}`); });
      if (cell[5].length > live[5].length) rose.push(`${at}: sizes ${live[5].length} -> ${cell[5].length} [${cell[5]}]`);
    }
    console.log(`F2 COUNTER: ${JSON.stringify(now)}`);
    expect(Object.keys(now)).toHaveLength(4);
    expect(rose).toEqual([]);
  });
  test('THE TELLS: no box round an entry, no pill, no bar, no stripe, no pictograph, no shadow or rounding, no feigned small capitals', () => {
    const left = [];
    for (const [at, cell] of Object.entries(now)) {
      const [town, state] = at.split(' / ');
      const live = record[town][state].economics;
      console.log(`F2 TELLS ${at}: boxes ${cell[0]} (live ${live[0]}), stripes ${cell[1]} (live ${live[1]}), pills ${cell[3]} (live ${live[3]}), bars ${cell[4]} (live ${live[4]}), sizes ${cell[5].length} (live ${live[5].length}); ${JSON.stringify(tells[at])}`);
      ['boxes', 'stripes', 'stripe colours', 'pills', 'bars'].forEach((name, i) => { if (cell[i] !== 0) left.push(`${at}: ${name} ${cell[i]}`); });
      const k = tells[at];
      if (k.pictographs || k.rounded || k.shadowed || k.feigned.length) left.push(`${at}: ${JSON.stringify(k)}`);
    }
    // NON-VACUITY: the scan sees the kit's feigned capitals (the field list's label, the clerk's word) on the city's page.
    expect(FEIGNED_CAPS).toEqual(expect.arrayContaining(['lk-fields__label', 'lk-word', 'lk-entry__key']));
    expect(left).toEqual([]);
  });
});

// ── The transit key in both forms (neither fixture town has transit goods) ────────────────────────────────────────────
describe('the transit key, in both of the owner\'s forms, on a hand-built view input', () => {
  test('the transit test and both keys read as the brief orders: today\'s words, and the dagger with its key', () => {
    expect(isTransit('Silk (transit)')).toBe(true);
    expect(isTransit('Silk')).toBe(false);
    expect(TRANSIT_KEYS.blue.words).toBe('Blue = re-exported transit goods');
    expect(TRANSIT_KEYS.dagger).toEqual({ mark: '†', words: 're-exported transit goods' });
    const v = economicsViewOf({ settlement: { name: 'Probe', economicState: { prosperity: 'Modest', primaryExports: ['Silk (transit)'] } }, offerAudience: 'owner' });
    expect(v).not.toBeNull();
  });
});
