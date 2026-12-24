/**
 * viewModelBodySlices.js — the four settlement-body chapters of the PDF view
 * model, moved out of viewModel.js verbatim by THE DECOMPOSITION WAVE (lane D).
 *
 * economicsSlice, defenseSlice, servicesSlice and resourcesSlice: the four
 * slices that read the settlement itself rather than the AI overlay, the
 * identity strip or the narrative tail. buildViewModel in the head still calls
 * them in the same order with the same arguments, so the assembled view model
 * is unchanged. exploitName and normalizeIncomeSources moved with them — the
 * economics slice was their only reader.
 *
 * Shared readers (stressArray, foodCore, avgScore) come from
 * ./viewModelPrimitives.js, which the head reads too; nothing here imports the
 * head, so there is no cycle.
 */
import { commoditiesListed } from '../../domain/display/commoditiesShown.js';
import { printedName } from '../../domain/display/printedNames.js';
import { criminalOpEcon } from '../../domain/criminalOpRole.js';
import { criminalOpNote, deriveCriminalStructure, deriveSupportingCapabilities,
  deriveDefenseReadiness, deriveArmedForces, deriveGuardAssessment,
  deriveDefenseVulnerabilities, DEFENSE_STRESS_STATUS, criminalOpMark, deriveSafetyLine } from '../../domain/display/defenseDisplay.js';
import { deriveNotableAbsences } from '../../domain/display/servicesDisplay.js';
import { fixesShown, outlookItemShown } from '../../domain/display/outlookShown.js';
import { isViabilityItem } from '../../domain/display/viabilityFilter.js';
import { entityIdFor } from '../../domain/dossier/entityLinks.js';
import { customSupplyChainViewModel } from './customSupplyChains.js';
import { stressArray, foodCore, avgScore } from './viewModelPrimitives.js';
import { institutionDisplayName, institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js'; // NAMES BUILD 6 (CN-4): "Needs" through the door; the slice's `name` stays the display name, a join key
import { resourceGapLines, exploitationGroupsShown, housesStillNeeded } from '../../domain/display/validationOnPage.js';
import { crisisSummaryForSurface } from '../../domain/crisis/crisisSummaryVantage.js'; import { pickKeyOf } from '../../domain/display/pickKey.js';
import { deriveProsperityPosture } from '../../domain/display/dossierViewModel.js'; import { outputInWords } from '../../domain/display/outputInWords.js';
import { foodBlockShown } from '../../domain/display/foodCarrier.js'; // TAIL-EXPORTS-PDF batch 1
import { tradeListsAsPrinted } from '../../domain/display/tradeListDisplay.js'; // TAIL-EXPORTS-PDF batch 1
import { impliedGroundsOnPage } from '../../domain/facts/houseInputAtHand.js'; // LEFT-PDF L19: the grounds the Resources tab reads
import { saidAbundant } from '../../domain/display/resourcesSaid.js';

// Pull the human resource name off an exploitation chain entry (engine stores
// it as `rawResource`; tolerate a few legacy shapes + bare strings).
export const exploitName = (c) =>
  typeof c === 'string' ? c : (c?.rawResource || c?.resource || c?.chainKey || c?.name || '');

// UPKEEP-14 (the bar's carried HIGH, the chair's ruling (j)): a chain prints under the name its record holds, through the
// leaf every print site of a chain's name reads; the import sits beside its one reader.
import { chainPrintName } from '../../domain/display/chainPrintName.js';
import { pageSaysEntrepot } from '../../domain/display/entrepotShown.js';
import { safetyShownOf } from '../../domain/display/safetyShown.js'; // PAGE-1 SAFETY: the label's one reader
import { criminalHouseNameShown } from '../../domain/display/criminalHouseNameShown.js'; // one house, one name
import { safetyLineSaidOnce } from '../../domain/display/guardLineUnderTheLaw.js';
import { crimeKindsShown } from '../../domain/display/crimeKindsShown.js';
import { isVeiled, veilGroupingsOf } from '../../domain/display/galleryVeil.js';
import { complexityLabelShown } from '../../domain/display/labelBands.js'; // SEAM-PDF item 3: the tab's label (the chapter and the journal read it)

export function economicsSlice(active) {
  const s = active || {};
  const ec = s?.economicState || {};
  const v = s?.economicViability || {};
  const ra = s?.resourceAnalysis || {};
  const sp = ec?.safetyProfile || {};

  // Economic flows / chains
  // UPKEEP-14 (j): the name is the record's label as the page prints it (`chainPrintName`), never a stand-in; a chain
  // with no name is not printed (the Foundry journal prints each row's name: "- **Chain**" named none of them).
  const chains = (ec?.activeChains || []).filter((c) => chainPrintName(c, s).label).map(c => ({
    name: String(printedName(chainPrintName(c, s).label)),
    status: c?.status || 'productive',
    processingInstitutions: c?.processingInstitutions || c?.processing || [],
    outputs: c?.outputs || [],
    dependency: c?.dependency || null,
    incomeContribution: c?.incomeContribution ?? null,
    description: c?.description || null,
    hooks: c?.plotHooks || [],
    isService: c?.isService || c?.kind === 'service',
  }));

  // §14 — confirmed custom supply chains (display-only; separate from the
  // simulated activeChains so they never feed impairment math).
  const customChains = (ec?.customChains || []).map(customSupplyChainViewModel);

  // Shadow economy
  const shadow = sp?.shadowEconomy || s?.shadowEconomy || {};

  return {
    prosperity:         ec.prosperity || null,
    prosperityInCrisis: deriveProsperityPosture(s).inCrisis, // ruling 1(a): the label's ordinary-years sentence, or null
    economicComplexity: complexityLabelShown(ec) || null,
    outputInWords:      outputInWords(s), // PAGE-1 OUTPUT (F3b): no grade out of 100; what the town's work yields, in words (the tab's one reader)
    tradeAccess:        ec.tradeAccess || s?.config?.tradeRouteAccess || null,
    incomeSources:      normalizeIncomeSources(ec.incomeSources || []),
    primaryExports:     ec.primaryExports || [], primaryImports: ec.primaryImports || [],
    customTradeLabels:  ec.customTradeLabels || { exports: [], imports: [] },  // §14 — mark these custom
    tradeLabelSources:  { native: ec.nativeTradeLabels || {}, custom: ec.customTradeEndpoints || {} },
    customCategoryExports: ec.customCategoryExports || {},  // §14 — folded category → [member good names]
    customCategoryImports: ec.customCategoryImports || {},
    tradeLinks:         ec.tradeLinks || [],   // §14 Phase 3b — good-level neighbour trade
    localProduction:    ec.localProduction || [],
    tradeDependencies:  ec.tradeDependencies || [],
    necessityImports:   Array.isArray(ec.necessityImports) ? ec.necessityImports.length > 0 : !!ec.necessityImports, // row 1513: an empty list is no necessity
    isEntrepot:         pageSaysEntrepot(ec.activeChains), // TAIL-EXPORTS-PDF-3 (ruling E21): the tag where a chain on the page is an entrepôt, as the Economics tab's flows say it
    safetyHooks:        sp?.plotHooks || [],
    // pdf-6: the COMPLEMENT of the Viability filter — only the dependency/
    // resource-chain/opportunity/food issues belong on the Economics chapter, so
    // a single engine issue prints in exactly one chapter (never twice).
    viabilityIssues:    (v?.issues || []).filter(iss => !isViabilityItem(iss) && iss?.severity !== 'by_design' && iss?.type !== 'stress_consequence').map(iss => ({
      severity: iss?.severity === 'dependency' ? undefined : iss?.severity, // a kind of the checks, not a grade
      title: outlookItemShown(iss).title,
      description: typeof iss?.description === 'string' ? outlookItemShown(iss).description : iss?.description,
      institution: iss?.institution,
      priorityNote: iss?.priorityNote,
      suggestedFixes: fixesShown(iss?.suggestedFixes), // sheet 10, row 1148: the food fixes in the page's words
    })),
    viabilityHooks:     v?.plotHooks || [],
    // TAIL-EXPORTS-PDF batch 1 (ruling E1): the tab's food row (foodCarrier.js :: foodBlockShown) for every reader of the
    // slice (the chapter's headline, the journal's lede), not the viability view's: "imports make up some of the gap"
    // under a siege whose tab row brings nothing in.
    // (the residual's share keeps the canon's 0 where no gap is left: parityContract.js SHARED_FIELDS, food.deficitPct)
    foodBalance: (() => {
      const shown = foodBlockShown(s, {
        ...foodCore(v),
        agricultureModifier: v?.metrics?.foodBalance?.agricultureModifier ?? null,
        stressModifier: v?.metrics?.foodBalance?.stressModifier ?? null,
        summary: v?.foodSecurity?.summary || v?.metrics?.foodBalance?.summary || null,
      });
      return shown ? { ...shown, deficitPct: shown.deficitPct ?? 0 } : shown;
    })(),
    // TAIL-EXPORTS-PDF batch 1 (ruling E1): the exports as the tab prints them, and whether a siege stops trade
    // (tradeListDisplay.js :: tradeListsAsPrinted), for the headline that names what the place sells.
    exportsShown:       tradeListsAsPrinted(s).exports,
    tradeStopped:       tradeListsAsPrinted(s).tradeStopped,
    criticalImports:    ra?.imports?.critical || [],
    chains,
    customChains,
    serviceChains:      chains.filter(c => c.isService),
    shadowEconomy: {
      captureRate:
        shadow?.captureRate ??
        (typeof sp?.blackMarketCapture === 'number'
          ? sp.blackMarketCapture
          : sp?.blackMarketCapture?.score) ??
        null,
      // Operations = the safety profile's criminal institutions (same source the
      // web Economics tab uses), each tagged with its economic role.
      operations: (sp?.criminalInstitutions || []).map((name) => ({
        name,
        econ: criminalOpEcon(name),
      })),
      // Criminal supply chains = the criminal-economy category of active chains.
      criminalChains: (ec?.activeChains || [])
        .filter((c) => c?.needKey === 'criminal_economy')
        .map((c) => `${String(c?.chainId || '').replace(/_/g, ' ')} · ${c?.status || 'active'}`.trim()),
      crimeTypes: sp?.crimeTypes || shadow?.crimeTypes || [],
    },
    // Normalize exploitation to resource-name arrays the section renders
    // directly. Engine shape is { fullyExploited, partiallyExploited,
    // unexploited }, each a chain object whose resource lives in `rawResource`.
    resourceExploitation: {
      full:        (ra?.exploitation?.fullyExploited || []).map(exploitName).filter(Boolean),
      partial:     (ra?.exploitation?.partiallyExploited || []).map(exploitName).filter(Boolean),
      unexploited: (ra?.exploitation?.unexploited || []).map(exploitName).filter(Boolean),
    },
    terrainCriticals: ra?.terrainCriticals || [],
  };
}

export function defenseSlice(active) {
  const s = active || {};
  const dp = s?.defenseProfile || {};
  const sp = s?.economicState?.safetyProfile || {};
  const stress = stressArray(s);

  // Defense readiness rows (reframed threat assessment) + grouped armed forces,
  // both shared with the web Defense tab via deriveDefenseReadiness/Forces.
  const threatReadiness = deriveDefenseReadiness(s);
  const armedForces = deriveArmedForces(s);

  // Active military status override (from stress). Match on the stressor TYPE the
  // engine emits, via the SHARED DEFENSE_STRESS_STATUS set the web DefenseTab uses,
  // so print and screen can never drift (pdf-4).
  // #29 (STYLE-RULINGS §1(c)): Defence prints the watch's vantage of the crisis summary; the crisis
  // page keeps the full text.
  const militaryEntry = stress.find(x => DEFENSE_STRESS_STATUS[x?.type]);
  const militaryStress = militaryEntry ? { ...militaryEntry, summary: crisisSummaryForSurface(militaryEntry, s?.name, 'defence', undefined, pickKeyOf(s, s?.name), s) } : militaryEntry;

  // Criminal architecture. Operations come from the safety profile's criminal
  // institutions (the source the web Defense tab uses), each carrying an
  // enforcement note; criminalStructure classifies the overall organization.
  const criminalCapture = s?.powerStructure?.criminalCaptureState || sp?.criminalCapture || null;
  // X-50 (BOILERPLATE ONCE): two operations that fall to the same note (the catch-all, or two
  // names one rule matches) carry it on the first only, as the screen Defense tab prints it.
  // SEAM-PDF item 1 (2026-11-17; BAR6-CRIME's LAW 8 8e.crime, C8633): each operation carries the mark its own house's card
  // prints ("Stopped by the siege."), read through the Defense tab's one reader (`defenseDisplay.js :: criminalOpMark`).
  // A to Z by the house printed, before the notes are given out (LISTS 169 with 58): the first that shares a note carries it.
  const criminalOps = orderByName(sp?.criminalInstitutions || [], (name) => (typeof name === 'string' ? criminalHouseNameShown(name, s) : '')).map((name, i, all) => ({
    name,
    mark: criminalOpMark(s, name),
    note: all.slice(0, i).some((prev) => criminalOpNote(prev) === criminalOpNote(name)) ? null : criminalOpNote(name),
  }));
  // THE MAKER'S HIDING HOLDS IN PRINT (row 1508), as on the page: a copy whose criminal architecture is hidden names no
  // structure, kind of crime or criminal power, and every line of a veiled copy is a reader's, answered on what it shows.
  const audience = veilGroupingsOf(s).length > 0 ? 'reader' : 'owner';
  const crimeVeiled = isVeiled(s, 'block:defense.criminalStructure');
  const criminalStructure = crimeVeiled ? null : deriveCriminalStructure(s);
  const safetyLine = safetyLineSaidOnce(deriveSafetyLine(s, { audience }), s, { audience });
  const criminalFaction = (s?.powerStructure?.factions || []).find(f => (f?.category || '').toLowerCase() === 'criminal') || null;
  const orderHooks = sp?.plotHooks || [];

  return {
    scores:                dp.scores || {},
    scoreAvg:              avgScore(scoresAsShown(s, dp.scores)), // P9b (G48): the mean of the scores as printed
    threatReadiness,
    militaryStress,
    readiness:             dp.readiness || null,
    guardAssessment:       deriveGuardAssessment(s, { audience, shipped: audience === 'reader' }), // S-D-Y1-e: the owner's document, or a veiled copy's reader
    institutions:          dp.institutions || {},
    armedForces,
    safetyLabel:           safetyShownOf(s).band, // sheet 10, row 1120: the mark alone
    safetyRatio:           sp.safetyRatio,
    criminalInstitutions:  sp.criminalInstitutions || [],
    crimeTypes:            sp.crimeTypes || [],
    safetyLine, // the page's paragraph on public order
    crimeKinds:            crimeVeiled ? [] : crimeKindsShown(s, safetyLine), // each kind of crime with its lines, as the page prints them
    blackMarketCapture:    sp.blackMarketCapture || null,
    // foodSecurity lives on economicState (economicGenerator), not
    // economicViability; prefer the defense profile's disaster score when the
    // generator persists one, keep the old path for legacy saves.
    foodResilience:        s?.defenseProfile?.scores?.disaster ??
                           s?.economicState?.foodSecurity?.resilienceScore ??
                           s?.economicViability?.foodSecurity?.resilienceScore ?? null,
    tradeAccess:           s?.config?.tradeRouteAccess || null,
    stress,
    criminalCapture,
    criminalOps,
    criminalStructure,
    criminalFaction:       crimeVeiled ? null : criminalFaction,
    orderHooks,
    // Computed from defense scores + institution presence, mirroring the web
    // Defense tab (the engine does not emit these as fields).
    supportingCapabilities: deriveSupportingCapabilities(s),
    vulnerabilities: deriveDefenseVulnerabilities(s)
      .map((violation) => typeof violation.reason === 'string' ? violation.reason.trim() : '')
      .filter(Boolean),
    // Surfaced for defenseHeadline (it reads def.magicDependency).
    // ⛔ ITS TWIN `magicalCapability` IS GONE: no writer produces the key (see the note
    // in viewModel.js's anchor slice), and nothing read THIS copy of it at all — the one
    // reader in the estate took the anchor's. A slice field with no writer and no reader
    // is not a seam waiting to be used; it is a claim the record does not support.
    magicDependency: !!dp?.magicDependency,
  };
}

export function servicesSlice(active) {
  const s = active || {};
  const institutions = s?.institutions || [];
  const detailed = institutions.map(inst => ({
    // Phase-D anchor identity — matches the index entry built off this raw inst.
    id: inst?.id || entityIdFor('institution', inst),
    // §934.13 — the slice carries the DISPLAY label, so the paid document and the screen
    // print one word. The anchor `id` just above is built from the RAW inst and is
    // untouched: it is an identity, not a word.
    name: institutionDisplayName(inst) || 'Institution',
    category: inst?.category || 'other',
    subCategory: inst?.subCategory || inst?.type || null,
    status: inst?.status || 'healthy',
    statusReason: inst?.statusReason || inst?.statusNote || null,
    servicesOffered: inst?.servicesOffered || inst?.services || [],
    chainDepth: inst?.chainDepth ?? null,
    source: inst?.source || null,
    notableUnits: inst?.notableUnits || null,
    notes: inst?.notes || null,
    staffing: inst?.staffing || null,
    // Extra detail: surface any narrative/structural fields the engine emits
    // §373 — the schema key is `desc` and the catalog producer writes it; the custom arm
    // writes `description`. `desc` reads first so a DM edit wins over generated text.
    description:    inst?.desc || inst?.description || null,
    leader:         inst?.leader || inst?.headedBy || inst?.master || null,
    building:       inst?.building || inst?.location || inst?.quarter || null,
    founded:        inst?.founded || inst?.foundedYear || null,
    prominence:     inst?.prominence || inst?.scale || null,
    capacity:       inst?.capacity || null,
    requirements:   inst?.requirements || inst?.dependencies || [],
    products:       inst?.products || inst?.outputs || [],
    customers:      inst?.customers || inst?.clientele || [],
    // §353.3 — dead read arms removed: no institution producer, admission-schema row or edit
    // path has ever written a strain-list key here; the section renders nothing for an empty list.
    pressures:      [],
    plotHooks:      inst?.plotHooks || [],
    tags:           inst?.tags || [],
  }));

  // Health stats per category
  const byCat = {};
  for (const inst of detailed) {
    const cat = inst.category;
    if (!byCat[cat]) byCat[cat] = { total: 0, impaired: 0, degraded: 0, vulnerable: 0, healthy: 0 };
    byCat[cat].total++;
    const st = (inst.status || 'healthy').toLowerCase();
    if (byCat[cat][st] != null) byCat[cat][st]++;
  }

  const totals = {
    total: detailed.length,
    impaired:  detailed.filter(i => (i.status || '').toLowerCase() === 'impaired').length,
    degraded:  detailed.filter(i => (i.status || '').toLowerCase() === 'degraded').length,
    vulnerable: detailed.filter(i => (i.status || '').toLowerCase() === 'vulnerable').length,
  };

  return {
    available:      s?.availableServices || {},
    activeChains:   s?.economicState?.activeChains || [],
    tier:           s?.tier || null,
    institutions,
    detailed,
    categoryHealth: Object.entries(byCat).map(([cat, h]) => ({ category: cat, ...h })),
    totals,
    // Computed (expected-for-tier minus available) — the engine doesn't emit
    // this; the web ServicesTab derives it the same way.
    notableAbsences: deriveNotableAbsences(s?.tier, s?.availableServices),
  };
}

/** EXPORTS-B3: the houses an unexploited chain still needs, under the Resources tab's own word (ResourceChainCard's
 * "Needs:" line); none, no line. @param {string[]} names */
const needsLine = (names) => (names.length ? `Needs: ${names.join(', ')}` : null);

export function resourcesSlice(active) {
  const s = active || {};
  const ra = s?.resourceAnalysis || {};
  const cfg = s?.config || {};

  // Convert exploitation lists into chain-flow rows. Engine keys are
  // { fullyExploited, partiallyExploited, unexploited } (resourceGenerator
  // evaluateInstitutions); fall back to the display key for legacy saves.
  // Entries are RESOURCE_CHAINS objects — resource in `rawResource`,
  // processing in `processingInstitutions[]`, outputs in `finalProducts[]`.
  const exp = ra?.exploitation || {};
  const EXP_KEYS = { full: 'fullyExploited', partial: 'partiallyExploited', unexploited: 'unexploited' };
  const chainRows = [];
  // P1 (W2-C-LEAVES-3; SHARED LINES of this file, the grade's own): the grade a row prints is the Resources tab's,
  // read through ONE reader (validationOnPage.js :: exploitationCardShown): a card filed Unexploited that a chain
  // works here is printed Partial, with no processing or output: the filed ones are the chain table's promise, not
  // the record. The Foundry journal reads these rows too.
  const shownOf = new Map();
  for (const group of Object.values(exploitationGroupsShown(s))) for (const x of group) shownOf.set(x.card, x);
  for (const [which, engineKey] of Object.entries(EXP_KEYS)) {
    for (const item of (exp?.[engineKey] || exp?.[which] || [])) {
      const shown = item && typeof item === 'object' ? shownOf.get(item) : null;
      if (typeof item === 'string') {
        if (item) chainRows.push({ resource: item, status: which, processing: null, output: null });
      } else if (item) {
        const resource = item?.rawResource || item?.resource || item?.chainKey || item?.name || '';
        if (!resource) continue;
        // W2-C-LEAVES-8 (the observed-shape readers after the line's merge): each legacy key of the persisted entry is
        // read once, for both rows below.
        const quality = item?.quality || null, accessibility = item?.accessibility || null, houses = item?.processingInstitutions || [];
        if (shown && shown.stage !== which) {
          chainRows.push({ resource, status: shown.stage, processing: null, output: null, chainStatus: null, quality, accessibility });
          continue;
        }
        chainRows.push({
          resource,
          status: which,
          // The PROCESSING names are institution keys and the chapter PRINTS them
          // (ResourcesProduction's ChainRow), so they leave through the display seam here —
          // the join happens in this line and the renderer can no longer tell one name from
          // the next. Same rule as `servicesSlice` above: a print goes through the seam, and
          // an unmapped name passes through as itself.
          // W2-C-LEAVES-SIDE (the twin of #452; the processing column only): an Unexploited row names only the houses the
          // live roster does not hold, by the reader the tab's "Needs:" line reads (validationOnPage.js :: housesStillNeeded).
          // EXPORTS-B3 (EXPORTS-MEASURE-1 B3, the chair's ruling: candidate A with the tab's word): the row prints what
          // the tab's card (ResourcesTab.jsx :: ResourceChainCard) prints and no more. A worked chain names no houses and
          // no goods: the Full card prints neither, the Partial card no house and no finished good (its intermediate goods
          // are not carried: a surface with no room prints less). An unexploited one names the houses it still needs
          // under the tab's own word "Needs:" (the PDF and the journal both print this string), and the first two goods
          // the tab's card shows. Guard: tests/pdf/resourceChainsLikeTheTab.test.jsx.
          processing: which === 'unexploited'
            ? (needsLine(orderByName(housesStillNeeded(s, houses).map((n) => institutionDisplayNameShownIn(n, s) || n), (n) => n)))
            : null,
          output: which === 'unexploited'
            ? ((item?.finalProducts || item?.outputs || []).slice(0, 2).join(', ') || null)
            : null,
          chainStatus: item?.chainStatus || null,
          quality,
          accessibility,
        });
      }
    }
  }

  // Split nearby resources into depleted vs abundant
  const allNearby = ra.nearbyResources || cfg.nearbyResources || [];
  // LEFT-PDF L19 (BRIEF-LEFT, the sixth chair, 2026-11-17; BIRTH-3's P6 item 1; vetoable by the owner): THE LAND LIST
  // READS WHAT THE RESOURCES TAB READS. The tab reads the grounds the houses prove off the stored record
  // (`houseInputAtHand.js :: impliedGroundsOnPage`, BIRTH-2's BR4 (b) and BR5): a ground used up joins "Depleted" (and
  // leaves the grounds of plenty), a ground a house proves there that the record's list does not hold is printed under the
  // list's own title, never as "Abundant" (`nearbyProven`). The PDF printed the stored lists alone (172 towns of the
  // census's 720 at e0242a12a). The stored record is untouched.
  const implied = impliedGroundsOnPage(s);
  const depletedSet = new Set([...(cfg.nearbyResourcesDepleted || []), ...implied.used]);
  // each A to Z by the name printed, in the PDF and in the module alike (LISTS 168)
  const depleted  = byGroundName([...allNearby.filter(k => depletedSet.has(k)), ...[...depletedSet].filter(k => !allNearby.includes(k))]);
  const said      = saidAbundant(cfg, allNearby.filter(k => !depletedSet.has(k))); // the maker's word on which are abundant, as the tab reads it
  const abundant  = byGroundName(said.abundant);
  const proven    = byGroundName([...said.there, ...[...new Set(implied.there)].filter(k => !allNearby.includes(k))]);

  return {
    terrain:            ra.terrain || null,
    strategicValue:     ra.strategicValue || null,
    economicStrengths:  ra.economicStrengths || [],
    exploitation:       exp,
    imports:            ra.imports || {},
    chainRows,
    exploitationEntries: exploitationEntriesOf(s), // row 1516: what the PDF's Resource exploitation prints
    nearbyResources:    allNearby,
    nearbyDepleted:     depleted,
    nearbyAbundant:     abundant,
    nearbyProven:       proven,   // LEFT-PDF L19: the grounds the houses prove, printed under no word of plenty
    nearbyCustom:       cfg.nearbyResourcesCustom || [],   // §14 — gold-tint these
    availableCommodities: commoditiesListed(s).map((c) => c.label), // the raw commodities, as the tab lists them
    // resourceAnalysis emits exports/gaps/priorityNotes (resourceGenerator); the
    // old exportPotential/structuralGaps/v.priorityNotes reads never resolved.
    exportPotential:    ra?.exports || ra?.exportPotential || s?.exportPotential || [],
    // READER-R1 (the chair's rulings 1 and 3): the DM document prints the record-read gap
    // lines, in the house voice, and neither the generator's raw gap rows nor its priority
    // notes (the sliders' text); the web tab reads the same helper.
    priorityNotes:      [],
    structuralGaps:     resourceGapLines(s),
    terrainEffects:     ra?.terrainEffects || s?.terrainEffects || ra?.featureEffects || [],
    terrainCriticals:   ra?.terrainCriticals || [],
    terrainAdvantages:  ra?.terrainAdvantages || [],
  };
}

/**
 * normalizeIncomeSources — engine emits incomeSources as either:
 *   - array of { source, percentage }   (percentage = 0..100)
 *   - array of { source, value }        (raw economy units)
 * If percentages don't sum to ~100, treat as raw values and re-derive percent.
 * The bar fill and the label MUST agree, otherwise the page reads broken.
 */
export function normalizeIncomeSources(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return [];
  // Zero-amount sources are dropped HERE (PDF-side): a zero source has no bar to
  // draw and would only add noise / risk a degenerate total where the bar fill
  // and label MUST agree. The screen may still list such sources; this is a
  // per-surface formatting choice, not a data disagreement. (See the
  // PARITY_EXEMPT contract in domain/display/parityContract.js.)
  const items = arr.map(s => ({
    ...s,
    raw: s?.percentage ?? s?.value ?? s?.amount ?? 0,
  })).filter(s => Number(s.raw) > 0);
  if (items.length === 0) return [];
  const total = items.reduce((n, s) => n + Number(s.raw), 0);
  // If the original "percentage" field already adds to ~100 (±5), trust it.
  const pctSum = arr.reduce((n, s) => n + Number(s?.percentage || 0), 0);
  const usePctField = pctSum >= 95 && pctSum <= 105;
  return items.map(s => ({
    ...s,
    percentage: usePctField
      ? Number(s.percentage || 0)
      : (total > 0 ? (Number(s.raw) / total) * 100 : 0),
  }));
}
import { scoresAsShown } from '../../domain/facts/beastsReadiness.js'; // P9b (RULING G48): the mean reads the scores as printed (the beasts grade read against the need); at the end of the file, so no cited line moves
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31; at the end of the file, so no cited line moves
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { RESOURCE_DISPLAY_LABELS } from '../../domain/display/resourceDisplayName.js';
import { humanize as humanizeGround, label as groundLabel } from './format.js';

/** Nearby grounds A to Z by the name both exports print. @param {string[]} keys @returns {string[]} */
function byGroundName(keys) {
  return orderByName(keys, (k) => (Object.hasOwn(RESOURCE_DISPLAY_LABELS, k) ? /** @type {Record<string, string>} */ (RESOURCE_DISPLAY_LABELS)[k] : humanizeGround(goodNamePrinted(groundLabel(k)))));
}
import { fullCardWordUnderSiege } from '../../domain/display/economicsCrisisMarks.js';
import { plainGoodName } from '../../domain/display/tradeListDisplay.js';
import { resourceDisplayName } from '../../domain/display/resourceDisplayName.js';
import { upperFirst } from '../../domain/display/labelCase.js';

/** The state each stage prints, in the order the chapter prints the stages. @type {ReadonlyArray<readonly ['full'|'partial'|'unexploited'|'failed', string]>} */
const STAGE_WORDS = Object.freeze([['full', 'Fully exploited'], ['partial', 'Partially exploited'], ['unexploited', 'Unexploited'], ['failed', 'Failed this year']]);

/**
 * WHAT THE LAND YIELDS AND WHO WORKS IT (row 1516), as the Resources page's own entry says it (ResourcesTab.jsx ::
 * LedgerCard, the same readers): the resource, its state (under a siege, the siege's word), what it is worth, the houses
 * still needed, the goods and what it draws on. A worked resource names no goods the page's card does not; one whose
 * filed state the record moved names its resource and value alone.
 * @param {any} s the settlement record
 */
function exploitationEntriesOf(s) {
  const groups = exploitationGroupsShown(s);
  const listed = (/** @type {unknown[]} */ xs) => upperFirst(xs.filter((x) => typeof x === 'string' && x).join(', '));
  return STAGE_WORDS.flatMap(([stage, word]) => orderByName(groups[stage].map(({ card, moved }) => {
    const c = /** @type {any} */ (card);
    const open = stage === 'unexploited';
    const goods = moved || !(open || stage === 'partial') ? [] : [...(c.intermediateGoods || []).map(plainGoodName), ...(open ? (c.finalProducts || []).slice(0, 2) : [])];
    return {
      name: plainGoodName(resourceDisplayName(c.rawResource)),
      state: String(upperFirst((stage === 'full' && fullCardWordUnderSiege(s, c)) || word)),
      value: stage !== 'failed' && c.exportValue ? String(upperFirst(`${c.exportValue} value`)) : null,
      needs: open ? orderByName(housesStillNeeded(s, c.processingInstitutions).map((n) => String(printedName(institutionDisplayNameShownIn(n, s) || n))), String).join(', ') : '',
      goods: listed(goods.map((g) => printedName(goodNamePrinted(g)))),
      drawsOn: stage === 'failed' || (open && moved) ? '' : listed(Array.isArray(c.dependsOn) ? c.dependsOn : []),
    };
  }), (e) => e.name));
}
