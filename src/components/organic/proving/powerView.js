/**
 * proving/powerView.js: THE PROVING POWER TAB'S VIEW (LOOK HOUSES 6, 2026-12-12). What the live Power tab prints, read
 * through the same exported helpers the live tab calls, for the register beside it (PowerRegister.jsx). It computes
 * nothing new: every value is a record field, an exported helper's answer, or one of the live tab's own inline
 * derivations mirrored here UNCHANGED, less what the chair's ruling of Power's measure leaves undrawn (E-66 point 4: no
 * colour, no glyph, no bar).
 *
 * THE DOUBLING EXISTS UNTIL THE SWITCH (the fifteenth chair's ruling on F2, 2026-12-05, item 4, with Power in Economics'
 * place). The live tab keeps its own copy of each mirrored derivation; the guard (tests/ui/powerRegisterProves.test.jsx)
 * holds the printed result equal over the module's table. The mirrored derivations, each named by the live symbol it
 * mirrors in src/components/new/tabs/PowerTab.jsx, power/PowerStrata.jsx or WhoRunsThisTownPanel.jsx:
 *   1. PowerTab's CAPTURE table (its five labels only): CAPTURE_LABEL;
 *   2. PowerStrata's ARCHETYPE_LABEL, RELATIONSHIP_META's labels (metaFor's fallback), `seatListTitle`, `shareKnown`,
 *      `chipDirection`: ARCHETYPE_LABEL, kindLabelOf, seatListTitle, shareKnown, chipDirection;
 *   3. WhoRunsThisTownPanel's PLACE, RANK_WORD, `carriesTitle`, `titleAfter`: PANEL_PLACE, PANEL_RANK_WORD, titleAfter.
 * Section 4, THE OWNER'S ORDER (LOOK HOUSES 8, 2026-12-12), is the one place the register departs from the live order: each
 * list as the chair ruled Power's rows (E-80 point 7 (c)), through the one helper; it orders what it is handed and changes
 * nothing of it.
 */
import { orderByGroup, orderByName } from '../../../design/organic/lookOrder.js';
import { institutionHouseLabelShownIn } from '../../../domain/display/institutionDisplayNameShown.js';

/** The live twin this view proves against (the mount walker's PROVING TWIN arm reads it). */
export const PROVING_TWIN = Object.freeze(['src/components/new/tabs/PowerTab.jsx']);

// ── 1 · PowerTab :: CAPTURE, its labels ──
export const CAPTURE_LABEL = Object.freeze({
  none: 'No organised crime',
  adversarial: 'Criminal: Adversarial',
  equilibrium: 'Criminal: Tolerated',
  corrupted: 'Criminal: Corrupted Officials',
  capture: 'Criminal: Governance Captured',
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
const KIND_LABEL = Object.freeze({
  symbiotic: 'Symbiotic', dependent: 'Dependent', subordinate: 'Subordinate', tense: 'Tense', competitive: 'Competitive', corrupted: 'Corrupted',
});
/** A tie's kind as its group's label (metaFor :: label). @param {string} kind */
export const kindLabelOf = (kind) => (Object.hasOwn(KIND_LABEL, kind) ? KIND_LABEL[/** @type {keyof typeof KIND_LABEL} */ (kind)] : (kind || 'Other'));

/** @param {ReadonlyArray<{ role?: string }>} powers @returns {string} */
export function seatListTitle(powers) {
  const held = powers.some((p) => p.role === 'ruler');
  if (!held) return `Contenders for the Seat (${powers.length})`;
  return powers.length > 1 ? `The Seat and Its Contenders (${powers.length})` : 'The Seat';
}

/** @param {{ faction?: { power?: unknown } }} r a roster entry @returns {boolean} */
export function shareKnown(r) {
  const power = r?.faction?.power;
  return typeof power === 'number' && Number.isFinite(power);
}

/** @param {{ pair: string[], direction: string }} e @param {Set<string>} quarrels */
export const chipDirection = (e, quarrels) => (e.direction === 'stable' && quarrels.has(`${e.pair[0]}\u0000${e.pair[1]}`) ? '' : e.direction);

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
const houseNameShownOf = (/** @type {unknown} */ name, /** @type {any} */ record) => institutionHouseLabelShownIn(name, record) || 'Institution';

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
