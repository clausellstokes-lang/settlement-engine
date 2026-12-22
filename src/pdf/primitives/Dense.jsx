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
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { type, palette, space, pt } from '../theme.js';
import { EditableText, EditableProse } from './Editable.jsx';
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
export function ChapterBand({ eyebrow, chapter, title, accent, sub }) {
  const no = chapter?.no || eyebrow;
  const band = (
    <View
      style={{
        marginBottom: space.sm,
        paddingBottom: 4,
        borderBottom: `0.6pt solid ${accent || palette.gold}`,
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
      }}
      wrap={false}
    >
      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
        {chapter?.onPage && <View render={({ pageNumber }) => { chapter.onPage(pageNumber); return null; }} />}
        {no && (
          <Text style={{ ...type.label, color: accent || palette.gold, marginRight: 8, fontSize: pt['10'] }}>
            {up(no)}
          </Text>
        )}
        <Text style={{ ...type.section, color: palette.ink, fontSize: pt['16'] }}>{val(title)}</Text>
      </View>
      {sub && (
        <Text style={{ ...type.caption, color: palette.muted, fontStyle: 'italic' }}>{val(sub)}</Text>
      )}
    </View>
  );
  if (!chapter?.note) return band;
  return (
    <>
      {band}
      <View style={{ marginBottom: space.sm }}>
        <Text minPresenceAhead={24} style={{ ...type.label, color: palette.ai, fontSize: pt['10'], marginBottom: 3 }}>Narrated</Text>
        <Text style={{ ...type.prose, fontStyle: 'italic' }}>{val(proseToPlainText(chapter.note))}</Text>
      </View>
    </>
  );
}

// ── ChapterHeadline: single-line insight that sits under the ChapterBand ────
// Lets a DM scan the chapter title + headline together to decide whether to
// flip past or read deeper. `tone` is still handed by the chapters; the line is plain ink
// on the page, with no bar and no ground (row 1472).
export function ChapterHeadline({ children }) {
  if (!children) return null;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: space.sm,
      }}
      wrap={false}
    >
      <Text
        style={{
          fontFamily: 'Lora',
          fontSize: pt['9.5'],
          fontStyle: 'italic',
          color: palette.second,
          flex: 1,
          lineHeight: 1.35,
        }}
      >
        {typeof children === 'string' ? stripZwnj(children) : children}
      </Text>
    </View>
  );
}

// ── StatStrip: row of mini-stats ────────────────────────────────────────────
export function StatStrip({ stats, marginBottom = space.sm }) {
  if (!stats?.length) return null;
  return (
    <View
      style={{
        flexDirection: 'row',
        borderBottom: `0.4pt solid ${palette.border}`,
        marginBottom,
      }}
      wrap={false}
    >
      {stats.map((s, i) => (
        <View
          key={`s-${i}`}
          style={{
            flex: s.flex || 1,
            paddingRight: 8,
            paddingVertical: 5,
          }}
        >
          {/* RUNG 2: the NAME of the figure beneath it. `label_plain` drops the capitals
              and the tracking that served them; the 19 labels its four callers pass are
              written as words at the call sites. */}
          <Text style={{ ...type.label_plain, color: palette.muted, fontSize: pt['7'] }}>{up(s.label)}</Text>
          <Text
            style={{
              fontFamily: 'Lora',
              fontSize: s.large ? 13 : 11,
              fontWeight: 700,
              color: s.tone ? palette[s.tone] || palette.ink : palette.ink,
              marginTop: 1,
            }}
          >
            {s.value === 0 || s.value ? val(s.value) : '–'}
          </Text>
          {s.sublabel && (
            <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['7.5'], marginTop: 1 }}>
              {val(s.sublabel)}
            </Text>
          )}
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
            <Text style={{ color: palette.faint }}>{up(p.label)}</Text>
            <Text style={{ color: palette.ink, fontWeight: 700 }}>{val(` ${p.value}`)}</Text>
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
      <Text style={{ ...type.pill, fontSize: pt['8'], color: fg }}>{typeof children === 'string' ? oneCapital(up(children)) : children}</Text>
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
