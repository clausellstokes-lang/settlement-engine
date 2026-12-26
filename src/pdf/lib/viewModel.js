/**
 * viewModel — translate a settlement save into PDF-ready slices.
 *
 * This is the single source of truth for what the PDF renders. Sections never
 * reach into deeply nested optional paths themselves; they read pre-shaped
 * slices keyed by section.
 *
 * The companion principle is "parity by default": if the on-screen tab shows
 * a field, the corresponding slice surfaces it. Sections then choose what
 * to render and how.
 *
 * Returned shape:
 *   raw             — original settlement object
 *   ai              — original aiSettlement (or null)
 *   active          — whichever of the two the user is currently looking at
 *   narrativeMode   — true iff AI is actually being used
 *   aiDailyLife     — five dawn-to-night prose passages (or null)
 *
 *   summary, identity, overview, daily, power, economics, defense, services,
 *   resources, viability, history, npcs, hooks, relationships, aiAppendix
 *     — pre-shaped slices.
 */

import { flag } from '../../lib/flags.js';
import { sharesSentence } from '../../domain/display/sharedSentence.js';
import { publicProseOf } from '../../domain/display/publicProse.js';
import { UNTITLED_SETTLEMENT } from '../../domain/display/untitledSettlement.js';
import { churchLineShown } from '../../domain/display/churchLinesElsewhere.js';
import { terrainPrinted } from '../../domain/display/terrainPrinted.js';
import { plotHookText } from '../../lib/proseSeams.js';
import { collectPlotHooks } from '../../domain/dossier/plotHooks.js';
import { crisisNoteFor, powerDescShownOf } from '../../domain/dossier/powerStrata.js';
import { deriveFoodBalance, deriveProsperityPosture, deriveViability } from '../../domain/display/dossierViewModel.js';
import { isViabilityItem } from '../../domain/display/viabilityFilter.js';
// SEAM-PDF item 3 (2026-11-17; BAR6-ECON's C88465): the complexity label as the Economics tab prints it (no "Subsistence" beside a
// purse past survival), the one reading (`labelBands.js :: complexityLabelShown`), at every print of it below.
import { complexityLabelShown } from '../../domain/display/labelBands.js';
import { choiceShown, outlookItemShown } from '../../domain/display/outlookShown.js';
import { criticalIssuesOf, stressEffectsOf, viabilityIssueText } from '../../domain/display/validationOnPage.js';
// BAR7-CARDS (2026-11-17): the Outlook's impaired list and a person's house mark, read by the tabs' own leaves.
import { stressEffectsShown } from '../../domain/display/impairedListShown.js';
import { rowMarkText } from '../../domain/display/supplyShown.js';
import { summarizeMagic, deriveMagicProfile } from '../../domain/magicProfile.js';
import { magicRoleBandShown, religiousAcceptanceShown } from '../../domain/display/magicProvisionShown.js'; import { religiousAcceptanceUnderHeresy } from '../../domain/facts/heresyStance.js';
import { humanize } from './format.js';
import { buildPdfLiveWorld } from './liveWorld.js';
import { directionalRelationshipLabel } from '../../domain/relationships/canonicalRelationship.js';
import { cardTieLines, cardTieWords } from '../../domain/relationships/cardTies.js'; import { secretSentences } from '../../domain/people/secretSentence.js';
import { relationshipEngagementCards } from '../../domain/display/stateProse/relationshipsDeskRead.js';
import { buildDossierEntityIndex, entityIdFor, slugifyEntity } from '../../domain/dossier/entityLinks.js';
import { factionIdFromName } from '../../lib/entities.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { governmentHeadOf } from '../../domain/display/governmentHead.js';
import { blocLeansOn, blocsUnderTheirPowers } from '../../domain/seat/blocRows.js';
import { powerNameListed } from '../../domain/display/powerOwnName.js';
import { rulerNameShown } from '../../domain/seat/rulerTitleShown.js';
import { foundingOriginShown } from '../../domain/display/foundingOriginShown.js';
import { byPlace, cardHouseOf, cardPlaceOf, cardPowerLine, firstPowerOf, governingNameOf, powerOrderOf } from '../../domain/people/cardPowers.js';
import { seatKeeperOf, seatedKeeperForm } from '../../domain/people/seatKeeper.js';
import { cardStandingLine, cardFirstOfWeights } from '../../domain/display/cardStandingRead.js';
import { ownerGenerationContracts } from './generationContracts.js';
// The four settlement-body chapters and the shared small readers moved out under
// THE DECOMPOSITION WAVE (lane D); buildViewModel below still calls them in the
// same order with the same arguments.
import { economicsSlice, defenseSlice, servicesSlice, resourcesSlice } from './viewModelBodySlices.js';
import { stressArray, foodCore, avgScore } from './viewModelPrimitives.js';
import { crisisHookFor } from '../../domain/crisis/crisisHooks.js';
import { crisisSummaryForSurface } from '../../domain/crisis/crisisSummaryVantage.js'; import { pickKeyOf } from '../../domain/display/pickKey.js';
import { dmPowerViewOf } from '../../domain/people/patronage.js'; import { safetyShownOf } from '../../domain/display/safetyShown.js'; // PAGE-1 SAFETY (F3a): the label's one reader, and the owner's line

// Human labels for the publicLegitimacy breakdown factors
// (factionDynamics.computePublicLegitimacy emits { prosperity, safety, defense,
// food }). ScoreWithBreakdown prints "<±delta> <label>"; any unmapped key falls
// back to humanize() so a new factor still reads as a Title-Case word.
const LEGITIMACY_FACTOR_LABELS = {
  prosperity: 'Prosperity',
  safety:     'Safety',
  defense:    'Defence',
  food:       'Food security', place: "Ruler's rank", // POWER LAW (the chair's ruling of 15:34 UTC on 2026-12-20, point 6, for the owner to strike): the cut of the ruler's place never prints by its raw key
};

// ⚠ `thorp` READS AS "Thorpe" (ODQ §934.63 F14) — the same word the screen prints, for
// the same reason labelCase.js gives for living where it lives: a DM who reads "Thorpe"
// on screen and "Thorp" in the document they paid for has met two spellings of one rung.
// Pinned equal to config/tierFacts.js SIZE_LABEL by tests/copy/tierWord.census.test.js.
const TIER_LABELS = {
  thorp: 'Thorpe', hamlet: 'Hamlet', village: 'Village',
  town: 'Town', city: 'City', metropolis: 'Metropolis',
};


/**
 * Coerce a prose value that may be a string, a {primary, ...} object, or an
 * array into a single string safe to hand to <Text> (which throws / garbles on
 * objects). Mirrors historySlice's settlementReason handling.
 */
function coerceProse(v) {
  if (v == null) return null;
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.filter(Boolean).join('\n') || null;
  if (typeof v === 'object') return v.primary || null;
  return String(v);
}



/**
 * Viability summary (§1f). Behind canonicalViewModel, the reconciled verdict
 * from the display model (which never claims "self-sufficient" while the food
 * balance shows a deficit); otherwise the raw generator summary. The verdict
 * enum + tone are unchanged — only the prose is reconciled.
 */
function viabilitySummaryFor(settlement) {
  if (flag('canonicalViewModel')) return deriveViability(settlement).summary;
  return settlement?.economicViability?.summary || null;
}

/** The verdict in words as the maker's save drew it for a reader's page (`viewModel:viability`), never drawn again: a served record has no seed. @param {any} s */
const servedVerdictOf = (s) => { const served = /** @type {any} */ (publicProseOf(s, 'viewModel:viability')); return typeof served?.summary === 'string' ? served.summary : ''; };

/** A crisis in the words of the surface that names it; a reader's page says it in the record's own words wherever it stands. */
const crisisSaidAt = (surface, s, x, audience) => (audience === 'reader' ? x?.summary || null : crisisSummaryForSurface(x, s?.name, surface, undefined, pickKeyOf(s, s?.name), s));

/** What holds a person back, as the page's card says it. @param {any} n @param {any} s */
const constraintOf = (n, s) => (npcOnImportsOf(s, n).activeConstraint && typeof n?.activeConstraint === 'string' ? constraintShown(n.activeConstraint, s) : null);

/** The pressure line as the reader's Overview prints it: not where the notable connection says the same (OverviewTab.jsx). @param {any} s */
const readersPressureOf = (s) => (s?.pressureSentence && s.pressureSentence !== s?.prominentRelationship?.phrasing && !sharesSentence(s.pressureSentence, s?.prominentRelationship?.phrasing) ? s.pressureSentence : null);

const PROSPERITY_TONE = {
  thriving: 'good', wealthy: 'good',
  stable: 'gold', modest: 'muted', moderate: 'muted',
  struggling: 'warn', impoverished: 'bad', poor: 'bad',
};

const SAFETY_TONE = {
  safe: 'good', orderly: 'good',
  ordinary: 'muted', average: 'muted',
  tense: 'warn', uneasy: 'warn',
  dangerous: 'bad', lawless: 'bad', perilous: 'bad',
};

const VIABILITY_TONE = {
  viable: 'good', coherent: 'good',
  marginal: 'warn',
  notViable: 'bad', notCoherent: 'bad',
};

export function buildViewModel({
  settlement,
  aiSettlement = null,
  aiDailyLife = null,
  narrativeMode = false,
  // Campaign-state engine extras — passed through unchanged for the
  // SystemStateSnapshot and Timeline chapters to consume. Optional;
  // older callers that don't supply them get undefined here, which
  // those chapters handle gracefully.
  systemState = null,
  eventLog = [],
  phase = 'draft',
  // The LIVE campaign world for this settlement ({ worldState, regionalGraph,
  // settlements?, nameById? }). Threaded ONLY for premium exports. When absent /
  // dormant the liveWorld slice resolves to `null` — so a non-campaign / free /
  // anon export is byte-identical (the Faith & War chapter renders nothing, and
  // SettlementPDF additionally gates it on the faith premium seam).
  campaign = null,
  // THE DM LAYER (the allegiance train, car 3, design §9): "who really runs this town" — hidden
  // allegiances, handlers, covert ties, a hidden power's boost. Built ONLY when the caller asks
  // (SettlementPDF, the DM's own dossier); the Foundry journal and every other caller leave it off,
  // and the view model then carries no `dm` key at all (byte-identical).
  dmView = false,
  // WHO READS THE DOCUMENT ('reader': the players' PDF, whose record is a reader's copy already). Every line this view works out for
  // itself is then worked out by the functions the reader's page asks, for a reader. The maker's by default, as every caller before.
  audience = 'owner',
} = /** @type {{ settlement?: any, aiSettlement?: any, aiDailyLife?: any, narrativeMode?: boolean, systemState?: any, eventLog?: any[], phase?: string, campaign?: any, dmView?: boolean, audience?: 'owner' | 'reader' }} */ ({})) {
  const raw = settlement || {};
  const ai = aiSettlement || null;
  const useAi = !!(narrativeMode && ai);
  const active = useAi ? ai : raw;

  return {
    raw,
    ai,
    active,
    aiDailyLife,
    narrativeMode: useAi,
    systemState,
    eventLog,
    phase,
    // Live campaign slice for the Faith & War chapter. `null` off-campaign /
    // dormant ⇒ chapter renders nothing.
    liveWorld: buildPdfLiveWorld({ settlement: raw, campaign }),

    // Entity index the PDF EntityRef primitive resolves ⟦entity:…⟧ tokens
    // against (NotableNPCs / Institutions / NPCQuickRef read vm.entityIndex).
    // Built from the canonical `raw` save so ids are stable across the raw/ai
    // pair; additive (derived from existing fields), so a non-narrative export
    // is byte-identical except for the additive in-PDF <Link> anchors. When a
    // token's id does not resolve, EntityRef degrades to plain <Text>.
    // THE PLAYERS' FILE NAMES NO PLACE IN IT BY A HOUSE OR A PERSON: such names are made of the catalogue's own, which the reader's page does not say.
    entityIndex:   audience === 'reader' ? { byId: {}, resolve: () => null } : buildDossierEntityIndex(raw),

    summary:       summarySlice(active, ai, useAi, aiDailyLife, audience),
    // Identity prose may follow the selected raw/AI presentation, but generation
    // contracts are owner facts from the canonical save. Passing both prevents a
    // partial AI overlay from hiding or rewriting the culture/coherence receipt.
    identity:      identitySlice(active, raw, audience),
    overview:      overviewSlice(active, ai, useAi, audience),
    daily:         dailySlice(active, aiDailyLife),
    power:         powerSlice(active, audience),
    economics:     economicsSlice(active, audience),
    defense:       defenseSlice(active, audience),
    services:      servicesSlice(active),
    resources:     resourcesSlice(active),
    viability:     viabilitySlice(active, audience),
    history:       historySlice(active),
    npcs:          npcsSlice(active),
    hooks:         hooksSlice(active),
    relationships: relationshipsSlice(active),
    aiAppendix:    useAi ? appendixSlice(ai) : null,
    ...(audience === 'reader' ? { reader: true } : {}), // what a section asks; the maker's own view has no such key
    // read from the canonical save (`raw`): the allegiance and the ranks are owner facts
    ...(dmView ? { dm: dmPowerViewOf(raw) } : {}),
    ...(dmView ? { safetyQualifier: safetyShownOf(active, 'owner').qualifier } : {}), // PAGE-1 SAFETY (F3a): the owner's line beside the Safety label, ONLY in the DM's own document (the Foundry journal and every other caller leave dmView off: no such key); one line, so the line-keyed rows below keep their address
  };
}

// ── helpers (used across slices) ─────────────────────────────────────────────

function _fmtNum(n, dec = 0) {
  if (n == null || Number.isNaN(n)) return null;
  if (typeof n !== 'number') return String(n);
  return dec === 0 ? String(Math.round(n)) : n.toFixed(dec);
}

function getGoverningFaction(active) {
  const factions = active?.powerStructure?.factions || [];
  return factions.find(f => f?.isGoverning) || null;
}


// ── slice builders ──────────────────────────────────────────────────────────

/**
 * summarySlice — feeds the new Summary page (closes the biggest gap).
 * Mirrors SummaryTab.jsx: identity strip + crisis banner + arrival scene +
 * pressure sentence + 3-tile situation row + key figures.
 */
function summarySlice(active, ai, useAi, aiDailyLife, audience) {
  const s = active || {};
  const governing = getGoverningFaction(active);
  const factions = s?.powerStructure?.factions || [];
  const npcs = (s?.npcs || []).slice().sort((a, b) => (b?.power || 0) - (a?.power || 0));
  const top4 = npcs.slice(0, 4);
  const dp = s?.defenseProfile || {};
  const ec = s?.economicState || {};
  const stress = stressArray(s).filter(Boolean);

  return {
    identity: {
      name:         s?.name || UNTITLED_SETTLEMENT,
      tier:         s?.tier ? (TIER_LABELS[s.tier] || s.tier) : null,
      tierKey:      s?.tier || null,
      population:   s?.population || 0,
      dominantRace: s?.dominantRace || s?.race || null,
      terrain:      terrainPrinted(s?.resourceAnalysis?.terrain || s?.terrain || null),
    },
    crisis: stress.length > 0 ? {
      active: true,
      chips: stress.map(x => ({
        // #29 (STYLE-RULINGS §1(c)): the cover prints the traveller's vantage; the crisis page keeps the full text.
        icon: x?.icon, label: x?.label, summary: crisisSaidAt('cover', s, x, audience), hook: crisisHookFor(s, x),
      })),
    } : { active: false, chips: [] },
    arrivalScene: useAi ? (ai?.arrivalScene || ai?.aiNarrative?.arrivalScene || null) : null,
    pressureSentence: useAi ? (ai?.pressureSentence || ai?.aiNarrative?.pressureSentence || null) : null,
    situation: {
      power: {
        governanceType: s?.powerStructure?.governmentType || s?.governmentType || null,
        governingName: governing?.faction || governing?.name || null,
        head: governmentHeadOf(s, { audience }), // the governments, ONE 9: null where the record holds no seat
      },
      economy: {
        complexity: complexityLabelShown(ec) || null,
        topExport: labelOfThing(exportsAsPrinted(s, { audience })[0]), // MS-1 ROUTES 2: the first export the page prints, not the record's
      },
      defense: {
        readiness: dp?.readiness?.label || null,
        scoreAvg: avgScore(scoresAsShown(s, dp?.scores)), // P9b (G48): the mean of the scores as printed
      },
    },
    factionsPower: factions.slice().sort((a, b) => (b?.power || 0) - (a?.power || 0)).map(f => ({
      name: f?.faction || f?.name || '',
      power: f?.power || 0,
      isGoverning: !!f?.isGoverning,
    })),
    tensionsCount: (s?.history?.currentTensions || []).length,
    keyFigures: top4.map(npc => ({
      name: rulerNameShown(s, npc),
      title: npc.title,
      race: npc.race,
      faction: labelOfFactionRef(firstPowerOf(npc, powerOrderOf(s))),
      power: npc.power || 0,
      sentence: characterSentence(npc),
    })),
    prominentRelationship: s?.prominentRelationship || null,
    hasAi: useAi,
    hasDailyLife: !!(aiDailyLife && (aiDailyLife.dawn || aiDailyLife.morning)),
  };
}

function identitySlice(s, canonical, audience) {
  const ec = s?.economicState || {};
  const dp = s?.defenseProfile || {};
  // A+ P1.8: source food via the shared deriveFoodBalance (clamped, screen-parity),
  // not the raw unclamped metrics.foodBalance — the anchor mirrors DailyLifeTab, so
  // it must show the same number the screen + the PDF overview do (one source per fact).
  const food = deriveFoodBalance(s);
  const governing = getGoverningFaction(s);
  return {
    name:           s?.name || UNTITLED_SETTLEMENT, id: s?.id ?? null, // the town's id: the headlines' pick key (point 124)
    tier:           s?.tier ? (TIER_LABELS[s.tier] || s.tier) : null,
    tierKey:        s?.tier || null,
    population:     s?.population || 0,
    dominantRace:   s?.dominantRace || s?.race || null,
    terrain:        terrainPrinted(s?.resourceAnalysis?.terrain || s?.terrain || null),
    layout:         s?.spatialLayout?.layout || null,
    age:            s?.history?.age ?? null,
    tradeAccess:    s?.config?.tradeRouteAccess || null,
    governmentType: s?.powerStructure?.governmentType || s?.governmentType || null,
    government: governmentHeadOf(s, { audience })?.government || null,
    founding:       s?.history?.founding || null,
    ...ownerGenerationContracts(canonical, s),
    quarters:       (s?.spatialLayout?.quarters || []).map(q => ({
      name: q?.name || 'Quarter',
      // engine field is `desc`; the old `description`-only read printed nothing.
      description: q?.desc || q?.description || null,
      landmarks: q?.landmarks || [],
    })),
    // Anchor facts (mirror DailyLifeTab anchor panel)
    anchor: {
      governingName:  governing?.faction || governing?.name || null,
      prosperity:     ec?.prosperity || null,
      complexity:     complexityLabelShown(ec) || null,
      safety:         safetyShownOf(s).label,
      // ⚠ AN UNCOMPUTED ECONOMY IS NOT A BALANCED ONE. deriveFoodBalance returns
      // `available:false` with 0/0 for a settlement whose economy was never
      // computed, and the raw `?? null` let those zeros through — so a threadbare
      // save printed "FOOD +0 units" in the anchor panel, asserting a fact where
      // none exists. Nulling them here (rather than at the reader) means the
      // chapter's existing `!= null` gate and its `.filter(Boolean)` row grammar
      // do the right thing unchanged: no food data, no FOOD row.
      foodDeficit:    food.available ? (food.deficit ?? null) : null,
      foodSurplus:    food.available ? (food.surplus ?? null) : null,
      culturalNotes:  canonical?.culturalNotes ?? s?.culturalNotes ?? null,
      magicDependency: !!dp?.magicDependency,
      // ⛔ `magicalCapability` IS NOT HERE, and its absence is the finding. It read
      // `dp?.magicalCapability`, which NO WRITER PRODUCES — `generateDefenseProfile`
      // returns scores/readiness/institutions/magicDependency/traditions/chainModifiers/
      // economicGates, the world pulse re-spreads only `scores`, and the observed-shape
      // ratchet carried it as a reader-with-no-writer finding on this file. Its one
      // consumer was the chapter-02 MAGIC chip, which therefore never printed on any
      // settlement. Removed rather than kept warm (the reader-without-writer dock).
      defenseLabel:   dp?.readiness?.label || null,
      defenseScoreAvg: avgScore(scoresAsShown(s, dp?.scores)), // P9b (G48): the mean of the scores as printed
      activeStress:   stressArray(s).map(x => x?.label || x?.icon).filter(Boolean),
    },
  };
}

function overviewSlice(active, ai, useAi, audience) {
  const s = active || {};
  const stress = stressArray(s).map(x => ({
    icon:    x?.icon,
    label:   x?.label,
    // #29 (STYLE-RULINGS §1(c)): the Overview prints the local's vantage; the crisis page keeps the full text.
    summary: crisisSaidAt('overview', s, x, audience),
    hook:    crisisHookFor(s, x),
  }));
  const tensions = (s?.history?.currentTensions || []).map(t => ({
    label: t?.label || t?.type,
    type: t?.type,
    severity: normSeverity(t?.severity),
    description: tensionDescriptionShown(s, t),
    parties: t?.factions || t?.parties || [],
    hooks: cleanHooks(t?.plotHooks),
  }));
  const conflicts = (s?.conflicts || []).map(c => ({
    parties: c?.parties || [],
    issue: c?.issue,
    stakes: c?.stakes,
    intensity: normSeverity(c?.intensity),
    description: c?.description,
    hooks: cleanHooks(c?.plotHooks), pointPeople: pointLineWords(pointLineOf(s, c, { reader: audience === 'reader' })), // who stands for each power, read as it is printed; nothing of it is stored
  }));
  const ec = s?.economicState || {};
  const dp = s?.defenseProfile || {};
  const sp = ec?.safetyProfile || {};
  const v = s?.economicViability || {};
  const ra = s?.resourceAnalysis || {};

  // Institution category distribution
  const institutions = s?.institutions || [];
  const byCat = {};
  for (const inst of institutions) {
    const cat = inst?.category || 'other';
    byCat[cat] = (byCat[cat] || 0) + 1;
  }
  const totalInst = institutions.length;
  const categoryDistribution = Object.entries(byCat)
    .map(([cat, count]) => ({
      category: cat,
      count,
      percentage: totalInst ? Math.round((count / totalInst) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const prosperity = ec?.prosperity || null;
  const safety = safetyShownOf(s).label;
  return {
    safetyBand:         safetyShownOf(s).band, // row 1476: the one word a tile holds; the crisis stands by name below it
    // a reader's copy carries the enhanced opening on the record itself, as its page prints it
    thesis:             useAi ? (ai?.thesis || null) : audience === 'reader' && typeof s.thesis === 'string' ? s.thesis || null : null,
    // The scene the settlement's page opens on, in the page's own words (row 1488); a narrated copy opens on the narrated one.
    arrivalScene:       (useAi && (ai?.arrivalScene || ai?.aiNarrative?.arrivalScene)) || (typeof s?.arrivalScene === 'string' && s.arrivalScene ? churchLineShown(s.arrivalScene, s) : null),
    pressureSentence:   audience === 'reader' ? readersPressureOf(s) : useAi ? (ai?.pressureSentence || ai?.aiNarrative?.pressureSentence || null) : null,
    character:          s?.history?.historicalCharacter || null,
    prosperity,         prosperityInCrisis: deriveProsperityPosture(s).inCrisis, // ruling 1(a): the label's ordinary-years sentence, or null (one line: the line-keyed FPZ rows below stay put)
    prosperityTone:     PROSPERITY_TONE[(prosperity || '').toLowerCase()] || 'muted',
    safety,
    safetyTone:         SAFETY_TONE[(safety || '').toLowerCase()] || 'muted',
    viability:          v?.viable,
    viabilityVerdict:   v?.verdict || null,
    viabilitySummary:   viabilitySummaryFor(s),
    stability:          s?.powerStructure?.stability || null,
    stress,
    tensions,
    conflicts,
    foodBalance: {
      ...foodCore(s?.economicViability),
      summary:    s?.economicViability?.foodSecurity?.summary || s?.economicViability?.metrics?.foodBalance?.summary || null,
    },
    economyOutput:      ec?.compound?.economyOutput ?? null,
    economicComplexity: complexityLabelShown(ec) || null,
    defenseScores:      scoresAsShown(s, dp?.scores) || {}, // P9 (G22): the beasts score read against the need
    defenseScoreAvg:    avgScore(scoresAsShown(s, dp?.scores)), // P9b (G48): the mean of the scores as printed
    defenseReadiness:   dp?.readiness || null,
    safetyRatio:        sp?.safetyRatio,
    magicDependency:    !!dp?.magicDependency,
    primaryExports:     ec?.primaryExports || [],
    primaryImports:     ec?.primaryImports || [],
    institutionsCount:  institutions.length,
    npcsCount:         (s?.npcs || []).length,
    factionsCount:     (s?.powerStructure?.factions || []).length,
    institutions,
    categoryDistribution,
    quarters:          (s?.spatialLayout?.quarters || []).map(q => ({
      name: q?.name || 'Quarter',
      description: q?.desc || q?.description || null,
      landmarks: q?.landmarks || [],
    })),
    // Coerce: settlementReason can be an object ({primary,...}); handing that raw
    // to <Text> crashes/garbles the whole export.
    settlementReason:   coerceProse(s?.settlementReason),
    history: {
      foundedBy:          s?.history?.founding?.foundedBy || s?.history?.foundedBy || null,
      initialChallenge:   s?.history?.founding?.initialChallenge || s?.history?.initialChallenge || null,
      overcoming:         s?.history?.founding?.overcoming || s?.history?.overcoming || null,
      stressNote:         s?.history?.founding?.stressNote || null,
      origin:             foundingOriginShown(s, s?.history?.founding?.origin || s?.history?.founding?.reason || s?.history?.origin || s?.history?.reason || null),
      summary:            s?.history?.founding?.summary || null,
    },
    prominentRelationship: s?.prominentRelationship || null,
    geography: {
      terrain: ra?.terrain || s?.terrain || null,
      terrainAdvantages: ra?.terrainAdvantages || [],
      terrainCriticals:  ra?.terrainCriticals || [],
      nearbyResources:   ra?.nearbyResources || [],
    },
    // coherenceNotes/structuralSuggestions live at the settlement root, not on
    // economicViability — the old v?.* reads were always empty in the PDF.
    coherenceNotes:    s?.coherenceNotes || v?.coherenceNotes || [],
    // READER-R1 ruling 1: the structural validator's suggestions are generator advice, not
    // facts about the place; the DM document prints none (the web's staff panel keeps them).
    structuralSuggestions: [],
    warnings:          s?.warnings || [],
  };
}

function dailySlice(active, aiDailyLife) {
  const passages = aiDailyLife
    ? [
        { time: 'Dawn',    text: aiDailyLife.dawn },
        { time: 'Morning', text: aiDailyLife.morning },
        { time: 'Midday',  text: aiDailyLife.midday },
        { time: 'Evening', text: aiDailyLife.evening },
        { time: 'Night',   text: aiDailyLife.night },
      ].filter(p => p.text)
    : [];
  return {
    hasPassages: passages.length > 0,
    passages,
    foodBalance: active?.economicViability?.metrics?.foodBalance || null,
    services:    active?.availableServices || {},
    institutions: active?.institutions || [],
    safetyRatio: active?.economicState?.safetyProfile?.safetyRatio,
    stress:      stressArray(active),
  };
}

function powerSlice(active, audience) {
  const s = active || {};
  const factionList = s?.powerStructure?.factions || [];
  const head = governmentHeadOf(s, { audience }); // the governments, ONE 9: Government, The seat, Ruler, and the line why
  const strongest = factionList.slice().sort((a, b) => (b?.power || 0) - (a?.power || 0));
  const factions = (head ? blocsUnderTheirPowers(strongest, s?.powerStructure?.seat?.kind) : strongest).map(f => ({
    of:          blocLeansOn(f), // ONE 13: a bloc stands under the power it leans on
    // Phase-D anchor identity — the canonical faction id (snake) the index keys
    // factions by and an NPC's `factionLink` resolves to. The faction card uses
    // it to set its own anchor target; mentions elsewhere link to it.
    id:          factionIdFromName(f?.faction || f?.name || f?.label) || null,
    name:        f?.faction || f?.name || '',
    listed:      powerNameListed(s, f?.faction || f?.name || ''), // a renamed power, its own name behind it
    power:       f?.power || 0,
    rawPower:    f?.rawPower ?? null,
    powerLabel:  f?.powerLabel || null,
    isGoverning: !!f?.isGoverning,
    blurb:       f?.blurb || null,
    description: powerDescShownOf(s, f, f?.description || f?.desc) || null, // FAITH-CURE D-1: the one-kind claim withheld where the ruling three seat none of the kind
    category:    f?.category || null,
    // The Power tab's one reading (RULERS R3): the "appears to govern" claim names
    // the outranking rival or is dropped, so the PDF never prints an unnamed claim.
    crisisNote:  crisisNoteFor(s, f) || null,
    modifiers:   (f?.modifiers || []).map(m => ({
      label: typeof m === 'string' ? m : (m?.label || m?.name || ''),
      delta: typeof m === 'object' ? (m?.delta ?? m?.value ?? null) : null,
    })),
    subFactions: f?.subFactions || f?.matchedGroups || [],
  }));

  // Stacked bar segments — total for normalisation
  const totalPower = factions.reduce((a, f) => a + (f.power || 0), 0);
  const distribution = factions.map(f => ({
    name: f.listed,
    power: f.power,
    pct: totalPower ? (f.power / totalPower) * 100 : 0,
    isGoverning: f.isGoverning,
    category: f.category,
  }));

  const tensions = (s?.history?.currentTensions || []).map(t => ({
    label: t?.label || t?.type,
    severity: normSeverity(t?.severity),
    description: tensionDescriptionShown(s, t),
    parties: t?.factions || t?.parties || [],
    hooks: cleanHooks(t?.plotHooks),
  }));

  const conflicts = (s?.conflicts || []).map(c => ({
    parties: c?.parties || [],
    issue: c?.issue,
    stakes: c?.stakes,
    intensity: normSeverity(c?.intensity),
    description: c?.description,
    hooks: cleanHooks(c?.plotHooks), pointPeople: pointLineWords(pointLineOf(s, c, { reader: audience === 'reader' })), // who stands for each power, read as it is printed; nothing of it is stored
  }));

  return {
    factions,
    distribution,
    totalPower,
    stability:       s?.powerStructure?.stability || null,
    recentConflict:  s?.powerStructure?.recentConflict || null,
    legitimacy:      s?.powerStructure?.publicLegitimacy || null,
    // The engine emits breakdown as an object map ({ factor: delta }); normalize
    // to the stable array the section iterates. Each factor carries a human
    // `label` (ScoreWithBreakdown prints "<±delta> <label>", e.g. "+12 Prosperity")
    // — without it the chip rendered a bare delta with nothing naming what
    // contributed. Labels match the derivation factors in
    // factionDynamics.computePublicLegitimacy (prosperity / safety / defense /
    // food security) and the PDF section's title-case voice.
    legitimacyBreakdown: Array.isArray(s?.powerStructure?.publicLegitimacy?.breakdown)
      ? s.powerStructure.publicLegitimacy.breakdown
      : Object.entries(s?.powerStructure?.publicLegitimacy?.breakdown || {})
          .map(([key, delta]) => ({ key, delta, label: LEGITIMACY_FACTOR_LABELS[key] || humanize(key) })),
    governanceFractured: !!s?.powerStructure?.publicLegitimacy?.governanceFractured,
    criminalCapture: s?.powerStructure?.criminalCaptureState || null,
    governmentType:  s?.powerStructure?.governmentType || s?.governmentType || null,
    head,
    // Rule & Succession lineage — the conquest/coup provenance the engine records
    // on `previousGovernments` (warDeployment mints a `conquest`-cause transfer
    // when a siege falls). Self-gating: an empty array renders nothing, so a
    // settlement with no regime history is byte-identical.
    lineage: (Array.isArray(s?.powerStructure?.previousGovernments)
      ? s.powerStructure.previousGovernments
      : []).map(g => ({
        government: printedGovernmentName(g?.government || g?.governingName || g?.name || null),
        cause: g?.cause || null,
        tick: Number.isFinite(g?.tick) ? g.tick : null,
        by: g?.by || g?.successor || null,
      })).filter(g => g.government || g.cause),
    conflicts,
    tensions,
  };
}






// Arcane supply chains (mirrors computeActiveChains' arcane detection) — the
// PDF Viability chapter renders these as "magically sustained" tags.
const ARCANE_CHAIN_IDS = ['alchemy', 'spellcasting', 'magical_goods', 'planar'];
function isArcaneChain(ch) {
  const id = String(ch?.chainId || ch?.id || '').toLowerCase();
  const label = String(ch?.label || '').toLowerCase();
  return ARCANE_CHAIN_IDS.some(a => id.includes(a)) || /arcane|magic|spell/.test(label);
}

/**
 * BAR7-CARDS item 2: the mark the leaf gives the card's house, read from the record's roster row of that name.
 * @param {any} s the settlement record @param {string | null} houseName @returns {string | null}
 */
function houseMarkOf(s, houseName) {
  if (!houseName) return null;
  const row = (Array.isArray(s?.institutions) ? s.institutions : []).find((r) => r && r.name === houseName);
  return row ? rowMarkText(s, 'house', row) : null;
}

function viabilitySlice(active, audience) {
  const s = active || {};
  const v = s?.economicViability || {};
  const dp = s?.defenseProfile || {};
  const stress = stressArray(s);

  // The engine doesn't emit stressConsequences / byDesignContradictions /
  // activeMagicChains directly — derive them the same way the web ViabilityTab
  // does, and exclude the special-typed issues from the main list so they don't
  // render twice (they get their own PDF sections).
  // READER-R1 ruling 2: a CRITICAL stress consequence is one of the critical issues (the
  // summary and `metrics.criticalIssueCount` count it); only the others are stress effects.
  // BAR7-CARDS item 3 (2026-11-17; the seam's PDF seat's LEFT item 2): the list "N institutions critically impaired by
  // siege" prints the houses the Outlook tab prints, by the one leaf both read (`impairedListShown.js`), not the record's.
  const stressConsequences = stressEffectsShown(stressEffectsOf(v), s);
  // pdf-3: by_design items are pushed to the settlement-root structuralViolations
  // (structuralValidator), NOT economicViability.issues — so the old issues-only
  // filter was permanently empty and those authored plot seeds printed as garbled
  // STRUCTURAL VIOLATIONS. Derive from the real home (union v.issues for any path
  // that routes them there), and exclude them from the violations list below.
  const byDesignContradictions = [...(v.issues || []), ...(s?.structuralViolations || [])]
    .filter(i => i?.severity === 'by_design');
  const activeMagicChains = chainsOnPage(s).filter(isArcaneChain);

  // Magic legality facets — the 10-facet magic profile summarized
  // for the Viability/Identity chapter, via the SAME summarizeMagic the screen
  // Magic sub-tab reads. Self-gating: a dead-magic world (magicExists === false)
  // yields { exists:false, lines:[] } ⇒ the section renders nothing extra, so a
  // no-magic save is byte-identical. The profile is `null` for a null settlement.
  const magicProf = deriveMagicProfile(s);
  const magicProfile = magicProf
    ? {
        exists: magicProf.magicExists !== false,
        legality: magicProf.legality || null,
        availability: magicProf.availability || null,
        institutionalControl: magicProf.institutionalControl || null,
        lines: magicProf.magicExists === false ? [] : summarizeMagic(s, (role, band) => String(magicRoleBandShown(s, role, band)), (word) => religiousAcceptanceShown(s, religiousAcceptanceUnderHeresy(s, word))),
      }
    : { exists: false, legality: null, availability: null, institutionalControl: null, lines: [] };

  return {
    viable:                v.viable,
    verdict:               v?.verdict || (v?.viable === true ? 'viable' : v?.viable === false ? 'notViable' : null),
    verdictTone:           VIABILITY_TONE[(v?.verdict || '').toLowerCase()] || (v?.viable === true ? 'good' : v?.viable === false ? 'bad' : 'muted'),
    summary:               audience === 'reader' ? servedVerdictOf(s) : viabilitySummaryFor(s),
    metrics:               v.metrics || {},
    // pdf-6: honour the web's curated routing — dependency/resource-chain/
    // opportunity/food items live in Economics & Resources, not Viability, and
    // must not double-print here. Shared predicate with ViabilityTab.
    issues:                (v.issues || [])
      // READER-R1 ruling 2: every critical issue the summary counts is listed (a critical stress
      // consequence included, and listed once: `stressConsequences` holds only the others).
      .filter(iss => (iss?.severity || '').toLowerCase() === 'critical'
        || (iss?.severity !== 'by_design' && iss?.type !== 'stress_consequence' && isViabilityItem(iss)))
      .map(iss => outlookItemShown({
        severity: iss?.severity,
        title: iss?.title,
        impact: iss?.impact,
        institution: iss?.institution,
        priorityNote: iss?.priorityNote,  // a repeated note is dropped below (X-50)
        suggestedFixes: audience === 'reader' ? [] : iss?.suggestedFixes || [], // the page names no way out to a reader
      }, viabilityIssueText(iss, s)))
      .map((iss, i, all) => (iss.priorityNote && all.findIndex(o => o.priorityNote === iss.priorityNote) < i ? { ...iss, priorityNote: undefined } : iss)),
    // ONE COUNT, ONE HOME (READER-R1 ruling 2): the list the summary sentence counts.
    criticalIssues:        criticalIssuesOf(v).map(i => outlookItemShown(i, viabilityIssueText(i, s))),
    // pdf-6 (golden): warnings honour the Viability filter — dependency/food/
    // resource-chain items belong to Economics, not here.
    warnings:              [...(v?.warnings || []), ...(s?.warnings || [])].filter(isViabilityItem).map(w => (w && typeof w === 'object' ? outlookItemShown(w) : w)),
    // pdf-3 (main): by_design tensions are surfaced as plot seeds (byDesignContradictions),
    // so exclude them here — they must not double-print as apparent defects.
    // READER-R1 ruling 1: the structural validator's rule text never prints on a DM surface.
    structuralViolations:  [],
    stress:                stress.map(x => ({ label: x?.label || x?.icon, summary: pricedText(x?.summary, s), hook: crisisHookFor(s, x) })),
    stressConsequences:    stressConsequences.map(c => outlookItemShown(c)),
    magicDependency:       !!dp?.magicDependency,
    activeMagicChains:     audience === 'reader' ? [] : v?.activeMagicChains?.length ? v.activeMagicChains : activeMagicChains,
    byDesignContradictions: (v?.byDesignContradictions?.length ? v.byDesignContradictions : byDesignContradictions).map(choiceShown),
    magicProfile,
  };
}

function historySlice(active) {
  const s = active || {};
  const h = s?.history || {};
  const events = (h?.historicalEvents || []).slice().sort((a, b) => (a?.yearsAgo ?? 0) - (b?.yearsAgo ?? 0));
  // Engine emits founding.reason via genArrivalDetail; slice exposes it as
  // `origin` (the field the chapter renders). Top-level `settlementReason`
  // is the higher-level "why this place exists" prose — use it as the
  // founding summary callout when the engine doesn't supply one.
  const settlementReason = typeof s?.settlementReason === 'string'
    ? s.settlementReason
    : (s?.settlementReason?.primary || null);
  return {
    age:                 h.age ?? null,
    historicalCharacter: h.historicalCharacter || null,
    founding: {
      summary:          h?.founding?.summary || settlementReason || null,
      origin:           foundingOriginShown(s, h?.founding?.origin || h?.founding?.reason || h?.origin || h?.reason || null),
      foundedBy:        h?.founding?.foundedBy || h?.foundedBy || null,
      initialChallenge: h?.founding?.initialChallenge || h?.initialChallenge || null,
      overcoming:       h?.founding?.overcoming || h?.overcoming || null,
      stressNote:       h?.founding?.stressNote || null,
    },
    events: events.map(e => ({
      type:           e?.type || e?.kind || e?.category,
      title:          e?.title || e?.name || null,
      severity:       e?.severity || e?.magnitude || e?.scale,
      yearsAgo:       e?.yearsAgo ?? e?.years_ago ?? null,
      recencyLabel:   e?.recencyLabel || e?.recency || null,
      description:    e?.description || e?.summary || e?.text || e?.detail || e?.body || null,
      cause:          e?.cause || e?.trigger || null,
      outcome:        e?.outcome || e?.resolution || null,
      lastingEffects: e?.lastingEffects || e?.consequences || e?.legacy || [],
      hooks:          e?.plotHooks || e?.hooks || [],
    })),
    tensions: (h?.currentTensions || []).map(t => ({
      label: t?.label || t?.type,
      severity: t?.severity,
      description: tensionDescriptionShown(s, t),
      parties: t?.factions || t?.parties || [],
      hooks: t?.plotHooks || [],
    })),
    timeline: h?.eventsTimeline || [],
  };
}

function npcsSlice(active) {
  const s = active || {};
  const culture = s?.config?.dominantCulture || s?.dominantCulture || s?.culture || null;
  const powerOrder = powerOrderOf(s);
  const governingName = governingNameOf(s);
  const keeper = seatKeeperOf(s); // COHERENCE-POWERS-3 (F7)
  const npcs = (s?.npcs || []).map(n => {
    // Engine's `personality` is an object { dominant, flaw, modifier, tell, speech }.
    // X-48 (the owner, 2026-11-03): NO LOOK, VOICE OR TELL ANYWHERE. The temperament and
    // the flaw print; the nervous habit (`tell`) and the voice (`speech`) stay on the record
    // and print nowhere, and neither does the look (`physical.build/feature/clothes`), so
    // this slice no longer carries an `appearance` line. Every export reads this one slice
    // (the PDF's NPC chapters and the Foundry journal), so the cut is made once, here.
    const p = n?.personality;
    const personalityStr = typeof p === 'string' ? p : (p && typeof p === 'object'
      ? [p.dominant, p.flaw && `Flaw: ${p.flaw}`].filter(Boolean).join(' · ')
      : null);
    // Engine puts goals under `goal: { short, long }`, NOT `motivation`
    const g = n?.motivation || npcGoalShownOf(s, n)?.goal; // FAITH-CURE D-3b: the goal through the one goal door
    const motivationStr = typeof g === 'string' ? g : (g && typeof g === 'object'
      ? [g.short, g.long].filter(Boolean).join(' · ')
      : null);
    // Engine puts secrets as singular `secret: { what, stakes }` not array `secrets[]`
    const sec = n?.secrets;
    const secretsArr = Array.isArray(sec) ? sec.slice() : [];
    if (n?.secret && typeof n.secret === 'object' && n.secret.what) {
      secretsArr.push(secretSentences(n.secret.what, n.secret.stakes));
    }
    // Drop empty/blank entries so the SECRETS subsection vanishes when no real
    // content is present (was rendering an empty header strip otherwise).
    const cleanSecrets = secretsArr.filter(x => {
      if (!x) return false;
      if (typeof x === 'string') return x.trim().length > 0;
      if (typeof x === 'object') {
        return !!(x.text || x.description || x.what || x.stakes || x.label);
      }
      return false;
    });
    // ⛔ NO INFLUENCE LABEL (PAGE-1 CARD, F4, 2026-11-20): the PDF's "Influence: low" and the journal's printed the stored
    // `influence` band, a keyword misread at birth (88.6% of the chair's 300 towns' cards "low"). Both print the record's
    // fact instead, from the people card's one reader: the powers the person stands first of and each one's weight here.
    const standingLine = cardStandingLine(n, s);
    // PAGE-4 CARD-SERVED: a power the document holds with no figure prints its name alone (no weight)
    const firstOfLine = cardFirstOfWeights(n, s).map((p) => (p.weightHere ? `${p.power}, ${p.weightHere}` : p.power)).join('; ') || null;
    // Engine plotHooks is array of strings; titles aren't present as a separate field for some npcs
    const npcRace = n?.race || n?.culture || culture;
    // Phase-D anchor identity. `id` keys this NPC's card anchor (matches the
    // index entry built off the SAME raw npc); `factionLink` is the canonical
    // faction id (== a faction card's id) the NPC's stated affiliation resolves
    // to, so the affiliation chip can link to that faction with no name match.
    // PEOPLE-5A (M-1b): the affiliation is the card's FIRST-RANK power, read from its memberships.
    const firstPower = firstPowerOf(n, powerOrder);
    // NEVER A CATEGORY KEY (COHERENCE-UPKEEP-7, the chair's ruling F2; the fourth read's C-L3): a person in no power
    // has no label here, so the journal prints no "Member of" row and an empty table cell, never "magic" or "other".
    const factionRefName = labelOfFactionRef(firstPower || n?.faction);
    return {
      id: n?.id || entityIdFor('npc', n),
      factionLink: factionRefName ? factionIdFromName(factionRefName) : null,
      name: rulerNameShown(s, n) || 'Unnamed',
      title: personShownOf(s, n)?.title || n?.role || (typeof n?.presentation === 'string' ? n.presentation : null) || null, // the manner of a person (`presentation: { behaviour, ... }`) is no title
      race: npcRace,
      gender: n?.gender || null,
      factionAffiliation: firstPower || n?.faction || n?.category || null,
      factionLabel: factionRefName,
      // THE PEOPLE CAR (PEOPLE-1 CAST, 2026-11-07): the card's house and its ranked powers, the
      // facts the representative generator writes (`institution`, `memberships`), carried on the
      // view row so the dossier's NPC section can print "first of X · second of Y" and the house
      // (PEOPLE-5A wires the print: `house` is the house's name, `powerLine` the ranked line).
      // A pre-car record carries neither.
      house: bornToTheTitle(s, n) ? null : cardHouseOf(n),
      born: bornToTheTitle(s, n) ? BORN_TO_IT : null, // R90: in the place of the house they come from
      // BAR7-CARDS item 2 (the chair's ruling CM1, 2026-11-17; vetoable by the owner): THE HOUSE'S MARK, ONE LINE OF ITS
      // OWN under the card's house line, as the NPC tab's card prints it: the house's `rowMarkText`
      // (`crisisStoppedRow.js`, the leaf the Institutions and Services tabs read), said once; null for a house it marks
      // not, a minted face, a DM's person. The person's own sentences (`dealing`, the secrets) print as written.
      houseMark: houseMarkOf(s, cardHouseOf(n)),
      powers: Array.isArray(n?.memberships)
        ? n.memberships.map((m) => ({ power: m?.power || null, rank: m?.rank ?? null }))
        : [],
      powerLine: cardPowerLine(personShownOf(s, n), powerOrder, governingName, personShownOf(s, n) === n && !!keeper && keeper.id === n.id, personShownOf(s, n) === n ? { title: seatTitleOnCard(s, n), keeperForm: seatedKeeperForm(s) } : null) || null, // COHERENCE-POWERS: the leader's office (screen parity; F7: an empty seat's keeper)
      place: cardPlaceOf(n, s),
      power: n?.power || 0,
      standingLine,
      firstOfLine,
      blurb: n?.blurb || n?.description || null,
      personality: personalityStr,
      // row 1544: the page's own two labels; a personality written as one line keeps its own
      temperament: p && typeof p === 'object' ? p.dominant || null : null,
      flaw: p && typeof p === 'object' ? p.flaw || null : null,
      motivation: motivationStr,
      // WIRING W3 C9 (R-W6): how the face deals with strangers, the birth-drawn `presentation.behaviour`, as the page reads it.
      dealing: dealingShown(n, s) || null,
      ...(constraintOf(n, s) ? { constraint: constraintOf(n, s) } : {}), // no key where nothing holds them
      secrets: cleanSecrets,
      plotHooks: cleanHooks(n?.plotHooks),
      // THE PEOPLE CAR (PEOPLE-4 TIES, R-P7): the card's OWN directed tie first, then the ties
      // naming it ("called by"), each from the settlement's one tie list. The card's own
      // `relationships` field this row used to read is written by no producer (a dead arm, cut).
      relationships: cleanRelationships(tiesInOrder(cardTieLines(s?.relationships, n?.id)).map((t) => ({
        with: t.withName,
        type: t.kind,
        words: cardTieWords(t), // row 1540: both kinds of tie in full, as the page's card
        description: t.direction === 'own' ? t.description : '',
      }))),
    };
  });
  return {
    all:      npcs,
    sorted:   byPlace(npcs), // by the place each one's card prints
    factions: s?.powerStructure?.factions || [],
    npcRelationships: s?.npcRelationships || [],
  };
}

// Map the on-screen plot-hook CATEGORY (collectPlotHooks) to the PDF section's
// SOURCE group key (PlotHooks.jsx groups + labels by `source`). Keeps the two
// surfaces rendering the SAME hooks from the SAME aggregator.
const HOOK_CATEGORY_TO_SOURCE = Object.freeze({
  npc: 'npc',
  faction: 'conflict',
  tension: 'tension',
  economics: 'crisis',
  safety: 'crime',
  history: 'history',
});

// collectPlotHooks priority is a 0–9 NUMBER; the PDF section keys its priority
// dot/tag off a BAND string (PRIORITY_TONE in PlotHooks.jsx).
function hookPriorityBand(n) {
  if (n >= 8) return 'high';
  if (n >= 6) return 'medium';
  return 'low';
}

function hooksSlice(active) {
  const s = active || {};
  // PARITY: the on-screen Plot Hooks tab and the PDF chapter now BOTH derive from
  // the shared aggregator (domain/dossier/plotHooks.collectPlotHooks) — same seven
  // sources, same `PLOT HOOK:`-prefix cleanup, same priority sort. The previous
  // hand aggregation here used a different source set (neighbour/prominent-
  // relationship hooks instead of settlement.relationships), no sort, no cleanup,
  // and a priority that was null for every plain-string hook. We adapt the shared
  // output to the PDF section's {source, sourceName, hook, priority, category} shape.
  const all = collectPlotHooks(s).map((h) => ({
    source: HOOK_CATEGORY_TO_SOURCE[h.category] || 'other',
    sourceName: h.source,
    hook: h.text,
    priority: hookPriorityBand(h.priority),
    category: h.category,
    crisis: h.crisis, // a hook of the crisis now running stands under the page Crisis
  }));
  return {
    all,
    tensions: s?.history?.currentTensions || [],
  };
}

function relationshipsSlice(active) {
  const s = active || {};
  return {
    internal:        s?.relationships || [],
    // ⛔ THE UNTYPED HALF ONLY, and it is the screen's own split (ODQ §934.18). "Shared
    // figures & stories" is written for the NPC-CONTACT rows (`rel.npcName`), which carry
    // no `type`; the TYPED rows beside them are engagements and belong in the block below,
    // which is exactly how `RelationshipsTab.jsx` divides the same list
    // (`interSettlementRels.filter(x => !x.type)`). Without this the typed rows would print
    // TWICE now that the engagement block is fed from the assembler.
    interSettlement: (s?.interSettlementRelationships || []).filter((rel) => !rel?.type),
    // ⭐ THE ENGAGEMENTS AS THE SCREEN DERIVES THEM, not a key nothing writes (ODQ §934.18).
    // This read WAS `s?.crossSettlementConflicts`, and no writer in `src/` produces that
    // key: on a linked world the screen drew engagements here and the paid document drew
    // nothing, while a record carrying the pre-merge fossil printed rows the screen had
    // stopped drawing. Both surfaces now come from the one assembler.
    crossConflicts:  relationshipEngagementCards(s),
    crossNpcContacts: s?.crossSettlementNPCContacts || [],
    crossFactions:   s?.crossFactions || [],
    neighbours:      (s?.neighbourNetwork || s?.neighbours || []).map(n => {
      const name = n?.neighbourName || n?.name || 'Neighbour';
      return {
        // Phase-D anchor identity — matches the index's neighbourIdFor (the
        // entry's own id, or a name-derived `neighbour.<slug>`). The card sets
        // this as its anchor target; trade partners resolve to it.
        id: n?.id || `neighbour.${slugifyEntity(name)}`,
        name,
        type: n?.relationshipType || n?.type || null,
        // For the asymmetric pairs (overlord/vassal, patron/client), the
        // directional label states WHICH SIDE this settlement is, naming the
        // neighbour ("Overlord of X"); null for symmetric links / legacy rows,
        // so the card keeps its plain titled label.
        directionalLabel: directionalRelationshipLabel(n, name),
        // A stored link written at forging says nothing under its name (second pass, sheet 8, row 830).
        description: /^Generated as .+ of this settlement\.$/.test(n?.description || '') ? null : n?.description || null,
        hooks: n?.plotHooks || [],
        lastEvent: n?.lastEvent || null,
        flavour: n?.flavour || n?.flavor || null,
      };
    }),
    neighborSingle:  s?.neighborRelationship || null,
    npcs:            s?.npcs || [],
    npcRelationships: s?.npcRelationships || [],
    factions:        s?.powerStructure?.factions || [],
    emergentConditions: s?.emergentConditions || s?.relationships?.emergentConditions || [],
    prominentRelationship: s?.prominentRelationship || null,
  };
}

function appendixSlice(ai) {
  if (!ai) return null;
  return {
    thesis:          ai.thesis || null,
    identityMarkers: ai.identityMarkers || [],
    frictionPoints:  ai.frictionPoints || [],
    connectionsMap:  ai.connectionsMap || [],
    dmCompass:       ai.dmCompass || null,
  };
}

// ── label helpers ────────────────────────────────────────────────────────────

function labelOfThing(item) {
  if (!item) return '';
  if (typeof item === 'string') return item;
  return item.good || item.name || item.label || '';
}

function labelOfFactionRef(f) {
  if (!f) return '';
  if (typeof f === 'string') return f;
  return f.faction || f.name || f.label || '';
}

function characterSentence(npc) {
  if (!npc) return '';
  if (npc.personality) return firstSentence(npc.personality);
  if (Array.isArray(npc.plotHooks) && npc.plotHooks.length) {
    return labelOfHook(npc.plotHooks[0]);
  }
  return npc.blurb || '';
}

function labelOfHook(h) {
  return plotHookText(h);
}

/**
 * normSeverity — coerce the engine's severity field into a single string.
 * The engine sometimes emits severity as an array (`['minor', 'major']`),
 * a min/max object (`{ min: 'minor', max: 'major' }`), or just a string.
 * Without normalization, an array renders as "minormajor" because react-pdf
 * joins array children with no separator.
 * ⛔ A RANGE IS NOT A RATING (the chair's ruling, R3-TABS second seat): a tension's
 * record holds the template's list of severities, unresolved, so more than one
 * severity is a range and NO word is returned (it was joined "minor / major");
 * nothing is chosen for the reader. One severity returns that word.
 */
function normSeverity(s) {
  if (s == null) return null;
  if (typeof s === 'string') return s;
  if (Array.isArray(s)) {
    const parts = s.map(x => (typeof x === 'string' ? x : (x?.label || x?.value || ''))).filter(Boolean);
    if (parts.length === 0) return null;
    return new Set(parts).size === 1 ? parts[0] : null;
  }
  if (typeof s === 'object') {
    if (s.label) return s.label;
    if (s.value) return String(s.value);
    if (s.max && s.min && s.max !== s.min) return null;
    if (s.max) return s.max;
    if (s.min) return s.min;
    if (s.level) return s.level;
    return null;
  }
  return String(s);
}

/**
 * cleanHooks — drop empty entries from a plotHooks array. The engine
 * sometimes emits `[null]` or `[{ hook: '' }]` which made an empty
 * "PLOT HOOKS" header strip render with no body.
 */
function cleanHooks(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(h => plotHookText(h).trim().length > 0);
}


/**
 * cleanRelationships — drop empty relationship entries (no target name).
 */
function cleanRelationships(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(r => {
    if (!r) return false;
    if (typeof r === 'string') return r.trim().length > 0;
    if (typeof r === 'object') {
      const target = r.with || r.target || r.name;
      const desc = r.description || r.type;
      return !!(target || desc);
    }
    return false;
  });
}

function firstSentence(s) {
  if (!s || typeof s !== 'string') return s || '';
  const idx = s.search(/[.!?](\s|$)/);
  if (idx === -1) return s;
  return s.slice(0, idx + 1);
}

export default buildViewModel;
import { scoresAsShown } from '../../domain/facts/beastsReadiness.js'; // P9 (RULING G22): the scores as printed (the beasts grade read against the need); at the end of the file, so no cited line moves
import { tensionDescriptionShown } from '../../domain/display/tensionDescriptionShown.js'; // R6 (RULING-R, the eleventh chair): the scarcity tension names its good; at the end of the file, so no cited line moves
import { exportsAsPrinted } from '../../domain/display/tradeListDisplay.js'; // MS-1 ROUTES 2: the printed exports' one home; at the end of the file, so no cited line moves
import { npcGoalShownOf, npcOnImportsOf } from '../../domain/display/npcInteriorityRead.js'; import { constraintShown } from '../../domain/display/churchLinesElsewhere.js'; // FAITH-CURE D-3b: a saved town's crossed goal half withheld; at the end, so no cited line moves
import { bornToTheTitle, BORN_TO_IT, personShownOf, seatTitleOnCard } from '../../domain/seat/rulerTitleShown.js'; // R90: the ruler by the official title, never by the trade
import { orderByGroup } from '../../design/organic/lookOrder.js'; // LISTS 213; at the end of the file, so no cited line moves

/**
 * A person's ties as the page's card stands them: their own first, then those held to them; in each by the kind printed, A to Z,
 * then by the other person's name.
 * @template {{ direction: string, kind?: string, withName?: string }} T @param {ReadonlyArray<T>} ties @returns {T[]}
 */
function tiesInOrder(ties) {
  const run = (/** @type {T[]} */ list) => orderByGroup(list, { nameOf: (t) => t.withName || '', groupOf: (t) => t.kind || '' }).flatMap((g) => g.members);
  return [...run(ties.filter((t) => t.direction === 'own')), ...run(ties.filter((t) => t.direction !== 'own'))];
}
import { pricedText } from '../../domain/display/priceLines.js'; // at the end, so no cited line moves
import { dealingShown } from '../../domain/display/dealingShown.js';
import { chainsOnPage } from '../../domain/display/chainsOnPage.js'; // E5: the chains a page prints
import { pointLineOf, pointLineWords } from '../../domain/display/pointPeopleLine.js'; // who stands for each power in a conflict; at the end of the file, so no cited line moves
