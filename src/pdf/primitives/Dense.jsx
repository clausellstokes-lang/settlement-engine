/**
 * Dense — character-sheet-density layout primitives.
 *
 * The original PDF leaned magazine-spacious. These primitives target the
 * opposite: every page should feel like a D&D stat block — labels tight to
 * values, bullets stacked, columns packed. Generous white-space is a sin.
 *
 * Components:
 *   ChapterBand   — compact section opener (replaces tall <Section>)
 *   StatStrip     — horizontal row of mini-stats (one line each)
 *   KeyValRow     — single row of label: value pairs (no card wrapper)
 *   TwoCol        — flex: 1 / flex: 1 with optional gap
 *   ThreeCol      — three even columns
 *   BulletList    — tight bullet list, optional editable
 *   InlineMeta    — small meta line (e.g. "Tier · Population · Terrain")
 *   FieldRow      — tight definition-row with EditableText value
 *   GoldRule      — thin gold rule (used between dense sections)
 *
 * All primitives default to wrap={false} where it makes sense. Use sparingly.
 */
import React from 'react';
import { View, Svg, Line as SvgLine, Rect as SvgRect } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { type, palette, space, pt } from '../theme.js';
import { EditableText, EditableProse } from './Editable.jsx'; import { GroupHead } from './Heading.jsx';
import { proseToPlainText } from './ProseText.jsx';
import { stripZwnj, safe, oneCapital } from '../lib/format.js';

// strip ZWNJ from anything destined for an uppercase-styled Text node
function up(s) {
  return typeof s === 'string' ? stripZwnj(s) : s;
}

// val — the mirror of up() for normal-case VALUES. ⛔ CORRECTED 2026-09-01: it no
// longer defuses anything. safe() is noLig(String(s)) and noLig() is now IDENTITY —
// the v2 faces expose NO ligature feature, so "Griffin Hall" needs no defusing; and
// the old failure mode was never tofu (react-pdf substitutes a non-embedded
// Helvetica and truncates to the low byte). val() is KEPT as the declared chokepoint
// for the Dense primitives, so any future coercion still has one place to live.
function val(s) {
  return (typeof s === 'string' || typeof s === 'number') ? safe(s) : s;
}

/**
 * SafeText — a drop-in <Text> that defuses f-ligatures on string children. Use it
 * for any section rendering a raw engine string outside the Dense primitives, so
 * the ligature guard has a single reusable chokepoint.
 */
export function SafeText({ children, ...props }) {
  return <Text {...props}>{val(children)}</Text>;
}

// ── ChapterBand: dense section opener ───────────────────────────────────────
// `chapter` ({ no, onPage }) is what SettlementPDF hands every chapter: its number among the
// chapters that are printed (row 1475), and the ear for the page it begins on, which Contents
// prints (row 1477). `chapter.note` is the passage a narration wrote for the page of that name
// (row 1458). `eyebrow` stands for a caller with a number of its own.
/** @param {{ chapter?: any, title: any, sub?: any, [handed: string]: any }} props `accent` and `eyebrow` are still handed by some pages and draw nothing */
export function ChapterBand({ chapter = null, title, sub = null, ahead = 150 }) {
  // the page's own line in the file's bookmarks, under its tab's (PageChrome.jsx :: PartTitle)
  const bookmark = chapter?.key && chapter?.tab ? { title: stripZwnj(String(chapter.title || title)), ref: `page-${chapter.key}`, parent: `tab-${chapter.tab}`, expanded: false } : undefined;
  const band = (
    <GroupHead ahead={ahead} style={{ marginBottom: 9 }}>
      <View id={chapter?.key ? `chapter-${chapter.key}` : undefined} bookmark={bookmark} style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        {chapter?.onPage && <View render={({ pageNumber }) => { chapter.onPage(pageNumber); return null; }} />}
        <Text style={{ ...type.page_head, flex: 1 }}>{val(title)}</Text>
        {sub && <Text style={{ ...type.italic, color: palette.muted, paddingBottom: 3 }}>{val(sub)}</Text>}
      </View>
      <View style={{ height: 1.1, backgroundColor: palette.second, marginTop: 5 }} />
      <View style={{ height: 0.5, backgroundColor: palette.second, marginTop: 1.4 }} />
    </GroupHead>
  );
  if (!chapter?.note) return band;
  return (
    <>
      {band}
      <View style={{ marginBottom: space.sm }}>
        <Text minPresenceAhead={24} style={{ ...type.label, marginBottom: 3 }}>Enhanced</Text>
        <Text style={{ ...type.prose, fontStyle: 'italic' }}>{val(proseToPlainText(chapter.note))}</Text>
      </View>
    </>
  );
}

/**
 * Rows of a fact and its value, a hairline between them, as the site lists them. A row: { label, value, after, of, note, field }: `after`
 * is words or a list of words, each a piece of its own in the line; `of` sets a
 * small ruler beside the value, `note` a line of its own under it, `field` a field to type in instead of words.
 */
export function Ledger({ rows, labelWidth = 118 }) {
  const list = (rows || []).filter((r) => r && (r.value || r.value === 0 || r.after || r.field));
  if (!list.length) return null;
  return (
    <View style={{ marginBottom: 8 }}>
      {list.map((r, i) => (
        <View key={`${r.label}-${i}`} wrap={false} style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 2.4, borderBottom: i < list.length - 1 ? `0.5pt solid ${palette.border}` : 'none' }}>
          <Text style={{ ...type.label, width: labelWidth, paddingRight: 8, paddingTop: 1.97 }}>{r.label ? `${r.label}:` : ''}</Text>
          {r.field ? <View style={{ flex: 1 }}>{r.field}</View> : (
            <View style={r.of != null ? { width: 96 } : { flex: 1 }}>
              <Text style={type.body}>{r.value || r.value === 0 ? <Text style={{ fontWeight: 700, color: palette.ink }}>{val(r.value)}</Text> : null}{r.after ? <Text>{val(r.after)}</Text> : null}</Text>
              {r.note ? <Text style={{ ...type.small, fontStyle: 'italic' }}>{val(r.note)}</Text> : null}
            </View>
          )}
          {r.of != null ? <View style={{ marginTop: 3 }}><Ruler value={r.of} /></View> : null}
        </View>
      ))}
    </View>
  );
}

// ── ChapterHeadline: single-line insight that sits under the ChapterBand ────
// Lets a DM scan the chapter title + headline together to decide whether to
// flip past or read deeper. `tone` is still handed by the chapters; the line is plain ink
// on the page, with no bar and no ground (row 1472).
export function ChapterHeadline({ children }) {
  if (!children) return null;
  return <Text style={{ ...type.italic, marginBottom: 7 }}>{typeof children === 'string' ? stripZwnj(children) : children}</Text>;
}

// ── StatStrip: row of mini-stats ────────────────────────────────────────────
export function StatStrip({ stats, marginBottom = 8 }) {
  if (!stats?.length) return null;
  return (
    <View style={{ flexDirection: 'row', borderBottom: `0.5pt solid ${palette.border}`, borderTop: `0.5pt solid ${palette.border}`, marginBottom, marginTop: 4 }} wrap={false}>
      {stats.map((s, i) => (
        <View key={`s-${i}`} style={{ flex: s.flex || Math.max(String(s.label).length * 1.15, Math.min(String(s.value ?? '').length, 17)), paddingRight: 8, paddingVertical: 5 }}>
          <Text style={type.label}>{up(s.label)}</Text>
          <Text style={{ ...type.body_em, marginTop: 1 }}>{s.value === 0 || s.value ? val(s.value) : '–'}</Text>
          {s.sublabel && <Text style={{ ...type.caption, marginTop: 1 }}>{val(s.sublabel)}</Text>}
        </View>
      ))}
    </View>
  );
}

// ── KeyValRow: tight inline label:value pairs ───────────────────────────────
export function KeyValRow({ pairs, separator = ' · ', style }) {
  if (!pairs?.length) return null;
  const filtered = pairs.filter(p => p && (p.value != null && p.value !== ''));
  if (!filtered.length) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', ...(style || {}) }}>
      {filtered.map((p, i) => (
        <React.Fragment key={`kv-${i}`}>
          {i > 0 && (
            <Text style={{ ...type.caption, color: palette.faint, marginHorizontal: 2 }}>
              {separator}
            </Text>
          )}
          <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'] }}>
            <Text style={type.label_plain}>{up(p.label)}</Text>
            <Text style={{ color: palette.second }}>{val(` ${p.value}`)}</Text>
          </Text>
        </React.Fragment>
      ))}
    </View>
  );
}

// ── TwoCol / ThreeCol ───────────────────────────────────────────────────────
// Note: `gap` on a flex row is fragile in @react-pdf/renderer. We use explicit
// `marginRight` on each non-last column instead, which always renders.
export function TwoCol({ left, right, gap = space.md, leftFlex = 1, rightFlex = 1 }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      <View style={{ flex: leftFlex, marginRight: gap }}>{left}</View>
      <View style={{ flex: rightFlex }}>{right}</View>
    </View>
  );
}

export function ThreeCol({ a, b, c, gap = space.md }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>{/* each column its own height: one that has ended is not carried over */}
      <View style={{ flex: 1, marginRight: gap }}>{a}</View>
      <View style={{ flex: 1, marginRight: gap }}>{b}</View>
      <View style={{ flex: 1 }}>{c}</View>
    </View>
  );
}

// ── BulletList: tight bullets, optionally editable ──────────────────────────
export function BulletList({
  items,
  editable = false,
  fieldNamePrefix,
  bullet = '•',
  tone = 'gold',
  style,
  itemRender,
  emptyText,
}) {
  const list = (items || []).filter(x => {
    if (!x) return false;
    if (typeof x === 'string') return x.trim().length > 0;
    return true;
  });
  if (!list.length) {
    return emptyText ? (
      <Text style={{ ...type.caption, color: palette.faint, fontStyle: 'italic' }}>
        {emptyText}
      </Text>
    ) : null;
  }
  return (
    <View style={style}>
      {list.map((item, i) => {
        const text = itemRender ? itemRender(item) : labelOfItem(item);
        if (!text) return null;
        return (
          <View
            key={`b-${i}`}
            style={{ flexDirection: 'row', marginBottom: 3, alignItems: 'flex-start' }}
          >
            <Text style={{ color: palette[tone] || palette.gold, marginRight: 5, fontSize: pt['9.5'] }}>
              {bullet}
            </Text>
            {editable ? (
              <View style={{ flex: 1 }}>
                <EditableText
                  name={`${fieldNamePrefix}.${i}`}
                  defaultValue={text}
                  style={type.body}
                />
              </View>
            ) : (
              <Text style={{ ...type.body, flex: 1, fontSize: pt['9.5'] }}>{val(text)}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

// ── FieldRow: tight Label · Editable value pair ─────────────────────────────
export function FieldRow({
  label,
  name,
  defaultValue,
  multiline = false,
  lines = 2,
  labelWidth = 90,
  marginBottom = 3,
}) {
  return (
    <View style={{ flexDirection: 'row', marginBottom, alignItems: 'flex-start' }}>
      <Text
        style={{
          ...type.label,
          color: palette.muted,
          fontSize: pt['7.5'],
          width: labelWidth,
          paddingTop: 2,
        }}
      >
        {up(label)}
      </Text>
      <View style={{ flex: 1 }}>
        {multiline ? (
          <EditableProse name={name} defaultValue={defaultValue || ''} lines={lines} style={type.body} />
        ) : (
          <EditableText name={name} defaultValue={defaultValue || ''} style={type.body} />
        )}
      </View>
    </View>
  );
}

// ── InlineMeta: small caps meta line ─────────────────────────────────────────
export function InlineMeta({ parts, color = palette.muted }) {
  const filtered = (parts || []).filter(p => p);
  if (!filtered.length) return null;
  return (
    <Text style={{ ...type.label, color, fontSize: pt['8'], }}>
      {filtered.map(p => up(p)).join('  ·  ')}
    </Text>
  );
}

// ── GoldRule: thin separator ─────────────────────────────────────────────────
export function GoldRule({ marginVertical = space.sm, color = palette.gold }) {
  return (
    <View
      style={{
        height: 0.6,
        backgroundColor: color,
        marginVertical,
        opacity: 0.7,
      }}
    />
  );
}

// ── HairRule: even thinner separator ─────────────────────────────────────────
export function HairRule({ marginVertical = 4 }) {
  return (
    <View
      style={{
        height: 0.3,
        backgroundColor: palette.border,
        marginVertical,
      }}
    />
  );
}

// ── Tag: tiny category tag (smaller than Pill) ───────────────────────────────
export function Tag({ tone = 'muted', children }) {
  const fg = palette[tone] || palette.muted;
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        marginRight: 8,
        marginBottom: 2,
      }}
    >
      <Text style={{ ...type.pill, color: fg }}>{typeof children === 'string' ? oneCapital(up(children)) : children}</Text>
    </View>
  );
}

// ── helpers ──────────────────────────────────────────────────────────────────
function labelOfItem(item) {
  if (typeof item === 'string') return item;
  if (!item) return '';
  return item.text || item.label || item.name || item.description || item.hook || '';
}

export default {
  ChapterBand, ChapterHeadline, StatStrip, KeyValRow, TwoCol, ThreeCol,
  BulletList, FieldRow, InlineMeta, GoldRule, HairRule, Tag,
};

/** The little ruler the site sets beside a reading: a line with five marks, and thick as far as the reading goes. */
export function Ruler({ value = 0, max = 100, width = 62 }) {
  const share = Math.max(0, Math.min(1, (Number(value) || 0) / max));
  return (
    <Svg width={width} height={9} viewBox={`0 0 ${width} 9`}>
      <SvgLine x1={0} y1={6.6} x2={width} y2={6.6} strokeWidth={0.6} stroke={palette.muted} />
      {[0, 0.25, 0.5, 0.75, 1].map((k) => <SvgLine key={k} x1={0.3 + k * (width - 0.6)} y1={2.6} x2={0.3 + k * (width - 0.6)} y2={6.6} strokeWidth={0.6} stroke={palette.muted} />)}
      <SvgRect x={0} y={5.6} width={share * width} height={2} fill={palette.ink} />
    </Svg>
  );
}

/** A register's column heads: small brown capitals over a ruled line. @param {{ cells: Array<[string, any]> }} props each head and its column's own style */
export function RegisterHead({ cells }) {
  return (
    <View style={{ flexDirection: 'row', borderBottom: `0.75pt solid ${palette.muted}`, paddingBottom: 2, marginTop: 4 }}>
      {cells.map(([name, style]) => <Text key={name} style={{ ...type.label, color: palette.muted, ...style }}>{name}</Text>)}
    </View>
  );
}

/** A value of several words takes the room beside its label and wraps there; a word or two leaves the room to the label. */
const isLong = (value) => String(value ?? '').length > 18;

/** One-word facts in columns across the whole page, read down each, as the site sets them: the label at the left, its word at the right.
 *  In two columns every word begins at one edge, whether a ruler stands behind it or not. */
export function FactColumns({ rows, columns = 3 }) {
  const list = rows.filter((r) => r && r.value); const per = Math.ceil(list.length / columns);
  return (
    <View style={{ flexDirection: 'row', marginBottom: 8 }}>
      {Array.from({ length: columns }, (_, c) => (
        <View key={c} style={{ flex: 1, marginRight: c < columns - 1 ? 18 : 0 }}>
          {list.slice(c * per, (c + 1) * per).map((r) => (
            <View key={r.label} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: columns > 2 ? 4 : 2.6, borderBottom: `0.5pt solid ${palette.border}` }}>
              <Text style={{ ...type.label, letterSpacing: 0.5, ...(isLong(r.value) ? {} : { flex: 1 }), paddingTop: 1.97, paddingRight: 6 }}>{`${r.label}:`}</Text>
              {columns > 2 ? <Text style={{ ...type.body, color: palette.ink, ...(isLong(r.value) ? { flex: 1, textAlign: 'right' } : {}) }}>{val(r.value)}</Text> : <><Text style={{ ...type.body, color: palette.ink, fontWeight: 700, width: r.of != null ? 58 : 110 }}>{val(r.value)}</Text>{r.of != null ? <View style={{ marginTop: 3 }}><Ruler value={r.of} width={52} /></View> : null}</>}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

/** A name and the star of a maker's own content behind it: the star in the red of every mark, wherever a list prints it. @param {string} words */
export function starred(words) {
  const own = typeof words === 'string' ? /^(.*\S)\s+\*$/s.exec(words) : null;
  return own ? <>{own[1]}<Text style={{ fontWeight: 700, color: palette.gold }}>{' *'}</Text></> : words;
}

/** Words in columns, read down each: a list of goods or grounds, as the page sets it. */
export function WordColumns({ items, columns = 3, style = undefined }) {
  const per = Math.ceil(items.length / columns);
  return (
    <View style={{ flexDirection: 'row', ...style }}>
      {Array.from({ length: columns }, (_, c) => (
        <View key={c} style={{ flex: 1, paddingRight: c < columns - 1 ? 12 : 0 }}>
          {items.slice(c * per, (c + 1) * per).map((w, i) => <Text key={i} style={{ ...type.body, lineHeight: 1.4 }}>{starred(w)}</Text>)}
        </View>
      ))}
    </View>
  );
}

/** A group and its name: the red name in a column of its own at the left, what belongs to it beside it, a hairline between two.
 *  `labelTop` sets the name on the line of the first word beside it; smaller words ask for less. */
export function LabelBlock({ label, first = false, children, labelWidth = 118, labelTop = 2, wrap = false }) {
  return (
    <View wrap={wrap} style={{ flexDirection: 'row', paddingVertical: 4.6, borderTop: first ? 'none' : `0.5pt solid ${palette.border}` }}>
      <Text style={{ ...type.label, width: labelWidth, paddingRight: 12, paddingTop: labelTop, letterSpacing: 0.6 }}>{label}</Text>
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}
