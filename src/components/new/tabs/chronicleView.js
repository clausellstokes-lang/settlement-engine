/**
 * chronicleView.js: THE CHRONICLE'S READS, moved UNCHANGED out of ChronicleTab.jsx (LOOK NOTES B 1, 2026-12-15; the
 * look's method, LOOK-ALL-COMMON point B) so the rebuilt tab reads what it read, through the same helpers, field by
 * field, and draws it with the kit. Nothing here reads a field the old tab did not read: the tab is handed its entries
 * (OutputContainer.jsx :: collectChronicle) and draws them as handed, on every face.
 *
 * The two reads of the realm's entity web (`subjectChainOf`, `affectedLevelsOf`) are the map's shared parts' own reads
 * (components/map/AddressChain.jsx :: AddressChain, AffectedSettlements), carried here unchanged so that the Chronicle
 * draws the chain in the kit's devices while the map's parts, which the map also mounts, stay as they are.
 */
import { entityAnchor } from '../../../domain/dossier/entityLinks.js';
import { humanizeIfToken } from '../../../domain/display/humanizeEngineTokens.js';

/**
 * The DOM anchor a chronicle row exposes as a link TARGET, matching the dossier
 * entity index's event anchors (entityAnchor('event', { id })). Returns undefined
 * when the entry has no id, so a row without a stable id simply isn't a target
 * (no orphan/dead anchor) rather than minting an index-derived one.
 *
 * Event TITLES in the feed stay plain text: an event linking to itself is
 * meaningless, and the chronicle's normalized rows carry no structured actor
 * (npc/faction) references to render as link sources.
 *
 * @param {{ id?: string }} event  A chronicle feed entry.
 * @returns {string|undefined}
 */
export function chronicleAnchor(event) {
  return event?.id ? entityAnchor('event', { id: event.id }) : undefined;
}

/**
 * A row's title as the old tab printed it.
 * @param {{ title?: unknown }} event
 */
export function chronicleTitleOf(event) {
  return humanizeIfToken(event.title, 'Event');
}

/**
 * The row's source, said once as a word with its hover words: the party's hand, a change the maker authored, or the
 * wider world. Colour was never the sole channel: the word carries the source.
 * @param {{ partyCaused?: boolean, source?: string }} event
 * @returns {{ word: string, title: string }}
 */
export function chronicleSourceOf(event) {
  return event.partyCaused
    ? { word: 'Party', title: 'Caused by the party' }
    : event.source === 'manual'
      ? { word: 'Edit', title: 'A change you authored' }
      : { word: 'World', title: 'Driven by the wider world' };
}

/**
 * THE NEWS ADDRESS LAW (2026-07-22): a world entry states, beside its verbatim headline (subject + action), the
 * subject's LINKED address chain (settlement > power > faction > npc), the AFFECTED SETTLEMENTS by name (LINKED) and the
 * recorded REASON. Only when the address block carries one, so manual, party and recent rows are unchanged. Levels the
 * record does not identify are dropped, never fabricated. The conditions are the old tab's, letter for letter.
 * @param {{ address?: any }} event
 * @returns {{ subject: any, affectedIds: Array<string|number>|null, affectedNames: string[]|null, reason: string|null, lines: boolean }}
 */
export function chronicleAddressOf(event) {
  const a = event.address;
  const subject = a?.subject ? a.subject : null;
  const hasIds = !!a && Array.isArray(a.affectedSettlementIds) && a.affectedSettlementIds.length > 0;
  const hasNames = !!a && Array.isArray(a.affectedSettlements) && a.affectedSettlements.length > 0;
  const lines = !!(a && (hasIds || hasNames || a.reason));
  return {
    subject,
    affectedIds: hasIds ? a.affectedSettlementIds : null,
    affectedNames: !hasIds && hasNames ? a.affectedSettlements : null,
    reason: a && a.reason ? String(a.reason).replace(/_/g, ' ') : null,
    lines,
  };
}

/**
 * The subject's containment address through the realm entity web (the map's AddressChain read, unchanged): null when the
 * web or the descriptor is absent or nothing resolves, else the chain's levels, settlement first.
 * @param {any} web
 * @param {any} descriptor
 */
export function subjectChainOf(web, descriptor) {
  const chain = web && descriptor ? web.resolveSubject(descriptor) : null;
  if (!chain || chain.length === 0) return null;
  return chain;
}

/**
 * The affected settlements resolved through the realm web (the map's AffectedSettlements read, unchanged): each id once,
 * each resolving to its settlement's level; at most `max` shown and a count of the rest. Null when nothing resolves.
 * @param {any} web
 * @param {Array<string|number>} ids
 * @param {number} [max]
 * @returns {{ shown: any[], extra: number }|null}
 */
export function affectedLevelsOf(web, ids, max = 4) {
  const list = Array.isArray(ids) ? ids : [];
  if (!web || list.length === 0) return null;
  const seen = new Set();
  const resolved = [];
  for (const id of list) {
    const key = String(id);
    if (seen.has(key)) continue;
    seen.add(key);
    const chain = web.resolveSettlement(id);
    const level = chain && chain[0];
    if (level) resolved.push(level);
  }
  if (resolved.length === 0) return null;
  const shown = orderByName(resolved, (level) => String(level.label ?? '')).slice(0, max); // A to Z before the cut (LISTS 183)
  return { shown, extra: resolved.length - shown.length };
}
import { orderByName } from '../../../design/organic/lookOrder.js'; // LISTS 183; at the end of the file, so no cited line moves
