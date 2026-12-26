import { economicsViewOf } from '../new/tabs/economicsView.js';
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

/**
 * townPages/saidOnPages.js: THE RECORD AS ITS PAGES SAY IT, for whoever asks which pages still name a thing (heldNames.js). Economics, Outlook and
 * Resources print little of what their parts of the record hold as it is stored: a price, a want or a check of the forge names a good that no page
 * says. Each of the three is read here by the functions its own page reads, for its maker. Every other part prints what it stores.
 */

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);

/** What Economics prints of the settlement's trade, income and supply. @param {any} s */
function economicsSaid(s) {
  const v = economicsViewOf({ settlement: s, offerAudience: 'owner' });
  if (!v) return null;
  return [
    ...v.shownExports.map((e) => goodNamePrinted(tradePillWord(e, 'exports'))), ...v.shownImports.map((e) => goodNamePrinted(tradePillWord(e, 'imports'))),
    ...neededNamesOf(v.unmetNeeds), ...v.shownLocal.map((e) => goodNamePrinted(String(e).replace(/_/g, ' '))),
    ...list(v.food?.rows).map((r) => r.name), v.food?.sentence, v.storesLine, v.foodwaysLine, v.shadow?.dragDesc,
    ...list(s.economicState.incomeSources).flatMap((src) => [incomeDisplayName(src), incomeDescShown(s, src)]), ...revenuesOffTheLists(s).flatMap((r) => [r.text, r.desc]),
    ...v.chains.flatMap((chain) => {
      const shown = chainPrintName(chain, s);
      const facts = chainFlowFacts(chain, list(s.institutions).map((i) => i?.name || ''), shown, s);
      return [shown.label, facts.resource, ...facts.institutions.map((i) => i.name), ...chainOutputsOnCard(chain, s, { audience: 'owner' }).slice(0, 3).map((o) => printedName(goodNamePrinted(o))), chainNeedLine(chain, s), chain.entrepot && !chain.dependency ? chain.entrepotNote : '', chain.magicNote];
    }),
    ...list(s.economicState.institutionalServices).flatMap((svc) => [svc.label, ...serviceOutputsOnCard(svc, s, { audience: 'owner' }).slice(0, 3)]),
  ];
}

/** What Outlook prints. @param {any} s */
function outlookSaid(s) {
  const v = s.economicViability;
  const o = outlookOf(s, v, false);
  return [summaryOf(s, v, false), ...[...o.criticalIssues, ...o.otherIssues, ...o.filteredWarnings, ...o.stressConsequences].flatMap((i) => [i.title, i.description, i.impact, i.priorityNote, ...list(i.suggestedFixes)]),
    ...o.byDesignIssues.flatMap((i) => [i.institution, i.title, i.description, i.reason])];
}

/** What Resources prints. @param {any} s */
function resourcesSaid(s) {
  const res = s.resourceAnalysis;
  const grounds = groundsOf(s);
  const { unexploited, partial, full, failed } = exploitationOf(s);
  // each stage prints its own part of a card (ResourcesTab.jsx :: LedgerCard); one that a chain works after all prints no goods
  const made = [...unexploited.map((x) => ({ ...x, last: 2 })), ...partial.map((x) => ({ ...x, last: 0 }))].filter((x) => !x.moved).map(({ card, last }) => [...list(card.intermediateGoods), ...list(card.finalProducts).slice(0, last)]);
  return [...grounds.abundant.map(grounds.fmtKey), ...grounds.available.map(grounds.fmtKey), ...grounds.depleted.map(grounds.fmtKey), ...strengthsOf(res), ...exportsOf(res, s).flatMap((e) => [e.product || e.good || e.name, e.reason]),
    ...[...unexploited, ...partial, ...full, ...failed].map((x) => resourceDisplayName(x.card.rawResource)), ...made.flat(2), ...unexploited.flatMap((x) => list(housesStillNeeded(s, x.card.processingInstitutions)))];
}

/** A page's words as strings; what the page cannot read (a record saved broken) stays as it is stored. @param {() => unknown[] | null} read @param {unknown} stored */
function saidOr(read, stored) {
  try { return read()?.filter((w) => typeof w === 'string' && w) ?? stored; } catch { return stored; }
}

/** The record with the words of those pages in place of what their parts store. @param {any} s @returns {any} */
export function asPagesSay(s) {
  const { economicState: eco, economicViability: via, resourceAnalysis: res } = s;
  return {
    ...s,
    ...(eco ? { economicState: { said: saidOr(() => economicsSaid(s), eco), safetyProfile: eco.safetyProfile } } : {}),
    ...(via ? { economicViability: { said: saidOr(() => outlookSaid(s), via), plotHooks: via.plotHooks } } : {}),
    ...(res ? { resourceAnalysis: { said: saidOr(() => resourcesSaid(s), res) } } : {}),
    structuralViolations: [], structuralSuggestions: [],
  };
}
