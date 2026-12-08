/**
 * domain/display/unseenCaptureIds.js : A CAPTURED HIDDEN POWER'S MINTED IDS NAME NO HIDDEN POWER (migration 217, (10)).
 *
 * The guarantee: when a power the maker hid is captured, the ids its capture mints (a history line's
 * `campaignEventId`, a news line's `id`) are served with the faction's stable part read `an_unseen_interest`, and every
 * other string whose whole value is one of those ids takes the same new id, so every reference still joins; and a
 * maker's hide of an event card whose name carries a hidden power's name names the card the served page mints from
 * the served name. Nothing is rewritten that is not parsed whole: no part of any other string, and no key.
 *
 * The server's twin, the same rules in the same order: 217 :: `_gallery_stable_part`, `_gallery_unseen_capture_id`,
 * `_gallery_unseen_capture_ids` (called last in the sanitizer's root and in `_gallery_public_chronicle_json`) and
 * `_gallery_unseen_veil_addresses` (the gallery reader and the party link's reader). Called by `publicSafe.js ::
 * publicVeilPass` after its mask and at the end of `maskChronicleHiddenNames`; on served data it finds nothing.
 */
import { stablePart } from '../worldPulse/stablePart.js';
import { slugifyEntity } from '../dossier/entityLinks.js';
import { hiddenPowerNamesOf, maskText } from './publicSafe.js';

export const UNSEEN_STABLE_PART = 'an_unseen_interest';

const HISTORY_ID = /^(campaign\.faction_capture\.)(.+)(\.[^.]+)$/s;
const NEWS_ID = /^(wizard_news\.[^.]+\.faction_capture\.)(.+)$/s;

/**
 * A capture's id, parsed whole; where the part of its faction id after the last colon is exactly one of
 * `stableParts`, the id with that part read `an_unseen_interest`; else null.
 * @param {string} id @param {ReadonlyArray<string>} stableParts @returns {string|null}
 */
export function unseenCaptureId(id, stableParts) {
  const h = HISTORY_ID.exec(id);
  const n = h ? null : NEWS_ID.exec(id);
  const head = h ? h[1] : n ? n[1] : null;
  const fid = h ? h[2] : n ? n[2] : null;
  if (head === null || fid === null || !fid.includes(':')) return null;
  const at = fid.lastIndexOf(':');
  if (!stableParts.includes(fid.slice(at + 1))) return null;
  return `${head}${fid.slice(0, at + 1)}${UNSEEN_STABLE_PART}${h ? h[3] : ''}`;
}

/** @param {unknown} v @param {(key: string, s: string) => void} visit @param {string} key */
function eachString(v, visit, key = '') {
  if (typeof v === 'string') visit(key, v);
  else if (Array.isArray(v)) v.forEach((x) => eachString(x, visit, ''));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) eachString(x, visit, k);
}

/** @param {unknown} v @param {Map<string, string>} ids @returns {unknown} */
function withIds(v, ids) {
  if (typeof v === 'string') return ids.get(v) ?? v;
  if (Array.isArray(v)) return v.map((x) => withIds(x, ids));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, withIds(x, ids)]));
  return v;
}

/**
 * The value with each capture id of a hidden power (a string at a key `campaignEventId` or `id`) read as an unseen
 * interest's, and every string whose whole value is such an id likewise. The value itself where none stands.
 * @template T @param {T} value @param {ReadonlyArray<string>} hiddenNames @returns {T}
 */
export function unseenCaptureIds(value, hiddenNames) {
  if (!hiddenNames.length || value === null || value === undefined || !JSON.stringify(value).includes('faction_capture')) return value;
  const parts = hiddenNames.map(stablePart);
  /** @type {Map<string, string>} */
  const ids = new Map();
  eachString(value, (key, s) => {
    if (key !== 'campaignEventId' && key !== 'id') return;
    const next = unseenCaptureId(s, parts);
    if (next !== null) ids.set(s, next);
  });
  return ids.size ? /** @type {T} */ (withIds(value, ids)) : value;
}

/** JavaScript's truth of a value. @param {unknown} v */
const truthy = (v) => !!v;

/**
 * The maker's hides with each address `card:event:<id>` of an event card whose id the page mints from a name carrying
 * a hidden power's name read as the id the page mints from the served (masked) name.
 * @param {unknown} overrides @param {unknown} record @returns {unknown}
 */
export function unseenVeilAddresses(overrides, record) {
  const isRec = (/** @type {unknown} */ v) => !!v && typeof v === 'object' && !Array.isArray(v);
  if (!isRec(overrides) || !isRec(record)) return overrides;
  const ov = /** @type {Record<string, any>} */ (overrides);
  const rec = /** @type {Record<string, any>} */ (record);
  if (!isRec(ov.$veil) || !Array.isArray(ov.$veil.deltas) || !isRec(rec.history)) return overrides;
  const hidden = hiddenPowerNamesOf(rec);
  if (!hidden.length) return overrides;
  /** @type {Map<string, string>} */
  const ids = new Map();
  for (const list of ['historicalEvents', 'eventsTimeline']) {
    const events = rec.history[list];
    if (!Array.isArray(events)) continue;
    for (const ev of events) {
      if (!isRec(ev) || (typeof ev.id === 'string' && ev.id !== '')) continue;
      const name = [ev.name, ev.title, ev.label].find(truthy);
      if (typeof name !== 'string') continue;
      const [was, now] = [slugifyEntity(name), slugifyEntity(maskText(name, hidden))];
      if (was !== now) ids.set(`card:event:event.${was}`, `card:event:event.${now}`);
    }
  }
  if (!ids.size) return overrides;
  return { ...ov, $veil: { ...ov.$veil, deltas: ov.$veil.deltas.map((/** @type {unknown} */ d) => {
    const row = /** @type {Record<string, unknown>} */ (d);
    return isRec(d) && typeof row.address === 'string' && ids.has(row.address) ? { ...row, address: ids.get(row.address) } : d;
  }) } };
}
