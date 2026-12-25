/**
 * new/tabs/powerView.js: THE POWER TAB'S VIEW (LOOK HOUSES 6, 2026-12-12; beside its tab since TABS SWITCH F 1). What the
 * old Power tab printed, read through the same exported helpers it called, for the register (PowerTab.jsx). It computes
 * nothing new: every value is a record field, an exported helper's answer, or one of the live tab's own inline
 * derivations mirrored here UNCHANGED, less what the chair's ruling of Power's measure leaves undrawn (E-66 point 4: no
 * colour, no glyph, no bar).
 *
 * THE DOUBLING EXISTS UNTIL THE SWITCH (the fifteenth chair's ruling on F2, 2026-12-05, item 4, with Power in Economics'
 * place). The live tab keeps its own copy of each mirrored derivation; the guard (tests/ui/powerRegisterProves.test.jsx)
 * holds the printed result equal over the module's table. The mirrored derivations, each named by the live symbol it
 * mirrors in the old PowerTab.jsx (until its switch), power/PowerStrata.jsx or WhoRunsThisTownPanel.jsx:
 *   1. PowerTab's CAPTURE table (its five labels only): CAPTURE_LABEL;
 *   2. PowerStrata's ARCHETYPE_LABEL, RELATIONSHIP_META's labels (metaFor's fallback), `seatListTitle`, `shareKnown`,
 *      `chipDirection`: ARCHETYPE_LABEL, kindLabelOf, seatListTitle, shareKnown, chipDirection;
 *   3. WhoRunsThisTownPanel's PLACE, RANK_WORD, `carriesTitle`, `titleAfter`: PANEL_PLACE, PANEL_RANK_WORD, titleAfter.
 * Section 4, THE OWNER'S ORDER (LOOK HOUSES 8, 2026-12-12), is the one place the register departs from the live order: each
 * list as the chair ruled Power's rows (E-80 point 7 (c)), through the one helper; it orders what it is handed and changes
 * nothing of it.
 */
import { orderByGroup, orderByName } from '../../../design/organic/lookOrder.js';
import { headIn } from '../../../design/organic/deviceChoices.js';
import { CRAFT_SAID, kindOnPageOf } from '../../../domain/dossier/powerSupport.js';
import { powerNameWithArticle } from '../../../data/people/powerSentenceName.js';
import { institutionHouseLabelShownIn } from '../../../domain/display/institutionDisplayNameShown.js';

// ── 1 · PowerTab :: CAPTURE, its labels ──
export const CAPTURE_LABEL = Object.freeze({
  none: 'No organized crime',
  // row 1093 (sheet 10): the four standings in the plain words the DM's part of the page prints (dmPowerLines.js :: CAPTURE_RUNG_LABELS)
  adversarial: 'Fighting the criminals',
  equilibrium: 'Living with the criminals',
  corrupted: 'Partly in criminal hands',
  capture: 'Run by the criminals',
});
/** @param {unknown} key */
export const captureLabelOf = (key) => (Object.hasOwn(CAPTURE_LABEL, String(key)) ? CAPTURE_LABEL[/** @type {keyof typeof CAPTURE_LABEL} */ (String(key))] : CAPTURE_LABEL.none);

// ── 2 · PowerStrata ──
export const ARCHETYPE_LABEL = Object.freeze({
  government: 'Government', noble: 'Noble', military: 'Military', merchant: 'Merchant',
  religious: 'Religious', criminal: 'Criminal', arcane: 'Arcane', craft: 'Craft',
  labor: 'Labour', outsider: 'Outsider', occupation: 'Occupation', civic: 'Civic', other: 'Other',
});
/** @param {string} chip */
export const archetypeLabelOf = (chip) => (Object.hasOwn(ARCHETYPE_LABEL, chip) ? ARCHETYPE_LABEL[/** @type {keyof typeof ARCHETYPE_LABEL} */ (chip)] : 'Other');

/**
 * THE WORDS THAT SAY A KIND (POWER-KINDS.md; the owner's words of 2026-12-22): a power's kind is printed only where its name
 * does not say it. One table, one home: the page, the search's row and the print read `kindWordOf`.
 * @type {Readonly<Record<string, RegExp>>}
 */
const KIND_SAID_BY = Object.freeze({
  religious: /religi|temple|faith|church|clergy|holy|priest|devout|congregation|conversion|theocra|ecclesi/i,
  military: /militar|martial|\bwar\b|guard|garrison|watch|soldier|knight|mercenar|occup|resistance|monster hunters/i,
  merchant: /merchant|trade|commerc|market|grain holders/i,
  arcane: /arcane|mage|wizard|sorcer|alchem/i,
  noble: /nobl|nobil|gentry|peerage|highborn|aristocra|feudal|landed|manor/i,
  craft: CRAFT_SAID,
  criminal: /crime|criminal|thie|smuggl|assassin|underworld|cartel/i,
});
/**
 * The word for a power's kind, printed last on its head, or '' where nothing is to be said: the name says it, or the kind is
 * the government's, another's, or one the table does not hold. A power of the crafts is a Craft and never a Merchant (row 1080):
 * by its name, and, on the maker's own page alone, by the row's stored verdict.
 * @param {unknown} name the power's name as printed @param {string} chip the kind as the page chose it (a reader's: `readerChipOf`)
 * @param {unknown} [row] the power's row, handed on the maker's own page alone @returns {string}
 */
export function kindWordOf(name, chip, row = null) {
  const printed = String(name ?? '');
  // a power of the crafts is never a Merchant
  const kind = kindOnPageOf(printed, chip, /** @type {any} */ (row));
  if (!Object.hasOwn(KIND_SAID_BY, kind) || KIND_SAID_BY[kind].test(printed)) return '';
  return archetypeLabelOf(kind);
}

/** The mark on the power in the seat, by the page's own band (`PowerStrata.jsx :: rulerRiskOf`): how firmly it is held, in one mark (row 1098). */
const SEAT_FIRMNESS = Object.freeze({ Uncontested: ', uncontested', Contested: ', contested', Critical: ', could lose it' });
/** One that could contend says why it does not: it is bound to the power that rules, by the name the page prints.
 * @param {{ role?: string | null, bound?: boolean }} p @param {{ label?: string } | null} [risk] @param {string} [ruler] @returns {string} */
export function powerMarkOf(p, risk = null, ruler = '') {
  if (p.role !== 'ruler') return !p.bound ? 'Contender' : ruler ? `Could contend, bound to ${powerNameWithArticle(ruler, false)}` : 'Could contend';
  const band = String(risk?.label || '');
  return `Holds the seat${Object.hasOwn(SEAT_FIRMNESS, band) ? SEAT_FIRMNESS[/** @type {keyof typeof SEAT_FIRMNESS} */ (band)] : ''}`;
}

/** How a tie is going, as the web's head prints it (row 1086); any other word as it stands. A tie that is not moving says nothing. */
const DIRECTION_WORDS = Object.freeze({ escalating: 'tension rising' });
/** @param {string} direction */
export const directionWordOf = (direction) => (Object.hasOwn(DIRECTION_WORDS, direction) ? DIRECTION_WORDS[/** @type {keyof typeof DIRECTION_WORDS} */ (direction)] : direction);

const KIND_LABEL = Object.freeze({
  symbiotic: 'Working together', dependent: 'Bound together', subordinate: 'One under the other', tense: 'Tense', competitive: 'Rivals', corrupted: 'Corrupted',
});
/** A tie's kind as its group's label (metaFor :: label). @param {string} kind */
export const kindLabelOf = (kind) => (Object.hasOwn(KIND_LABEL, kind) ? KIND_LABEL[/** @type {keyof typeof KIND_LABEL} */ (kind)] : (kind || 'Other'));

/** @param {ReadonlyArray<{ role?: string }>} powers @returns {string} */
export function seatListTitle(powers) {
  const held = powers.some((p) => p.role === 'ruler');
  if (!held) return `Contenders for the Seat (${powers.length})`;
  return powers.length > 1 ? `The Seat and Its Contenders (${powers.length})` : 'The Seat';
}
/** The same heading as a sentence names it, without its count (row 1084). @param {ReadonlyArray<{ role?: string }>} powers */
export const seatListNamed = (powers) => headIn(seatListTitle(powers).replace(/ \(\d+\)$/, ''));

/** @param {{ faction?: { power?: unknown } }} r a roster entry @returns {boolean} */
export function shareKnown(r) {
  const power = r?.faction?.power;
  return typeof power === 'number' && Number.isFinite(power);
}

/** The way a tie is moving; one that is not moving prints no word, nor one where a power is losing ground ("declining"), which its own line tells. @param {{ pair: string[], direction: string }} e */
export const chipDirection = (e) => (e.direction === 'stable' || e.direction === 'declining' ? '' : e.direction);

// ── 3 · WhoRunsThisTownPanel ──
export const PANEL_PLACE = Object.freeze({ 1: 'Head', 2: 'Second', 3: 'Third', steward: 'Steward' });
export const PANEL_RANK_WORD = Object.freeze({ 1: 'first', 2: 'second', 3: 'third' });
const carriesTitle = (/** @type {unknown} */ name, /** @type {string} */ title) => new RegExp(`(^|[^\\p{L}])${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'iu').test(String(name || ''));
/** @param {{ name?: string, title?: string } | null | undefined} face */
export const titleAfter = (face) => (face?.title && !carriesTitle(face.name, String(face.title)) ? `, ${face.title}` : '');

// ── 4 · THE OWNER'S ORDER (his words of 2026-12-12; E-71 point 2 as E-73 point 2 amends it; the chair's rulings of Power's
// rows, E-80 point 7 (c)). Every list of named things by its group and A to Z, through the one helper
// (src/design/organic/lookOrder.js), each name as the register prints it; an order stays only where the page shows what it
// follows. Content is not order: each function returns the things it is handed, every one, and adds or drops nothing. ──
/** A house's name as the page prints it: the door over the record the page is handed (InstitutionLink's own reading). */
export const houseNameShownOf = (/** @type {unknown} */ name, /** @type {any} */ record) => institutionHouseLabelShownIn(name, record) || 'Institution';

/** P3, the seat's list: the ruler first (its word says so), then the contenders A to Z by name whatever their word. */
export function seatShownOf(powers) {
  const rulers = powers.filter((p) => p.role === 'ruler');
  return [...rulers, ...orderByName(powers.filter((p) => p.role !== 'ruler'), (p) => p.name)];
}

/** The share a roster row prints (TheFactions: a share not known prints none). @param {any} row */
export const printedShareOf = (row) => (shareKnown(row) ? row.power : '');

/**
 * P4, the roster: by the share each row prints, largest first, equal shares A to Z by the printed name (the door's, over the
 * record the page is handed, as InstitutionLink prints it); A to Z whole on a page where any row prints no share. Each row
 * comes back with `at`, its place in the record (its jump's address and the focus's row stay its own).
 * @template T @param {readonly T[]} roster @param {unknown} [record] the record the page is handed @returns {{ row: T, at: number }[]}
 */
export function rosterShownOf(roster, record) {
  const byName = orderByName(roster.map((row, at) => ({ row, at })), (x) => houseNameShownOf(/** @type {any} */ (x.row).name, record));
  if (byName.some((x) => printedShareOf(x.row) === '')) return byName;
  return byName.sort((a, b) => Number(printedShareOf(b.row)) - Number(printedShareOf(a.row)));
}

/** P7, the ladder's powers as the roster on this page; a power the roster does not hold after, as it stands. */
export function ladderShownOf(rows, rosterShown) {
  const names = rosterShown.map((x) => x.row.name);
  const at = (r) => { const i = names.indexOf(r.f?.faction); return i < 0 ? names.length : i; };
  return [...rows].sort((a, b) => at(a) - at(b));
}

/** The kind of no type (powerStrata :: groupRelationships), its group the web's catch-all. */
const WEB_CATCH_ALL = Object.freeze([kindLabelOf('other')]);
/**
 * P1 and P2, the web: the kinds A to Z by label, the catch-all last; inside a kind the ties A to Z by the first name, then
 * the second.
 */
export function webShownOf(groups) {
  const tiesOf = (edges) => orderByName(orderByName(edges, (e) => e.pair[1]), (e) => e.pair[0]);
  return orderByGroup(groups, { groupOf: (g) => kindLabelOf(g.kind), nameOf: () => '', catchAll: WEB_CATCH_ALL })
    .flatMap(({ members }) => members.map((g) => ({ ...g, edges: tiesOf(g.edges) })));
}

/**
 * P5, the houses behind a power: the groups as they stand (their labels are sentences, the last a catch-all), the houses A to
 * Z inside BY THE NAME THE CARD PRINTS (the door's, `institutionHouseLabelShownIn` over the record the page is handed, as
 * InstitutionLink prints it), never the stored label: a house the door re-names stands where its printed name sorts.
 */
export const supportShownOf = (groups, record) => groups.map((g) => ({ ...g, edges: orderByName(g.edges, (e) => houseNameShownOf(e.name, record)) }));

/**
 * P6, the owner's panel: the ruling three by rank and what a face lends, as they stand; a face's "also ... in" A to Z by the
 * power's name; the guilds A to Z, their handlers A to Z, each handler's agents A to Z; the fronts by the house's printed
 * label (the door's, over the record the page is handed), then the face's name; the boosts A to Z.
 */
export function panelShownOf(view, record) {
  if (!view) return view;
  const faceName = (f) => f.name;
  return {
    ...view,
    rulingThree: view.rulingThree.map((f) => ({ ...f, openPowers: orderByName(f.openPowers, (m) => m.powerName) })),
    answers: orderByName(view.answers, (g) => g.guild).map((g) => ({ ...g, handlers: orderByName(g.handlers, faceName).map((h) => ({ ...h, agents: orderByName(h.agents, faceName) })) })),
    fronts: orderByName(orderByName(view.fronts, faceName), (f) => institutionHouseLabelShownIn(f.house, record)),
    boosts: orderByName(view.boosts, (b) => b.powerName),
  };
}
