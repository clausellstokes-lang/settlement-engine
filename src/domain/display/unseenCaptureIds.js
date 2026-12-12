/**
 * domain/display/unseenCaptureIds.js : A CAPTURED HIDDEN POWER'S MINTED IDS NAME NO HIDDEN POWER (migration 217, (10)).
 *
 * The guarantee: when a power the maker hid is captured, the ids its capture mints (a history line's
 * `campaignEventId`, a news line's `id`) are served with the faction's stable part read `an_unseen_interest`, and every
 * other string whose whole value is one of those ids takes the same new id, so every reference still joins; and a
 * maker's hide of an event card whose name carries a hidden power's name names the card the served page mints from
 * the served name; on a record that hides a power, every address of a maker's hide names a card the served page draws, or
 * leaves the served copy whole (SERVER-VEIL 15). Nothing is rewritten that is not parsed whole: no part of any other
 * string, and no key.
 *
 * The server's twin, the same rules in the same order: 217 :: `_gallery_stable_part`, `_gallery_unseen_capture_id`,
 * `_gallery_unseen_capture_ids` (called last in the sanitizer's root and in `_gallery_public_chronicle_json`) and
 * `_gallery_unseen_veil_addresses` (the gallery reader and the party link's reader). Called by `publicSafe.js ::
 * publicVeilPass` after its mask and at the end of `maskChronicleHiddenNames`; on served data it finds nothing.
 */
import { stablePart } from '../worldPulse/stablePart.js';
import { hiddenPowerNamesOf, longestFirst, maskText } from './publicSafe.js';
import { CARD_KINDS } from './galleryVeil.js';
import { keptEntityIdsOf, unwrapUnkeptRefs } from './keptEntityRefs.js';
import { factionDisplayNameOf } from '../factionRefs.js';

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

/** @param {unknown} v @returns {v is Record<string, any>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** @param {unknown} v @returns {Record<string, any>[]} */
const recsOf = (v) => (Array.isArray(v) ? v.filter(isRec) : []);

/**
 * Every card of a kind the veil addresses, in each of its homes (galleryVeil.js :: CARD_KINDS[kind].lists, a '*' walking
 * a record's lists or a list's records). @param {unknown} rec @param {string} kind @returns {Record<string, any>[]}
 */
export function veilCardsOf(rec, kind) {
  if (!isRec(rec) || !CARD_KINDS[kind]) return [];
  /** @param {unknown} root @param {ReadonlyArray<string>} path @returns {unknown} */
  const at = (root, path) => path.reduce((/** @type {unknown} */ cur, seg) => (isRec(cur) ? cur[seg] : undefined), root);
  return CARD_KINDS[kind].lists.flatMap((/** @type {ReadonlyArray<string>} */ path) => {
    const star = path.indexOf('*');
    if (star < 0) return recsOf(at(rec, path));
    const owner = at(rec, path.slice(0, star));
    if (star === path.length - 1) return isRec(owner) ? Object.values(owner).flatMap(recsOf) : [];
    return recsOf(owner).flatMap((o) => recsOf(at(o, path.slice(star + 1))));
  });
}

/**
 * The id the page gives a card (the page's own CARD_KINDS[kind].idOf); null for an event the page keys by a hash of its
 * whole value (that key names no name). @param {string} kind @param {Record<string, any>} card @returns {string|null}
 */
export function veilCardId(kind, card) {
  if (kind === 'event' && !(typeof card.id === 'string' && card.id) && !(card.name || card.title || card.label)) return null;
  return CARD_KINDS[kind].idOf(card) || null;
}

/**
 * THE ONE RULE (217 :: `_gallery_unseen_veil_addresses`'s twin, the same rules in the same order): on a record that hides
 * a power, every address of a card or of a card's field (`card:<kind>:<id>`, `field:<kind>:<id>:<field>`) names a card
 * the page draws from the served record (or from a served frozen copy): an id the page draws stands; an id that is the
 * true id of a card the page draws under another id takes that id, and nothing else of the address moves; an id that is
 * the true id of a card the served record does not hold leaves the served copy with its whole entry; so does an id of a
 * kind the veil addresses that names no card of the record (a hide written before its card was renamed or removed;
 * SERVER-VEIL 17); any other address stands. A key is an address by the same rule (SERVER-VEIL 19, R1); no other string
 * moves.
 * @param {unknown} overrides the overrides served @param {unknown} record the record stored @param {unknown} served the
 * record served @returns {unknown}
 */
export function unseenVeilAddresses(overrides, record, served) {
  if (!isRec(overrides) || !isRec(record)) return overrides;
  const veil = isRec(overrides.$veil) ? overrides.$veil : {};
  const marked = Array.isArray(veil.deltas);
  // (SERVER-VEIL 17) a key is an address too: overrides that hold neither hides nor a person's key are served as they are
  if (!marked && !Object.keys(overrides).some((k) => k !== '$veil')) return overrides;
  const hidden = hiddenPowerNamesOf(record);
  if (!hidden.length) return overrides;
  const kinds = Object.keys(CARD_KINDS);
  /** @type {Set<string>} */
  const shown = new Set();
  for (const from of [served, veil.snapshot]) {
    for (const kind of kinds) for (const card of veilCardsOf(from, kind)) { const id = veilCardId(kind, card); if (id !== null) shown.add(`${kind}:${id}`); }
  }
  const hiddenSet = new Set(hidden);
  const ps = record.powerStructure;
  const live = record.neighborRelationship;
  const kept = keptEntityIdsOf({
    id: record.id, name: record.name,
    npcs: recsOf(record.npcs).filter((n) => n.covert !== true).map((n) => ({ id: n.id, name: n.name })),
    powerStructure: isRec(ps) && ps.covert !== true
      ? { factions: recsOf(ps.factions).filter((f) => f.covert !== true && f.hidden !== true && !hiddenSet.has(factionDisplayNameOf(f))) } : undefined,
    neighbourNetwork: recsOf(record.neighbourNetwork).filter((e) => e.covert !== true),
    neighborRelationship: isRec(live) && live.covert !== true ? live : undefined,
  });
  /** @param {string} s */
  const words = (s) => maskText(unwrapUnkeptRefs(s, kept), hidden);
  /** @type {Array<{ k: string, t: string, s: string|null }>} */
  const cards = [];
  for (const kind of kinds) {
    for (const card of veilCardsOf(record, kind)) {
      const t = veilCardId(kind, card);
      if (t === null) continue;
      const servedWords = unseenCaptureIds(Object.fromEntries(Object.entries(card).map(([k, v]) => [k,
        typeof v === 'string' ? (k === 'id' ? unwrapUnkeptRefs(v, kept) : words(v))
          : Array.isArray(v) ? v.map((el) => (typeof el === 'string' ? words(el) : el)) : v])), hidden);
      cards.push({ k: kind, t, s: veilCardId(kind, servedWords) });
    }
  }
  const same = new Set(cards.filter((c) => c.s === c.t).map((c) => `${c.k}:${c.t}`));
  /** @type {Map<string, string>} each true id the page does not draw: the id it draws, or '' where none */
  const moved = new Map();
  for (const c of cards) {
    const kt = `${c.k}:${c.t}`;
    if (shown.has(kt)) continue;
    const to = c.s !== null && c.s !== c.t && shown.has(`${c.k}:${c.s}`) && !same.has(`${c.k}:${c.s}`) ? c.s : '';
    const was = moved.get(kt);
    moved.set(kt, [was ?? '', to].filter(Boolean).sort()[0] ?? '');
  }
  // (STALE; SERVER-VEIL 17) an address of a kind the veil addresses whose id is neither drawn by the page nor the true id
  // of any card of the record names no card the served copy serves, and leaves it with its whole entry; while the page
  // draws an event it keys by a hash of its whole value, an address of that hash form stands
  const trues = new Set(cards.map((c) => `${c.k}:${c.t}`));
  const anonymous = [served, veil.snapshot].some((from) => veilCardsOf(from, 'event').some((card) => veilCardId('event', card) === null));
  const CARD = /^card:([^:]+):([\s\S]+)$/;
  const FIELD = /^field:([^:]+):([\s\S]+):([^:]+)$/;
  let changed = false;
  /** @type {unknown[]} */
  const deltas = [];
  for (const d of marked ? veil.deltas : []) {
    const a = isRec(d) && typeof d.address === 'string' ? (CARD.exec(d.address) || FIELD.exec(d.address)) : null;
    const to = a ? moved.get(`${a[1]}:${a[2]}`) : undefined;
    const gone = !!a && kinds.includes(a[1]) && !shown.has(`${a[1]}:${a[2]}`) && !trues.has(`${a[1]}:${a[2]}`)
      && !(anonymous && a[1] === 'event' && a[2].startsWith('event.legacy-'));
    if (gone) changed = true;
    else if (!a || to === undefined) deltas.push(d);
    else if (to !== '') { changed = true; deltas.push({ ...d, address: a[3] !== undefined ? `field:${a[1]}:${to}:${a[3]}` : `card:${a[1]}:${to}` }); }
    else changed = true;
  }
  // (SERVER-VEIL 17, the chair's E-67 point 6 (b)) A KEY IS AN ADDRESS, read by THE ONE RULE (SERVER-VEIL 19, R1): a key
  // (a person's, every key but the reserved one) the page draws stands; a key whose person the page draws under another key
  // takes that key (the smallest such key, where the key it would take is not already an entry); every other key leaves
  // the served copy with its whole entry, a person's of the record that no road serves included
  const goneKeys = Object.keys(overrides).filter((k) => k !== '$veil' && !shown.has(`npc:${k}`));
  /** @type {Record<string, unknown>} */
  const taken = {};
  for (const k of [...goneKeys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))) {
    const to = moved.get(`npc:${k}`) ?? '';
    if (to !== '' && to !== '$veil' && !Object.hasOwn(overrides, to) && !Object.hasOwn(taken, to)) taken[to] = overrides[k];
  }
  if (!changed && !goneKeys.length) return overrides;
  /** @type {Record<string, unknown>} */
  const out = { ...Object.fromEntries(Object.entries(overrides).filter(([k]) => !goneKeys.includes(k))), ...taken };
  if (marked && changed) out.$veil = { ...veil, deltas };
  return out;
}

/**
 * A COPY HELD BEFORE THE HIDE IS SERVED AS THE TOWN IS (SERVER-VEIL 16; 217 :: `_gallery_unseen_powers`'s twin, the
 * same rule): a copy of the town a road serves (a share's frozen copy, a narrated copy) with each power whose name, by
 * the one rule (factionDisplayNameOf), is a hidden name of the town as stored read as hidden, so the served copy is cut
 * as a copy taken after the hide would be. The copy itself where no power of it needs the mark; no other value and no
 * key moves. The page reads the copy the server serves; this twin is pinned against the chain.
 * @param {unknown} value a held copy @param {unknown} record the town as stored @returns {unknown}
 */
export function unseenPowers(value, record) {
  if (!isRec(value)) return value;
  const ps = value.powerStructure;
  if (!isRec(ps) || !Array.isArray(ps.factions)) return value;
  const town = /** @type {Record<string, any>} */ (isRec(record) ? record : {});
  const want = new Set(hiddenPowerNamesOf(town));
  if (!want.size) return value;
  // (SERVER-VEIL 18, FORMER) the town's earlier names: its hidden names but those its hidden rows carry now; each marked row
  // carries them, so the copy's own masks reach them (the served copy carries no such field); (SERVER-VEIL 19, R2 FROZEN)
  // where the town carries an earlier name, EVERY hidden name of it, those its hidden rows carry now included, in the
  // names' order
  const now = new Set(recsOf(isRec(town.powerStructure) ? town.powerStructure.factions : null).filter((f) => f.hidden === true).map(factionDisplayNameOf));
  const carry = [...want].some((n) => !now.has(n)) ? [...want].sort(longestFirst) : [];
  const marks = (/** @type {unknown} */ f) => isRec(f) && want.has(factionDisplayNameOf(f));
  if (!ps.factions.some((f) => marks(f) && (/** @type {Record<string, unknown>} */ (f).hidden !== true || carry.length > 0))) return value;
  return { ...value, powerStructure: { ...ps, factions: ps.factions.map((f) => (marks(f) ? { ...f, hidden: true, ...(carry.length ? { formerNames: carry } : {}) } : f)) } };
}
