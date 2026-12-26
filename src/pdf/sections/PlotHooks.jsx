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
import { PageChrome, Again, Continued } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline, RegisterHead } from '../primitives/Dense.jsx';
import { hooksHeadline } from '../lib/headlines.js';
import { Heading } from '../primitives/Heading.jsx';
import { type, palette, SIZE } from '../theme.js';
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
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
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
            <Heading level={3} line={groups[0].page.id !== source}>{`${page.label} (${list.length})`}</Heading>
            <HookGrid items={list} source={source} printed={printed} name={page.label} stood={chapter?.stood} />
          </Fragment>
        );
      })}
    </PageChrome>
  );
}

/** The two columns of the register of hooks. */
const HOOK_HEADS = [['Source', { width: 128 }], ['Hook', { flex: 1 }]];
/** A source with more hooks, or more words, than half a page holds may break over a page's foot, its row with it. */
const isLong = (card) => !!card && (card.hooks.length > 6 || card.hooks.map((h) => hookText(h.hook)).join('').length > 3000);

/** The cards of a group: one source and its hooks. */
const cardsOf = (items) => groupHooksBySource(items.map((h) => ({ source: h.sourceName, hook: h.hook })));

/**
 * HookGrid — 2-col layout for a hook source group. Each cell is one source: its
 * name once, its hooks under it (row 1559), so the reader knows whose hook it is
 * before reading it (row 1556). Pairs share a row, and a row goes to the next page whole
 * (row 1471) unless one of its sources is long.
 */
function HookGrid({ items, source, printed, name = '', stood = null }) {
  const cards = cardsOf(items);
  return (
    <View>
      <RegisterHead cells={HOOK_HEADS} />
      {cards.map((card, i) => (
        <View key={`h-${source}-${i}`} wrap={isLong(card)} style={{ borderBottom: i < cards.length - 1 ? `0.5pt solid ${palette.border}` : 'none' }}>
          <Again stood={stood} of={`hooks-${source}`} k={i}><View style={{ marginBottom: 2 }}><View style={{ marginBottom: 6 }}><Continued>{name}</Continued></View><RegisterHead cells={HOOK_HEADS} /></View></Again>
          <View style={{ flexDirection: 'row', paddingVertical: 2.2 }}>
          <Text style={{ ...type.body_em, fontSize: SIZE.register, width: 128, paddingRight: 8 }}>{card.source ? printed(card.source) : ''}</Text>
          <View style={{ flex: 1 }}>{card.hooks.map((h, k) => <Text key={k} style={type.small}>{hookText(h.hook)}</Text>)}</View>
          </View>
        </View>
      ))}
    </View>
  );
}

export default PlotHooks;
