/**
 * C1, THE TWIN (supabase/migrations/227 :: _closed_chronicle_cut, its C1 part): A CLOSED EVENT CARD'S OWN NEWS LINE LEAVES THE
 * CHRONICLE. The news id a writer stamps for a history line is rebuilt from that line by the writer's own format, and a chronicle
 * line whose id EQUALS it is withheld when the line's event card is closed; never a prefix, a part or a word.
 *   a capture (worldPulse/factionCapture.js): campaign.faction_capture.<faction id>.<tick> to wizard_news.<tick>.faction_capture.<faction id>
 *   a stressor's graduation (worldPulse/stressorAftermath.js): campaign.<stressor id>.<n>, with the line's tick, to
 *     wizard_news.<tick>.history.<stressor id>
 * A settlement's lifecycle line is not rebuilt (its news id is not made from the history line). Pure. It imports nothing of the
 * veil (galleryVeil.js imports publicSafe.js, which re-exports this): an event card's id is galleryVeil.js :: CARD_KINDS.event.idOf,
 * restated, and the case pins the two equal.
 * @enforced-by tests/security/closedEventNewsLine.pglite.test.jsx
 */
import { eventIdFor, slugifyEntity } from '../dossier/entityLinks.js';

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** An event card's id, as galleryVeil.js :: CARD_KINDS.event.idOf makes it. @param {Record<string, unknown>} card @returns {string} */
export function eventCardIdOf(card) {
  return eventIdFor(card) || (typeof card.id === 'string' && card.id ? card.id : `event.${slugifyEntity(typeof card.name === 'string' ? card.name : '')}`);
}

/**
 * The news id the writer of this history line stamps, or null.
 * @param {unknown} line @returns {string | null}
 */
export function newsIdOfHistoryLine(line) {
  if (!isRec(line) || typeof line.campaignEventId !== 'string') return null;
  const id = line.campaignEventId;
  const cap = /^campaign\.faction_capture\.(.+)\.([0-9]+)$/.exec(id);
  if (cap) return `wizard_news.${cap[2]}.faction_capture.${cap[1]}`;
  const grad = /^campaign\.(.+)\.[^.]+$/.exec(id);
  const tick = typeof line.tick === 'number' && Number.isInteger(line.tick) && line.tick >= 0 ? String(line.tick) : null;
  if (grad && tick !== null && !/^(faction_capture|lifecycle_)/.test(grad[1])) return `wizard_news.${tick}.history.${grad[1]}`;
  return null;
}

/**
 * The news ids of the record's history lines whose event card the share's hides close (the last write of an address wins).
 * @param {unknown} record @param {unknown} overrides gallery_member_overrides @returns {Set<string>}
 */
export function closedEventNewsIds(record, overrides) {
  const deltas = isRec(overrides) && isRec(overrides.$veil) && Array.isArray(overrides.$veil.deltas) ? overrides.$veil.deltas : [];
  /** @type {Map<string, boolean>} */
  const eye = new Map();
  for (const d of deltas) if (isRec(d) && typeof d.hidden === 'boolean' && typeof d.address === 'string' && d.address.startsWith('card:event:')) eye.set(d.address.slice('card:event:'.length), d.hidden);
  /** @type {Set<string>} */
  const out = new Set();
  const events = isRec(record) && isRec(record.history) && Array.isArray(record.history.historicalEvents) ? record.history.historicalEvents : [];
  for (const e of events) {
    if (!isRec(e) || eye.get(eventCardIdOf(e)) !== true) continue;
    const id = newsIdOfHistoryLine(e);
    if (id) out.add(id);
  }
  return out;
}

/**
 * The chronicle without the lines whose id is one of `ids`.
 * @template {object} E @param {ReadonlyArray<E>} chronicle @param {Set<string>} ids @returns {E[]}
 */
export function withoutClosedEventNews(chronicle, ids) {
  if (!ids.size) return [...chronicle];
  return chronicle.filter((entry) => !ids.has(String(/** @type {Record<string, unknown>} */ (entry).id)));
}
