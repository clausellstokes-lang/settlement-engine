/**
 * EconomicsTrade: the Economics chapter, in the words and the form of the settlement's page
 * (src/components/new/tabs/EconomicsTab.jsx).
 *
 *   - prosperity (the breadth of the income under it) and the trade route
 *   - Income sources
 *   - Trade profile: exports, imports, what is produced locally, what is needed and not brought in
 *   - Food security: the page's account, its lines adding up, and its sentence
 *   - Supply chains, then the custom ones
 *   - Shadow economy, active economic issues with their fixes
 *   (resource exploitation prints in Resources since 2026-10-30)
 *
 * Each paragraph of the settlement's own stands under the heading it speaks of (row 1469).
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline, StatStrip, RegisterHead, SafeText, WordColumns, starred } from '../primitives/Dense.jsx';
import { economicsHeadline, economicsTone } from '../lib/headlines.js';
import { type, palette, space, pt } from '../theme.js';
import { cap, num, smart, label, safe, humanize } from '../lib/format.js';
import { flag } from '../../lib/flags.js';
import {
  tradeLabelOwnership,
} from '../../domain/content/customTradeLabelOwnership.js';
import { statusCase, tokenCase } from '../../domain/display/labelCase.js';
import { institutionDisplayName, nameMarkPrinted } from '../../domain/display/institutionDisplayName.js'; // §934.22 item 1(b): the PROC row
import { chainHousesOf } from '../../domain/display/chainHouses.js'; // R2-CODE-B item 1b (ruling R1): the PROC row's houses
import { ChapterPart, EntryBlock, SupplyChainFlow } from './SupplyChainFlow.jsx';
import { CUSTOM_MARK, Fixes, KeyLine } from './Register.jsx';
import { StateProse, statePositions } from '../primitives/StateProse.jsx';
import { tradePillWord } from '../../domain/display/tradePillWord.js';
import { printedName } from '../../domain/display/printedNames.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js'; // SPELLING 5 (E): a good's printed name, at the print site
import { foodAccountOf, FOOD_UNIT } from '../../domain/display/foodAccountShown.js'; // row 1515: the page's account of food
import { importsEmptyLineShown, ONLY_FOOD_IMPORTED, revenuesOffTheLists, tradeListsAsPrinted } from '../../domain/display/tradeListDisplay.js'; // CENSUS-3c R-P 2: the revenues that left the trade lists; W2-C-LEAVES-7 item 8: the tab's trade lists
import { NORMALLY_YIELDS } from '../../domain/chainYield.js'; import { chainLineShown, yieldLabelOf } from '../../domain/display/supplyShown.js';
import { prosperityInCrisisLed } from '../../domain/display/prosperityInCrisis.js'; // COHERENCE-UPKEEP-6 (ruling D(iii)): the sentence led by the word it explains
import { shadowCaptureShown } from '../../domain/display/shadowEconomyShown.js'; // TAIL-EXPORTS-PDF batch 1 (ruling E1): the tab's floor
import { neededNamesOf } from '../../domain/display/criticalImportsShown.js'; // row 1514: the names of the page's line
import { ordinaryTimesOnPage } from '../lib/crisisMarksOnPage.js';
import { incomeDescShown, chainOutputsOnCard, exportsEmptyLineShown, NO_EXPORTS_LINE } from '../../domain/display/economicsCrisisMarks.js'; // LEFT-PDF L1: the tab's income row
import { ordinaryIncomeLineOf } from '../../domain/display/incomeOrdinaryLines.js'; // PDF-2b item 4: the trade's ordinary line, the tab's reading
import { incomeDisplayName } from '../../domain/display/incomeDisplayName.js'; // CULTURE-TRUE 127 (C2): an income row prints its label, the key stays
import { chainPrintName } from '../../domain/display/chainPrintName.js'; // PDF-CURE MS-1 ROUTES: the slice's own chain filter
import { churchLineShown } from '../../domain/display/churchLinesElsewhere.js';
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page

/** The positions each part of the chapter carries; any other prints at the chapter's end under its own heading. */
const MOUNTS = Object.freeze({
  opening: ['economics.prosperityHeader'],
  income: ['economics.commercialProfile'],
  exports: ['economics.exportPosture'],
  food: ['economics.foodSecurity'],
  chains: ['economics.upstreamSupply', 'economics.craftReason'],
  shadow: ['economics.shadowEconomy'],
});
const PLACED = Object.values(MOUNTS).flat();

/** The words of an empty list of goods (row 1520): the page's line where a crisis or the food account says more. */
const exportsEmptyLine = (settlement) => { const line = exportsEmptyLineShown(settlement); return line === NO_EXPORTS_LINE ? 'No exports recorded.' : line; };
const importsEmptyLine = (fb) => (importsEmptyLineShown(fb) === ONLY_FOOD_IMPORTED ? ONLY_FOOD_IMPORTED : 'No imports recorded.');

function renderedTradeLabel(economy, direction, item) {
  // §934.22 item 2 — A PRINT GOES THROUGH THE SEAM, A MATCH NEVER DOES. The ownership read
  // below stays on the RAW `item`, because `tradeLabelOwnership` matches custom endpoints
  // against the persisted string; only the words a reader sees are resolved. Resolving here
  // rather than at each `itemRender` call site is what keeps that split in ONE place, and it
  // is the shape tests/lint/resourceLabelSeam.census.test.js's owed row named.
  const ownership = tradeLabelOwnership(economy, direction, item);
  const word = tradePillWord(item, direction); // SURFACES-3 item 2 (r3): the tab's word (an export as the list spells it)
  const shown = label(ownership.customOnly ? word : goodNamePrinted(word)); // row 1518: the good's printed name; a maker's own word stands
  if (ownership.customOnly) {
    const members = ownership.members.length
      ? ` (Includes ${ownership.members.join(', ')})`
      : '';
    return `${shown}${members}  *`;
  }
  if (ownership.mixed) {
    const customPart = ownership.members.length
      ? `Includes ${ownership.members.join(', ')}`
      : 'also a custom good';
    return `${shown} (${customPart} *)`;
  }
  return shown;
}

export function EconomicsTrade({ settlement, chapter = null, narrativeMode, vm, stateProse }) {
  const e = vm.economics;
  // PDF-CURE MS-1 ROUTES: the record's chains in the order the slice keeps them (a chain printed by its name), so a row's
  // outputs are its card's, never the raw record's. ROUTES 3 (the security reader's amend): by the CARD's own reader
  // (economicsCrisisMarks.js :: chainOutputsOnCard, ruling CY1: a refused yield names no service the page keeps on offer),
  // not the reading beneath it; and the row's yield word reads the same chain (printedChains[i], not the record's i-th)
  const printedChains = chainsOnPage(settlement).filter((c) => chainPrintName(c, settlement).label);
  /** @param {number} i */
  const outsShown = (i) => (printedChains[i] ? chainOutputsOnCard(printedChains[i], settlement, { audience: 'owner' }) : []);
  /** THE ORDER IS THE PAGE'S, A TO Z BY THE WORD PRINTED (LISTS 167); the view's own lists do not move: the cover names their first. @param {readonly unknown[]} list */
  const byWord = (list) => orderByName(list, (x) => String(label(x) || ''));

  const eco = settlement?.economicState || {};
  const trade = tradeListsAsPrinted(settlement, { audience: 'owner' }); // W2-C-LEAVES-7 item 8: the tab's lists, one reader (a siege that stops trade: no Imports)
  const tooFew = importsTooFew(settlement, trade.imports);
  const listed = trade.exports.length > 0 || trade.imports.length > 0 || trade.local.length > 0 || neededNamesOf(trade.needed).length > 0;
  const terrainCriticals = terrainCriticalsShown(settlement, trade);
  const { fb, food } = foodAccountOf(settlement, settlement?.economicState);
  const captured = shadowCaptureShown(settlement?.economicState?.safetyProfile);
  const said = { stateProse, tab: 'economics' };
  const unplaced = statePositions(stateProse, 'economics').map(([mount]) => mount).filter((mount) => !PLACED.includes(mount));
  const activeCustom = (e.customChains || []).filter((c) => c.activationState === 'active').length;
  const idleCustom = (e.customChains || []).length - activeCustom;

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Economics"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      <ChapterHeadline tone={economicsTone(e)}>
        {economicsHeadline(e)}
      </ChapterHeadline>

      <StateProse {...said} mounts={MOUNTS.opening} />

      <StatStrip
        stats={[
          { label: 'Prosperity', value: cap(e.prosperity) || '–', sublabel: cap(e.economicComplexity) || null, flex: 1 },
          { label: 'Trade route', value: tokenCase(humanize(e.tradeAccess)) || '–', flex: 1 },
        ]}
      />
      {/* The Prosperity tile's label, where a crisis in force lowered it, says what the place is in
          ordinary years (the chair's ruling 1(a), REVIEW-UPKEEP-2): the vm's one sentence. */}
      {e.prosperityInCrisis && (
        <Text style={{ ...type.italic, color: palette.second, fontSize: pt['9'], marginBottom: space.sm }}>{prosperityInCrisisLed(e.prosperityInCrisis)}</Text>
      )}
      {e.outputInWords && <Text style={{ ...type.italic, color: palette.second, fontSize: pt['9'], marginBottom: space.sm }}>{e.outputInWords}</Text>/* PAGE-1 OUTPUT (F3b): the Output tile's figure left; the words from the tab's one reader */}

      {/* TAIL-EXPORTS-PDF-2 (rulings E3/E17): under a crisis an income share or a chain that lives on what it stops is
          marked by the tabs' one leaf (domain/display/crisisStoppedRow.js), and the chapter says so once. */}
      {((line) => (line ? (
        <Text style={{ ...type.italic, color: palette.second, fontSize: pt['8.5'], marginBottom: space.xs }}>{line}</Text>
      ) : null))(ordinaryTimesOnPage(settlement, [
        ...(e.incomeSources || []).map((src) => /** @type {const} */ (['income', src])),
        ...(flag('pdfVisualChains') ? chainsOnPage(settlement).filter((c) => c && c.status !== 'unexploited') : []).map((c) => /** @type {const} */ (['chain', c])),
      ]))}

      {/* ── Income sources ─────────────────────────────────────── */}
      <ChapterPart title="Income sources" {...said} mounts={MOUNTS.income}>
        {e.incomeSources?.length > 0 && <RegisterHead cells={[['Source', { width: 146 }], ['What it comes from', { flex: 1 }], ['Share', { width: 40, textAlign: 'right' }]]} />}
        {e.incomeSources?.length > 0 && e.incomeSources.map((s, i) => {
          const desc = incomeDescShown(settlement, s, ordinaryIncomeLineOf);
          return (
            <View key={`inc-${i}`} wrap={false} style={{ flexDirection: 'row', paddingVertical: 1.5, borderTop: i ? `0.5pt solid ${palette.border}` : 'none' }}>
              <Text style={{ ...type.body_em, width: 146, paddingRight: 8 }}>{safe(cap(churchLineShown(incomeDisplayName(s), settlement) || s.name || 'Source'))}</Text>
              <Text style={{ ...type.small, flex: 1, paddingTop: 1.4 }}>{desc || ''}</Text>
              <Text style={{ ...type.body, width: 40, textAlign: 'right' }}>{`${num(s.percentage || 0)}%`}</Text>
            </View>
          );
        })}
      </ChapterPart>

      {/* CENSUS-3c (R-P 2): the revenues that left the trade lists, where the record holds the
          fact behind them — printed unmeasured, because the record holds no share for them. */}
      {(() => {
        const off = revenuesOffTheLists(settlement);
        return off.length > 0 ? (
          <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], marginBottom: space.sm }}>
            {safe(`Also earned, with no share recorded: ${off.map((r) => `${r.text}, ${r.desc}`).join(' ')}`)}
          </Text>
        ) : null;
      })()}

      {/* ── Trade profile ─────────────────────────────────────── */}
      {listed ? (
        <ChapterPart title="Trade profile" ahead={64 + 14 * Math.max(trade.exports.length, trade.tradeStopped ? 0 : trade.imports.length)}>{/* the two lists stand whole: the head asks for as much as they take */}
          <View wrap={false} style={{ flexDirection: 'row' }}>
            <View style={{ flex: 1, paddingRight: 18 }}>
              <GoodsList title="Exports" items={trade.exports} empty={exportsEmptyLine(settlement)} word={(item) => `${renderedTradeLabel(e, 'exports', item)}${exportTail(settlement, item)}`} mark={(item) => (isTransit(item) ? '†' : '')} custom={(item) => isMakersGood(e, 'exports', item)} />
            </View>
            <View style={{ flex: 1 }}>
              {trade.tradeStopped ? null : <GoodsList title="Imports" items={trade.imports} empty={importsEmptyLine(fb)} word={(item) => `${renderedTradeLabel(e, 'imports', item)}${tooFew.includes(item) ? TOO_FEW_TAIL : ''}`} mark={(item) => (isTerrainCritical(item, terrainCriticals) ? '§' : isNecessity(item, eco) ? '‡' : '')} custom={(item) => isMakersGood(e, 'imports', item)} />}
            </View>
          </View>
          <View style={{ marginTop: 5 }}><StateProse {...said} mounts={MOUNTS.exports} /></View>
          <View wrap={false} style={{ borderTop: `0.5pt solid ${palette.border}`, paddingTop: 6, marginTop: 2 }}>
            <Text style={{ ...type.label, marginBottom: 2 }}>Produced locally</Text>
            {trade.local.length > 0 ? <WordColumns items={orderByName(trade.local, (item) => cap(label(printedName(goodNamePrinted(item))))).map((item) => cap(label(printedName(goodNamePrinted(item)))))} />
              : <SafeText style={{ ...type.small, fontStyle: 'italic' }}>None recorded</SafeText>}
          </View>
          <NeededLine needed={trade.needed} />
        </ChapterPart>
      ) : (
        <ChapterPart title="Exports" {...said} mounts={MOUNTS.exports} />
      )}

      {/* §14 Phase 3b: cross-settlement trade with the neighbour */}
      {e.tradeLinks?.length > 0 && (
        <ChapterPart title="Trade with neighbours">
          {orderByName(Object.entries(
            e.tradeLinks.filter((l) => magicalGoodOfferedHere(l.good, settlement, { audience: 'owner' }) || l.direction === 'import').reduce((acc, l) => {
              const b = acc[l.partner] = acc[l.partner] || { imports: [], exports: [] };
              (l.direction === 'import' ? b.imports : b.exports).push(l.good);
              return acc;
            }, {}),
          ), ([partner]) => partner).map(([partner, g], i) => (
            <View key={`tl-${i}`} wrap={false} style={{ flexDirection: 'row', paddingVertical: 2.4, borderTop: i ? `0.5pt solid ${palette.border}` : 'none' }}>
              <Text style={{ ...type.body_em, width: 146, paddingRight: 8 }}>{safe(partner)}</Text>
              <Text style={{ ...type.body, flex: 1 }}>
                {[g.imports.length > 0 && `Buys from it: ${byWord(g.imports).map(label).join(', ')}.`, g.exports.length > 0 && `Sells to it: ${byWord(g.exports).map(label).join(', ')}.`].filter(Boolean).join(' ')}
              </Text>
            </View>
          ))}
        </ChapterPart>
      )}

      {/* ── Food security (row 1515: the page's account and its sentence) ── */}
      <ChapterPart title="Food security" {...said} mounts={MOUNTS.food} ahead={ACCOUNT_ROOM}>
        {hasFoodData(e.foodBalance) && food && <FoodAccount fb={fb} food={food} view={e.foodBalance} />}
      </ChapterPart>

      {/* ── Supply chains ─────────────────────────────────────── */}
      <ChapterPart title={e.chains?.length > 0 ? `Supply chains (${e.chains.length})` : 'Supply chains'} {...said} mounts={MOUNTS.chains} ahead={e.chains?.length > 0 ? CHAINS_ROOM : undefined}>
        {e.chains?.length > 0 && (flag('pdfVisualChains') ? (
          <SupplyChainFlow
            chains={chainsOnPage(settlement)}
            instNames={(settlement?.institutions || []).map((inst) => inst.name || '')}
            tier={settlement?.tier} town={settlement} stood={chapter?.stood}
          />
        ) : orderByName(e.chains.map((c, i) => ({ c, i })), ({ c }) => c.name).map(({ c, i }) => (
          <EntryBlock key={`ch-${i}`} name={c.name} facts={[cap(c.status)]}>
            <SafeText style={type.small}>{[
              c.processingInstitutions?.length ? { label: 'PROC', value: byWord(chainHousesOf(c.processingInstitutions, []).map((h) => label(h.name)).filter(Boolean)).join(', ') } : null,
              // PDF-CURE MS-1 ROUTES (ruling (A)): the killswitch rows print the card's outputs (economicsCrisisMarks.js :: chainOutputsOnCard);
              // a chain whose card prints none keeps its row with no OUT cell
              outsShown(i).length ? { label: yieldLabelOf(chainLineShown(settlement, printedChains[i])) === NORMALLY_YIELDS ? NORMALLY_YIELDS.toUpperCase() : 'OUT', value: byWord(outsShown(i).map((o) => label(printedName(goodNamePrinted(o)))).filter(Boolean)).join(', ') } : null,
              c.dependency ? { label: 'DEP', value: depText(c.dependency) } : null,
              c.incomeContribution != null ? { label: 'INC', value: smart(c.incomeContribution) } : null,
            ].filter((m) => m && m.value).map((m) => `${m.label} ${m.value}`).join('  ·  ')}</SafeText>
            {c.description ? <SafeText style={type.body}>{c.description}</SafeText> : null}
            {/* UX consolidation 2026-10-30 (RULINGS-CROSS X-2): a chain's hooks print in the Plot Hooks chapter, not under its entry. */}
          </EntryBlock>
        )))}
      </ChapterPart>

      {/* ── Custom supply chains (§14: user-confirmed in the Compendium) ─── */}
      {e.customChains?.length > 0 && (
        <ChapterPart title={`Custom supply chains (${[activeCustom > 0 && `${activeCustom} active`, idleCustom > 0 && `${idleCustom} unavailable`].filter(Boolean).join(' · ')})`}>
          {orderByName(e.customChains, (c) => c.name).map((c, i) => {
            // R2-CODE-B item 1b (ruling R1): the houses by the seam's house label, each once (chainHouses.js).
            const steps = [c.resource, ...chainHousesOf(c.processingInstitutions, []).map((h) => h.name), ...(c.outputs || [])]
              .filter(Boolean)
              .map((n) => label(nameMarkPrinted(institutionDisplayName(n)) || n) || String(n))
              .join(' » ');
            // Row 1524: one plain state, and every reason.
            const state = c.activationState === 'unverified' ? 'Not checked' : statusCase(String(c.activationLabel || ''));
            const why = c.activationReasons?.length > 0 ? c.activationReasons.join(' ') : c.activationSummary;
            return (
              <EntryBlock key={`cc-${i}`} name={`${c.name} *`} facts={[state]}>
                {steps ? <SafeText style={type.body}>{steps}</SafeText> : null}
                {why ? <SafeText style={type.small}>{why}</SafeText> : null}
              </EntryBlock>
            );
          })}
          <KeyLine marks={[CUSTOM_MARK]} />
        </ChapterPart>
      )}

      {/* Resource exploitation prints once, in Resources (RULINGS-T2 T2-7, T2-9 PDF parity). */}

      {/* ── Shadow economy ─────────────────────────────────────── */}
      {/* TAIL-EXPORTS-PDF batch 1 (ruling E1): the capture line prints where the tab's Shadow Economy block does, at the
          tab's floor (shadowCaptureShown), with the tab's figure. The kinds of crime stand in Defence (row 1525). */}
      <ChapterPart title="Shadow economy" {...said} mounts={MOUNTS.shadow}>
        {captured != null && (
          <Text style={type.body}><Text style={{ fontWeight: 700, color: palette.ink }}>{smart(captured)}%</Text> of trade unrecorded</Text>
        )}
      </ChapterPart>

      {/* ── Economic issues + suggested fixes ─────────────────── */}
      {e.viabilityIssues?.length > 0 && (
        <ChapterPart title="Economic issues">
          {orderByName(e.viabilityIssues, (iss) => iss.title).map((iss, i) => (
            <EntryBlock key={`iss-${i}`} name={iss.title || ''} facts={[iss.severity ? cap(label(iss.severity)) : null, iss.institution]}>
              {iss.description && <SafeText style={type.body}>{iss.description}</SafeText>}
              {iss.priorityNote && <SafeText style={{ ...type.small, fontStyle: 'italic' }}>{iss.priorityNote}</SafeText>}
              {iss.suggestedFixes?.length > 0 && <Fixes fixes={iss.suggestedFixes.map((fix) => (typeof fix === 'string' ? fix : (fix?.text || fix?.description || ''))).filter(Boolean)} />}
            </EntryBlock>
          ))}
        </ChapterPart>
      )}

      {/* Any position no part above carries, each under its own heading, so every paragraph prints once. */}
      {unplaced.length > 0 && (
        <StateProse stateProse={{ economics: Object.fromEntries(statePositions(stateProse, 'economics', unplaced)) }} tab="economics" />
      )}

      {/* Economic and order hooks print in the Plot Hooks chapter (RULINGS-CROSS X-2). */}
    </PageChrome>
  );
}

/** What the marks beside a good say, in the words of the page; the star is the maker's own (ORDER.md, ruling 5). @type {Array<[string, string]>} */
const GOODS_MARKS = [['†', 'Brought in and sold on'], ['‡', 'The settlement cannot do without it'], ['§', 'The land gives too little of it']];
/** Whether a line of the trade lists carries the star: a good the maker wrote, alone or among others. */
const isMakersGood = (economy, direction, item) => { const own = tradeLabelOwnership(economy, direction, item); return Boolean(own.customOnly || own.mixed); };

/** One list of goods, A to Z by the word printed, under its name; an empty one says so in words. */
function GoodsList({ title, items, empty, word, mark = () => '', custom = () => false }) {
  // only a mark that stands on a line of this list is explained under it
  const marks = [...(items.some(custom) ? [CUSTOM_MARK] : []), ...GOODS_MARKS.filter(([sign]) => items.some((item) => mark(item) === sign))];
  return (
    <View>
      {/* `fixed` in its own column: where the list goes over, its name goes with it (row 1471). It carries no
          lineHeight, as every fixed text (PageChrome.jsx says why). */}
      <Text fixed style={{ ...type.label, marginBottom: 2 }}>{title}</Text>
      {items.length > 0
        ? orderByName(items, word).map((item, i) => <Text key={i} style={{ ...type.body, lineHeight: 1.4 }}>{starred(word(item))}{mark(item) ? <Text style={{ fontWeight: 700, color: palette.gold }}>{` ${mark(item)}`}</Text> : null}</Text>)
        : <SafeText style={{ ...type.caption, fontStyle: 'italic' }}>{empty}</SafeText>}
      <KeyLine marks={marks} />
    </View>
  );
}

/** What the settlement needs and nothing brings in: the page's one line, and none where nothing is lacking (row 1514). */
function NeededLine({ needed }) {
  const names = neededNamesOf(needed);
  if (names.length === 0) return null;
  return <SafeText style={{ ...type.body, fontSize: pt['9.5'], marginTop: 3 }}>{`Needed, and not brought in: ${names.join(', ')}.`}</SafeText>;
}

/** The page's food account: its unit once, its rows, its sentence; then the land and the crisis in words. */
/** About the height of the account of food, which stands in one piece. */
const ACCOUNT_ROOM = 130;
/** The chains' own sentences, the first need's name and its first chain: less room, and the head goes to the next sheet with them. */
const CHAINS_ROOM = 120;

function FoodAccount({ fb, food, view }) {
  // Both figures missing means the engine did not compute them: say so rather than "Production 0 / Need 0" (§1c).
  if (!(Number(fb?.dailyProduction) > 0 || Number(fb?.dailyNeed) > 0)) {
    return <Text style={{ ...type.caption, fontStyle: 'italic' }}>Not calculated</Text>;
  }
  const land = [farmlandWords(view?.agricultureModifier), crisisYieldWords(view?.stressModifier)].filter(Boolean).join(' ');
  return (
    <View wrap={false}>
      <View style={{ width: 236 }}>
        <Text style={{ ...type.label, color: palette.muted, textAlign: 'right', paddingBottom: 2, borderBottom: `0.75pt solid ${palette.muted}` }}>{FOOD_UNIT}</Text>
        {food.rows.map((r, i) => (
          <View key={r.name} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 1.6, borderTop: r.need ? `0.75pt solid ${palette.ink}` : i ? `0.5pt solid ${palette.border}` : 'none' }}>
            <Text style={{ ...type.body, ...(r.need ? { fontWeight: 700, color: palette.ink } : {}) }}>{safe(r.name)}</Text>
            <Text style={{ ...type.body, ...(r.need ? { fontWeight: 700, color: palette.ink } : {}) }}>{r.figure}</Text>
          </View>
        ))}
      </View>
      <SafeText style={{ ...type.body, marginTop: 5 }}>{food.sentence}</SafeText>
      {land ? <SafeText style={{ ...type.body, marginTop: 2 }}>{land}</SafeText> : null}
      {view?.summary && <SafeText style={{ ...type.italic, marginTop: 2 }}>{view.summary}</SafeText>}
    </View>
  );
}

// foodBalance has data worth showing if any of production/need/deficit/surplus
// is non-zero. Empty engine output should not produce an empty section header.
function hasFoodData(fb) {
  if (!fb) return false;
  return [fb.production, fb.need, fb.deficit, fb.surplus]
    .some(n => n != null && Number(n) > 0);
}

// Chain dependency may be a string ("imports/iron") or an object
// ({ resource, type, critical }) — coerce to a presentable string.
function depText(d) {
  if (!d) return '';
  if (typeof d === 'string') return d;
  if (typeof d === 'object') {
    const parts = [];
    if (d.resource) parts.push(label(d.resource));
    else if (d.name) parts.push(label(d.name));
    else if (d.type) parts.push(label(d.type));
    if (d.scope) parts.push(`(${d.scope})`);
    if (d.critical) parts.push('critical');
    return parts.filter(Boolean).join(' ');
  }
  return String(d);
}

export default EconomicsTrade;

/**
 * The farmland multiplier in words (W7 HOOKS, the owner's style law of 2026-11-07): "Ag mod 0.4" was
 * machinery. The number stays the engine's; the page says what it means for the fields.
 * @param {number|null|undefined} mod @returns {string|null}
 */
function farmlandWords(mod) {
  if (mod == null || !Number.isFinite(mod)) return null;
  if (mod < 0.6) return 'Poor farmland: the fields yield well under the usual.';
  if (mod < 0.9) return 'Thin farmland: the fields yield a little under the usual.';
  if (mod <= 1.1) return 'Ordinary farmland.';
  if (mod <= 1.4) return 'Good farmland: the fields yield more than the usual.';
  return 'Rich farmland: the fields yield well over the usual.';
}

/**
 * The crisis multiplier on local food in words: the share of the usual production the crisis leaves.
 * @param {number|null|undefined} mod @returns {string|null}
 */
function crisisYieldWords(mod) {
  if (mod == null || !Number.isFinite(mod)) return null;
  if (mod >= 1) return 'The crisis has not cut local food production.';
  if (mod >= 0.9) return 'The crisis has cut local food production a little.';
  if (mod >= 0.6) return 'The crisis has left most of the usual local food production.';
  if (mod >= 0.4) return 'The crisis has left about half of the usual local food production.';
  if (mod >= 0.25) return 'The crisis has left about a third of the usual local food production.';
  return 'The crisis has left little of the usual local food production.';
}
import { chainsOnPage } from '../../domain/display/chainsOnPage.js'; // E5: the chains a page prints
import { magicalGoodOfferedHere } from '../../domain/display/tradeListDisplay.js';
import { exportTail, importsTooFew, TOO_FEW_TAIL } from '../../domain/display/tradeToday.js';

import { isTransit, isNecessity, isTerrainCritical, terrainCriticalsShown } from '../../domain/display/goodsMarksShown.js';
