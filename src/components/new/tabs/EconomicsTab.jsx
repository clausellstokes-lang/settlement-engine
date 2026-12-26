import React, { useMemo } from 'react'; import { useCarriedState } from '../../dossier/carriedOver.js'; import { churchLineShown } from '../../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { printedGroupingOf } from '../../../data/categoryVocabulary.js'; import { usedTool } from '../../../lib/usage.js';
import FilterChoice from '../../organic/FilterChoice.jsx';
import '../../../styles/organicDevices.css';
import '../../../styles/organicEconomicsLedger.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionFold, FieldList, Account, Roll, MarkKey, Entry, GroupLabel, Unfolded, CommaLine } from '../../organic/Devices.jsx';
import { DEVICE_CHOICES, TRANSIT_KEYS } from '../../../design/organic/deviceChoices.js'; import { orderByName } from '../../../design/organic/lookOrder.js';
import { tokenCase } from '../labelLadder.js';
import { useLiveCampaigns } from '../../dossier/pastPage.js';
import { tradePillWord } from '../../../domain/display/tradePillWord.js';
import { economicsDeskArgs, flowDriftOf } from '../deskHostArgs.js';
import { economyDeskRead } from '../economyDeskRead.js';
import { generalDeskLines } from '../generalDeskRead.js';
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { tierNounFor, weaveBlock } from '../../../domain/display/stateProse/weaveBlock.js';
import EntityLink from '../../primitives/EntityLink.jsx';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import EconomyFreshnessNote from '../EconomyFreshnessNote.jsx';
import { chainFlowFacts } from '../SupplyChainsPanel';
import { tradeLabelOwnership } from '../../../domain/content/customTradeLabelOwnership.js';
import { printedName } from '../../../domain/display/printedNames.js';
import { revenuesOffTheLists, importsEmptyLineShown } from '../../../domain/display/tradeListDisplay.js';
import { institutionDisplayNameShownIn, institutionHouseLabelShownIn } from '../../../domain/display/institutionDisplayNameShown.js'; // NAMES BUILD 2, unit 2 (CN-4): the two "Via" lines name each house through the door, handed the tab's settlement (the old tab's own calls)
import { chainPrintName } from '../../../domain/display/chainPrintName.js';
import { chainNeedLine } from '../../../domain/display/chainNeedShown.js';
import { prosperityInCrisisLine } from '../../../domain/display/prosperityInCrisis.js';
import { outputInWords } from '../../../domain/display/outputInWords.js';
import { complexityLabelShown } from '../../../domain/display/labelBands.js';
import { econOrdinaryTimesLine, incomeDescShown, serviceCardShown, serviceHousesOnCard, serviceOutputsOnCard, servicesStanding, EXPORT_STOPPED_TAG, incomeShareOfChain, chainOutputsOnCard, exportsEmptyLineShown } from '../../../domain/display/economicsCrisisMarks.js';
import { ordinaryIncomeLineOf } from '../../../generators/economy/incomeLineSiblings.js';
import { incomeDisplayName } from '../../../domain/display/incomeDisplayName.js'; import { PRINTED_FIGURE_WORDS } from '../../../data/printedFigureWords.js'; // FIGURES, mirrored: a players' page's words beside its shares, from the live tab's one place (on this line, so no cited line moves)
import {
  economicsViewOf, flowFiltersOf, flowGroupsOf, isTerrainCritical, isNecessity, isTransit, neededNamesOf, tradeLinksByPartner,
  FOOD_UNIT, upperFirst,
} from './economicsView.js';

/**
 * EconomicsTab.jsx: THE ECONOMICS TAB (the ledger, in the organic kit's devices). Built beside the old tab as its proving
 * twin (F2, 2026-12-05) and SWITCHED IN PLACE on the owner's word of 2026-12-14 ("yes i want the new versions over the
 * old. make that switch immediately"; T-19 point 2 (a)): it took the old tab's path and name, and the old tab's code left.
 * The lazy table and the page's router are unchanged. It reads through the same helpers the old tab read (its inline
 * derivations kept, unchanged, in economicsView.js beside it) and prints its words; it spells each mount id once.
 *
 * The chair's look: L1, the head flush left (the rating word at the head size, its sentences beneath, the field list for
 * the labelled field only); L2, the imports the terrain cannot produce carry "*", keyed by the page's own words
 * "Terrain cannot produce" (isTerrainCritical / shownCriticals). The owner's open choices are LEDGER_CHOICES (PENDING:
 * today's forms). Every fold is a SectionFold or a Fold, open as the old section opened on first paint; the "?" pill and
 * every verb (the flows' filter words) are kept.
 *
 * A READER'S PAGE (a shared page, the players' link, the maker's player view) reads no campaign of the store's: it draws
 * from the record it is handed and nothing else (N-16), as the old tab's own cure held it. `FLOW_STATUS`, the old tab's
 * export that the cross-surface magic colour contract reads, is kept under its name at the end, its code unchanged.
 */

/**
 * The choices as this page takes them, from the one place (DEVICE_CHOICES, the chair's choices of 2026-12-05, vetoable by
 * the owner): the account's total ('none': NO HUNDRED, the owner's "remove the 100% in economics"; the live tab prints none
 * either) and the transit key ('dagger': "† re-exported transit goods" for "Blue = re-exported transit goods"). The heads
 * are in sentence case and an entry's kind is a word in the margin by the devices' own defaults (headCase, accent).
 */
export const LEDGER_CHOICES = Object.freeze({ total: DEVICE_CHOICES.total, transitKey: DEVICE_CHOICES.transitKey });

/**
 * The flows' filter words are real buttons (the house's Button), set as plain words: every inline mark of the primitive's
 * box (its border, rounding, ground, size, weight, colour, padding) is unset here so the ledger's sheet draws them as words
 * with a drawn underline (.lk-ledger-filter). A box round a word is a pill (the device counter).
 */
/** The two positions the page draws twice (a rung and its lenses), spelled once each, as the live tab spells them. */
const FOOD_SECURITY_MOUNT = 'economics.foodSecurity';
const SHADOW_ECONOMY_MOUNT = 'economics.shadowEconomy';

/** The L2 mark of an import the terrain cannot produce, keyed by the page's own words. */
const TERRAIN_MARK = '*';
/** An import of which too little comes for an institution here (tradeToday.js :: importsTooFew). */
const TOO_FEW_MARK = '‡';

/**
 * ProseParagraph.jsx :: MentionText, mirrored with the look's link form (unit L; E-28 point 6 as E-69 point 4 corrects it), as
 * the houses' twins mirror it: the live component hands its links no style, so the twin segments the words as it does (the
 * same `linkMentions`) and draws each link in the look's form (`lookLink.js :: LOOK_LINK_STYLE`). It changes how a link is
 * drawn, never whether a name is a link.
 */
function LedgerMentions({ text: said, structural = false }) {
  const { index, scope } = useDossierEntities();
  if (typeof said !== 'string' || !said) return said ?? null;
  const text = thorpePrinted(said);
  const segments = linkMentions(text, index, scope, { selfId: null, structural });
  if (segments.length === 1 && segments[0].type === 'text') return townPrinted(text);
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : townPrinted(seg.value)))}</>;
}

/** One mounted position drawn as one paragraph (EconomicsGlance :: DeskLines, in the kit's type). */
function LedgerLines({ mount, rungs, settlementName, tier }) {
  const lines = (rungs || []).map((rung) => drawnAtMount(mount, rung)?.sentence).filter(Boolean);
  if (lines.length === 0) return null;
  const { paragraph } = weaveBlock(lines, { settlementName, tierNoun: tierNounFor(tier) });
  if (!paragraph) return null;
  return <p className="lk-ledger-desk"><LedgerMentions text={paragraph} /></p>;
}

/** L1 · the head (EconomicsGlance's header): the rating word, its sentences beneath, the field list for "Trade" only. */
function LedgerHead({ eco, settlement, tradeLabel, headerRung, economyRung }) {
  const has = useReaderHas(); const inCrisis = prosperityInCrisisLine(settlement);
  const outputLine = outputInWords({ ...(settlement || {}), economicState: eco });
  const header = drawnAtMount('economics.prosperityHeader', headerRung);
  const economyGlance = drawnAtMount('economics.economyTile', economyRung);
  return curlyNode(
    <section className="lk-ledger-head">
      <p className="lk-ledger-rating">{eco.prosperity}</p>
      {inCrisis && <p className="lk-ledger-sub lk-i">{inCrisis}</p>}
      <p className="lk-ledger-sub">{eco.economicComplexity}</p>
      {outputLine && has('economics.output') && <p className="lk-ledger-sub">{outputLine}</p>}
      <FieldList rows={[{ label: 'Trade route', value: tokenCase(tradeLabel) }]} />
      {economyGlance?.sentence && has('economics.weighed') && <p className="lk-ledger-line lk-i">{thorpePrinted(economyGlance.sentence)}</p>}
      {header?.sentence && <p className="lk-ledger-under lk-i">{thorpePrinted(header.sentence)}</p>}
    </section>,
  );
}

/** A trade pill's name with what the live pill carries beside the word (the custom endpoint's "✦"), and its title. */
function tradeItem(eco, list, raw, word, extra = {}) {
  const ownership = tradeLabelOwnership(eco, list, raw);
  const title = ownership.members.length ? `Includes ${ownership.members.join(', ')}` : ownership.mixed ? 'Also a custom good' : undefined;
  const tail = ownership.customOnly
    ? (ownership.members.length ? <span> · {ownership.members.length} custom ✦</span> : <span>✦</span>)
    : ownership.mixed ? <span>{ownership.members.length ? ` · ${ownership.members.length} custom ✦` : ' · also custom ✦'}</span> : null;
  return { name: <span className={extra.className} title={title}><LedgerMentions text={ownership.customOnly ? word : goodNamePrinted(word)} structural />{extra.tail}{tail}</span>, mark: extra.mark || null };
}

/** The Trade Profile's body (exports, imports, the needs line, the posture, neighbours, local production). */
function LedgerTrade({ v, s, eco, posture }) {
  const has = useReaderHas(); const noted = has('economics.marks'); const plain = noted ? (word) => word : goodForReader; // a reader's lists are plain: no sign, no note
  const transit = TRANSIT_KEYS[LEDGER_CHOICES.transitKey];
  const exports = v.shownExports.map((e) => tradeItem(eco, 'exports', e, plain(tradePillWord(e, 'exports')),
    { tail: noted ? exportTail(s, e) : null, ...(isTransit(e) && noted ? { className: transit.mark ? undefined : 'lk-ledger-transit', mark: transit.mark } : {}) }));
  const tooFew = noted ? importsTooFew(s, v.shownImports) : [];
  const imports = v.tradeStopped ? [] : v.shownImports.map((imp) => tradeItem(eco, 'imports', imp, plain(tradePillWord(imp, 'imports')), {
    className: noted && isNecessity(imp, eco) && !isTerrainCritical(imp, v.terrainCriticals) ? 'lk-ledger-necessity' : undefined,
    mark: `${noted && isTerrainCritical(imp, v.terrainCriticals) ? TERRAIN_MARK : ''}${tooFew.includes(imp) ? TOO_FEW_MARK : ''}` || null,
  }));
  const necessity = eco.necessityImports?.length > 0;
  const links = eco.tradeLinks?.length > 0 ? tradeLinksByPartner(neighbourLinksShown(eco.tradeLinks, s, v.offerAudience)) : [];
  return curlyNode(
    <>
      <AddMark kind="trade" label={TOWN_PAGE_WORDS.changeTrade} />{/* TOWN PAGES 3: the trade goods' plus, the maker's alone (AddMark's one reading) */}
      <div className="lk-ledger-lists">
        <div>
          {v.shownExports.length > 0 ? <Roll label="Exports" items={exports} /> : noted && (
            <>
              <p className="lk-roll__label">Exports</p>
              <p className="lk-ledger-line lk-i">{exportsEmptyLineShown(s)}</p>
            </>
          )}
          {noted && v.exportMarks.has('transit') && (transit.mark ? <MarkKey marks={[[transit.mark, transit.words]]} /> : <p className="lk-key">{transit.words}</p>)}
        </div>
        <div>
          {v.shownImports.length > 0 && !v.tradeStopped ? <Roll label="Imports" items={imports} /> : noted && (
            <>
              {!v.tradeStopped && <p className="lk-roll__label">Imports</p>}
              {!v.tradeStopped && <p className="lk-ledger-line lk-i">{importsEmptyLineShown(v.fb)}</p>}
            </>
          )}
          {noted && v.shownImports.length > 0 && !v.tradeStopped && (necessity || v.shownCriticals.length > 0 || tooFew.length > 0) && (
            <p className="lk-key">
              {v.shownCriticals.length > 0 && <span className="lk-key__item"><span className="lk-mark lk-mark--key">{TERRAIN_MARK}</span> The land gives too little of it</span>}
              {v.shownCriticals.length > 0 && tooFew.length > 0 && <span> · </span>}
              {tooFew.length > 0 && <span className="lk-key__item"><span className="lk-mark lk-mark--key">{TOO_FEW_MARK}</span> {TOO_FEW_COMES}</span>}
              {(v.shownCriticals.length > 0 || tooFew.length > 0) && necessity && <span> · </span>}
              {necessity && <span className="lk-ledger-necessity">The settlement cannot do without it</span>}
            </p>
          )}
          {has('economics.needs') && neededNamesOf(v.unmetNeeds).length > 0 && <p data-testid="economics-needs-not-met" className="lk-ledger-line">Needed, and not brought in: {neededNamesOf(v.unmetNeeds).join(', ')}.</p>}
        </div>
      </div>
      {posture}
      {links.length > 0 && (
        <div className="lk-ledger-part">
          <p className="lk-roll__label">Trade with neighbours</p>
          {links.map(([partner, g]) => (
            <p key={partner} className="lk-ledger-line">
              {g.imports.length > 0 && <span>From <strong>{partner}</strong>: {g.imports.join(', ')}.</span>}
              {g.imports.length > 0 && g.exports.length > 0 ? ' ' : null}
              {g.exports.length > 0 && <span>To {g.imports.length > 0 ? partner : <strong>{partner}</strong>}: {g.exports.join(', ')}.</span>}
            </p>
          ))}
        </div>
      )}
      {v.shownLocal.length > 0 && (
        <div className="lk-ledger-part">
          <Roll label="Produced locally" items={v.shownLocal.map((p) => <LedgerMentions key={p} text={upperFirst(printedName(goodNamePrinted(p.replace(/_/g, ' '))))} structural />)} />
        </div>
      )}
    </>,
  );
}

/** Economic Flows (EconomicsTab :: EconomicFlowsSection): the filter words, each card an entry, the service economy. */
function LedgerFlows({ eco, town, offerAudience }) {
  const [flowFilter, setFlowFilter] = useCarriedState('economics.flow', 'all');
  const services = servicesStanding(eco.institutionalServices || [], town);
  const instNames = (town?.institutions || []).map((i) => i?.name || '');
  const f = flowFiltersOf({ chains: eco.activeChains, institutionalServices: services, incomeSources: eco.incomeSources || [], town, flowFilter }); const sharesOf = incomeSharesOnPage(town ? { ...town, economicState: { ...eco, activeChains: eco.recordChains } } : town, f.safeIncome, incomeShareOfChain); const fg = flowGroupsOf(f.filtered, f.services, (c) => printedName(chainPrintName(c, town).label), (c) => tokenCase(printedName(printedGroupingOf(c.needLabel))));
  return (
    <SectionFold head={`${LEDGER_HEADS['economics-flows']}${f.countWords}`} open={f.lackingCount > 0} id="economics-flows">
      <p data-blot-set className="lk-ledger-filters">
        {f.filters.map((x) => (
          <FilterChoice key={x.key} chosen={flowFilter === x.key} onPick={() => { if (flowFilter !== x.key) usedTool('page_filter', 'trade'); setFlowFilter(x.key); }}>{x.label}</FilterChoice>
        ))}
      </p>
      {fg.groups.map((g) => <React.Fragment key={g.label}>{g.label && <GroupLabel count={`(${g.members.length})`}>{g.label}</GroupLabel>}{g.members.map((m, k) => (m.svc ? <LedgerService key={k} svc={m.svc} town={town} offerAudience={offerAudience} /> : (() => { const { chain, at: i } = m; const line = f.lineOf.get(chain);
        const incomeEntries = sharesOf(chain);
        const shown = chainPrintName(chain, town); const printed = printedName(shown.label);
        const facts = chainFlowFacts(chain, instNames, shown, town);
        const outs = chainOutputsOnCard(chain, town, { audience: offerAudience });
        const needsSaid = fg.ordered.slice(0, i).map((prev) => chainNeedLine(prev, town, false)).filter(Boolean);
        const needLine = needsSaid.includes(chainNeedLine(chain, town, false)) ? '' : chainNeedLine(chain, town, needsSaid.length === 0); // two chains of one institution: its need is said once
        const lines = [
          ...((facts.resource || facts.importedUpstream.length > 0) ? [{ label: 'From', value: [facts.resource && `${printedName(facts.resource)}${facts.resourceDepleted ? ' (depleted)' : ''}`, ...facts.importedUpstream.map((imp) => `Import: ${imp}`)].filter(Boolean).join(' · ') }] : []),
          ...(facts.institutions.length > 0 ? [{ label: 'Via', value: townPrinted(orderByName(facts.institutions, (inst) => printedName(institutionDisplayNameShownIn(inst.name, /** @type {never} */ (town)))).map((inst) => `${printedName(institutionDisplayNameShownIn(inst.name, /** @type {never} */ (town)))}${inst.present ? '' : ' (missing)'}`).join(', ')) }] : []), // STAPLE BUILD 9 (N-43): a card that names no house prints no "Via" line
          ...(outs.length > 0 ? [{ label: yieldLabelOf(line), value: <CommaLine inLine items={orderByName(outs.slice(0, 3).map((o) => printedName(goodNamePrinted(o))), (o) => o)} /> }] : []),
        ];
        const notes = [
          facts.upstreamNote && <p key="u" className="lk-i">{facts.upstreamNote}</p>,
          line.mark && <p key="c" data-testid="flow-crisis-mark" className="lk-i">{line.mark}</p>,
          needLine && <p key="n">{needLine}</p>,
          chain.entrepot && chain.entrepotNote && !chain.dependency && <p key="e" className="lk-i">{chain.entrepotNote}</p>,
          chain.magicNote && <p key="m"><em>{chain.magicNote}</em></p>,
          ...incomeEntries.filter((incomeEntry) => !f.incomeStopped(incomeEntry)).map((incomeEntry) => <p key={`i-${incomeEntry.source}`}>Contributes {incomeDisplayName(incomeEntry) === printed ? null : <>to <strong>{incomeDisplayName(incomeEntry)}</strong>, </>}{incomeEntry.percentage}%{incomeTailAfterSign(offerAudience)}.</p>), // UNIT 6 kind 4: a card's line never names the card itself; FIGURES: the tail by audience (incomeTailAfterSign)
        ].filter(Boolean);
        return (
          <Entry key={k} className="lk-ledger-flow" lines={lines}
            name={<>{chain.resourceIcon && <span>{chain.resourceIcon} </span>}<LedgerMentions text={printed} structural />{chain.needIcon && <span data-testid="flow-need-icon"> {chain.needIcon}</span>}</>}
            word={line.word || null} wordInk={supplyInkOf(line.word)}>
            {notes.length > 0 ? notes : null}
          </Entry>
        );
      })()))}</React.Fragment>)}
    </SectionFold>
  );
}

/** A service's house as the roster names it: the record files it in small letters, and the page prints the roster's own name.
 * @param {any} town @param {unknown} house @returns {unknown} */
const rosterName = (town, house) => (town?.institutions || []).find((i) => String(i?.name ?? '').toLowerCase() === String(house ?? '').toLowerCase())?.name ?? house;

/**
 * A service of the service economy, a card under its group's label (E-72 point 4 (c)): the label says "Service", so the
 * card does not; its "Export", or the tag that its export has stopped, runs in after the clerk's word as the entry's
 * particular, in today's words.
 */
function LedgerService({ svc, town, offerAudience }) {
  const card = serviceCardShown(town, svc); const outs = serviceOutputsOnCard(svc, town, { audience: offerAudience }); // E2, E3: what the Services page sells, or the line goes
  return (
    <Entry className="lk-ledger-flow" name={printedName(svc.label)}
      particulars={svc.exportable ? <span> {card.exportStopped ? EXPORT_STOPPED_TAG : 'Export'}</span> : null}
      word={card.word || null} wordInk={supplyInkOf(card.word)}
      lines={[{ label: 'Via', value: townPrinted(orderByName(serviceHousesOnCard(svc, town).map((h) => printedName(institutionHouseLabelShownIn(rosterName(town, h), /** @type {never} */ (town)))), (h) => h).join(', ')) },
        ...(outs.length > 0 ? [{ label: 'Outputs', value: orderByName(outs.slice(0, 3).map((o) => String(printedName(o))), (o) => o).join(', ') }] : [])]}>
      {card.mark && <p data-testid="flow-crisis-mark" className="lk-i">{card.mark}</p>}
    </Entry>
  );
}

/** The campaign-only blocks that close the page (EconomicsTab: LiveTradeFlowSection, EconomicsCampaignTiles). */
function LedgerCampaign({ flowDrift, tradeFlowRung, granary, treasury, seasonRung }) {
  const season = drawnAtMount('economics.seasonTile', seasonRung);
  const tiles = [
    ...(granary.available ? [{ label: 'Season', value: granary.seasonTitle, note: granary.detail, line: season?.sentence }] : []),
    ...(treasury.available ? [{ label: 'Treasury', value: treasury.band }] : []),
  ];
  return curlyNode(
    <>
      {flowDrift && (
        <SectionFold head={LEDGER_HEADS['economics-live-trade']} id="economics-live-trade">
          <p className="lk-ledger-line"><strong>{flowDrift.label}</strong> <span className="lk-secondary">measured now</span></p>
          <p className="lk-ledger-line">{thorpePrinted(drawnAtMount('economics.tradeFlow', tradeFlowRung)?.sentence || flowDrift.headline)}</p>
          <FieldList rows={[{ label: 'Imports', value: <span className="lk-ledger-cap">{flowDrift.inbound}</span> }, { label: 'Exports', value: <span className="lk-ledger-cap">{flowDrift.outbound}</span> }]} />
        </SectionFold>
      )}
      {tiles.length > 0 && (
        <FieldList rows={tiles.map((t) => ({ label: t.label, value: t.value, note: (t.note || t.line) ? <>{t.note}{t.line && <span className="lk-i"> {thorpePrinted(t.line)}</span>}</> : null }))} />
      )}
    </>,
  );
}

/**
 * The page. The live tab's props, and the live tab's reads in its order.
 * @param {{ economicState?: any, settlement: any, narrativeNote?: string|null, saveId?: unknown, publicDossier?: boolean, playerView?: boolean }} props
 */
export function EconomicsTab({ economicState, settlement, narrativeNote, saveId = null, publicDossier = false, playerView = false }) {
  const s = settlement; const offerAudience = publicDossier || playerView ? 'player' : 'owner'; const own = useOwnEdit(); const stands = useFieldStands();
  const campaigns = useLiveCampaigns(publicDossier || playerView); // N-16: a reader's page reads no campaign of the store's (the old tab's own cure)
  const eco = useMemo(() => economyToday(s, economicState || s?.economicState), [s, economicState]); // each income with its share of today's money
  const flowDrift = useMemo(() => flowDriftOf({ settlement: s, economicState: eco, campaigns, saveId }), [saveId, s, campaigns, eco]);
  const craftReasonLine = useMemo(() => generalDeskLines(s, { publicDossier, playerView, publicSite: 'general:economics', tier: s?.tier }).economics.craftReasonLine, [s, publicDossier, playerView]);
  const has = useReaderHas(); // what only the GM sees
  const v = useMemo(() => economicsViewOf({ settlement: s, economicState: eco, offerAudience }), [s, eco, offerAudience]);
  if (!v) return <Surface as="article" className="lk-page lk-ledger-page"><p className="lk-ledger-line lk-i">No economy recorded.</p></Surface>;

  const deskProse = economyDeskRead(s, { publicDossier, playerView, publicSite: 'economy:economics', tier: s?.tier, ...economicsDeskArgs(s, { economicState: eco, flowDrift }) });
  const drawnFoodLine = drawnAtMount(FOOD_SECURITY_MOUNT, deskProse.foodSecurityRung);
  const drawnFoodGlance = drawnAtMount('economics.foodTile', deskProse.foodTile);
  const paged = { ...eco, activeChains: v.chains, recordChains: eco.activeChains }; const ordinary = econOrdinaryTimesLine(s, paged); // E5: the chains a page prints
  // "Also earned" stands A to Z on the twin alone (E-123 point 4 (d)); its strip is banked under its own reason, not-a-draw, as
  // the live tab's row is (the chair's ruling of 22:37 UTC on 2026-12-12): the twin no longer spells the live receiver.
  const name = s?.name; const tier = s?.tier;
  const sh = v.shadow;

  return (
    <Surface as="article" className="lk-page lk-ledger-page">
      {narrativeNote && <Unfolded summary="Narrative">{narrativeNote}</Unfolded>}

      <LedgerHead eco={{ ...eco, economicComplexity: complexityLabelShown(eco) }} settlement={s} tradeLabel={v.tradeLabel}
        headerRung={deskProse.prosperityHeader} economyRung={deskProse.prosperityRung} />
      {ordinary && has('economics.marks') && <p data-testid="economics-ordinary-times" className="lk-ledger-line lk-i">{ordinary}</p>}

      {has('economics.income') && eco.incomeSources?.length > 0 && (
        <SectionFold head={offerAudience === 'player' ? PRINTED_FIGURE_WORDS.incomeTitle : LEDGER_HEADS['economics-income']} id="economics-income">
          <Account unit="%" totalForm={LEDGER_CHOICES.total}
            rows={eco.incomeSources.map((src) => {
              const shownDesc = incomeDescShown(s, src, ordinaryIncomeLineOf);
              const at = itemPartAddress('income', src); const printed = String(churchLineShown(incomeDisplayName(src), s)); const kept = own(at, ['desc']) ? stands(at, ['desc']) : !!shownDesc;
              return { name: <>{printed}{src.desc && at && <PartMarks address={at} label={printed} quill />}</>, note: kept ? <FieldWords part={at} field={['desc']}>{shownDesc}</FieldWords> : null, figure: String(src.percentage) };
            })}
            closing={revenuesOffTheLists(s).length > 0 ? <>Also earned, with no share recorded: {orderByName(revenuesOffTheLists(s), (r) => r.text).map((r, i) => <span key={r.text}>{i > 0 ? ' ' : ''}<strong>{r.text}</strong>, {r.desc}</span>)}</> : null} />
        </SectionFold>
      )}
      {has('economics.weighed') && <LedgerLines mount="economics.commercialProfile" settlementName={name} tier={tier} rungs={[deskProse.incomeMix, deskProse.criminalLine, deskProse.incomeWeight, deskProse.criticalImport]} />}

      {!(v.shownExports.length > 0 || v.shownImports.length > 0 || neededNamesOf(v.unmetNeeds).length > 0 || v.shownLocal.length > 0) && <TradeMarkFold head={LEDGER_HEADS['economics-trade']} id="economics-trade" />}{(v.shownExports.length > 0 || (has('economics.marks') ? v.shownImports.length > 0 || neededNamesOf(v.unmetNeeds).length > 0 : v.shownImports.length > 0 && !v.tradeStopped) || v.shownLocal.length > 0) && ( /* TOWN PAGES 3: the Trade Profile for the maker alone where there is none */
        <SectionFold head={LEDGER_HEADS['economics-trade']} id="economics-trade">
          <LedgerTrade v={v} s={s} eco={eco}
            posture={has('economics.weighed') ? <LedgerLines mount="economics.exportPosture" settlementName={name} tier={tier} rungs={[deskProse.exportPosture]} /> : null} />
        </SectionFold>
      )}

      {has('economics.food') && v.food && (
        <SectionFold head={LEDGER_HEADS['economics-food']} id="economics-food">
          <Account unit={FOOD_UNIT} rows={v.food.rows.map((r) => ({ name: r.need ? <span className="lk-ledger-need">{r.name}</span> : r.name, figure: r.figure }))} />
          <p className="lk-ledger-line">{thorpePrinted(v.food.sentence)}</p>
          {drawnFoodGlance?.sentence && <p className="lk-ledger-line lk-i">{thorpePrinted(drawnFoodGlance.sentence)}</p>}
          {v.storesLine && <p id="dossier-stores-economy-food-stores" data-testid="economics-food-stores" className="lk-ledger-line">{v.storesLine}</p>}
          {v.foodwaysLine && <p data-testid="economics-foodways" className="lk-ledger-line"><LedgerMentions text={v.foodwaysLine} /></p>}
        </SectionFold>
      )}
      {has('economics.food') && drawnFoodLine?.sentence && <p data-testid="economics-food-security-line" className="lk-ledger-desk">{thorpePrinted(drawnFoodLine.sentence)}</p>}
      {has('economics.food') && <LedgerLines mount={FOOD_SECURITY_MOUNT} settlementName={name} tier={tier} rungs={[deskProse.famineSource, deskProse.foodMeans, deskProse.foodSources]} />}

      {has('economics.chains') && (v.chains.length > 0) && <LedgerFlows eco={paged} town={s} offerAudience={offerAudience} />}
      {has('economics.chains') && <LedgerLines mount="economics.upstreamSupply" settlementName={name} tier={tier} rungs={[deskProse.upstreamWeak]} />}
      {craftReasonLine && has('economics.weighed') && <p className="lk-ledger-desk">{thorpePrinted(craftReasonLine)}</p>}

      {sh && has('economics.shadow') && (
        <>
          <SectionFold head={`${LEDGER_HEADS['economics-shadow']}: ${sh.bmc}% of trade unrecorded`} open={sh.bmc >= 15} id="economics-shadow">
            {/* A LEVEL STATED ONCE (roadmap 6.4, the chair's choice): the share off the books is the head's; the live block's
                second statement of it ("N%" over "Off-book") is not printed again here. */}
            {sh.dragDesc && <p className="lk-ledger-line lk-i">{sh.dragDesc}</p>}
          </SectionFold>
          <p data-testid="economics-shadow-economy-line" className="lk-ledger-desk">{thorpePrinted(drawnAtMount(SHADOW_ECONOMY_MOUNT, deskProse.shadowEconomy)?.sentence || sh.scaleNote)}</p>
          <LedgerLines mount={SHADOW_ECONOMY_MOUNT} settlementName={name} tier={tier} rungs={[deskProse.arcaneMarket, deskProse.theocraticEconomy, deskProse.hiddenHouse]} />
        </>
      )}

      {has('economics.chains') && v.custom.views.length > 0 && (
        <SectionFold head={`${LEDGER_HEADS['economics-custom-chains']} (${[v.custom.active > 0 && `${v.custom.active} active`, v.custom.views.length > v.custom.active && `${v.custom.views.length - v.custom.active} unavailable`].filter(Boolean).join(' · ')})`} open={false} id="economics-custom-chains">
          {/* A to Z by the printed name (the owner's word of 2026-12-12; E-76 point 3 (a)): a state orders nothing, it stays the clerk's word. */}
          {orderByName(v.custom.views, (x) => x.chain.label).map(({ chain: c, presentation }, i) => {
            const nodes = [c.resource, ...(c.processingInstitutions || []), ...((c.outputs || []).slice(0, 3))].filter(Boolean);
            const reasons = presentation.reasons;
            return (
              <Entry key={c.chainId || i} name={<><LedgerMentions text={c.label} structural /> <span>✦</span></>} word={presentation.label}>
                {nodes.length > 0 && <p>{nodes.map((n, j) => <React.Fragment key={j}>{j > 0 && <span> → </span>}<span className="lk-ledger-cap">{n}</span></React.Fragment>)}</p>}
                <p>{reasons.length ? reasons.join(' ') : presentation.summary}</p>
              </Entry>
            );
          })}
        </SectionFold>
      )}

      {has('economics.live') && <LedgerCampaign flowDrift={flowDrift} tradeFlowRung={deskProse.tradeFlow} granary={v.granary} treasury={v.treasury} seasonRung={deskProse.granaryTile} />}
      {has('economics.live') && <EconomyFreshnessNote settlement={s} variant="tallies" />}
    </Surface>
  );
}

export default React.memo(EconomicsTab);

/**
 * THE HEADS' NAMES (F3, the section list's second cut; the sixteenth chair's ruling of 2026-12-06: "an entry is the head's
 * name without its figure"). Each section head's own name, keyed by its address: the head prints it (in the device's case,
 * the section's figure after it where it has one) and the look's section list prints it alone. Declared last, so no line
 * above it moved (the proseNumerics rows stay on line 213).
 */
export const LEDGER_HEADS = Object.freeze({
  'economics-income': 'Income Sources',
  'economics-trade': 'Trade Profile',
  'economics-food': 'Food Security',
  'economics-flows': 'Supply Chains',
  'economics-shadow': 'Shadow Economy',
  'economics-custom-chains': 'Custom Supply Chains',
  'economics-live-trade': 'Live Trade Flow',
});

/**
 * FIGURES, MIRRORED (LOOK MERGE 2): a flow card's income line after its "N%", by audience, as the live tab prints it
 * (EconomicsTab.jsx :: EconomicFlowsSection): a players' page reads `PRINTED_FIGURE_WORDS.chainIncomeTail` from the live
 * tab's one place, the owner's page keeps "% of income". The sign stays on the line that prints the figure, so the
 * prose-numerics rows of that line stand as recorded. Declared last, so no line above it moved.
 * @param {'player'|'owner'} offerAudience
 */
function incomeTailAfterSign(offerAudience) {
  return offerAudience === 'player' ? PRINTED_FIGURE_WORDS.chainIncomeTail.replace(/^%/, '') : ' of income';
}

/**
 * The old tab's chain-chip palette, KEPT UNDER ITS NAME AT ITS PATH, ITS CODE UNCHANGED (T-19 point 2 (b)): the
 * cross-surface magic colour contract reads it (tests/components/magicSupplyBlue.test.jsx). The ledger draws no colour;
 * its words are the leaf's (domain/display/supplyShown.js), and the palette holds none. Declared last, so no line above it moved.
 */
import { swatch } from '../../theme.js';
export const FLOW_STATUS = {
  impaired:            {color:'#8b2e2e', bg:'#fdf4f4', border:'#e8c0c0'},
  vulnerable:          {color:'#8a4010', bg:'#fdf8f0', border:'#e0c090'},
  running:             {label:'✓ Running',           color:'#1b1408', bg:'#faf8f4', border:'#e0d0b0'},
  entrepot:            {label:'Transit',            color:'#a0762a', bg:'#faf6ec', border:'#d8c090'},
  magically_sustained: {label:'✦ Magically sustained', color: swatch.info, bg: swatch.infoBg, border:'#a0b0d8'}, // info-blue, matches the magic tag + SupplyChainsPanel chip (ported master fix)
  operational:         {label:'○ Running',            color:'#6b5340', bg:'#faf8f4', border:'#e0d0b0'},
};
import AddMark from '../../townPages/AddMark.jsx'; import TradeMarkFold from '../../townPages/TradeMarkFold.jsx'; import { TOWN_PAGE_WORDS } from '../../../copy/townPages.js'; // TOWN PAGES 3: the trade goods' plus (the twenty-third chair's word of 09:27 UTC on 2026-12-19); at the end of the file, so no cited line moves
import PartMarks, { FieldWords, useFieldStands } from '../../editKit/PartMarks.jsx'; import { useOwnEdit } from '../../editKit/ownEdit.js'; import { itemPartAddress } from '../../../domain/editKit/partFields.js'; // QUILLS 1: the words under an income source; at the end of the file, so no cited line moves
import { curlyNode } from '../../organic/curlyNode.js'; import { goodNamePrinted } from '../../../domain/display/goodNamesPrinted.js'; // LISTS 2, Part 9; at the end of the file, so no cited line moves
import { townPrinted } from '../../../domain/display/townPrinted.js'; // the mark turns as it is printed; at the end of the file, so no cited line moves
import { thorpePrinted } from '../../../domain/display/thorpePrinted.js'; // row 1463: the smallest size's word as printed
import { supplyInkOf, yieldLabelOf } from '../../../domain/display/supplyShown.js'; // the ink of a chain's word; at the end of the file, so no cited line moves
import { incomeSharesOnPage } from '../../../domain/display/chainsOnPage.js'; import { economyToday } from '../../../domain/display/incomesToday.js'; import { exportTail, importsTooFew, TOO_FEW_COMES } from '../../../domain/display/tradeToday.js';
import { neighbourLinksShown } from './economicsView.js';
import { goodForReader } from '../../../domain/display/gmOnly.js'; import { useReaderHas } from '../readerRules.js'; // what only the GM sees; at the end of the file, so no cited line moves
