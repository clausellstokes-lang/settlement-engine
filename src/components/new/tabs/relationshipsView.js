/**
 * tabs/relationshipsView.js: THE RELATIONSHIPS TAB'S DERIVATIONS (LOOK WORLD A 3, 2026-12-15; LOOK-ALL-COMMON point B),
 * moved UNCHANGED from the tab (RelationshipsTab.jsx) and from the three card parts it drew (npcComponents.jsx ::
 * NPCRelCard2, ConflictCard; neighbourComponents.jsx :: NeighbourLinkCard), which the dossier search still mounts and
 * which are not changed: the tab reads what it read, through the same helpers, field by field, and draws it with the
 * kit. Pure: no store, no hook, no write.
 */
import { compareNames, orderByGroup, orderByName } from '../../../design/organic/lookOrder.js';
import { copiedRoleAsHeld } from '../../../data/copiedRoleAsHeld.js';
import { seatKeeperOf, keeperFormOf } from '../../../domain/people/seatKeeper.js';
import { titleShownIn } from '../../../domain/display/churchLinesElsewhere.js';
import { plainConflictNature } from '../../../generators/crossSettlementConflicts.js'; // SW-9b-A: the word speaks the description's plain words

/** The type filter's words: All, then the kinds A to Z. */
export const REL_TYPES = Object.freeze([
  { key: 'all', label: 'All' },
  ...orderByName([
    { key: 'ally', label: 'Allies' },
    { key: 'rival', label: 'Rivals' },
    { key: 'enemy', label: 'Enemies' },
    { key: 'debtor_creditor', label: 'Leverage' },
    { key: 'patron_client', label: 'Patronage' },
  ], (t) => t.label),
]);

/**
 * The page's lists, as the tab read them: the ties, the contacts (the inter-settlement rows with no type), the conflicts,
 * the emergent ties, the settlements of the "From" filter and each person's settlement.
 * @param {any} r the page's record @param {ReadonlyArray<any>} neighbours the desk's neighbour list
 */
export function relationshipsPageOf(r, neighbours) {
  const rels = (Array.isArray(r.relationships) ? r.relationships : []);
  const interSettlementRels = r.interSettlementRelationships || [];
  const npcContacts = interSettlementRels.filter((x) => !x.type);
  const conflicts = Array.isArray(r.conflicts) ? r.conflicts : [];
  const flagDriven = rels.filter((rel) => rel.flagDriven);

  // Settlement names for "From" filter
  const settlementName = r.name || '';
  const neighbourNames = neighbours.map((n) => n.neighbourName).filter(Boolean);
  const allSettlements = [settlementName, ...neighbourNames];

  // Build NPC → settlement map
  /** @type {Record<string, string>} */
  const npcSettlement = {};
  (r.npcs || []).forEach((n) => { npcSettlement[n.name] = settlementName; });
  neighbours.forEach((nb) => {
    (nb.npcConnections || []).forEach((c) => {
      if (c.primaryNPCName) npcSettlement[c.primaryNPCName] = settlementName;
      if (c.neighbourNPCName) npcSettlement[c.neighbourNPCName] = nb.neighbourName;
    });
  });

  const hasAny = neighbours.length > 0 || rels.length > 0 || conflicts.length > 0;
  // R2-CODE-B item 4 (the cold list REVIEW-W2A-3 #29 #60): the empty line denied "conflicts" beside a
  // record that holds them in their own homes, printed on the Overview's Tensions & Conflicts:
  // `history.currentTensions` and `powerStructure.recentConflict`. Where either holds one, the line
  // says only what this tab lacks: neighbours and ties between people.
  const conflictsElsewhere = (Array.isArray(r.history?.currentTensions) && r.history.currentTensions.length > 0) || !!r.powerStructure?.recentConflict;
  return { rels, npcContacts, conflicts, flagDriven, allSettlements, npcSettlement, hasAny, conflictsElsewhere };
}

/** The ties the two filters let through, as the tab filtered them. */
export function filteredTiesOf(rels, npcSettlement, typeFilter, fromFilter) {
  return rels.filter((rel) => {
    const typeOk = typeFilter === 'all' || rel.type === typeFilter;
    const fromOk = fromFilter === 'all' || (npcSettlement[rel.npc1Name] === fromFilter || npcSettlement[rel.npc2Name] === fromFilter);
    return typeOk && fromOk;
  });
}

/**
 * A type filter's count; null where the filter is not offered. THE TRIM (the owner, 2026-11-01, ODQ §934.103; rubric R6):
 * a filter with nothing behind it ("Patronage (0)") is a label re-announcing nothing, so it is not offered.
 */
export function typeFilterCountOf(rels, key) {
  const n = key === 'all' ? rels.length : rels.filter((rel) => rel.type === key).length;
  if (key !== 'all' && n === 0) return null;
  return n;
}

/** The emergent ties' count line: the count, once (chair ruling R5). */
export function emergentWordsOf(flagDriven) {
  return `${flagDriven.length} emergent tie${flagDriven.length > 1 ? 's' : ''}`;
}

/** A contact's word (its kind, as its tag printed it). */
export const contactWordOf = (isr) => (isr.relType || 'linked').replace(/_/g, ' ');

/** An engagement's word: "power" for two powers, else the conflict's plain nature, else "conflict". */
export const engagementWordOf = (c) => (c.type === 'faction_engagement' ? 'power' : (c.conflictNature ? plainConflictNature(c.conflictNature) : 'conflict'));

/**
 * NeighbourLinkCard's reads (neighbourComponents.jsx), unchanged: the relationship type, its style key and its word.
 * @param {any} link
 */
export function neighbourWordsOf(link) {
  const relType = link.relationshipType || link.relationshipLabel || 'neutral';
  return { styleKey: relType.toLowerCase().replace(/\s+/g, '_'), label: (relType || 'linked').replace(/_/g, ' ') };
}

/** A neighbour connection's two lines under its two names, as NeighbourLinkCard printed them. */
export function connectionLinesOf(conn, link, settlement) {
  return {
    primary: `${copiedRoleAsHeld(settlement?.npcs, { name: conn.primaryNPCName }, conn.primaryNPCRole)}${settlement?.name ? ` · ${settlement.name}` : ''}`,
    neighbourName: conn.neighbourNPCName || `Contact in ${link.neighbourName}`,
    neighbour: `${conn.neighbourNPCRole ? `${conn.neighbourNPCRole} · ` : ''}  ${link.neighbourName}`,
  };
}

/**
 * NPCRelCard2's role line (npcComponents.jsx), unchanged. R2-CODE-B round 3 (the increment's #pf-717 #pf-718, the chair's
 * ruling): the keeper of an EMPTY seat is styled as the Power tab styles it ("Acting First Magnate"), from the powers
 * lane's one home (people/seatKeeper.js), never by the bare title of the office no one holds. The stored role is read
 * unchanged for everyone else. N-16: the card's town is the page's own record on the owner's page and none on a reader's
 * page, never the store's. CULTURE-TRUE 127 (127-33): a tie's copy of a person's role prints through the one door, by the
 * tie's person.
 * @param {any} rel @param {any} settlement @param {boolean} reader
 */
export function tieRoleLineOf(rel, settlement, reader) {
  const keeperSettlement = reader ? null : settlement;
  const seatKeeper = seatKeeperOf(keeperSettlement);
  const seatKeeperForm = seatKeeper ? keeperFormOf(keeperSettlement) : '';
  const people = (settlement || keeperSettlement)?.npcs;
  const roleShown = (/** @type {unknown} */ id, /** @type {unknown} */ stored, /** @type {unknown} */ name) => (seatKeeper && seatKeeperForm && seatKeeper.id && seatKeeper.id === id ? seatKeeperForm : titleShownIn(copiedRoleAsHeld(people, { id, name }, stored), settlement || keeperSettlement, (people || []).find((/** @type {{ id?: unknown, gender?: unknown }} */ p) => p?.id === id)?.gender));
  return [roleShown(rel.from, rel.npc1Role, rel.npc1Name), rel.strength, roleShown(rel.to, rel.npc2Role, rel.npc2Name)].filter((part) => (typeof part === 'string' ? part.trim() !== '' : part != null)).join(' · ');
}

/** CL-5: a tie served without its sentences opens to nothing, so it offers nothing to open. */
export const tieHasBody = (rel) => !!(rel.description || rel.tension);

/** ConflictCard's intensity word (npcComponents.jsx), unchanged. */
export function conflictWordOf(c) {
  const intStyle = { high: { label: 'High tension' }, moderate: { label: 'Moderate tension' }, low: { label: 'Low tension' } };
  return (intStyle[c.intensity] || intStyle.moderate).label;
}

/**
 * THE ORDER THE TAB'S LISTS ARE DRAWN IN (LISTS 2, Part 7; the owner's word of 02:25 UTC on 2026-12-22): by the kind each
 * row prints, A to Z, then by the name that stands first on the row, then by the second. The record's lists are not touched.
 * @template T
 * @param {readonly T[]} list
 * @param {{ kindOf: (thing: T) => string, nameOf: (thing: T) => string, thenOf?: (thing: T) => string }} how
 * @returns {T[]}
 */
export function byKindThenName(list, { kindOf, nameOf, thenOf }) {
  return orderByGroup(thenOf ? orderByName(list, thenOf) : list, { nameOf, groupOf: kindOf }).flatMap((g) => g.members);
}

/** The step of a conflict by the word printed: High, Moderate (also what a conflict of no known word prints), Low. */
const CONFLICT_STEP = Object.freeze({ high: 0, low: 2 });
/** @param {any} c @returns {number} */
export const conflictStepOf = (c) => CONFLICT_STEP[c.intensity] ?? 1;

/**
 * Conflicts worst first by the step of the word a page prints, then A to Z by the first party.
 * @template T
 * @param {readonly T[]} conflicts @param {(c: T) => number} [stepOf]
 * @returns {T[]}
 */
export function conflictsWorstFirst(conflicts, stepOf = conflictStepOf) {
  const first = (/** @type {any} */ c) => c.parties?.[0];
  return [...conflicts].sort((a, b) => stepOf(a) - stepOf(b) || compareNames(first(a), first(b)));
}
