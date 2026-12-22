/**
 * SupplyChainFlow — PDF mirror of the web SupplyChainsPanel
 * (src/components/new/SupplyChainsPanel.jsx). Renders supply chains visually:
 * grouped by category (town+), each chain a bordered box with a node flow
 * [resource] > [imports] > [institutions] > [outputs], status-colored, with
 * EXPORT tags + dashed missing-institution / import nodes.
 *
 * Glyph safety: the embedded Lora/Nunito fonts have NO arrow/dot symbols
 * (→ ↗ ↑ ● ◐ ○ ✕ all render as tofu). So status is shown by node COLOR (not
 * dots), the connector is ">", and exports are tagged with the word "EXPORT".
 * Only ASCII + "·"/"•" are used.
 *
 * Behind the pdfVisualChains flag. Pure presentational; no data derivation
 * (consumes economicState.activeChains, the same source the web panel uses).
 */
import { printedGroupingOf } from '../../data/categoryVocabulary.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { printedName } from '../../domain/display/printedNames.js';
import { View, Text } from '@react-pdf/renderer';
import { type, palette, pt } from '../theme.js';
import { SUPPLY_CHAIN_NEEDS } from '../../data/supplyChainData.js';
import { goodText } from '../../domain/region/goodsCatalog.js';
import { compareCodepoint } from '../../domain/deterministicSort.js';
import { safe } from '../lib/format.js';
import { tokenCase } from '../../domain/display/labelCase.js';
import { institutionDisplayName, nameMarkPrinted } from '../../domain/display/institutionDisplayName.js';
import { chainHousesOf, chainSourceOf } from '../../domain/display/chainHouses.js';

// chainId -> definition (for upstream import labels + fallback outputs).
const CHAIN_DEFS = {};
Object.values(SUPPLY_CHAIN_NEEDS || {}).forEach((cat) => {
  (cat.chains || []).forEach((c) => { if (c.id) CHAIN_DEFS[c.id] = c; });
});

const STATUS = {
  running:             { color: '#1c1409', bg: '#faf8f4', border: '#d8c8a8', label: 'Running' },
  operational:         { color: '#1c1409', bg: '#faf8f4', border: '#d8c8a8', label: 'Running' },
  entrepot:            { color: '#a0762a', bg: '#faf6ec', border: '#d8c090', label: 'Transit' },
  magically_sustained: { color: '#5a2a8a', bg: '#f8f0ff', border: '#c0a0e0', label: 'Magically Sustained' },
  vulnerable:          { color: '#8a5010', bg: '#fdf8ec', border: '#e0c070' }, // W2: its word is the line's cause (wordsInUse, below)
  impaired:            { color: '#8b1a1a', bg: '#fdf4f4', border: '#e8b0b0', label: 'Supply disrupted' },
  broken:              { color: '#8b1a1a', bg: '#fdf4f4', border: '#e8b0b0', label: 'Broken' },
};
// SURFACES-1 item 1: a chain the tab's card gives no state (chainStateShown.js :: NO_STATE_SHOWN) takes the tab's neutral
// colour (EconomicsTab.jsx :: FLOW_STATUS.operational's), never Vulnerable's.
const NO_STATE = { color: swatch['#6B5340'], bg: swatch['#FAF8F4'], border: swatch['#E0D0B0'] }; // the design swatch's exact values (import at the file's end)
const getStatus = (s) => (s === '' ? NO_STATE : STATUS[s] || STATUS.vulnerable);

const MISSING = { color: '#9c8068', bg: '#f8f5f0', border: '#c8b898' };
const EXPORT = { color: '#1c1409', bg: '#faf8f4', border: '#d8c8a8' };
const OUTPUT = { color: '#6b5340', bg: '#faf8f4', border: '#d8c8a8' };

function Node({ color, bg, border, dashed, italic, children }) {
  return (
    <View style={{
      backgroundColor: bg,
      borderWidth: 1,
      borderStyle: dashed ? 'dashed' : 'solid',
      borderColor: border,
      borderRadius: 2,
      paddingHorizontal: 4,
      paddingVertical: 1,
      marginRight: 2,
      marginBottom: 2,
    }}>
      <Text style={{ ...type.caption, fontSize: pt['7.5'], color, fontStyle: italic ? 'italic' : 'normal' }}>
        {children}
      </Text>
    </View>
  );
}

function Connector() {
  return <Text style={{ fontSize: pt['8'], color: palette.muted, marginRight: 2, marginBottom: 2 }}>&gt;</Text>;
}

function ChainRow({ chain, instNames, town }) { const shown = chainPrintName(chain, town); // COHERENCE-AGREE-6 (F1): the source node prints under the town's access
  const st = getStatus(chain.status);
  const def = CHAIN_DEFS[chain.chainId] || {};
  const isExportable = chain.exportable && !chain.entrepot;

  // R2-CODE-B item 1b, the chair's ruling R1 (REVIEW-R2-STAGES finding 3): the houses by the seam's house
  // label, each once (domain/display/chainHouses.js), the screen's chain card's own read — never a rank's
  // count range the roster does not hold. `present` is the same first-word read this row always made.
  // PDF-2 item 1 (BRIEF-BAR8, 2026-11-17; ruling BR10 (3), amended): handed the card (the chain the tab's card renders:
  // `SupplyChainFlow` below) and its town, as the tab's card is, so a spent ground's row lists no source house the supply
  // rule reads at work on another ground of its own (the seventeen mines).
  const insts = chainHousesOf(chain.processingInstitutions, instNames, town ? { chain, town } : null);

  const outputs = (town ? chainOutputsOnCard(chain, town) : (chain.outputs || def.outputs || [])).slice(0, 3).map((o) => { // SURFACES-1 item 2: the tab card's outputs; LEFT-PDF L2 (BRIEF-LEFT, 2026-11-17; vetoable by the owner): by the tab card's own reading (economicsCrisisMarks.js :: chainOutputsOnCard, ruling CY1), not chainOutputsShown beneath it
    return {
      label: printedName(goodNamePrinted(o)), // SPELLING 5 (E): the label prints the British word; the EXPORT match below keeps the stored one
      // TAIL-EXPORTS-PDF-2: with the town, the list is the tab's printed Exports and an output is on it by its own name
      // (exportedAsPrinted, below). The first-word read badged "Milled lumber" off "Milled flour", and the good id is a
      // family ("timber", "fuel", "clay", "leather"): it badged "Milled lumber" off "Shipbuilding timber" and "Peat fuel"
      // off "Coal". MS-1 ROUTES 2 (the fifteenth chair, 2026-12-05): the mark reads the printed list ALONE. Without a town
      // there is no printed list, so nothing is marked (the record's raw list badged by a first word, and printed a good
      // the page's Exports withhold); the one product caller (EconomicsTrade) always hands the town.
      isExport: isExportable && !!town && exportedAsPrinted(o, exportsPrintedOf(town)),
    };
  });

  const refused = chainYieldRefused(chain);

  return (
    <View
      wrap={false}
      style={{
        backgroundColor: st.bg,
        borderWidth: 1,
        borderColor: st.border,
        borderLeftWidth: 3,
        borderRadius: 3,
        padding: 4,
        marginBottom: 3,
      }}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* R2-CODE-B round 3, ruling (d) (#804): no ground the record says is absent (chainHouses.js); with the town, a
            toll renamed by its access names that access (COHERENCE-AGREE-6 F1), as the screen's card reads it (R2-CODE-B-7). */}
        {chainSourceOf(chain, shown) ? (
          <>
            <Node color={st.color} bg={st.bg} border={st.border}>
              {safe(printedName(chainSourceOf(chain, shown)))}{chain.resourceDepleted ? ' (depleted)' : ''}
            </Node>
            <Connector />
          </>
        ) : null}

        {/* R2-CODE-B-SIDE item 2: no "Import: <a chain's label>" (a category of work is not a good), as the
            screen's card (SupplyChainsPanel.jsx :: chainFlowFacts.importedUpstream). */}

        {insts.map((inst, i) => (
          <View key={`in-${i}`} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Node
              color={inst.present ? st.color : MISSING.color}
              bg={inst.present ? st.bg : MISSING.bg}
              border={inst.present ? st.border : MISSING.border}
              dashed={!inst.present}
              italic={!inst.present}
            >
              {safe(nameMarkPrinted(institutionDisplayName(inst.name)))}{inst.present ? '' : ' (missing)'}
            </Node>
            {i < insts.length - 1 ? <Connector /> : null}
          </View>
        ))}

        {outputs.length > 0 && refused ? (
          <>
            <Connector />
            {/* COHERENCE-AGREE-4 (item 3′): a chain the exporter refuses draws its table's outputs in the missing
                style, as what it yields when whole; nothing is marked exported. */}
            {outputs.map((o, i) => (
              <Node key={`o-${i}`} {...MISSING} dashed italic>
                {i === 0 ? `${NORMALLY_YIELDS}: ` : ''}{safe(o.label)}
              </Node>
            ))}
          </>
        ) : outputs.length > 0 ? (
          <>
            <Connector />
            {outputs.map((o, i) => (
              <Node key={`o-${i}`} {...(o.isExport ? EXPORT : OUTPUT)}>
                {safe(o.label)}{o.isExport ? '  EXPORT' : ''}
              </Node>
            ))}
          </>
        ) : null}
      </View>

      {/* TAIL-EXPORTS-PDF-2 (rulings E3/E17): a chain that lives on what a crisis stops takes the tabs' one leaf's mark
          (domain/display/crisisStoppedRow.js); the words are the leaf's. */}
      {((mark) => (mark ? (
        <Text style={{ ...type.caption, fontSize: pt['7.5'], color: palette.second, fontStyle: 'italic', marginTop: 2 }}>{mark}</Text>
      ) : null))(town ? markOnPage(town, 'chain', chain) : null)}

      {/* R2-CODE-B-SIDE item 1: the generator's upstream note leaves the row, as it leaves the screen's card
          (SupplyChainsPanel.jsx :: chainFlowFacts): no read the row holds makes it true. */}
    </View>
  );
}

function Swatch({ color, border, label }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10 }}>
      <View style={{ width: 7, height: 7, backgroundColor: color, borderWidth: 1, borderColor: border, borderRadius: 1.5, marginRight: 3 }} />
      <Text style={{ ...type.caption, fontSize: pt['7'], color: palette.muted }}>{label}</Text>
    </View>
  );
}

/** W2 (the owner's word, 2026-12-12; E-87 point 6 (g)): the swatch of a line's state by cause is named by the words in
 * use in this town, A to Z; a town with none of them prints no such swatch. */
function Legend({ words = [] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 4 }}>
      <Swatch color={STATUS.running.bg} border={STATUS.running.border} label="Running" />
      {words.length > 0 && <Swatch color={STATUS.vulnerable.bg} border={STATUS.vulnerable.border} label={words.join(' / ')} />}
      <Swatch color={STATUS.impaired.bg} border={STATUS.impaired.border} label="Supply disrupted / institution missing" />
      <Swatch color={EXPORT.bg} border={EXPORT.border} label="EXPORT: exported for income" />
    </View>
  );
}

function CategoryGroup({ needLabel, needKey, chains, instNames, town }) {
  const impaired = chains.filter((c) => c.status === 'impaired' || c.status === 'broken').length;
  const byWord = wordsInUse(chains, town).map((w) => ` · ${chains.filter((c) => c.status === 'vulnerable' && lineWordOf(c, town) === w).length} ${w.toLowerCase()}`).join(''); // W2: the caption counts by word, A to Z
  return (
    <View style={{ marginBottom: 5 }}>
      <View
        wrap={false}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: palette.card,
          borderWidth: 1,
          borderColor: palette.border,
          borderRadius: 3,
          paddingHorizontal: 6,
          paddingVertical: 2,
          marginBottom: 3,
        }}
      >
        {/* The need GROUP header. It carried `type.label`'s transform AND a second,
            redundant `textTransform:'uppercase'` on top of it — belt and braces around a
            word the Economics tab had already learned to speak. */}
        <Text style={{ ...type.label_plain, fontSize: pt['7.5'], color: palette.ink, flex: 1 }}>
          {tokenCase(printedName(printedGroupingOf(safe(needLabel || needKey))))}
        </Text>
        <Text style={{ ...type.caption, fontSize: pt['7'], color: palette.muted }}>
          {chains.length} chain{chains.length === 1 ? '' : 's'}
          {impaired > 0 ? ` · ${impaired} disrupted` : ''}
          {byWord}
        </Text>
      </View>
      {chains.map((c, i) => (
        <ChainRow key={c.chainId || i} chain={c} instNames={instNames} town={town} />
      ))}
    </View>
  );
}

export function SupplyChainFlow({ chains, instNames = [], tier = 'village', town = null }) {
  const list = (chains || []).filter((c) => c && c.status !== 'unexploited').map((c) => chainCardOnPage(c, town).chain); // SURFACES-1 item 1: the tab's shown state (colour, group count, order); PDF-2 items 5, 6 (BRIEF-BAR8, 2026-11-17; vetoable by the owner): the chain the tab's card renders (`chainCardUnderSiege` over `chainAsShown`), so its state, its outputs and its houses are the card's
  if (!list.length) return null;

  const isTownPlus = tier === 'town' || tier === 'city' || tier === 'metropolis';

  if (isTownPlus) {
    const groups = {};
    list.forEach((c) => {
      const key = c.needKey || 'other';
      if (!groups[key]) groups[key] = { needKey: key, needLabel: c.needLabel, chains: [] };
      groups[key].chains.push(c);
    });
    const severity = (g) =>
      g.chains.filter((c) => c.status === 'impaired' || c.status === 'broken').length * 100 +
      g.chains.filter((c) => c.status === 'vulnerable').length * 10;
    const sorted = Object.values(groups).sort(
      // Determinism: the paid PDF export is same-seed constitutional, so the name
      // tie-break must NOT use localeCompare (host ICU tables order non-ASCII labels
      // differently across machines) — codepoint order is the cross-device-stable total
      // order. [determinism-pdf-locale-collation]
      (a, b) => severity(b) - severity(a) || compareCodepoint(a.needLabel, b.needLabel),
    );
    return (
      <View>
        <Legend words={wordsInUse(list, town)} />
        {sorted.map((g) => (
          <CategoryGroup key={g.needKey} {...g} instNames={instNames} town={town} />
        ))}
      </View>
    );
  }

  return (
    <View>
      <Legend words={wordsInUse(list, town)} />
      {list.map((c, i) => (
        <ChainRow key={c.chainId || i} chain={c} instNames={instNames} town={town} />
      ))}
    </View>
  );
}

export default SupplyChainFlow;

// COHERENCE-AGREE-4 (item 3′): at the end of the file so no line-keyed register row above it moves.
import { NORMALLY_YIELDS, chainYieldRefused } from '../../domain/chainYield.js';
import { chainPrintName } from '../../domain/display/chainPrintName.js';
import { tradeListsAsPrinted, tradeMarkOf } from '../../domain/display/tradeListDisplay.js';
import { chainOutputsOnCard } from '../../domain/display/economicsCrisisMarks.js'; // LEFT-PDF L2: the tab card's outputs
import { markOnPage, chainCardOnPage } from '../lib/crisisMarksOnPage.js';
import { swatch } from '../../design/tokens.js'; // TAIL-CLOSE-SRC-1: NO_STATE's three colours, the same hex through the swatch
import { LINE_WORDS, LINE_WORD_ORDER, supplyLineWord } from '../../domain/display/supplyLineWord.js';

/** W2 (LOOK LEDGER 7): a line's word by cause, the one function's, read from the record the page is handed. */
const lineWordOf = (c, town) => supplyLineWord(c, town).word;
/**
 * The words in use for a line's state by cause among these lines, A to Z as printed (`LINE_WORD_ORDER`).
 * @param {ReadonlyArray<any>} chains the lines as the tab's card shows them @param {unknown} town the record
 * @returns {string[]}
 */
function wordsInUse(chains, town) {
  const used = new Set(chains.filter((c) => c.status === 'vulnerable').map((c) => lineWordOf(c, town)));
  return LINE_WORD_ORDER.map((k) => LINE_WORDS[k]).filter((w) => used.has(w));
}

/** The tab's printed Exports of a record, read once a record. @type {WeakMap<object, ReadonlyArray<string>>} */
const PRINTED_EXPORTS = new WeakMap();

/**
 * TAIL-EXPORTS-PDF-2 (ruling E1): the goods the tab's Exports print (tradeListDisplay.js :: tradeListsAsPrinted), none
 * where a siege stops trade.
 * @param {object} town
 * @returns {ReadonlyArray<string>}
 */
function exportsPrintedOf(town) {
  let list = PRINTED_EXPORTS.get(town);
  if (!list) {
    const lists = tradeListsAsPrinted(/** @type {Parameters<typeof tradeListsAsPrinted>[0]} */ (town));
    list = lists.tradeStopped ? [] : lists.exports;
    PRINTED_EXPORTS.set(town, list);
  }
  return list;
}

/**
 * Is this output on the printed Exports, by its own name (the list's item without its trade mark)?
 * @param {unknown} output @param {ReadonlyArray<unknown>} printed
 * @returns {boolean}
 */
function exportedAsPrinted(output, printed) {
  const name = String(output ?? '').trim().toLowerCase();
  return !!name && (printed || []).some((ex) => tradeMarkOf(goodText(ex)).label.trim().toLowerCase() === name);
}
