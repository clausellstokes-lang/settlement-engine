import { economicsViewOf, upperFirst } from '../new/tabs/economicsView.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { outlookOf, summaryOf } from '../new/tabs/viabilityView.js';
import { exploitationOf, exportsOf, groundsOf, strengthsOf } from '../new/tabs/resourcesView.js';
import { chainFlowFacts } from '../new/SupplyChainsPanel.jsx';
import { chainPrintName } from '../../domain/display/chainPrintName.js';
import { chainNeedLine } from '../../domain/display/chainNeedShown.js';
import { neededNamesOf } from '../../domain/display/criticalImportsShown.js';
import { chainOutputsOnCard, incomeDescShown, serviceOutputsOnCard } from '../../domain/display/economicsCrisisMarks.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { printedName } from '../../domain/display/printedNames.js';
import { incomeDisplayName } from '../../domain/display/incomeDisplayName.js';
import { revenuesOffTheLists } from '../../domain/display/tradeListDisplay.js';
import { housesStillNeeded } from '../../domain/display/validationOnPage.js';
import { resourceDisplayName } from '../../domain/display/resourceDisplayName.js';
import { tradePillWord } from '../../domain/display/tradePillWord.js';
import { housesAndFabricOf, marksOf } from '../new/tabs/institutionsView.js';
import { billOf, rowOf, servicesOf } from '../new/tabs/servicesView.js';
import { houseMarkShown } from '../new/npcComponents.jsx';
import { defenseDeskRead } from '../new/defenseDeskRead.js';
import { economyDeskRead } from '../new/economyDeskRead.js';
import { criminalStructureOf } from '../new/deskHostArgs.js';
import { overviewIdentityOf } from '../new/overviewIdentity.js';
import { deriveArmedForces, deriveDefenseReadiness, deriveDefenseVulnerabilities, deriveGuardAssessment, deriveSafetyLine, deriveSupportingCapabilities, foodEnduranceLine } from '../../domain/display/defenseDisplay.js';
import { buildThreatAssessment } from '../../domain/display/threatAssessment.js';
import { crimeDescShown } from '../../domain/display/crimeKindsShown.js';
import { goodsNeeding } from '../../domain/display/houseWork.js';
import { commoditiesListed } from '../../domain/display/commoditiesShown.js';
import { townRumorWordsOf } from '../../domain/rumors/rumorWords.js';
import { incomeMarkShown } from '../../domain/display/economicsCrisisMarks.js';
import { houseDesc } from './houseDesc.js';
import { institutionDisplayNameShownIn, institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { npcGoalShownOf } from '../../domain/display/npcInteriorityRead.js';
import { printRecordOf } from '../../domain/display/printRecord.js';
import { resourceGapLines } from '../../domain/display/validationOnPage.js';
import { loadVoices, voicesReady } from '../primitives/CardVoice.jsx';
import { loadPowerSays, powerSaysReady } from '../../lib/powerSays.js';
import { DAILY_LIFE_PAGE_SLOTS, deriveDailyLife } from '../../domain/dailyLife.js';
import { economyToday } from '../../domain/display/incomesToday.js';
import { composeCrisisPage } from '../../domain/crisis/crisisPage.js';
import { dealingShown } from '../../domain/display/dealingShown.js';
import { tensionDescriptionShown } from '../../domain/display/tensionDescriptionShown.js';

/**
 * townPages/saidOnPages.js: THE RECORD AS ITS PAGES SAY IT, for whoever asks which pages still name a thing (heldNames.js). Every page is handed the
 * record through one door (printRecord.js), and so is this. A page that stores its words prints them; one that composes them says more than the record
 * holds (what an institution lacks, what a price leans on, a line of the desk) and leaves out much that is stored (a price, a want, a check of the forge).
 * Economics, Outlook, Resources, Institutions, Services and Defence are such pages, and are read here by the functions each of them reads, for its
 * maker; so are the Overview's line on its people and its seat, the mark on a person's card and the sayings on every card. What stands in `said` has its page in copy/townPages.js.
 * @enforced-by tests/ui/stillNamedPages.test.jsx
 */

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
/** The sentences a desk hands its page, wherever they lie in what it answers. @param {any} read @returns {string[]} */
const sentencesOf = (read) => (!read || typeof read !== 'object' ? [] : Object.entries(read).flatMap(([key, v]) => (typeof v === 'string' ? (['sentence', 'beside'].includes(key) ? [v] : []) : sentencesOf(v))));
/** The desk of the economy, by the lines one page draws of it. @param {any} s @param {boolean} publicDossier @param {string} site @param {string[]} rungs */
const economyDesk = (s, publicDossier, site, rungs) => { const read = economyDeskRead(s, { publicDossier, publicSite: site, tier: s.tier }); return rungs.flatMap((rung) => sentencesOf({ [rung]: read[/** @type {keyof typeof read} */ (rung)] })); };

/** What Economics prints of the settlement's trade, income and supply. @param {any} s @param {boolean} publicDossier */
function economicsSaid(s, publicDossier) {
  const eco = economyToday(s, s.economicState);
  const v = economicsViewOf({ settlement: s, economicState: eco, offerAudience: 'owner' });
  if (!v) return null;
  return [
    ...v.shownExports.map((e) => goodNamePrinted(tradePillWord(e, 'exports'))), ...v.shownImports.map((e) => goodNamePrinted(tradePillWord(e, 'imports'))),
    ...neededNamesOf(v.unmetNeeds, v.houseWants), ...v.shownLocal.map((e) => goodNamePrinted(String(e).replace(/_/g, ' '))),
    ...list(v.food?.rows).map((r) => r.name), v.food?.sentence, v.storesLine, v.foodwaysLine, v.shadow?.dragDesc,
    ...list(eco.incomeSources).flatMap((src) => [incomeDisplayName(src), incomeDescShown(s, src), incomeMarkShown(s, src)]), ...revenuesOffTheLists(s).flatMap((r) => [r.text, r.desc]),
    ...v.chains.flatMap((chain) => {
      const shown = chainPrintName(chain, s);
      const facts = chainFlowFacts(chain, list(s.institutions).map((i) => i?.name || ''), shown, s);
      return [shown.label, facts.resource, ...facts.institutions.map((i) => i.name), ...chainOutputsOnCard(chain, s, { audience: 'owner' }).slice(0, 3).map((o) => printedName(goodNamePrinted(o))), chainNeedLine(chain, s), chain.entrepot && !chain.dependency ? chain.entrepotNote : '', chain.magicNote];
    }),
    ...economyDesk(s, publicDossier, 'economy:economics', ['prosperityHeader', 'prosperityRung', 'incomeMix', 'criminalLine', 'incomeWeight', 'criticalImport', 'exportPosture', 'foodSecurityRung', 'foodTile', 'famineSource', 'foodMeans', 'foodSources', 'upstreamWeak', 'shadowEconomy', 'arcaneMarket', 'theocraticEconomy', 'hiddenHouse']),
    ...list(eco.institutionalServices).flatMap((svc) => [svc.label, ...serviceOutputsOnCard(svc, s, { audience: 'owner' }).slice(0, 3)]),
  ];
}

/** What Outlook prints. @param {any} s */
function outlookSaid(s) {
  const v = s.economicViability;
  const o = outlookOf(s, v, false);
  return [summaryOf(s, v, false), ...[...o.criticalIssues, ...o.otherIssues, ...o.filteredWarnings, ...o.stressConsequences].flatMap((i) => [i.title, i.description, i.impact, i.priorityNote, ...list(i.suggestedFixes)]),
    ...o.byDesignIssues.flatMap((i) => [i.institution, i.title, i.description, i.reason])];
}

/** What Resources prints. @param {any} s @param {boolean} publicDossier */
function resourcesSaid(s, publicDossier) {
  const res = s.resourceAnalysis;
  const grounds = groundsOf(s);
  const { unexploited, partial, full, failed } = exploitationOf(s);
  // each stage prints its own part of a card (ResourcesTab.jsx :: LedgerCard); one that a chain works after all prints no goods
  const made = [...unexploited.map((x) => ({ ...x, last: 2 })), ...partial.map((x) => ({ ...x, last: 0 }))].filter((x) => !x.moved).map(({ card, last }) => [...list(card.intermediateGoods), ...list(card.finalProducts).slice(0, last)]);
  return [...grounds.abundant.map(grounds.fmtKey), ...grounds.available.map(grounds.fmtKey), ...grounds.depleted.map(grounds.fmtKey), ...strengthsOf(res), ...exportsOf(res, s).flatMap((e) => [e.product || e.good || e.name, e.reason]),
    ...resourceGapLines(s).map((gap) => gap.impact), ...commoditiesListed(s).map((item) => item.label), ...[...unexploited.filter((x) => !x.moved), ...partial, ...full].map((x) => upperFirst(orderByName(list(x.card.dependsOn).map(String), (d) => d).join(', '))), ...economyDesk(s, publicDossier, 'economy:resources', ['strategicValue', 'exploitation', 'resourceCondition']),
    ...[...unexploited, ...partial, ...full, ...failed].map((x) => resourceDisplayName(x.card.rawResource)), ...made.flat(2), ...unexploited.flatMap((x) => list(housesStillNeeded(s, x.card.processingInstitutions)))];
}

/** What Institutions prints: each by its name, its description under its mark, what it sells and what needs it. @param {any} s */
function institutionsSaid(s) {
  const { entries } = housesAndFabricOf(s, 'owner');
  const marks = marksOf(s, entries);
  // the record a page is handed holds each description as the page prints it, and the one that stands after a mark beside it (printRecord.js)
  const told = (/** @type {{ desc?: string, descOrdinary?: string }} */ { desc, descOrdinary }, /** @type {string | null} */ mark) => (mark ? [mark, descOrdinary ?? desc] : [desc]);
  return entries.flatMap((/** @type {any} */ entry) => [entry.label, ...told(entry.inst, marks.markOf(entry.inst)),
    ...entry.services.map((/** @type {any} */ svc) => institutionHouseLabelShownIn(svc.name, s)), ...goodsNeeding(entry.inst, s)]);
}

/** What Services prints: each service, its line under its mark, who sells it, and why it costs what it does. @param {any} s */
function servicesSaid(s) {
  const b = billOf(s, servicesOf(s, s.availableServices, 'owner'));
  return b.allServices.flatMap(({ svc }) => { const row = rowOf(b.shown(svc), b, s); const { displayName, desc, provider, price } = row; return [displayName, desc, provider && institutionDisplayNameShownIn(provider, s), price]; });
}

/** What Defence prints. @param {any} s @param {boolean} publicDossier */
function defenceSaid(s, publicDossier) {
  const order = s.economicState?.safetyProfile || {};
  return [...Object.values(deriveArmedForces(s)).flat().flatMap((/** @type {any} */ i) => [institutionDisplayNameShownIn(i, s), houseDesc(i, s)]),
    ...buildThreatAssessment(s).map((row) => row.assess), ...deriveDefenseReadiness(s).map((/** @type {any} */ row) => row.fundingNote), foodEnduranceLine(s)?.sentence,
    deriveGuardAssessment(s, { audience: 'owner' }), deriveSafetyLine(s, { audience: 'owner' }), ...list(order.crimeTypes).map(({ desc }) => crimeDescShown(desc, s)),
    ...deriveDefenseVulnerabilities(s).map((/** @type {any} */ v) => v.reason), ...deriveSupportingCapabilities(s).map((/** @type {any} */ cap) => cap.note),
    ...sentencesOf(defenseDeskRead(s, { publicDossier, tier: s.tier, crimStructure: criminalStructureOf(s)?.key ?? null }))];
}

/** What Daily life prints, the maker's own line with it. @param {any} s */
const daysSaid = (s) => { const { slots } = deriveDailyLife(s, { audience: 'owner' }); return [...DAILY_LIFE_PAGE_SLOTS, 'commoner_resentments_dm'].map((key) => slots[key]?.text); };

/**
 * The sayings on the cards and what the powers say come late, with files of their own that no page imports outright: a page that changes the settlement waits for
 * them as it opens (OutputContainer.jsx), and opens without them where they do not come. @template T @param {T} page @returns {Promise<T>}
 */
export const withSayings = (page) => Promise.all([loadVoices(), loadPowerSays()]).then(() => page, () => page);
/** The sayings on the cards of one page. @param {any} s @param {string} tab */
const sayingsOn = (s, tab) => [...voicesReady()?.voicePlanOf(s, { audience: 'owner' }).quotes.values() ?? []].filter((q) => q.tab === tab).flatMap((q) => [q.text, q.liar?.inTruth]);

/** A page's words as strings; what the page cannot read (a record saved broken) stays as it is stored. @param {() => unknown[] | null} read @param {unknown} stored */
function saidOr(read, stored) {
  try { return read()?.filter(Boolean) ?? stored; } catch { return stored; }
}

/** The record with the words of those pages in place of what their parts store. @param {any} settlement @param {{ publicDossier?: boolean }} [page] whose page it is: a maker's, unless told @returns {any} */
export function asPagesSay(settlement, { publicDossier = false } = {}) {
  const s = printRecordOf(settlement, { audience: 'owner' });
  const { economicState: eco, economicViability: via, resourceAnalysis: res } = s;
  const sayings = (/** @type {string} */ tab) => saidOr(() => sayingsOn(s, tab), []);
  return {
    ...s,
    ...(eco ? { economicState: { said: saidOr(() => economicsSaid(s, publicDossier), eco), safetyProfile: { plotHooks: eco.safetyProfile?.plotHooks } } } : {}),
    ...(via ? { economicViability: { said: saidOr(() => outlookSaid(s), via), plotHooks: via.plotHooks } } : {}),
    ...(res ? { resourceAnalysis: { said: saidOr(() => resourcesSaid(s, publicDossier), res) } } : {}),
    // the names stay in their lists: a longer one that stands is not the removed one's (namesStanding.js)
    ...(s.institutions ? { institutions: list(s.institutions).map((i) => ({ name: i?.name })) } : {}),
    // a person's first look is on no page, and a trouble of today says what stands, not what it once left
    ...(s.npcs ? { npcs: list(s.npcs).map((n) => ({ ...npcGoalShownOf(s, n), presentation: { behaviour: dealingShown(n, s) } })) } : {}),
    ...(s.history?.currentTensions ? { history: { ...s.history, currentTensions: list(s.history.currentTensions).map((t) => ({ ...t, description: tensionDescriptionShown(s, t) || t?.issue, lastingEffects: null })) } } : {}),
    ...(s.culturalIdentity ? { culturalIdentity: { label: s.culturalIdentity.label } } : {}), // of what a people are like, the pages print the name alone
    availableServices: saidOr(() => servicesSaid(s), s.availableServices), defenseProfile: saidOr(() => defenceSaid(s, publicDossier), [s.defenseProfile, eco?.safetyProfile]),
    said: {
      overview: saidOr(() => Object.values(overviewIdentityOf(s, { publicDossier })), []),
      institutions: [saidOr(() => institutionsSaid(s), s.institutions), sayings('institutions')],
      people: [saidOr(() => list(s.npcs).map((n) => houseMarkShown(n, s)), []), sayings('npcs')],
      powers: [sayings('power'), saidOr(() => [...powerSaysReady()?.(s).values() ?? []].flat().map((row) => row.text), [])], crises: [saidOr(() => composeCrisisPage(s), s.stress), sayings('crisis')], traditions: sayings('traditions'), history: sayings('history'), days: saidOr(() => daysSaid(s), []),
      rumours: saidOr(() => townRumorWordsOf(s).flatMap((r) => [r.telling, r.heard, r.so]), []),
    },
    structuralViolations: [], structuralSuggestions: [],
  };
}
