/**
 * IdentityDailyLife — chapter 15 ("Identity & Daily Life" in `SettlementPDF.jsx`'s contents; this header said 02
 * until DAILY-4's merge of U4c). In the page's order (rows 1566 and 1568; no quarters before the plat, X-47):
 *   1. One line of facts: food security, trade route, the active crisis where there is one.
 *   2. Daily life: the page's own lines, then the narrated passages where there are any.
 *   3. Culture.
 *
 * Editable fields:
 *   - daily.<time>
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx'; import { GroupHead } from '../primitives/Heading.jsx';
import { statusCase, tokenCase } from '../../domain/display/labelCase.js';
import { ChapterBand, HairRule } from '../primitives/Dense.jsx';
import { EditableProse } from '../primitives/Editable.jsx';
import { type, palette, space, pt } from '../theme.js';
import { humanize, noLig } from '../lib/format.js';
import { StateProse } from '../primitives/StateProse.jsx';
import { foodwaysLineOf } from '../../domain/foodways.js';
import { factsOf } from '../../domain/facts/factsOf.js';
import { architecturalDetailRefused, resolveCultureProfileKey } from '../../data/cultureProfiles.js';
import { foodWordPrinted } from '../../domain/display/townText.js'; import { foodWordShown } from '../../domain/display/foodWordShown.js';
import { cultureOnPage } from '../lib/cultureOnPage.js'; import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { cultureScopeLine } from '../../domain/summary/settlementQuickGuide.js';
import { deriveDailyLifeSlot, DAILY_LIFE_EMPTY_SLOT_TEXT, DAILY_LIFE_PAGE_SLOTS } from '../../domain/dailyLife.js';

export function IdentityDailyLife({ settlement, chapter = null, narrativeMode, vm, stateProse }) {
  const id = vm.identity;
  const d = vm.daily;
  const a = id.anchor || {};
  const culture = id.culturalIdentity;
  const accent = narrativeMode ? palette.ai : palette.gold;
  const foodWord = foodWordShown(settlement); // the food word's one home (SURFACES-2 item 1)
  // EXPORTS-B24 · B2: the culture block's one reader (the scope line through the tab's reader; the six raw rows and the
  // generated notes in a town or larger only, each held to its declarations; the user's own notes always).
  const cultureBlock = cultureOnPage(settlement, a.culturalNotes);
  const scopeLine = cultureScopeLine(settlement); // the Overview's identity line (ruling (i)), never the profile's raw scope
  const dailyLines = dailyLifeLinesOf(settlement); // the Daily Life tab's own lines (DAILY-3 U4c, the chair's E59)

  // The page's line of facts (row 1568): the food word, the road, and the crisis where there is one.
  const facts = [
    foodWord ? `Food security: ${statusCase(foodWordPrinted(foodWord.label))}` : null,
    id.tradeAccess ? `Trade route: ${tokenCase(humanize(id.tradeAccess))}` : null,
    a.activeStress?.length > 0 ? `${a.activeStress.length > 1 ? 'Active crises' : 'Active crisis'}: ${orderByName(a.activeStress.map((s) => { const said = crisisNamePrinted(String(s)); return said === String(s) ? tokenCase(humanize(said)) : said; }), (w) => w).join(', ')}` : null,
  ].filter(Boolean).join(' · ');

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Daily life"
        accent={accent}
      />

      {facts ? <Text style={{ ...type.body, marginBottom: space.sm }}>{facts}</Text> : null}

      {/* ── The mounted state prose (the screen's ProseBlock positions) ──
          ⭐ THE FAITH POSITIONS RENDER HERE, AND THE REASON IS REACHABILITY (review 4).
          They were drawn from FaithWar.jsx, which returns null on a dormant `vm.liveWorld`
          and is gated by `faithChapterVisible` on `included && hasLiveWorld && faithUnlocked`
          — so on a measured 12 of 12 generated settlements the builder composed a faith
          position and NOT ONE of them could reach a page. The PDF has no faith chapter
          outside that premium live-world one, and DS-FTH-1/2/3 are facts about what the town
          IS, so chapter 15 is where they belong. The premium seam is untouched: the builder
          withholds the two deity-naming positions unless `faithUnlocked`. ── */}
      <StateProse stateProse={stateProse} tab="daily_life" />
      <StateProse stateProse={stateProse} tab="faith" />

      {/* ⛔ NO COHERENCE BOX ON THE READER'S PAGE (STYLE-RULINGS-2 B4, 2026-11-09): "GENERATION
          COHERENCE · 17/17 checks passed · 8/8 formal judgments supported" is the engine's self-check,
          and an internal check prints only on the DM's "why" layer, the record's history page
          (components/settlement/VersionsTab.jsx :: GenerationReceipt; the chair's ruling of
          2026-11-08 for the battery judgment, widened here to the whole box). The view model keeps
          `identity.generationCoherence` and the record keeps the receipt (display only).
          tests/pdf/recordBatteryReceiptOnly.test.jsx */}

      {/* ⛔ NO QUARTERS BLOCK BEFORE THE PLAT (X-47, the owner, 2026-11-03: "No districts or
          taverns until we get the PLAT working"). The view model keeps `id.quarters` for the
          plat to read; no text surface prints a quarter's name. tests/pdf/quartersNotPrinted.test.jsx */}

      {/* ── Daily Life ───────────────────────────────────────── */}
      {(dailyLines.length > 0 || d.hasPassages) && (
        <View style={{ marginTop: space.sm }}>
          <HairRule />
          {dailyLines.map((line, i) => (
            <Text key={`dl-${i}`} style={{ ...type.prose, fontSize: pt['9.5'], marginBottom: space.xs }}>
              {line}
            </Text>
          ))}
          {d.hasPassages ? (
            d.passages.map((p, i) => (
              <View key={`p-${i}`} style={{ marginBottom: space.sm }} wrap={false}>
                <Text
                  style={{
                    ...type.label_plain,
                    color: accent,
                    fontSize: pt['9'],
                    marginBottom: 2,
                  }}
                >
                  {tokenCase(p.time)}
                </Text>
                <EditableProse
                  name={`daily.${p.time.toLowerCase()}`}
                  defaultValue={p.text || ''}
                  lines={3}
                  style={{ ...type.prose, fontSize: pt['9.5'] }}
                />
              </View>
            ))
          ) : null}
        </View>
      )}

      {/* ── Structured cultural identity ─────────────────────── */}
      {(culture || cultureBlock.notesAuthored) && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>Culture</Text>
          </GroupHead>
          {scopeLine && (
            <Text
              style={{
                ...type.body,
                color: palette.second,
                fontSize: pt['8.5'],
                fontStyle: 'italic',
                marginBottom: 3,
              }}
            >
              {scopeLine}
            </Text>
          )}
          {/* the user's own notes are theirs and stay; the generated ones are two of the rows below, word for word */}
          {cultureBlock.notesAuthored && (
            <Text style={{ ...type.body, fontSize: pt['8.5'], marginBottom: 3 }}>{noLig(cultureBlock.notes)}</Text>
          )}
          {culture && <CultureRows culture={culture} rawRows={cultureBlock.rows} foodwaysLine={foodwaysLineOf(settlement)} architectureLine={architectureLineOf(settlement, culture)} />}
        </View>
      )}
    </PageChrome>
  );
}

// ── Sub-components ─────────────────────────────────────────────

/**
 * THE DAILY LIFE TAB'S OWN LINES (DAILY-3 U4c, the chair's E59 of 2026-11-22): the page's public slots in the page's
 * order (`domain/dailyLife.js :: DAILY_LIFE_PAGE_SLOTS`, the one home the tab reads too), each from the one derivation
 * (`deriveDailyLifeSlot`), derived HERE from the record the chapter is handed and never in `lib/viewModel.js`. NO
 * audience is passed: the owner-only `commoner_resentments_dm` never prints in this document. A slot whose text is
 * empty or the empty marker prints nothing (the tab's own rule). tests/pdf/dailyLifeChapterLines.test.jsx
 * @param {any} settlement @returns {string[]}
 */
function dailyLifeLinesOf(settlement) {
  /** @type {string[]} */ const out = [];
  if (!settlement) return out;
  for (const key of DAILY_LIFE_PAGE_SLOTS) {
    const slot = deriveDailyLifeSlot(key, settlement);
    const sentence = typeof slot?.text === 'string' ? slot.text.trim() : '';
    if (sentence && sentence !== DAILY_LIFE_EMPTY_SLOT_TEXT) out.push(sentence);
  }
  return out;
}

// The foodways sentence has ONE home: the food record's line, read through the one reader
// (domain/foodways.js :: foodwaysLineOf, FOOD-4). The culture's authored line is printed only
// for a save older than that record (lane WIRING-2, FOOD R-print).

// W2-FIX-DATA-12 item 2: the Architecture row prints the materialized detail through the one reading the arrival's
// sight beat uses (data/cultureProfiles.js :: architecturalDetailRefused): held to its row's declaration against the
// whole record, a detail naming a market, a palisade or a river the town lacks prints nothing, never raw.
function architectureLineOf(settlement, culture) {
  const detail = culture.architecturalDetail;
  if (!detail) return null;
  const profileKey = resolveCultureProfileKey(culture.key || settlement?.config?.culture || 'germanic');
  return architecturalDetailRefused(detail, profileKey, () => factsOf(settlement)) ? null : detail;
}

// EXPORTS-B24 · B2: the six raw rows are the reader's (pdf/lib/cultureOnPage.js: a town or larger only, each held to its
// declarations); Foodways and Architecture already pass their own readers and print at every size.
/** The architecture's detail also stands inside a sentence elsewhere, so it takes its capital and its stop here (row 1565). */
const asSentence = (detail) => (detail ? `${detail.charAt(0).toUpperCase()}${detail.slice(1).replace(/[.\s]+$/, '')}.` : '');

function CultureRows({ culture, rawRows, foodwaysLine, architectureLine }) {
  const raw = new Map(rawRows);
  const rows = [
    ['Buildings', [raw.get('Built form'), asSentence(architectureLine)].filter(Boolean).join(' ')],
    ['Rule', raw.get('Civic pattern')],
    ['Trade', raw.get('Exchange')],
    ['Food', foodwaysLine || culture.foodways],
    ['Faith', raw.get('Sacred life')],
    ['Defence', raw.get('Defense')],
    ['Society', raw.get('Social texture')],
  ].filter(([, value]) => value);

  return (
    <View>
      {rows.map(([label, value], index) => (
        <View
          key={`culture-${label}`}
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            paddingVertical: 2,
            borderBottom: index < rows.length - 1
              ? `0.3pt solid ${palette.border}`
              : undefined,
          }}
        >
          <Text
            style={{
              ...type.label_plain,
              color: palette.muted,
              width: 78,
              fontSize: pt['7'],
              marginRight: 5,
            }}
          >
            {tokenCase(label)}
          </Text>
          <Text style={{ ...type.body, color: palette.ink, flex: 1, fontSize: pt['8.5'] }}>
            {value}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default IdentityDailyLife;
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
