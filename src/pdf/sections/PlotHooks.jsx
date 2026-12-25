/**
 * PlotHooks — chapter 11. Aggregates every hook the engine has surfaced
 * (NPC personal hooks, conflict hooks, underworld hooks, viability-crisis
 * hooks, tension hooks, relationship hooks, historical-event hooks) into a
 * single ledger grouped by source, each source's name once over its hooks.
 *
 * Editable fields:
 *   - hooks.<source>.<i>
 */
import { Fragment } from 'react';
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline } from '../primitives/Dense.jsx';
import { hooksHeadline } from '../lib/headlines.js';
import { GroupHead, HEADING_AHEAD } from '../primitives/Heading.jsx';
import { type, palette, space, pt } from '../theme.js';
import { hookText, humanize } from '../lib/format.js';
import { StateProse } from '../primitives/StateProse.jsx';
// The screen's grouping, from the same domain leaf, through the index the Tonight chapter
// reads to point here (one grouping, one numbering: pdf/lib/plotHookIndex.js).
import { plotHookPrintGroups } from '../lib/plotHookIndex.js';
import { groupHooksBySource } from '../../domain/dossier/hookGroups.js';
import { statusCase } from '../../domain/display/labelCase.js';

// THE CARDS ARE GROUPED BY THE PAGE THEIR SOURCE FACT LIVES ON, as on the screen (chair
// ruling, RULINGS-T1 Plot Hooks, 2026-10-30): domain/dossier/plotHooks.js ::
// groupPlotHooksBySourcePage, keyed on the collector's own category and source label (the
// view model carries both as `category` and `sourceName`). The old per-token labels and
// order, and the per-card category tag, are gone with the screen's.

export function PlotHooks({ settlement, chapter = null, narrativeMode, vm, stateProse }) {
  const hooks = vm.hooks?.all || [];

  // Group by source page, the hooks with text only, as the Tonight chapter numbers them.
  const groups = plotHookPrintGroups(hooks);
  // A crisis is a label, not a name: "Under siege"; every other source as the record spells it.
  const crises = new Set((vm.overview?.stress || []).map((s) => s?.label).filter(Boolean));
  const printed = (source) => (crises.has(source) ? statusCase(source) : humanize(source));

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Plot hooks"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      <ChapterHeadline tone="gold">
        {hooksHeadline(vm.hooks)}
      </ChapterHeadline>

      {/* ── The mounted state prose (the screen's ProseBlock positions) ── */}
      <StateProse stateProse={stateProse} tab="plot_hooks" />

      {hooks.length === 0 && (
        <Text style={{ ...type.body, color: palette.muted, fontStyle: 'italic' }}>
          No plot hooks recorded.
        </Text>
      )}

      {/* ── Source groups ────────────────────────────────────── */}
      {groups.map(({ page, list }) => {
        const source = page.id;
        return (
          <Fragment key={`grp-${source}`}>{/* the head stands among the page's own children, so it can move with its first row (row 1471) */}
            <GroupHead
              ahead={roomOfFirstRow(list)}
              style={{
                marginTop: space.sm,
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 3,
                paddingBottom: 2,
                borderBottom: `0.5pt solid ${palette.border}`,
              }}
            >
              <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'] }}>{`${page.label} (${list.length})`}</Text>
            </GroupHead>
            <HookGrid items={list} source={source} printed={printed} />
          </Fragment>
        );
      })}
    </PageChrome>
  );
}

/** A source with more hooks than half a page holds may break over a page's foot, its row with it. */
const isLong = (card) => !!card && card.hooks.length > 6;

/** The cards of a group: one source and its hooks. */
const cardsOf = (items) => groupHooksBySource(items.map((h) => ({ source: h.sourceName, hook: h.hook })));

/** About the height of a group's first row (56 letters a line, 12.2 points a line); a row that may break asks for a heading's room. */
function roomOfFirstRow(items) {
  const pair = cardsOf(items).slice(0, 2);
  if (pair.some(isLong)) return HEADING_AHEAD;
  const heights = pair.map((card) => 20 + card.hooks.reduce((sum, h) => sum + Math.ceil(hookText(h.hook).length / 56) * 12.2, 0));
  return Math.max(HEADING_AHEAD, ...heights);
}

/**
 * HookGrid — 2-col layout for a hook source group. Each cell is one source: its
 * name once, its hooks under it (row 1559), so the reader knows whose hook it is
 * before reading it (row 1556). Pairs share a row, and a row goes to the next page whole
 * (row 1471) unless one of its sources is long.
 */
function HookGrid({ items, source, printed }) {
  const cards = cardsOf(items);
  const rows = [];
  for (let i = 0; i < cards.length; i += 2) {
    rows.push([cards[i], cards[i + 1] || null]);
  }
  return (
    <View>
      {rows.map((pair, ri) => (
        <View key={`hr-${source}-${ri}`} style={{ flexDirection: 'row', marginBottom: 3, borderBottom: `0.3pt solid ${palette.border}` }} wrap={pair.some(isLong)}>
          <View style={{ flex: 1, marginRight: 5 }}>
            <HookCard card={pair[0]} printed={printed} wrap={pair.some(isLong)} />
          </View>
          <View style={{ flex: 1 }}>
            {pair[1] && <HookCard card={pair[1]} printed={printed} wrap={pair.some(isLong)} />}
          </View>
        </View>
      ))}
    </View>
  );
}

/** One source and its hooks. @param {{ card: { source: string, hooks: Array<{ hook: unknown }> }, printed: (source: string) => string, wrap: boolean }} props */
function HookCard({ card, printed, wrap }) {
  return (
    <View style={{ paddingVertical: 3 }} wrap={wrap}>
      {card.source ? (
        <Text style={{ ...type.body_em, fontSize: pt['9'], color: palette.ink }}>{printed(card.source)}</Text>
      ) : null}
      {card.hooks.map((h, i) => (
        <Text key={i} style={{ ...type.body, fontSize: pt['9'], color: palette.ink, lineHeight: 1.35 }}>{hookText(h.hook)}</Text>
      ))}
    </View>
  );
}

export default PlotHooks;
