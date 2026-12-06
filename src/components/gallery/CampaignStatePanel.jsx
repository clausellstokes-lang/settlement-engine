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
 * members), then the id and name pairs the snapshot itself carries; a "name" that is its own id (a row stored when the
 * share's member view carried no id) is no name. A channel's chip is titled `<type>: <from> to <to>` with both ends
 * named, `<type>: <that name>` with one, the type alone with neither.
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

/**
 * The names the page holds for a settlement's id: the road's own members first, then the id and name pairs the
 * snapshot carries. A name that is its own id is not held (the snapshot's fallback when its maker had no name).
 * @param {Record<string, any> | null | undefined} snapshot
 * @param {Map<string, string> | Record<string, string> | null | undefined} [memberNames]
 * @returns {Map<string, string>}
 */
export function heldNames(snapshot, memberNames) {
  /** @type {Map<string, string>} */
  const held = new Map();
  /** @param {any} id @param {any} name */
  const hold = (id, name) => {
    if (id == null || typeof name !== 'string') return;
    const key = String(id);
    const text = name.trim();
    if (!text || text === key || held.has(key)) return;
    held.set(key, text);
  };
  const members = memberNames instanceof Map ? [...memberNames.entries()]
    : (memberNames && typeof memberNames === 'object' ? Object.entries(memberNames) : []);
  for (const [id, name] of members) hold(id, name);
  const net = snapshot?.warNetwork;
  for (const s of listOf(net?.sieges)) {
    hold(s?.targetId, s?.targetName);
    listOf(s?.coalition).forEach((id, k) => hold(id, listOf(s?.coalitionNames)[k]));
  }
  for (const w of listOf(net?.tradeWars)) { hold(w?.buyerId, w?.buyerName); hold(w?.winnerId, w?.winnerName); }
  for (const d of listOf(net?.dispositions)) hold(d?.id, d?.name);
  for (const t of listOf(snapshot?.chronicle)) {
    listOf(t?.affectedSettlementIds).forEach((id, k) => hold(id, listOf(t?.affectedSettlementNames)[k]));
  }
  return held;
}

/**
 * The name to print for a settlement the snapshot names by `id` (and, beside it, by `name`): the held name, or null.
 * A field with no id beside it prints its name as given.
 * @param {Map<string, string>} held @param {any} id @param {any} name @returns {string | null}
 */
function nameFor(held, id, name) {
  if (id != null) return held.get(String(id)) || null;
  return typeof name === 'string' && name.trim() ? name : null;
}

/**
 * Names for a list of ids with a parallel list of names; a list with no ids keeps its names as given.
 * @param {Map<string, string>} held @param {any} ids @param {any} names @returns {string[]}
 */
function namesFor(held, ids, names) {
  const idList = listOf(ids);
  const nameList = listOf(names);
  if (idList.length === 0) return nameList.filter(n => typeof n === 'string' && n.trim());
  return /** @type {string[]} */ (idList.map((id, k) => nameFor(held, id, nameList[k])).filter(Boolean));
}

/**
 * A public channel's chip title: `<type>: <from> to <to>` with both ends named, `<type>: <that name>` with one,
 * the type alone with neither.
 * @param {any} channel @param {Map<string, string>} held @returns {string}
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
