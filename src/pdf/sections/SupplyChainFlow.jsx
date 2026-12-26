/**
 * SupplyChainFlow: the supply chains of the Economics chapter, in the form of the settlement's page
 * (src/components/new/tabs/EconomicsTab.jsx :: LedgerFlows; row 1522). Each chain prints its name, its state in
 * words, what stops it, and the lines From, Via and Outputs; a colour says nothing the word does not, so there is no key. A town and
 * larger groups them by need, A to Z by the word printed, the chains A to Z in each.
 *
 * Behind the pdfVisualChains flag. Pure presentational: every reading is the page's own card's (the state and the
 * outputs a crisis leaves, `supplyShown.js :: chainLineShown`; the houses, `chainHouses.js :: chainHousesOf`).
 */
import { printedName } from '../../domain/display/printedNames.js';
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { type, palette, pt, space } from '../theme.js';
import { Heading } from '../primitives/Heading.jsx'; import { Again, Continued } from '../primitives/PageChrome.jsx';
import { StateProse, statePositions } from '../primitives/StateProse.jsx';
import { starred } from '../primitives/Dense.jsx'; import { safe } from '../lib/format.js';
import { tokenCase } from '../../domain/display/labelCase.js';
import { institutionDisplayName, nameMarkPrinted } from '../../domain/display/institutionDisplayName.js';
import { chainHousesOf, chainSourceOf } from '../../domain/display/chainHouses.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js'; // SPELLING 5 (E): a good's printed name, at the print site
import { chainPrintName } from '../../domain/display/chainPrintName.js';
import { chainOutputsOnCard } from '../../domain/display/economicsCrisisMarks.js'; // LEFT-PDF L2: the tab card's outputs
import { chainLineShown, supplyInkOf, yieldLabelOf } from '../../domain/display/supplyShown.js';
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page
import { printedGroupingOf } from '../../data/categoryVocabulary.js'; // LISTS W2: a chain's need as printed

/**
 * A part of a chapter: its heading, the settlement's own paragraphs of the positions it speaks of (row 1469), then what
 * stands under it. Nothing where it has neither a paragraph nor a content. No wrapping View: a heading that opens one
 * does not move to the next page with its first lines.
 */
export function ChapterPart({ title, stateProse = null, tab = '', mounts = [], children = null, ahead = undefined }) {
  if (!children && statePositions(stateProse, tab, mounts).length === 0) return null;
  return (
    <>
      <Heading level={3} marginTop={space.md} marginBottom={3} ahead={ahead}>{title}</Heading>
      <StateProse stateProse={stateProse} tab={tab} mounts={mounts} />
      {children}
    </>
  );
}

/** One fact under an entry's name: its label, then its words. Nothing where there is no word. `run`: it runs on in the line of the facts before it (`after`: how many). */
export function FactLine({ label, value, run = false, after = 0 }) {
  if (!value) return null;
  if (run) return <Text><Text style={type.label_plain}>{`${after ? '   ' : ''}${label}: `}</Text>{safe(value)}</Text>;
  return (
    <Text style={{ ...type.body, fontSize: pt['9'], color: palette.second }}>
      <Text style={{ color: palette.muted }}>{`${label}: `}</Text>{safe(value)}
    </Text>
  );
}

/** An entry on the bare page: its name, the word for its supplies in that word's own ink, the facts beside it, and what stands under them; a hairline closes it, but not the `last` of a part, whose next part opens on a rule of its own. `again`: what is said again where it opens a sheet. */
export function EntryBlock({ name, state = '', facts = [], again = null, last = false, children }) {
  const beside = facts.filter(Boolean);
  return (
    <View wrap={false} style={{ paddingVertical: 2.7, borderBottom: last ? 'none' : `0.5pt solid ${palette.border}` }}>
      {again}
      <Text style={{ ...type.body, fontSize: pt['9.5'], color: palette.second }}>
        <Text style={{ ...type.body_em, fontSize: pt['9.5'] }}>{starred(safe(name))}</Text>
        {state ? <Text style={{ color: supplyInkOf(state) === 'quiet' ? palette.muted : palette.bad }}>{safe(` · ${state}`)}</Text> : null}
        {beside.length > 0 ? safe(` · ${beside.join(' · ')}`) : ''}
      </Text>
      {children}
    </View>
  );
}

/** @param {{ chain: any, word: string, mark: string | null, yieldsAs: string, instNames: string[], town: any }} props the chain as the page's card renders it, and its state's word, or the crisis's mark in its place; `yieldsAs` the label over its outputs */
function ChainRow({ chain, word, mark, yieldsAs, instNames, town, audience = 'owner', again = null, last = false }) {
  const shown = chainPrintName(chain, town); // COHERENCE-AGREE-6 (F1): the name and the source print under the town's access
  const source = chainSourceOf(chain, shown); // R2-CODE-B round 3, ruling (d) (#804): no ground the record says is absent
  // The houses by the seam's house label, each once, handed the card and its town as the page's card is (PDF-2 item 1).
  const houses = chainHousesOf(chain.processingInstitutions, instNames, town ? { chain, town } : null)
    .map((inst) => `${nameMarkPrinted(institutionDisplayName(inst.name))}${inst.present ? '' : ' (missing)'}`);
  const outputs = (town ? chainOutputsOnCard(chain, town, { audience }) : (chain.outputs || [])).slice(0, 3).map((o) => printedName(goodNamePrinted(o))); // no town, no page: the bare chain's own
  return (
    <EntryBlock name={tokenCase(printedName(goodNamePrinted(String(shown.label || chain.chainId || ''))))} state={word} again={again} last={last}>
      {mark ? <Text style={{ ...type.body, fontSize: pt['9'], fontStyle: 'italic' }}>{safe(mark)}</Text> : null}
      <FactsInOne facts={[['From', source ? `${printedName(goodNamePrinted(printedName(source)))}${chain.resourceDepleted ? ' (depleted)' : ''}` : ''], ['Via', houses.join(', ')], [yieldsAs, outputs.join(', ')]]} />
    </EntryBlock>
  );
}

/** The facts under a chain's name, on one line one after the other. */
function FactsInOne({ facts }) {
  const said = facts.filter(([, v]) => v);
  if (!said.length) return null;
  return <Text style={type.small}>{said.map(([k, v], i) => <FactLine key={k} run after={i} label={k} value={v} />)}</Text>;
}

/** One need: its name and how many chains serve it, then the chains. The name stays with its first chain. */
function CategoryGroup({ needLabel, needKey, chains, instNames, town, audience, stood, last = false }) {
  const need = tokenCase(printedName(printedGroupingOf(safe(needLabel || needKey))));
  return (
    <>
      <Text minPresenceAhead={64} style={{ ...type.label, marginTop: 7.5, marginBottom: 1 }}>
        {need} ({chains.length})
      </Text>
      {chains.map((c, i) => (
        <ChainRow key={c.chain.chainId || i} chain={c.chain} word={c.word} mark={c.mark} yieldsAs={yieldLabelOf(c)} instNames={instNames} town={town} audience={audience} last={last && i === chains.length - 1}
          again={<Again stood={stood} of={`chains-${needKey}`} k={i}><View style={{ marginBottom: 3 }}><Continued>{need}</Continued></View></Again>} />
      ))}
    </>
  );
}

export function SupplyChainFlow({ chains, instNames = [], tier = 'village', town = null, stood = null, audience = 'owner' }) {
  // The chain the page's card renders and its state's word (SURFACES-1 item 1, PDF-2 items 5 and 6), A to Z by the name printed.
  const list = orderByName((chains || []).filter((c) => c && c.status !== 'unexploited').map((c) => chainLineShown(town, c)), (c) => String(chainPrintName(c.chain, town).label || ''));
  if (!list.length) return null;

  if (tier === 'town' || tier === 'city' || tier === 'metropolis') {
    const groups = {};
    for (const c of list) {
      const key = c.chain.needKey || 'other';
      if (!groups[key]) groups[key] = { needKey: key, needLabel: c.chain.needLabel, chains: [] };
      groups[key].chains.push(c);
    }
    // The helper compares by code point on a folded name, the same on every device. [determinism-pdf-locale-collation]
    const sorted = orderByName(Object.values(groups), (g) => printedName(printedGroupingOf(g.needLabel || g.needKey)));
    return (
      <>
        {sorted.map((g, i) => <CategoryGroup key={g.needKey} {...g} last={i === sorted.length - 1} instNames={instNames} town={town} audience={audience} stood={stood} />)}
      </>
    );
  }

  return (
    <>
      {list.map((c, i) => (
        <ChainRow key={c.chain.chainId || i} chain={c.chain} word={c.word} mark={c.mark} yieldsAs={yieldLabelOf(c)} instNames={instNames} town={town} audience={audience} last={i === list.length - 1} />
      ))}
    </>
  );
}

export default SupplyChainFlow;
