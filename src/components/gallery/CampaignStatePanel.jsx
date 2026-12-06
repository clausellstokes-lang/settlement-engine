/**
 * CampaignStatePanel.jsx — the READ-ONLY shared-world panel on a map+campaign
 * gallery detail page.
 *
 * Given the pre-sanitized public world `snapshot` (the stored
 * gallery_world_snapshot artifact, NEVER a live worldState read) and the owner's
 * enabled `sections` array, this renders ONLY the enabled sections in the Realm
 * Inspector display idiom, but stripped to a static viewer:
 *   - worldClock → the read-only in-world date (year / month / season) + tick
 *   - dashboard → the realm-arc summary + the simulation-rule scent line
 *   - chronicle → a newest-first headline timeline
 *   - pantheon  → deities grouped by tier with seats + win/loss
 *   - warNetwork → siege / trade-war chips + the public channel network
 *
 * A SETTLEMENT IS PRINTED BY ITS NAME, NEVER ITS SAVE ID (SHARE 2): wherever the snapshot holds a settlement's id
 * (a channel's two ends, a siege's target and coalition, a trade war's buyer and winner, a chronicle tick's affected
 * towns), the panel prints the name the page holds for that id and NOTHING where it holds none. The names a page
 * holds (`heldNames`): the road's own members, handed in as `memberNames` (the gallery page's `get_gallery_map`
 * members), then the id and name pairs the snapshot itself carries. A channel's chip is titled `<type>: <from> to <to>`
 * with both ends named, `<type>: <that name>` with one, the type alone with neither.
 *
 * AN ID IS NO NAME, FOR ANY STORED ROW (SHARE 3): ONE predicate (`isIdText`) says a text is an id, not a name: it holds
 * a run shaped like a save id's head in any letter case, or a whole token equal to an id the page knows (a member's,
 * or one in the snapshot's settlement id fields), read the same way (letter case and spaces round it ignored). The
 * held names refuse such a text as a name, a field with no id beside it included, and a held name is looked up by its
 * id read the same way. ONE helper (`heldDigest`) reads the stored realm-arc digest for a players' page: each id in
 * it is replaced by the name the page holds for that id, and a digest still holding an id is not printed at all.
 * Every print of the stored digest reads through it (tests/security/mapShareStoredRowNames.test.jsx, the scan).
 *
 * THE CHECK COSTS NO MORE THAN THE ROW (SHARE 4): the known ids are read once per page into a tree of their folded
 * letters (`keyIndexOf`), and a text is asked about all of them in one walk from each place a token may start
 * (`keysIn`), each id found confirmed by its own expression, built once; the answers are the rule's above, to the
 * letter (the same test file: THE EQUALITY and THE WORK).
 *
 * It reads from the SANITIZED snapshot only (the shape produced by
 * domain/display/worldSnapshotPublic.js: worldClock, chronicle, pantheon,
 * warNetwork, dashboard) — never a raw worldState field. When the snapshot or
 * world is null (the owner did not share the living world) it renders nothing,
 * and the parent shows just the realm-arc summary.
 *
 * Pure presentational. No store, no rng, no wall clock, no mutation.
 */


import { tickCalendarDetailLabel } from '../../domain/display/humanizeEngineTokens.js';
import {
  BODY, BORDER, BORDER2, CARD, CARD_ALT, FS, GOLD, GOLD_TXT, INK, SECOND, SP, sans } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

/** Weeks in the durable year — the same calendar humanizeEngineTokens keeps. */
const WEEKS_PER_YEAR = 52;

const SECTION_KEYS = Object.freeze(['worldClock', 'dashboard', 'chronicle', 'pantheon', 'warNetwork']);

const TIER_ORDER = ['major', 'minor', 'cult'];
const TIER_LABEL = { major: 'Major Powers', minor: 'Minor Faiths', cult: 'Cults and Remnants' };

/** @param {any} value @returns {string} */
function human(value) {
  return String(value || '').replace(/_/g, ' ');
}

/** @param {any} value @returns {any[]} */
function listOf(value) {
  return Array.isArray(value) ? value : [];
}

/** A run shaped like a save id's head (eight hex digits, a hyphen, four more), any letter case. */
const ID_HEAD = /[0-9a-f]{8}-[0-9a-f]{4}/i;
/** A whole save id, any letter case, bounded so a longer run is not cut into one. */
const ID_TOKENS = /(?<![0-9a-z-])[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?![0-9a-z-])/gi;

/** An id read the same way on both sides: spaces round it dropped, one letter case. @param {any} id @returns {string} */
function idKey(id) {
  return String(id).trim().toLowerCase();
}

/** @param {string} text */
function escapeRe(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** The token's bounds: a character that continues a token (a letter, a digit, `_` or `-`). */
const TOKEN_SOURCE = '[\\p{L}\\p{N}_-]';
const TOKEN_CHAR = new RegExp(`^${TOKEN_SOURCE}$`, 'u');
/** A known id as a whole token in a text, any letter case. @param {string} key @param {string} [flags] @returns {RegExp} */
function tokenRe(key, flags = 'giu') {
  return new RegExp(`(?<!${TOKEN_SOURCE})${escapeRe(key)}(?!${TOKEN_SOURCE})`, flags);
}

/**
 * One letter read in one case, as the expression engine's case-blind reading reads it: two letters it takes as equal
 * read the same here (tests/security/mapShareStoredRowNames.test.jsx, THE FOLD, holds it on every letter it folds).
 * Three pairs the case maps leave apart are joined by hand.
 */
const FOLD_JOIN = Object.freeze({ 'ΐ': 'ΐ', 'ΰ': 'ΰ', 'ﬆ': 'ﬅ' });
/** @param {string} c one code point @returns {string} */
export function foldOf(c) {
  if (FOLD_JOIN[c]) return FOLD_JOIN[c];
  const upper = c.toUpperCase();
  const lower = [...upper].length === 1 ? upper.toLowerCase() : '';
  if ([...lower].length === 1) return lower;
  return [...c.toLowerCase()].length === 1 ? c.toLowerCase() : c;
}

/** The letters of the one fold class that holds a token's letter and a letter that bounds a token. */
const FOLD_ACROSS_BOUNDS = /[ͅΙιι]/u;
/** A known id that is one whole token of letters that only fold to letters (every match of it is a whole token). */
const PLAIN_KEY = /^[\p{L}\p{N}_-]+$/u;

/**
 * @typedef {{ next: Map<string, KeyNode>, ends: string[] }} KeyNode
 * @typedef {{ size: number, root: KeyNode, exact: Map<string, RegExp>, odd: boolean }} KeyIndex
 */
/** @type {WeakMap<Set<string>, KeyIndex>} */
const KEY_INDEX = new WeakMap();

/**
 * The ids a page knows, read once per set: a tree of their folded letters, so a text is asked about every known id in
 * one walk from each place a token may start, not one expression for each id.
 * @param {Iterable<string>} known @returns {KeyIndex}
 */
function keyIndexOf(known) {
  const set = known instanceof Set ? known : new Set(known);
  const cached = KEY_INDEX.get(set);
  if (cached && cached.size === set.size) return cached;
  /** @type {KeyNode} */
  const root = { next: new Map(), ends: [] };
  let odd = false;
  for (const key of set) {
    if (!key) continue;
    let node = root;
    for (const c of key) {
      const f = foldOf(c);
      let child = node.next.get(f);
      if (!child) { child = { next: new Map(), ends: [] }; node.next.set(f, child); }
      node = child;
    }
    node.ends.push(key);
    if (!PLAIN_KEY.test(key) || FOLD_ACROSS_BOUNDS.test(key)) odd = true;
  }
  const index = { size: set.size, root, exact: new Map(), odd };
  KEY_INDEX.set(set, index);
  return index;
}

/** The known id matched as a whole token at `at` (a UTF-16 offset), read exactly as `tokenRe` reads it. */
function keyAt(index, key, text, at) {
  let re = index.exact.get(key);
  if (!re) { re = tokenRe(key, 'iuy'); index.exact.set(key, re); }
  re.lastIndex = at;
  return re.test(text);
}

/**
 * The known ids a text holds as whole tokens: one walk of the tree from each place a token may start. With `first`,
 * the walk stops at the first.
 * @param {string} text @param {KeyIndex} index @param {boolean} [first] @returns {Set<string>}
 */
function keysIn(text, index, first = false) {
  /** @type {Set<string>} */
  const found = new Set();
  if (index.root.next.size === 0) return found;
  const chars = [...text];
  const folded = chars.map(foldOf);
  const bound = chars.map((c) => !TOKEN_CHAR.test(c));
  let at = 0;
  for (let s = 0; s < chars.length; at += chars[s].length, s += 1) {
    if (s > 0 && !bound[s - 1]) continue;
    let node = index.root;
    for (let t = s; t < chars.length; t += 1) {
      node = node.next.get(folded[t]);
      if (!node) break;
      if (node.ends.length && (t + 1 === chars.length || bound[t + 1])) {
        for (const key of node.ends) {
          if (!found.has(key) && keyAt(index, key, text, at)) { found.add(key); if (first) return found; }
        }
      }
    }
  }
  return found;
}

/**
 * THE ONE PREDICATE: this text is an id, not a name. It holds a run shaped like a save id's head (any letter case), or
 * a whole token equal to an id the page knows, read the same way.
 * @param {any} text @param {Set<string>} [known] the ids the page knows, each read by `idKey`
 * @returns {boolean}
 */
export function isIdText(text, known) {
  if (typeof text !== 'string') return false;
  if (ID_HEAD.test(text)) return true;
  if (!known) return false;
  return keysIn(text, keyIndexOf(known), true).size > 0;
}

/**
 * @typedef {Map<string, string> & { known: Set<string> }} HeldNames
 *   the names the page holds, keyed by each id read by `idKey`; `known` is every id the page knows.
 */

/**
 * The names the page holds for a settlement's id: the road's own members first, then the id and name pairs the
 * snapshot carries. A text the predicate calls an id is not held as a name (a row stored when the share's member
 * view carried no id holds the id in every name field; a direct write can hold any id there).
 * @param {Record<string, any> | null | undefined} snapshot
 * @param {Map<string, string> | Record<string, string> | null | undefined} [memberNames]
 * @returns {HeldNames}
 */
export function heldNames(snapshot, memberNames) {
  const members = memberNames instanceof Map ? [...memberNames.entries()]
    : (memberNames && typeof memberNames === 'object' ? Object.entries(memberNames) : []);
  const net = snapshot?.warNetwork;
  /** The id and name pairs the snapshot carries, in the order they are held. @type {Array<[any, any]>} */
  const pairs = [];
  for (const s of listOf(net?.sieges)) {
    pairs.push([s?.targetId, s?.targetName]);
    listOf(s?.coalition).forEach((id, k) => pairs.push([id, listOf(s?.coalitionNames)[k]]));
  }
  for (const w of listOf(net?.tradeWars)) pairs.push([w?.buyerId, w?.buyerName], [w?.winnerId, w?.winnerName]);
  for (const d of listOf(net?.dispositions)) pairs.push([d?.id, d?.name]);
  for (const t of listOf(snapshot?.chronicle)) {
    listOf(t?.affectedSettlementIds).forEach((id, k) => pairs.push([id, listOf(t?.affectedSettlementNames)[k]]));
  }
  /** @type {Set<string>} */
  const known = new Set();
  for (const [id] of [...members, ...pairs]) if (id != null && idKey(id)) known.add(idKey(id));
  for (const c of listOf(net?.channels)) for (const id of [c?.from, c?.to]) if (id != null && idKey(id)) known.add(idKey(id));
  const held = /** @type {HeldNames} */ (Object.assign(new Map(), { known }));
  for (const [id, name] of [...members, ...pairs]) {
    if (id == null || typeof name !== 'string') continue;
    const key = idKey(id);
    const text = name.trim();
    if (!key || !text || isIdText(text, known) || held.has(key)) continue;
    held.set(key, text);
  }
  return held;
}

/**
 * The names a gallery page holds for its members, by save id (the `get_gallery_map` members' `old_id` and `name`).
 * @param {any} members @returns {Map<string, string>}
 */
export function memberNamesOf(members) {
  return new Map(listOf(members)
    .filter((m) => m && m.old_id != null && typeof m.name === 'string' && m.name)
    .map((m) => [String(m.old_id), m.name]));
}

/**
 * THE ONE HELPER FOR THE STORED DIGEST on a players' page: each id in it is replaced by the name the page holds for
 * that id; if any id is left, the digest is not printed at all (null). A digest with no id is printed as stored.
 * @param {any} digest the stored realm-arc digest @param {HeldNames} held @returns {string | null}
 */
export function heldDigest(digest, held) {
  if (typeof digest !== 'string' || !digest.trim()) return null;
  const known = held?.known || new Set();
  /** @param {string} token */
  const named = (token) => held?.get(idKey(token)) ?? token;
  let text = digest.replace(ID_TOKENS, named);
  const index = keyIndexOf(known);
  if (!index.odd) {
    // Every known id is one whole token of letters that only fold to letters: each match of any of them is a whole
    // token of the text, and a held name holds none, so each token is read once and named by itself.
    text = text.replace(/[\p{L}\p{N}_-]+/gu, (token) => (keysIn(token, index, true).size > 0 ? named(token) : token));
  } else {
    // An id of another shape: the ids, longest first, each read only while the text holds it.
    let present = keysIn(text, index);
    for (const key of [...known].sort((a, b) => b.length - a.length)) {
      if (!key || !present.has(key)) continue;
      const next = text.replace(tokenRe(key), named);
      if (next !== text) { text = next; present = keysIn(text, index); }
    }
  }
  return isIdText(text, known) ? null : text;
}

/**
 * The name to print for a settlement the snapshot names by `id` (and, beside it, by `name`): the held name, or null.
 * A field with no id beside it prints its name as given, unless that name is an id.
 * @param {HeldNames} held @param {any} id @param {any} name @returns {string | null}
 */
function nameFor(held, id, name) {
  if (id != null) return held.get(idKey(id)) || null;
  return typeof name === 'string' && name.trim() && !isIdText(name, held.known) ? name : null;
}

/**
 * Names for a list of ids with a parallel list of names; a list with no ids keeps its names as given, an id refused.
 * @param {HeldNames} held @param {any} ids @param {any} names @returns {string[]}
 */
function namesFor(held, ids, names) {
  const idList = listOf(ids);
  const nameList = listOf(names);
  if (idList.length === 0) return nameList.filter(n => typeof n === 'string' && n.trim() && !isIdText(n, held.known));
  return /** @type {string[]} */ (idList.map((id, k) => nameFor(held, id, nameList[k])).filter(Boolean));
}

/**
 * A public channel's chip title: `<type>: <from> to <to>` with both ends named, `<type>: <that name>` with one,
 * the type alone with neither.
 * @param {any} channel @param {HeldNames} held @returns {string}
 */
function channelTitle(channel, held) {
  const type = human(channel?.type);
  const from = nameFor(held, channel?.from, null);
  const to = nameFor(held, channel?.to, null);
  if (from && to) return `${type}: ${from} to ${to}`;
  if (from || to) return `${type}: ${from || to}`;
  return type;
}

/** A small uppercase section heading with a leading glyph (Inspector scent). */
function SectionHead({ children }) {
  const mobile = useIsMobile();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: SECOND, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 850, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
      {children}
    </div>
  );
}

/** A neutral chip token, reused across the war and rule rows. */
function Chip({ children, title }) {
  const mobile = useIsMobile();
  return (
    <span
      title={title}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: CARD_ALT, border: `1px solid ${BORDER2}`, color: BODY, padding: `2px ${SP.xs}px`, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800 }}
    >
      {children}
    </span>
  );
}

/** @param {any} value @returns {string} */
function titleCase(value) {
  const text = human(value).trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
}

/**
 * World clock section — the read-only in-world date and tick. Derived from the
 * sanitized snapshot.worldClock ({ tick, calendar: { year, month, season,
 * elapsedMonths } }). Self-gates to null when the snapshot carries no clock, so
 * a share that enables only this section still renders something rather than an
 * empty living-world panel.
 */
function WorldClockSection({ worldClock }) {
  const clock = worldClock && typeof worldClock === 'object' ? worldClock : null;
  if (!clock) return null;
  const calendar = clock.calendar && typeof clock.calendar === 'object' ? clock.calendar : {};
  const tick = Math.max(0, Math.floor(Number(clock.tick) || 0));
  const year = Math.max(1, Math.floor(Number(calendar.year) || 1));
  const month = Math.max(1, Math.floor(Number(calendar.month) || 1));
  const season = titleCase(calendar.season) || 'Spring';
  return (
    <section style={{ display: 'grid', gap: SP.sm }}>
      <SectionHead>World Clock</SectionHead>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.xs }}>
        <Chip title="In-world year">Year {year}</Chip>
        <Chip title="In-world month">Month {month}</Chip>
        <Chip title="In-world season">{season}</Chip>
        {/* §69.3: the raw simulation counter is FORBIDDEN on a public share. The
            week within the year is the datum the tick actually carried, said in
            the reader's own unit and in the sanctioned span idiom. */}
        <Chip title="In-world week. One tick is one week; a year is 52 weeks.">Week {(tick % WEEKS_PER_YEAR) + 1} of 52</Chip>
      </div>
    </section>
  );
}

/**
 * Dashboard section — the simulation-rule scent chips. The realm-arc summary is
 * rendered ONCE, by MapGalleryDetail's "Realm Chronicle" gold callout (always shown
 * for a campaign share), so it is deliberately NOT duplicated here even though the
 * snapshot.dashboard still carries realmArcLines.
 */
function DashboardSection({ dashboard }) {
  const rules = dashboard?.simulationRules && typeof dashboard.simulationRules === 'object' ? dashboard.simulationRules : {};
  const ruleChips = ['propagationMode', 'intensity', 'migrationMode']
    .map(key => (rules[key] != null ? human(rules[key]) : null))
    .filter(Boolean);
  if (ruleChips.length === 0) return null;
  return (
    <section style={{ display: 'grid', gap: SP.sm }}>
      <SectionHead>State of the Realm</SectionHead>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.xs }}>
        {ruleChips.map(chip => <Chip key={chip}>{chip}</Chip>)}
      </div>
    </section>
  );
}

/** One chronicle tick: its headlines, with the affected settlements named. */
function ChronicleTick({ entry, held }) {
  const mobile = useIsMobile();
  const headlines = Array.isArray(entry?.headlines) ? entry.headlines : [];
  const names = namesFor(held, entry?.affectedSettlementIds, entry?.affectedSettlementNames);
  if (headlines.length === 0) return null;
  return (
    <article style={{ border: `1px solid ${BORDER2}`, borderLeft: `3px solid ${GOLD}`, background: CARD_ALT, padding: '8px 10px', display: 'grid', gap: 5 }}>
      <div style={{ color: GOLD_TXT, fontFamily: sans, fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {tickCalendarDetailLabel(Math.max(0, Math.floor(Number(entry?.tick) || 0)))}
      </div>
      {headlines.map((h, i) => (
        <div key={i}>
          <div style={{ color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 850, lineHeight: 1.3 }}>
            {h?.headline || 'World pulse outcome'}
          </div>
          {h?.summary && (
            <p style={{ margin: '3px 0 0', color: BODY, fontFamily: sans, fontSize: proseFontSize(FS.xxs, mobile), lineHeight: 1.4 }}>
              {h.summary}
            </p>
          )}
        </div>
      ))}
      {names.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: SECOND, fontFamily: sans, fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800 }}>
          {names.slice(0, 4).join(', ')}{names.length > 4 ? ` +${names.length - 4}` : ''}
        </div>
      )}
    </article>
  );
}

/**
 * Chronicle section — a newest-first headline timeline. The snapshot already
 * orders ticks newest-first and caps them, so this renders them straight as a
 * read-only scrollback (no scrubber: a published snapshot is static).
 */
function ChronicleSection({ chronicle, held }) {
  const ticks = (Array.isArray(chronicle) ? chronicle : []).filter(t => Array.isArray(t?.headlines) && t.headlines.length > 0);
  if (ticks.length === 0) return null;
  return (
    <section style={{ display: 'grid', gap: SP.sm }}>
      <SectionHead>Chronicle</SectionHead>
      <div style={{ display: 'grid', gap: 6 }}>
        {ticks.map((entry, i) => <ChronicleTick key={entry?.tick ?? i} entry={entry} held={held} />)}
      </div>
    </section>
  );
}

/** A single deity row: seats + win/loss, grouped under its tier. */
function DeityRow({ deity }) {
  const mobile = useIsMobile();
  const seats = Math.max(0, Math.floor(Number(deity?.seats) || 0));
  const wins = Math.max(0, Math.floor(Number(deity?.wins) || 0));
  const losses = Math.max(0, Math.floor(Number(deity?.losses) || 0));
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '7px 10px', border: `1px solid ${BORDER2}`, background: CARD }}>
      <span style={{ color: INK, fontFamily: sans, fontSize: FS.sm, fontWeight: 800, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {deity?.name || 'Unnamed faith'}
      </span>
      <span style={{ flexShrink: 0, color: BODY, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800 }}>
        {seats} seat{seats === 1 ? '' : 's'} · {wins}W / {losses}L
      </span>
    </div>
  );
}

/**
 * Pantheon section — deities grouped major / minor / cult, each with seats and
 * the conversion win/loss record. Built from the sanitized snapshot.pantheon[].
 */
function PantheonSection({ pantheon }) {
  const mobile = useIsMobile();
  const deities = (Array.isArray(pantheon) ? pantheon : []).slice()
    .sort((a, b) => (Number(b?.seats) || 0) - (Number(a?.seats) || 0));
  if (deities.length === 0) return null;
  const byTier = { major: [], minor: [], cult: [] };
  for (const d of deities) (byTier[d?.tier] || byTier.cult).push(d);
  return (
    <section style={{ display: 'grid', gap: SP.sm }}>
      <SectionHead>Pantheon</SectionHead>
      {TIER_ORDER.map(tier => byTier[tier].length > 0 && (
        <div key={tier} style={{ display: 'grid', gap: 5 }}>
          <div style={{ color: SECOND, fontFamily: sans, fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {TIER_LABEL[tier]} ({byTier[tier].length})
          </div>
          {byTier[tier].map((d, i) => <DeityRow key={d?.deityId || i} deity={d} />)}
        </div>
      ))}
    </section>
  );
}

/** The siege chips: one per besieged target, naming its coalition. */
function SiegeRow({ siege, held }) {
  const mobile = useIsMobile();
  const coalition = namesFor(held, siege?.coalition, siege?.coalitionNames);
  const named = coalition.length > 2
    ? `${coalition.slice(0, 2).join(', ')} +${coalition.length - 2}`
    : coalition.join(' and ');
  return (
    <div style={{ padding: '7px 10px', border: `1px solid ${BORDER2}`, borderLeft: `3px solid ${GOLD}`, background: CARD, color: INK, fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), lineHeight: 1.4 }}>
      <strong>{nameFor(held, siege?.targetId, siege?.targetName) || 'A settlement'}</strong> under siege
      {named ? <span style={{ color: BODY }}> by {named}</span> : null}
    </div>
  );
}

/**
 * War and network section — sieges + flipped trade wars as chips, then the
 * public channel network as a compact chip row. Built from the sanitized
 * snapshot.warNetwork ({ sieges, tradeWars, dispositions, channels }).
 */
function WarNetworkSection({ warNetwork, held }) {
  const sieges = Array.isArray(warNetwork?.sieges) ? warNetwork.sieges : [];
  const tradeWars = Array.isArray(warNetwork?.tradeWars) ? warNetwork.tradeWars : [];
  const channels = Array.isArray(warNetwork?.channels) ? warNetwork.channels : [];
  if (sieges.length === 0 && tradeWars.length === 0 && channels.length === 0) return null;
  return (
    <section style={{ display: 'grid', gap: SP.sm }}>
      <SectionHead>War and Network</SectionHead>
      {sieges.length > 0 && (
        <div style={{ display: 'grid', gap: 5 }}>
          {sieges.map((s, i) => <SiegeRow key={s?.targetId || i} siege={s} held={held} />)}
        </div>
      )}
      {tradeWars.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.xs }}>
          {tradeWars.map((w, i) => (
            <Chip key={w?.prizeId || i} title={`${nameFor(held, w?.winnerId, w?.winnerName) || 'A power'} seized ${nameFor(held, w?.buyerId, w?.buyerName) || 'a market'}`}>
              {w?.commodityLabel || 'Trade war'}
            </Chip>
          ))}
        </div>
      )}
      {channels.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.xs }}>
          {channels.map((c, i) => (
            <Chip key={c?.id || i} title={channelTitle(c, held)}>
              {human(c?.type)}
            </Chip>
          ))}
        </div>
      )}
    </section>
  );
}

// Each renderer invokes its section as a plain function (not <Section/>) so a
// dormant section returns null straight through, and the empty-shell guard below
// can actually drop it. Returning an element would always be truthy and defeat
// the self-gate the panel promises (an enabled-but-dataless section then showed
// just the "living world" header with nothing under it).
// `held` is the names the page holds (heldNames); a renderer that prints no settlement ignores it.
const SECTION_RENDERERS = {
  worldClock: (snapshot) => WorldClockSection({ worldClock: snapshot?.worldClock }),
  dashboard: (snapshot) => DashboardSection({ dashboard: snapshot?.dashboard }),
  chronicle: (snapshot, held) => ChronicleSection({ chronicle: snapshot?.chronicle, held }),
  pantheon: (snapshot) => PantheonSection({ pantheon: snapshot?.pantheon }),
  warNetwork: (snapshot, held) => WarNetworkSection({ warNetwork: snapshot?.warNetwork, held }),
};

/**
 * §807(c) — does a section have anything to render for this snapshot? Answered
 * through the SAME renderer self-gates the panel itself uses (never a second
 * spelling of a section's emptiness), so a header tab's presence can never
 * disagree with what the panel would actually paint.
 * @param {Record<string, any> | null | undefined} snapshot
 * @param {string} key one of the SECTION_KEYS
 * @returns {boolean}
 */
export function sectionHasContent(snapshot, key) {
  if (!snapshot || typeof snapshot !== 'object') return false;
  const renderer = SECTION_RENDERERS[key];
  return !!renderer && renderer(snapshot, heldNames(snapshot)) != null;
}

/**
 * @param {Object} props
 * @param {Record<string, any> | null} [props.snapshot]  the pre-sanitized public
 *   world snapshot (worldSnapshotPublic shape: worldClock, chronicle, pantheon,
 *   warNetwork, dashboard). Null when the owner did not share the living world.
 * @param {string[]} [props.sections]  the owner's enabled section keys (a subset
 *   of worldClock / dashboard / chronicle / pantheon / warNetwork). Only these
 *   render, in the canonical Inspector order, and only when the snapshot carries
 *   their data.
 * @param {Map<string, string> | Record<string, string> | null} [props.memberNames]  the names the road's page holds
 *   for its member settlements, by save id (the gallery page's members). The snapshot's own id and name pairs are
 *   read besides; the panel prints a settlement by a held name or not at all.
 */
export default function CampaignStatePanel({ snapshot, sections, memberNames = null }) {
  // Render nothing when the owner did not share the living world (parent shows
  // just the realm-arc summary). A snapshot must be a real object to render.
  if (!snapshot || typeof snapshot !== 'object') return null;

  const enabled = new Set((Array.isArray(sections) ? sections : []).map(String));
  const held = heldNames(snapshot, memberNames);
  // Render in the canonical Inspector order, gated to the owner's enabled set.
  // Each renderer self-gates to null when its slice of the snapshot is empty, so
  // an enabled-but-dormant section contributes nothing.
  const rendered = SECTION_KEYS
    .filter(key => enabled.has(key))
    .map(key => ({ key, node: SECTION_RENDERERS[key](snapshot, held) }))
    .filter(item => item.node);

  if (rendered.length === 0) return null;

  return (
    <section
      data-testid="campaign-state-panel"
      style={{ display: 'grid', gap: SP.lg, border: `1px solid ${BORDER}`, background: CARD, padding: SP.lg }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <h2 style={{ margin: 0, color: INK, fontFamily: sans, fontSize: FS.md, fontWeight: 900 }}>
          The living world
        </h2>
      </div>
      {rendered.map(item => <div key={item.key}>{item.node}</div>)}
    </section>
  );
}
