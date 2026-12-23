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
import { slugify } from '../../kernel/slugify.js';
import { deepClone } from '../clone.js';
import { foldCase } from './caseFold.js'; import { doorSpeltNames, hiddenPowerNamesOf, longestFirst, maskText } from './hiddenPowerNames.js';
import { CARD_KINDS, isHideableTie } from './cardKinds.js';
import { keptEntityIdsOf, unwrapUnkeptRefs } from './keptEntityRefs.js';
import { factionDisplayNameOf } from '../factionRefs.js';

export const UNSEEN_STABLE_PART = 'an_unseen_interest';

const HISTORY_ID = /^(campaign\.faction_capture\.)(.+)(\.[^.]+)$/s;
const NEWS_ID = /^(wizard_news\.[^.]+\.faction_capture\.)(.+)$/s;
const MINTED_ID = /^(institution\.|faction\.)(.+)$/s;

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

/**
 * (H5b) A house's or a power's id as the maker's screen mints it (`institution.<words>`, `faction.<words>`), parsed whole;
 * where its words hold a hidden power's stable part, the id with each such part read `an_unseen_interest` (longest first,
 * then by code point); else null.
 * @param {string} id @param {ReadonlyArray<string>} stableParts @returns {string|null}
 */
export function unseenMintedId(id, stableParts) {
  const m = MINTED_ID.exec(id);
  if (!m) return null;
  const words = [...stableParts].sort(longestFirst).reduce((w, p) => w.split(p).join(UNSEEN_STABLE_PART), m[2]);
  return words === m[2] ? null : `${m[1]}${words}`;
}

/**
 * (S5) The maker's door's key of a name (events/mutateHelpers.js :: slugify, the kernel's slugify with '_' between; 217 ::
 * `_gallery_minted_key`). @param {string} name @returns {string}
 */
export const mintedKey = (name) => slugify(name, { sep: '_' });

/**
 * (S5) Each id that is the door's key of ITS OWN RECORD'S name (a house's `name`; a power's `faction`, else its `name`), read
 * in `before`, to the door's key of that name as served (the name masked); decided once for the id's value (the least by
 * code point where records part). @param {unknown} before @param {ReadonlyArray<string>} hiddenNames
 * @returns {Map<string, string>}
 */
function namedIds(before, hiddenNames) {
  /** @type {Map<string, string>} */
  const named = new Map();
  /** @param {unknown} v */
  const visit = (v) => {
    if (Array.isArray(v)) { v.forEach(visit); return; }
    if (!v || typeof v !== 'object') return;
    const o = /** @type {Record<string, unknown>} */ (v);
    const m = typeof o.id === 'string' ? MINTED_ID.exec(o.id) : null;
    const name = m && m[1] === 'faction.' && typeof o.faction === 'string' && o.faction !== '' ? o.faction
      : m && typeof o.name === 'string' ? o.name : null;
    if (m && name !== null && m[2] === mintedKey(name)) {
      const next = `${m[1]}${mintedKey(maskText(name, [...hiddenNames]))}`;
      const was = named.get(m[0]);
      named.set(m[0], was !== undefined && was < next ? was : next);
    }
    Object.values(o).forEach(visit);
  };
  visit(before);
  return named;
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
 * interest's; (S5) each id that is the door's key of its own record's name, read in `before` (the value as it stood before
 * the caller's mask; the value itself where none is given), as the door's key of that name as served; (H5b) every other
 * house's or power's minted id (a string at a key `id`) as before; and every string whose whole value is such an id
 * likewise. The value itself where none stands.
 * @template T @param {T} value @param {ReadonlyArray<string>} hiddenNames @param {unknown} [before] @returns {T}
 */
export function unseenCaptureIds(value, hiddenNames, before = null) {
  if (!hiddenNames.length || value === null || value === undefined) return value;
  const parts = hiddenNames.map(stablePart);
  const from = before ?? value;
  const fromText = JSON.stringify(from);
  const named = fromText.includes('"institution.') || fromText.includes('"faction.') ? namedIds(from, hiddenNames) : new Map();
  const text = JSON.stringify(value);
  if (!named.size && !text.includes('faction_capture') && !parts.some((p) => text.includes(p))) return value;
  /** @type {Map<string, string>} */
  const ids = new Map();
  eachString(value, (key, s) => {
    if (key !== 'campaignEventId' && key !== 'id') return;
    const next = unseenCaptureId(s, parts) ?? (key === 'id' && !named.has(s) ? unseenMintedId(s, parts) : null);
    if (next !== null) ids.set(s, next);
  });
  for (const [old, next] of named) if (next !== old) ids.set(old, next);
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
    if (kind === 'government') { const seat = at(rec, path); return isRec(seat) ? [seat] : []; } // one record, no list
    if (star < 0) return recsOf(at(rec, path));
    const owner = at(rec, path.slice(0, star));
    if (star === path.length - 1) return isRec(owner) ? Object.values(owner).flatMap(recsOf) : [];
    return recsOf(owner).flatMap((o) => recsOf(at(o, path.slice(star + 1))));
  });
}

/**
 * The id the page gives a card (the page's own CARD_KINDS[kind].idOf); (217 (16), SERVER-VEIL 20, R4) an event without an id
 * or a name by the page's key of its whole value. @param {string} kind @param {Record<string, any>} card @returns {string|null}
 */
export function veilCardId(kind, card) {
  return CARD_KINDS[kind].idOf(card) || null;
}

/** An event without an id or a name (the page keys it by its whole value). @param {Record<string, any>} card */
const nameless = (card) => !(typeof card.id === 'string' && card.id) && !(card.name || card.title || card.label);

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
  return oneRuleAt(overrides, record, served).out;
}

/**
 * THE ONE RULE's body (217 :: `_gallery_veil_one_rule_at`'s twin; SERVER-VEIL 25, F1): its answer, and beside it the true
 * ids of the cards the page draws under each id (`at`, keyed `<kind>:<id>`), which the veil's reading of the maker's hides
 * (veilDrawnOf) reads. @param {unknown} overrides @param {unknown} record @param {unknown}
 * served @returns {{ out: unknown, at: Record<string, string[]>, shown?: Set<string> }}
 */
function oneRuleAt(overrides, record, served) {
  /** @type {Record<string, string[]>} */
  const none = {};
  if (!isRec(overrides) || !isRec(record)) return { out: overrides, at: none };
  const veil = isRec(overrides.$veil) ? overrides.$veil : {};
  const marked = Array.isArray(veil.deltas);
  // (SERVER-VEIL 17) a key is an address too: overrides that hold neither hides nor a person's key are served as they are
  if (!marked && !Object.keys(overrides).some((k) => k !== '$veil')) return { out: overrides, at: none };
  const hidden = hiddenPowerNamesOf(record);
  if (!hidden.length) return { out: overrides, at: none };
  const kinds = Object.keys(CARD_KINDS);
  /** @type {Set<string>} */
  const shown = new Set();
  for (const from of [served, veil.snapshot]) {
    for (const kind of kinds) for (const card of veilCardsOf(from, kind)) { const id = veilCardId(kind, card); if (id !== null) shown.add(`${kind}:${id}`); }
  }
  const cards = trueAndServedIds(record, hidden);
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
  // of any card of the record names no card the served copy serves, and leaves it with its whole entry
  const trues = new Set(cards.map((c) => `${c.k}:${c.t}`));
  // (217 (16), SERVER-VEIL 20, R4) an address of an event without an id or a name (of the record, of the served record or
  // of a served frozen copy) leaves the served copy with its whole entry; unseenEventFields serves what it hid as absent
  const legacy = new Set([record, served, veil.snapshot].flatMap((from) => veilCardsOf(from, 'event').filter(nameless)
    .map((card) => `event:${veilCardId('event', card)}`)));
  // (SERVER-VEIL 26, G1) each card under every id the page can draw it under: its true id where that is drawn, and the id
  // its served words mint where that is drawn; a drawn id is listed where it holds more than one true id, or a true id that
  // the page also draws as itself
  /** @type {Map<string, Set<string>>} */
  const under = new Map();
  for (const c of cards) {
    for (const x of new Set([c.t, c.s].filter((id) => id !== null && shown.has(`${c.k}:${id}`)))) {
      if (c.k === 'event' && (legacy.has(`event:${c.t}`) || legacy.has(`event:${x}`))) continue;
      const kx = `${c.k}:${x}`;
      if (!under.has(kx)) under.set(kx, new Set());
      /** @type {Set<string>} */ (under.get(kx)).add(c.t);
    }
  }
  /** @type {Record<string, string[]>} */
  const at = {};
  for (const [kx, ts] of under) {
    const x = kx.slice(kx.indexOf(':') + 1);
    if (ts.size > 1 || [...ts].some((t) => t !== x && shown.has(`${kx.slice(0, kx.indexOf(':'))}:${t}`))) at[kx] = [...ts];
  }
  const CARD = /^card:([^:]+):([\s\S]+)$/;
  const FIELD = /^field:([^:]+):([\s\S]+):([^:]+)$/;
  let changed = false;
  /** @type {unknown[]} */
  const deltas = [];
  for (const d of marked ? veil.deltas : []) {
    const a = isRec(d) && typeof d.address === 'string' ? (CARD.exec(d.address) || FIELD.exec(d.address)) : null;
    const to = a ? moved.get(`${a[1]}:${a[2]}`) : undefined;
    const gone = !!a && ((kinds.includes(a[1]) && !shown.has(`${a[1]}:${a[2]}`) && !trues.has(`${a[1]}:${a[2]}`))
      || (a[1] === 'event' && legacy.has(`${a[1]}:${a[2]}`)));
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
  if (!changed && !goneKeys.length) return { out: overrides, at, shown };
  /** @type {Record<string, unknown>} */
  const out = { ...Object.fromEntries(Object.entries(overrides).filter(([k]) => !goneKeys.includes(k))), ...taken };
  if (marked && changed) out.$veil = { ...veil, deltas };
  return { out, at, shown };
}

/**
 * THE ONE RULE's PAIRS (moved out of oneRuleAt UNCHANGED, TOWN SECOND 7, unit 7 (b); the chair's ruling of 22:40 UTC): each card of the
 * record with its true id (`t`) and the id its served words mint (`s`), over every card kind. @param {Record<string, any>} record
 * @param {string[]} hidden the names of the powers the record hides @returns {Array<{ k: string, t: string, s: string|null }>}
 */
function trueAndServedIds(record, hidden) {
  const kinds = Object.keys(CARD_KINDS);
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
  const forms = doorSpeltNames(hidden); // 217 (19b): the names as the mask and the ids' decision read them
  /** @param {string} s */
  const words = (s) => maskText(unwrapUnkeptRefs(s, kept), forms);
  /** @type {Array<{ k: string, t: string, s: string|null }>} */
  const cards = [];
  for (const kind of kinds) {
    for (const card of veilCardsOf(record, kind)) {
      const t = veilCardId(kind, card);
      if (t === null) continue;
      const servedWords = unseenCaptureIds(Object.fromEntries(Object.entries(card).map(([k, v]) => [k,
        typeof v === 'string' ? (k === 'id' ? unwrapUnkeptRefs(v, kept) : words(v))
          : Array.isArray(v) ? v.map((el) => (typeof el === 'string' ? words(el) : el)) : v])), forms, card);
      cards.push({ k: kind, t, s: veilCardId(kind, servedWords) });
    }
  }
  return cards;
}

/**
 * THE IDS A CARD IS DRAWN UNDER FOR VISITORS, where they are not its true ids (TOWN SECOND 7, unit 7 (b)): `<kind>:<true id>` to the id
 * the card's served words mint, read by THE ONE RULE's own pairs (trueAndServedIds); empty on a record that hides no power.
 * @param {unknown} record @returns {Map<string, string>}
 */
export function servedCardIdsOf(record) {
  /** @type {Map<string, string>} */
  const out = new Map();
  if (!isRec(record)) return out;
  const hidden = hiddenPowerNamesOf(record);
  if (!hidden.length) return out;
  for (const c of trueAndServedIds(record, hidden)) if (c.s !== null && c.s !== c.t) out.set(`${c.k}:${c.t}`, c.s);
  return out;
}

/**
 * EVERY ID THE CARDS OF ONE TRUE ID ARE DRAWN UNDER FOR VISITORS, where they are not that true id (RENAME 2, label N1): as
 * `servedCardIdsOf`, each `<kind>:<true id>` to the set of the ids its cards' served words mint, so that cards which share a true id
 * and are drawn apart are each named. @param {unknown} record @returns {Map<string, Set<string>>}
 */
export function servedCardIdSetsOf(record) {
  /** @type {Map<string, Set<string>>} */
  const out = new Map();
  if (!isRec(record)) return out;
  const hidden = hiddenPowerNamesOf(record);
  if (!hidden.length) return out;
  for (const c of trueAndServedIds(record, hidden)) {
    if (c.s === null || c.s === c.t) continue;
    const key = `${c.k}:${c.t}`;
    if (!out.has(key)) out.set(key, new Set());
    out.get(key)?.add(c.s);
  }
  return out;
}

/**
 * THE MAKER'S HIDES AS THE PAGE READS THEIR ADDRESSES (217 :: `_gallery_veil_drawn`'s twin, SERVER-VEIL 24, D2): each
 * address of a hide, and each person's key, that THE ONE RULE (unseenVeilAddresses) moves to the id the page draws takes
 * that id; nothing else moves and nothing leaves. The map is the one rule's own, read off its answer. Pinned against the
 * chain. @param {unknown} overrides the stored overrides @param {unknown} record the record stored @param {unknown}
 * served the record served @param {unknown} snapshot the served frozen copy, if any @returns {unknown}
 */
export function veilDrawnOf(overrides, record, served, snapshot) {
  if (!isRec(overrides) || !isRec(record)) return overrides;
  /** @type {Record<string, unknown>} */
  const tagged = Object.fromEntries(Object.entries(overrides).filter(([k]) => k !== '$veil').map(([k, v]) => [k, isRec(v) ? { ...v, $k: k } : v]));
  if (Object.hasOwn(overrides, '$veil')) {
    let veil = overrides.$veil;
    if (isRec(veil)) {
      const { snapshot: _stored, ...rest } = veil;
      veil = { ...rest, ...(isRec(snapshot) ? { snapshot } : {}) };
      if (Array.isArray(rest.deltas)) veil = { ...veil, deltas: rest.deltas.map((d, i) => (isRec(d) ? { ...d, $i: i + 1 } : d)) };
    }
    tagged.$veil = veil;
  }
  const { out: drawn, at: shared, shown } = oneRuleAt(tagged, record, served);
  /** @type {Record<string, any>} */
  let out = overrides;
  const stored = isRec(overrides.$veil) ? overrides.$veil : null;
  if (stored && Array.isArray(stored.deltas)) {
    const back = isRec(drawn) && isRec(drawn.$veil) && Array.isArray(drawn.$veil.deltas) ? drawn.$veil.deltas : [];
    out = { ...out, $veil: { ...stored, deltas: stored.deltas.map((d, i) => {
      const n = back.find((x) => isRec(x) && x.$i === i + 1);
      return isRec(d) && n && typeof n.address === 'string' ? { ...d, address: n.address } : d;
    }) } };
  }
  /** @type {Record<string, unknown>} */
  const moved = {};
  for (const [k, v] of Object.entries(isRec(drawn) ? drawn : {})) {
    if (k !== '$veil' && isRec(v) && typeof v.$k === 'string' && v.$k !== k && !Object.hasOwn(overrides, k)) moved[k] = overrides[v.$k];
  }
  if (Object.keys(moved).length) out = { ...out, ...moved };
  // (SERVER-VEIL 25, F1) A FIELD THE MAKER HID ON A CARD IS NOT SERVED, WHATEVER ROAD THE MAKER TOOK TO HIDE IT: a hide of a
  // card (an entry that reveals nothing, a card hide, a field hide) is read at the id the page draws it under; a take-back
  // of a card's own address is read at that address alone
  if (!Object.keys(shared).length) return out;
  /** @type {Map<string, string[]>} each such true id, but the drawn id itself, to every id the page draws it under (SERVER-VEIL 26, G1) */
  const src = new Map();
  for (const [kx, ts] of Object.entries(shared)) {
    const kind = kx.slice(0, kx.indexOf(':'));
    const x = kx.slice(kx.indexOf(':') + 1);
    for (const t of ts) {
      if (t === x) continue;
      src.set(`${kind}:${t}`, [...(src.get(`${kind}:${t}`) || []), x].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
    }
  }
  const CARD = /^card:([^:]+):([\s\S]+)$/;
  const FIELD = /^field:([^:]+):([\s\S]+):([^:]+)$/;
  if (stored && Array.isArray(stored.deltas) && isRec(out.$veil) && Array.isArray(out.$veil.deltas)) {
    const now = out.$veil.deltas;
    /** @type {unknown[]} */
    const deltas = [];
    stored.deltas.forEach((d, i) => {
      const a = isRec(d) && typeof d.address === 'string' ? (CARD.exec(d.address) || FIELD.exec(d.address)) : null;
      const xs = a ? src.get(`${a[1]}:${a[2]}`) : undefined;
      const own = !!a && Array.isArray(shared[`${a[1]}:${a[2]}`]) && shared[`${a[1]}:${a[2]}`].includes(a[2]);
      if (own && isRec(d) && d.hidden === false) return;
      if (xs === undefined || !isRec(d)) deltas.push(now[i]);
      // a hide at a true id is read at every id the page draws it under, and stands where the page draws the id itself
      else if (d.hidden === true) {
        if (a && shown?.has(`${a[1]}:${a[2]}`)) deltas.push(now[i]);
        for (const x of xs) deltas.push({ ...d, address: a && a[3] !== undefined ? `field:${a[1]}:${x}:${a[3]}` : `card:${a?.[1]}:${x}` });
      } else if (d.hidden === false) deltas.push(d);
      else deltas.push(now[i]);
    });
    out = { ...out, $veil: { ...out.$veil, deltas } };
  }
  /** @type {Record<string, unknown>} */
  const hides = {};
  for (const [k, v] of Object.entries(overrides)) {
    if (k === '$veil' || !isRec(v) || v.revealDm !== false) continue;
    for (const x of src.get(`npc:${k}`) || []) if (x !== '$veil') hides[x] = isRec(out[x]) ? { ...out[x], revealDm: false } : { revealDm: false };
  }
  return Object.keys(hides).length ? { ...out, ...hides } : out;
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

const COMPOSED = ['prominentRelationship.phrasing', 'prominentRelationship.tension', 'prominentRelationship.full', 'pressureSentence', 'history.siegeNarrative'];
const ADDRESS_RE = /^((tab|block):.|class:[^:]+:.|card:[^:]+:.|field:[^:]+:[\s\S]+:[^:]+$)/;
/** A list at a path of a record. @param {unknown} root @param {string[]} path @returns {unknown} */
const listAt = (root, path) => path.reduce((/** @type {unknown} */ cur, seg) => (isRec(cur) || Array.isArray(cur) ? /** @type {any} */ (cur)[seg] : undefined), root);
/**
 * galleryVeil.js :: textsOf. The floor set is read from CARD_KINDS when the walk is called, never at module load (this module
 * and galleryVeil.js import each other). @param {unknown} v @param {string[]} out @param {Set<string>} floor
 */
function textsOf(v, out, floor) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) { for (const x of v) if (!isRec(x)) textsOf(x, out, floor); }
  else if (isRec(v)) { for (const [k, x] of Object.entries(v)) if (!floor.has(k)) textsOf(x, out, floor); }
}
/** @param {unknown} v @param {string[]} out @returns {string[]} */
const leavesOf = (v, out = []) => {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => leavesOf(x, out));
  else if (isRec(v)) Object.values(v).forEach((x) => leavesOf(x, out));
  return out;
};
/** publicSafe.js :: pruneUserEdits, on one card. @param {Record<string, any>} c */
const pruneEdits = (c) => {
  if (!isRec(c._userEdits)) return;
  const kept = Object.fromEntries(Object.entries(c._userEdits).filter(([k]) => k && listAt(c, k.split('.')) !== undefined));
  if (Object.keys(kept).length) c._userEdits = kept;
  else { delete c._userEdits; delete c._authored; }
};

const GAPS_FROM = '\u03F4\u1F88\u1F89\u1F8A\u1F8B\u1F8C\u1F8D\u1F8E\u1F8F\u1F98\u1F99\u1F9A\u1F9B\u1F9C\u1F9D\u1F9E\u1F9F\u1FA8\u1FA9\u1FAA\u1FAB\u1FAC\u1FAD\u1FAE\u1FAF\u1FBC\u1FCC\u1FFC\u2126\u212A\u212B';
const GAPS_TO = '\u03B8\u1F80\u1F81\u1F82\u1F83\u1F84\u1F85\u1F86\u1F87\u1F90\u1F91\u1F92\u1F93\u1F94\u1F95\u1F96\u1F97\u1FA0\u1FA1\u1FA2\u1FA3\u1FA4\u1FA5\u1FA6\u1FA7\u1FB3\u1FC3\u1FF3\u03C9\u006B\u00E5';
/**
 * C16: the lower casings publicSafe.js's CASE_FOLD does not reach, lowered first (U+0130 to i and U+0307; U+03F4; the Greek
 * capitals with prosgegrammeni; U+2126, U+212A, U+212B): `foldCase(lowerGaps(t))` equals `foldCase(t.toLowerCase())` on every
 * code point (its arm), so a match by it is never finer than the page's lower-case rule. @param {string} t @returns {string}
 */
export function lowerGaps(t) {
  let out = '';
  for (const ch of t) {
    const i = GAPS_FROM.indexOf(ch);
    out += ch === '\u0130' ? 'i\u0307' : i >= 0 ? GAPS_TO[i] : ch;
  }
  return out;
}

/**
 * A FIELD THE MAKER HID ON A CARD IS NOT SERVED, WHATEVER ROAD THE MAKER TOOK TO HIDE IT (217 :: `_gallery_veil_fields`'
 * twin, the same rules in the same order): the share's hides read as the page reads them (readShareVeil, clampVeilDeltas,
 * resolveVeil, over the default set's criminal-faction row, on every share, marked or not), each field resolved dropped from every card the page keys so, as applyVeil drops it, with a
 * house's services and people, the edit entries of a field removed and every composed field that holds a removed text. An
 * event without an id or a name: a hide resolves against the served event's own key and, but in a frozen copy, the stored
 * event's key; a hide that resolves by neither fails closed (that field leaves every such event of the copy); a hide taken
 * back on such an event does not spare it from a class switch. Pinned against the chain.
 * @param {unknown} served @param {unknown} stored @param {unknown} overrides @param {boolean} [frozen] @returns {unknown}
 */
export function veilFieldsOf(served, stored, overrides, frozen = false) {
  if (!isRec(served)) return served;
  /** @type {Record<string, { floor: ReadonlyArray<string>, fields: Record<string, ReadonlyArray<string>> }>} */
  const kinds = /** @type {any} */ (CARD_KINDS);
  const anyFloor = new Set(Object.values(CARD_KINDS).flatMap((k) => k.floor));
  // C17's default rows, part B (galleryVeil.js :: defaultVeilFor, its criminal-faction row), on every share, marked or not
  /** @type {string[]} */
  let hid = [];
  for (const path of [['powerStructure', 'factions'], ['factions']]) {
    const l = listAt(served, path);
    for (const f of Array.isArray(l) ? l : []) {
      if (!isRec(f) || typeof f.category !== 'string' || f.category.toLowerCase() !== 'criminal') continue;
      const id = veilCardId('faction', f);
      if (typeof id !== 'string' || !id) continue;
      for (const fld of ['members', 'goals', 'conflicts', 'description']) {
        const t = `field:faction:${id}:${fld}`;
        if (t.length <= 300) hid = [...hid.filter((x) => x !== t), t];
      }
    }
  }
  // N-121 (1)(a) (galleryVeil.js :: defaultVeilFor, its two ties' rows), on every share, marked or not: a tie of debt or of
  // leverage hidden whole; every tie's line of tension
  const tl = listAt(served, ['relationships']);
  const ties = Array.isArray(tl) ? tl.filter(isRec) : [];
  /** @param {string} id */
  const tieInClass = (id) => ties.some((x) => String(veilCardId('relationship', x)) === id && isHideableTie(x));
  for (const x of ties.filter(isHideableTie)) {
    const t = `card:relationship:${veilCardId('relationship', x)}`;
    if (t.length <= 300) hid = [...hid.filter((y) => y !== t), t];
  }
  if (ties.some((x) => x.tension != null)) hid = [...hid.filter((y) => y !== 'class:relationship:tension'), 'class:relationship:tension'];
  /** @type {Record<string, any>} */
  const ov = isRec(overrides) ? overrides : {};
  /** @type {[string, boolean][]} */
  const cards = Object.entries(ov).filter(([k, v]) => k !== '$veil' && isRec(v) && v.revealDm === false).map(([k]) => [`card:npc:${k}`, true]);
  /** @type {Map<string, boolean>} */
  const last = new Map();
  const veil = isRec(ov.$veil) ? ov.$veil : {};
  for (const d of Array.isArray(veil.deltas) ? veil.deltas : []) {
    if (!isRec(d) || typeof d.hidden !== 'boolean' || typeof d.address !== 'string' || d.address.length > 300 || !ADDRESS_RE.test(d.address)) continue;
    last.delete(d.address); last.set(d.address, d.hidden);
  }
  /** @type {string[]} */
  let exc = [];
  for (const [addr, hide] of [...cards, ...[...last].slice(-2000)]) {
    if (/^(tab|block):/.test(addr)) continue;
    let kind = addr.split(':')[1];
    /** @type {string[]} */
    let targets;
    if (addr.startsWith('card:')) {
      if (!Object.hasOwn(kinds, kind)) continue;
      const id = addr.slice(`card:${kind}:`.length);
      targets = kind === 'institution' || (kind === 'relationship' && tieInClass(id)) ? [addr] : Object.keys(kinds[kind].fields).map((f) => `field:${kind}:${id}:${f}`);
    } else targets = [addr];
    for (const t of targets) {
      let ok = true;
      if (!t.startsWith('card:')) {
        kind = t.split(':')[1];
        const fld = t.startsWith('class:') ? t.slice(`class:${kind}:`.length) : t.slice(t.lastIndexOf(':') + 1);
        ok = kind !== 'settlement' && Object.hasOwn(kinds, kind) && !kinds[kind].floor.includes(fld)
          && !(Object.hasOwn(kinds[kind].fields, fld) ? kinds[kind].fields[fld] : []).some((x) => kinds[kind].floor.includes(x));
      }
      if (!ok) continue;
      if (hide) { hid = [...hid.filter((x) => x !== t), t]; if (t.startsWith('field:')) exc = exc.filter((x) => x !== t); }
      else { hid = hid.filter((x) => x !== t); if (t.startsWith('field:')) exc = [...exc.filter((x) => x !== t), t]; }
    }
  }
  if (!hid.length) return served;
  /** @type {Record<string, string[]>} */
  const classes = {};
  /** @type {Record<string, Record<string, string[]>>} */
  const byId = {};
  /** @type {string[]} the ties hidden whole (N-121 (1)(a)) */
  const goneTies = [];
  for (const t of hid) {
    const kind = t.split(':')[1];
    if (t.startsWith('class:')) { (classes[kind] ||= []).push(t.slice(`class:${kind}:`.length)); continue; }
    if (t.startsWith('card:relationship:')) { goneTies.push(t.slice('card:relationship:'.length)); continue; }
    let id; let targets;
    if (t.startsWith('card:')) { id = t.slice('card:institution:'.length); targets = ['description', 'function', 'services', 'people']; }
    else { const fld = t.slice(t.lastIndexOf(':') + 1); id = t.slice(`field:${kind}:`.length, t.length - fld.length - 1); targets = [fld]; }
    const m = (byId[kind] ||= {});
    (m[id] ||= []).push(...targets);
  }
  /** @param {unknown} root @returns {Record<string, any>[]} */
  const namelessOf = (root) => [['history', 'historicalEvents'], ['history', 'eventsTimeline']]
    .flatMap((p) => { const l = listAt(root, p); return Array.isArray(l) ? l.filter((e) => isRec(e) && nameless(e)) : []; });
  const storedKeys = new Set(!frozen && isRec(stored) ? namelessOf(stored).map((e) => veilCardId('event', e)) : []);
  const servedKeys = new Set(namelessOf(served).map((e) => veilCardId('event', e)));
  const fc = [...new Set(Object.entries(byId.event || {}).filter(([k]) => /^event\.legacy-/.test(k) && !storedKeys.has(k) && !servedKeys.has(k)).flatMap(([, f]) => f))];
  /** @type {any} */
  const out = deepClone(served); // (SERVER-VEIL 25, D8) the page's own copy (galleryVeil.js :: applyVeil), so the two sides agree
  /** @type {string[]} */
  const removed = [];
  // N-121 (1)(a): a tie of debt or of leverage hidden whole leaves, and the lead where the lead is that tie (galleryVeil.js :: applyVeil)
  const gone = Array.isArray(out.relationships) ? out.relationships.filter((/** @type {unknown} */ x) => isRec(x) && isHideableTie(x) && goneTies.includes(String(veilCardId('relationship', x)))) : [];
  if (gone.length) {
    for (const x of gone) for (const k of Object.values(kinds.relationship.fields).flat()) textsOf(x[k], removed, anyFloor);
    const lead = out.prominentRelationship;
    const str = (/** @type {unknown} */ v) => (typeof v === 'string' ? v : '');
    if (isRec(lead) && str(lead.npc1) && gone.some((/** @type {any} */ x) => str(x.npc1Name) === str(lead.npc1) && str(x.npc2Name) === str(lead.npc2) && str(x.typeName) === str(lead.type))) delete out.prominentRelationship;
    out.relationships = out.relationships.filter((/** @type {unknown} */ x) => !gone.includes(x));
  }
  const factionsAt = (/** @type {string[]} */ p) => { const l = listAt(out, p); return Array.isArray(l) ? l : []; };
  const buckets = listAt(out, ['defenseProfile', 'institutions']);
  /** @type {[string, string[]][]} */
  const homes = [['npc', ['npcs']],
    ...factionsAt(['powerStructure', 'factions']).map((_, i) => /** @type {[string, string[]]} */ (['npc', ['powerStructure', 'factions', String(i), 'members']])),
    ...factionsAt(['factions']).map((_, i) => /** @type {[string, string[]]} */ (['npc', ['factions', String(i), 'members']])),
    ['institution', ['institutions']],
    ...(isRec(buckets) ? Object.keys(buckets) : []).map((b) => /** @type {[string, string[]]} */ (['institution', ['defenseProfile', 'institutions', b]])),
    ['faction', ['powerStructure', 'factions']], ['faction', ['factions']], ['event', ['history', 'historicalEvents']], ['event', ['history', 'eventsTimeline']],
    ['tension', ['history', 'currentTensions']], ['conflict', ['conflicts']], ['conflict', ['powerStructure', 'conflicts']], ['relationship', ['relationships']]];
  /** @type {string[]} */
  const svc = [];
  /** @type {string[]} */
  const ppl = [];
  for (const [kind, p] of homes) {
    if (!(classes[kind] || byId[kind] || (kind === 'event' && fc.length))) continue;
    const lst = listAt(out, p);
    if (!Array.isArray(lst)) continue;
    const slst = kind === 'event' && !frozen && isRec(stored) ? listAt(stored, p) : undefined;
    lst.forEach((c, i) => {
      if (!isRec(c)) return;
      const id = String(veilCardId(kind, c));
      const nl = kind === 'event' && nameless(c);
      let flds = [...(classes[kind] || []).filter((f) => nl || !exc.includes(`field:${kind}:${id}:${f}`)), ...((byId[kind] || {})[id] || [])];
      if (nl) {
        if (Array.isArray(slst)) {
          if (slst.length === lst.length) {
            const sc = slst[i];
            if (isRec(sc) && nameless(sc)) flds.push(...((byId.event || {})[String(veilCardId('event', sc))] || []));
          } else flds.push(...Object.entries(byId.event || {}).filter(([k]) => storedKeys.has(k)).flatMap(([, f]) => f));
        }
        flds.push(...fc);
      }
      flds = [...new Set(flds)];
      if (kind === 'institution' && typeof c.name === 'string' && c.name) {
        if (flds.includes('services')) svc.push(c.name);
        if (flds.includes('people')) ppl.push(c.name);
      }
      let touched = false;
      for (const fld of flds) {
        for (const k of Object.hasOwn(kinds[kind].fields, fld) ? kinds[kind].fields[fld] : [fld]) {
          if (kinds[kind].floor.includes(k) || !Object.hasOwn(c, k)) continue;
          textsOf(c[k], removed, anyFloor);
          delete c[k];
          touched = true;
        }
      }
      if (touched) pruneEdits(c);
    });
  }
  if (svc.length && isRec(out.availableServices)) {
    for (const [cat, rows] of Object.entries(out.availableServices)) {
      if (Array.isArray(rows)) out.availableServices[cat] = rows.filter((r) => !(isRec(r) && typeof r.institution === 'string' && svc.includes(r.institution)));
    }
  }
  if (ppl.length) {
    for (const [, p] of homes.filter(([k]) => k === 'npc')) {
      const lst = listAt(out, p);
      if (!Array.isArray(lst)) continue;
      for (const c of lst) {
        if (!isRec(c)) continue;
        const inst = c.institution;
        if (!((typeof inst === 'string' && ppl.includes(inst)) || (isRec(inst) && (ppl.includes(/** @type {any} */ (inst).name) || ppl.includes(/** @type {any} */ (inst).key))))) continue;
        delete c.institution;
        pruneEdits(c);
      }
    }
  }
  const kept = removed.filter((t) => t.length >= 12);
  const texts = [...new Set(kept.map(foldCase))];
  // C16: never finer than the page's lower-case rule (217 :: `_gallery_veil_fields`, the same)
  const texts2 = [...new Set(kept.map((t) => foldCase(lowerGaps(t))))];
  if (texts.length) {
    for (const path of COMPOSED) {
      const segs = path.split('.');
      const lastSeg = /** @type {string} */ (segs.pop());
      const owner = segs.reduce((/** @type {any} */ cur, seg) => (isRec(cur) ? cur[seg] : undefined), out);
      if (!isRec(owner) || !Object.hasOwn(owner, lastSeg)) continue;
      if (leavesOf(owner[lastSeg]).some((l) => texts.some((t) => foldCase(l).includes(t)) || texts2.some((t) => foldCase(lowerGaps(l)).includes(t)))) delete owner[lastSeg];
    }
  }
  return out;
}
