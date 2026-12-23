/**
 * neighbourBackLink.js — bidirectional neighbour linking for the canonical
 * save flow.
 *
 * When a settlement is generated with a `neighborRelationship` and then saved,
 * its OWN neighbourNetwork entry is derived at the storage boundary
 * (withNeighbourNetworkFromRelationship in lib/saves.js). But if the named
 * neighbour already exists as a save, the two saves should reference *each
 * other* — the partner's row needs a reciprocal neighbourNetwork entry plus the
 * cross-settlement NPC contacts and conflicts. That is a multi-row write the
 * single-insert save path cannot perform on its own.
 *
 * This module holds the pure linking logic (extracted from the now-removed
 * SettlementsPanel.saveCurrentSettlement) so the canonical save flow can compute
 * both sides of the link and persist them atomically. The NPC-pairing helpers
 * live here too because SettlementsPanel's manual-link UI shares them.
 */

import { generateCrossSettlementConflictsDeterministic } from '../../generators/crossSettlementConflicts.js';
import {
  canonicalEdgeForLink,
  relationshipLinkMetadata,
  rolesForCanonicalEdge,
} from './canonicalRelationship.js';

// ── NPC pairing helpers ──────────────────────────────────────────────────────
/** @type {Record<string, string[]>} */
const NPC_PAIR_CATS = {
  trade_partner: ['economy'], allied: ['economy', 'military'], patron: ['military', 'economy'],
  client: ['economy'], rival: ['economy', 'military'], cold_war: ['military', 'criminal'],
  hostile: ['military'], vassal: ['military', 'economy'], criminal_network: ['criminal', 'economy'],
  neutral: ['economy'],
};
/** @type {Record<string, (a: any, ar: any, b: any, br: any, bs: any) => string>} */
const CONTACT_DESC = {
  trade_partner: (a, ar, b, br, bs) => `${a} (${ar}) maintains trade connections with ${b} (${br}) in ${bs}.`,
  allied:        (a, ar, b, br, bs) => `${a} (${ar}) coordinates with ${b} (${br}) of ${bs} on matters of mutual defence and policy.`,
  patron:        (a, ar, b, br, bs) => `${a} (${ar}) reports to ${b} (${br}) of ${bs}, who exercises oversight authority.`,
  client:        (a, ar, b, br, bs) => `${a} (${ar}) supplies goods and services to ${b} (${br}) in ${bs}.`,
  rival:         (a, ar, b, br, bs) => `${a} (${ar}) and ${b} (${br}) of ${bs} are known adversaries competing for the same interests.`,
  cold_war:      (a, ar, b, br, bs) => `${a} (${ar}) runs quiet intelligence operations against ${b} (${br}) of ${bs}, officially unacknowledged.`,
  hostile:       (a, ar, b, br, bs) => `${a} (${ar}) and ${b} (${br}) of ${bs} are active enemies.`,
  vassal:        (a, ar, b, br, bs) => `${a} (${ar}) coordinates obligations and protection with ${b} (${br}) of ${bs}.`,
  criminal_network: (a, ar, b, br, bs) => `${a} (${ar}) maintains quiet smuggling arrangements with ${b} (${br}) of ${bs}, unacknowledged by either settlement.`,
  neutral:       (a, ar, b, br, bs) => `${a} (${ar}) has occasional dealings with ${b} (${br}) in ${bs}.`,
};

/** @param {any} settlementA @param {any} settlementB @param {string} relType @param {any} linkId */
export function buildInterSettlementNPCs(settlementA, settlementB, relType, linkId) {
  const cats = NPC_PAIR_CATS[relType] || ['economy'];
  const descFn = CONTACT_DESC[relType] || CONTACT_DESC.neutral;
  let npcsA = /** @type {any[]} */ (settlementA.npcs || []).filter((/** @type {any} */ n) => cats.includes((n.category || '').toLowerCase()));
  let npcsB = /** @type {any[]} */ (settlementB.npcs || []).filter((/** @type {any} */ n) => cats.includes((n.category || '').toLowerCase()));
  if (!npcsA.length) npcsA = (settlementA.npcs || []).slice(0, 3);
  if (!npcsB.length) npcsB = (settlementB.npcs || []).slice(0, 3);
  if (!npcsA.length || !npcsB.length) return { forA: [], forB: [] };
  const pairs = [];
  const maxPairs = Math.min(npcsA.length, npcsB.length, 2);
  const usedB = new Set();
  for (let i = 0; i < maxPairs; i++) {
    const a = npcsA[i];
    const b = npcsB.find(n => !usedB.has(n.id) && n.category === a.category) || npcsB.find(n => !usedB.has(n.id));
    if (!b) break; usedB.add(b.id); pairs.push({ a, b });
  }
  const forA = pairs.map(({ a, b }) => ({ linkId, npcId: a.id, npcName: a.name, npcRole: a.role, partnerName: b.name, partnerRole: b.role, partnerSettlement: settlementB.name, relType, description: descFn(a.name, a.role, b.name, b.role, settlementB.name) }));
  const forB = pairs.map(({ a, b }) => ({ linkId, npcId: b.id, npcName: b.name, npcRole: b.role, partnerName: a.name, partnerRole: a.role, partnerSettlement: settlementA.name, relType, description: descFn(b.name, b.role, a.name, a.role, settlementA.name) }));
  return { forA, forB };
}

/** @param {any[]} saves @param {any} name @returns {any} */
export function findSaveByName(saves, name) {
  return saves.find((/** @type {any} */ s) => s.name === name || s.settlement?.name === name) || null;
}

/**
 * Compute the bidirectional neighbour link for a save being created.
 *
 * `entry` is the new save (must carry `id`, `name`, `tier`, `settlement`).
 * `existingSaves` is the list of the user's current saves to search for the
 * named neighbour. Both inputs are read-only.
 *
 * Returns `null` when the new settlement has no `neighborRelationship` or no
 * matching active partner exists — the caller then persists a plain single
 * insert. Otherwise returns:
 *   - `settlement`: the new settlement augmented with its side of the link
 *     (neighbourNetwork entry + interSettlementRelationships) — this replaces
 *     the generated stub for the same neighbour.
 *   - `partner`: `{ id, name, tier, settlement }` — the partner save with its
 *     reciprocal back-link applied, ready to write as an update.
 *
 * Pure + idempotent: re-running drops any prior entry for the same partner /
 * linkId before re-adding, so repeated saves do not duplicate links.
 */
/** @param {any} entry @param {any[]} existingSaves @returns {any} */
export function buildNeighbourBackLink(entry, existingSaves) {
  const settlement = entry?.settlement;
  const nr = settlement?.neighborRelationship;
  if (!nr?.name) return null;
  const saveId = entry.id;
  if (!saveId) return null;
  const partnerSave = findSaveByName(existingSaves || [], nr.name);
  if (!partnerSave || !partnerSave.settlement) return null;
  if (String(partnerSave.id) === String(saveId)) return null;

  const relType = nr.relationshipType || 'neutral';
  const linkId = `link_${saveId}_${partnerSave.id}`;
  const edge = canonicalEdgeForLink({ relationshipType: relType }, { id: saveId }, partnerSave);
  // Invariant: canonicalEdgeForLink only returns null when a source/target id is
  // missing. `saveId` is guarded non-empty above and `partnerSave.id` is a store
  // primary key (every persisted save row carries one), so both endpoints are
  // always present on this call and the edge is never null. Assert it rather
  // than dereference null silently, should that invariant ever break upstream.
  if (!edge) throw new Error(`buildNeighbourBackLink: canonical edge unexpectedly null for ${linkId}`);
  const roles = rolesForCanonicalEdge(edge, saveId, partnerSave.id);
  const definition = /** @type {any} */ ({ relationshipType: edge.relationshipType, from: edge.from, to: edge.to });

  const entryForOwn = {
    id: partnerSave.id, linkId, name: partnerSave.name, neighbourName: partnerSave.name,
    neighbourTier: partnerSave.tier, tier: partnerSave.tier,
    ...relationshipLinkMetadata(definition, roles.sourceRole),
    description: `Generated with ${roles.sourceRole.replace(/_/g, ' ')} standing towards ${partnerSave.name}.`,
    bidirectional: true,
  };
  const entryForPartner = {
    id: saveId, linkId, name: entry.name, neighbourName: entry.name,
    neighbourTier: entry.tier, tier: entry.tier,
    ...relationshipLinkMetadata(definition, roles.targetRole),
    // M15: the SUBJECT of this description is the NEW settlement (entry.name), so it
    // must name the NEW settlement's role — roles.sourceRole — not the partner's
    // (roles.targetRole). For asymmetric links (overlord/vassal, patron/client)
    // sourceRole !== targetRole, so the old targetRole INVERTED the described
    // standing (an overlord read as "has vassal standing"). The link metadata still
    // carries targetRole — that is the PARTNER's own local role in its network.
    description: `${entry.name} has ${roles.sourceRole.replace(/_/g, ' ')} standing towards this settlement.`,
    bidirectional: true,
  };

  const { forA: npcForOwn, forB: npcForPartner } = buildInterSettlementNPCs(settlement, partnerSave.settlement, edge.relationshipType, linkId);
  const { forA: conflictForOwn, forB: conflictForPartner } = generateCrossSettlementConflictsDeterministic(settlement, partnerSave.settlement, edge.relationshipType, linkId);

  const ownSettlement = {
    ...settlement,
    neighbourNetwork: [entryForOwn, .../** @type {any[]} */ (settlement.neighbourNetwork || []).filter((/** @type {any} */ n) => n.name !== partnerSave.name && n.linkId !== linkId)],
    interSettlementRelationships: [.../** @type {any[]} */ (settlement.interSettlementRelationships || []).filter((/** @type {any} */ r) => r.linkId !== linkId), ...npcForOwn, ...conflictForOwn],
  };
  const partnerSettlement = {
    ...partnerSave.settlement,
    neighbourNetwork: [entryForPartner, .../** @type {any[]} */ (partnerSave.settlement.neighbourNetwork || []).filter((/** @type {any} */ n) => n.id !== saveId && n.linkId !== linkId)],
    interSettlementRelationships: [.../** @type {any[]} */ (partnerSave.settlement.interSettlementRelationships || []).filter((/** @type {any} */ r) => r.linkId !== linkId), ...npcForPartner, ...conflictForPartner],
  };

  return {
    settlement: ownSettlement,
    partner: { id: partnerSave.id, name: partnerSave.name, tier: partnerSave.tier, settlement: partnerSettlement },
  };
}

// ── THE LIVE (UNSAVED) HALF OF THE SAME DERIVATION ───────────────────────────
/** The frozen empty answer, so a silent settlement allocates nothing and cannot be mutated. */
const NO_LIVE_ENGAGEMENTS = /** @type {ReadonlyArray<Record<string, unknown>>} */ (
  Object.freeze([])
);

/**
 * The engagements a settlement has with a LIVE, unsaved generator neighbour.
 *
 * ⛔ WHY IT LIVES HERE AND NOT BESIDE ITS READER (ODQ §934.16, lane 22). Its reader is
 * `domain/display/stateProse/relationshipsDeskRead.js`, and a NEW `src/domain` file
 * importing `src/generators/**` is a fresh edge on a SHRINK-ONLY ratchet
 * (`tests/build/domainGeneratorsBoundary.test.js`, whose own refusal message says to invert
 * the coupling rather than widen the baseline). This module already holds the estate's ONE
 * lawful edge to `generators/crossSettlementConflicts.js` — it is the module that mints the
 * SAVED half of exactly these rows, forty lines up — so the live half belongs beside it and
 * the reader takes a domain→domain import. No boundary moves for the print desk.
 *
 * A generated town carries `neighborRelationship` and no link rows; a saved one carries the
 * rows. Deriving these keeps an unsaved settlement's prose and cards identical to the saved
 * settlement's, which is what the screen already did.
 *
 * ⛔ THE SEED IS THE PAIR'S STABLE IDENTITY (`_seed` / `id`), never the transient `{name}`
 * shape — the determinism note `crossSettlementConflicts.js:5-14` records why: the ambient
 * RNG fallback made the same pair render different conflicts on every mount.
 *
 * PURE: no clock, no ambient RNG, no store, no React.
 *
 * @param {{ _seed?: unknown, id?: unknown, name?: unknown, npcs?: unknown, powerStructure?: unknown,
 *   neighborRelationship?: { id?: unknown, name?: unknown, relationshipType?: unknown,
 *     npcs?: unknown, factions?: unknown } | null } | null | undefined} settlement
 * @returns {ReadonlyArray<Record<string, unknown>>}
 */
export function liveNeighbourEngagements(settlement) {
  const nr = settlement?.neighborRelationship;
  if (!settlement || !nr?.name) return NO_LIVE_ENGAGEMENTS;
  try {
    const own = {
      _seed: settlement._seed,
      id: settlement.id,
      name: settlement.name || '',
      npcs: settlement.npcs || [],
      // The POWERS on both sides (PEOPLE-5A, M-2): the NPC grouping is not copied.
      powerStructure: { factions: /** @type {{ factions?: unknown[] } | undefined} */ (settlement.powerStructure)?.factions || [] },
    };
    const partner = {
      id: nr.id, name: nr.name, npcs: nr.npcs || [],
      powerStructure: { factions: /** @type {{ powerStructure?: { factions?: unknown[] } }} */ (nr).powerStructure?.factions || [] },
    };
    const { forA } = generateCrossSettlementConflictsDeterministic(
      own, partner, nr.relationshipType || 'neutral', 'live',
    );
    return forA;
  } catch {
    // A malformed partner record must not take the tab or the export down with it; the
    // position simply draws on what did resolve.
    return NO_LIVE_ENGAGEMENTS;
  }
}
/**
 * CULTURE-TRUE 127 (127-40 N4): THE STORED CONTACT SENTENCE, AS ITS TWO PEOPLE ARE PRINTED ON THE SAME CARD. The writers above store
 * the line's words (127-35 (3): a string written into the record never takes the door's output). A printer passes the two words it
 * prints for the row's two people; the sentence is re-composed with them ONLY when it equals, byte for byte, this module's own
 * composition from the row's stored words (the row's relation, or `neutral`, `SettlementDetail.jsx`'s fallback): a sentence a DM
 * edited, or one stored by an earlier tree, prints as it stands. Print only; no rule reads it.
 * @param {{ description?: unknown, relType?: unknown, npcName?: unknown, npcRole?: unknown, partnerName?: unknown, partnerRole?: unknown, partnerSettlement?: unknown } | null | undefined} row
 * @param {unknown} ownShown @param {unknown} partnerShown @returns {unknown}
 */
export function contactDescriptionAsHeld(row, ownShown, partnerShown) {
  const d = row?.description;
  if (typeof d !== 'string') return d;
  for (const fn of new Set([CONTACT_DESC[String(row?.relType)], CONTACT_DESC.neutral])) {
    if (row && fn && fn(row.npcName, row.npcRole, row.partnerName, row.partnerRole, row.partnerSettlement) === d) return fn(row.npcName, ownShown, row.partnerName, partnerShown, row.partnerSettlement);
  }
  return d;
}
