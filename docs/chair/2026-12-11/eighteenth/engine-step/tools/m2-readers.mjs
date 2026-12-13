#!/usr/bin/env node
/**
 * m2-readers.mjs (ENGINE STEP MEASURE, row M2, "the readers"; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/m2-readers.mjs [out.md]
 *
 * Walks src/ (node built-ins only) for every line that names a town's supply field (economicState.primaryImports,
 * primaryExports, necessityImports, localProduction, transit, activeChains and its notes, foodSecurity/foodRecord,
 * tradeDependencies, incomeSources, and the accessors canonExports/canonImports), leaving out the writers listed
 * apart (src/generators/economy/, computeActiveChains.js, steps/generateEconomy.js, steps/economyReconcilePass.js,
 * src/domain/supply/) and generated prose data. A second pass takes the lines that match a stored trade mark's text
 * ("(transit)", "(naval route only)", "(taxed by occupation)") without naming a field: helpers the readers call.
 *
 * Each hit gets its enclosing function (a cheap backward scan) and a MODE from the line and the next 6 lines:
 *   S splits or matches a label's text (regex, includes, toLowerCase, split, startsWith, a lookup keyed by label,
 *     the goods catalogue or the trade-list helpers canonicalising a label);
 *   T reads a chain state or a food band; P prints a label as it stands; C only counts or copies;
 *   W writes the field (outside the listed writers).
 * Hits group into one row per (file, function). A row's mode is its strongest (W > S > T > P > C). The OVERRIDES
 * table below settles the rows read by hand (mode and "breaks on goods' names?").
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const OUT = process.argv[2] || join(ROOT, 'docs/chair/2026-12-11/eighteenth/engine-step/data/m2-readers.md');
const SRC = join(ROOT, 'src');

const EXCLUDE = [
  /^src\/generators\/economy\//,
  /^src\/generators\/computeActiveChains\.js$/,
  /^src\/generators\/steps\/generateEconomy\.js$/,
  /^src\/generators\/steps\/economyReconcilePass\.js$/,
  /^src\/domain\/supply\//,
  /\.generated\.js$/,
  /\.d\.ts$/,
];
const EXT = /\.(m?js|jsx|ts|tsx)$/;

const FIELD_RES = [
  ['primaryImports', /\bprimaryImports\b/],
  ['primaryExports', /\bprimaryExports\b/],
  ['necessityImports', /\bnecessityImports\b/],
  ['localProduction', /\blocalProduction\b/],
  ['transit', /\b(?:ec|econ|eco|economy|economicState|economic|nextEc|es|e)\??\.transit\b|\bec\.transit\b/],
  ['activeChains', /\bactiveChains\b/],
  ['chainNote', /\b(?:upstreamNote|magicNote|entrepotNote|externalMillNote)\b/],
  ['foodSecurity', /\bfoodSecurity\b/],
  ['foodRecord', /\bfoodRecord\b/],
  ['tradeDependencies', /\btradeDependencies\b/],
  ['incomeSources', /\bincomeSources\b/],
  ['canonExports', /\bcanonExports(?:Present)?\b/],
  ['canonImports', /\bcanonImports\b/],
];
const MARK_RE = /\(transit\)|transit\)|naval route only|taxed by occupation/i;

// Label-keyed helpers: a call canonicalises or matches a label's text.
const HELPERS = /\b(normalizeGood|normalizeGoodsList|exactGoodId|slugifyGood|subsumeTradeGoods|reconcileTradeLists|goodsIntersect|summarizeGoods|goodCriticality|tradeMarkOf|tradeMarksOnPage|displayTradeList|plainGoodName|needMetBy|houseMakesGoodNamed|pillBorneOut|revenuesOffTheLists|stripAnnotations|LUXURY_BY_LABEL|NOT_A_GOOD|REVENUE_HOMES|LUXURY_CLASS|INCOME_DEPENDENCE|crisisDependence|goodId|goodIdsOf|finishedGoodsCategoryOf|wholeTokens|meets)\b|\b[A-Z][A-Z0-9_]{2,}\.(?:test|exec)\(/;
const S_PAT = [
  ['regex', /\/(?:[^/\n\\]|\\.)+\/[gimsuy]*\.(?:test|exec)\(|\.match(?:All)?\(|\.replace(?:All)?\(\s*\/|\.search\(/],
  ['includes', /\.includes\(/],
  ['toLowerCase', /\.toLowerCase\(|\.toUpperCase\(|localeCompare/],
  ['split', /\.split\(/],
  ['startsWith', /\.(?:startsWith|endsWith)\(|\.indexOf\(/],
  ['lookup', /\.(?:get|has)\(\s*(?:fold\(|norm\w*\()?\s*(?:label|raw|good|item|name|text|imp|exp|e|g|l|x|s|entry|lbl|t)\b|\[\s*(?:label|raw|good|item|name|text|imp|exp|lbl)\s*\]/],
  ['helper', HELPERS],
];
const T_PAT = /\.status\b|['"](?:running|vulnerable|impaired|entrepot|operational|unexploited|magically_sustained)['"]|\.(?:band|level|tier|label|deficit|surplus|famine|ratio|months|severity)\b|foodBand|isDeficit/;
const FOOD_T = /foodSources|failedSource|\.band\b|\.label\b|hasSiege|hasFamine|importPct|ImportPct|months|deficit|surplus|famine|ratio|foodBand|recordAllowsStarving|foodRecord/;
const CHAIN_TEXT = /\.(?:outputs?|inputs?|label|product|exportLabel)\b|Note\b|chainPrintName|chainOutputsShown/;
const CHAIN_T = /\.status\b|chainId|resourceKey|needKey|processingInstitutions|resourceInputKey|resourceInput|dependency|magicRecovery|WORKING|RUNNING|STOPPED/;
const P_PAT =/<[A-Za-z][\w.]*[\s>]|\.join\(|\$\{|\bpush\(|\btext\s*:|\blabel\s*:|\breturn\s+`|\bline\s*:|\bwords\b|prompt/;
const C_PAT = /\.length\b|Array\.isArray|\.\.\.|\.slice\(|JSON\.|\.size\b|\.concat\(/;
const W_PAT = (f) => new RegExp(`\\.${f}\\s*=(?!=)|\\b${f}\\s*\\.\\s*(?:push|splice|unshift)\\(`);

/** Hand-settled rows: key "file::function" (function may be "*" for the whole file). */
const OVERRIDES = {
  'src/domain/display/tradeListDisplay.js::*': { mode: 'S', breaks: 'yes', pattern: 'MARKS (/\\(transit\\)/, /\\(naval route only\\)/, /\\(taxed by occupation\\)/) in tradeMarkOf; NOT_A_GOOD, LUXURY_CLASS, REVENUE_HOMES keyed by folded label text' },
  'src/domain/region/goodsCatalog.js::*': { mode: 'S', breaks: 'yes', pattern: 'ALIAS_INDEX keyed by today\'s label text, fuzzyMatch on tokens, /\\(transit\\)/ in preferTradeLabel, stripAnnotations' },
  'src/generators/historyGenerator.js::*': { mode: 'S', breaks: 'maybe', pattern: 'strips /\\((transit|naval route only|taxed by occupation)\\)/ then names the good; with names the strip is a no-op, history loses the mark it never printed anyway' },
  // settled yes: text matched against today's label words or marks
  'src/domain/display/stateProse/economyStateProse.js::tradeProfilePoolKey': { breaks: 'yes', pattern: "good.includes('(transit)') picks the entrepot pool; a list of names carries no mark" },
  'src/domain/display/stateProse/economyStateProse.js::leadingGoodNoun': { breaks: 'yes', pattern: "!good.includes('(transit)') skips re-exports for the leading noun" },
  'src/domain/display/economicsCrisisMarks.js::exportsEmptyLineShown': { breaks: 'yes', pattern: "/^transit trade$/i drops today's 'Transit trade' label; its good prints as 'Commerce'" },
  'src/components/new/tabs/EconomicsTab.jsx::terrainCriticals': { fn: 'EconomicsTab (render)', breaks: 'yes', pattern: "e.includes('(transit)') for the export pill (:472); imp.toLowerCase().includes(necessity or terrain critical) substring (:493, :362)" },
  'src/components/new/tabs/EconomicsTab.jsx::EconomicsTab': { breaks: 'yes', pattern: 'shownCriticals: terrain critical words substring-matched in the shown imports (:362)' },
  'src/components/organic/proving/economicsView.js::isTransit': { breaks: 'yes', pattern: "e.includes('(transit)')" },
  'src/components/organic/proving/economicsView.js::isNecessity': { breaks: 'maybe', pattern: 'necessity label substring of an import label (both lists change together)' },
  'src/components/settlement/eventComposer/EventComposerSecondaryFields.jsx::EventComposerSecondaryFields': { mode: 'P', breaks: 'no', pattern: 'help text that names the mark; reads no record' },
  'src/domain/display/crisisStoppedRow.js::housesOnImportedInput': { breaks: 'yes', pattern: "INPUT_IMPORTED_AS whole-word regex ('medicinal herbs', 'wool', 'hides|furs|pelts', 'timber|lumber', 'precious metals|bullion') on lowercased canonImports" },
  'src/domain/facts/needNotBroughtIn.js::*': { mode: 'S', breaks: 'yes', pattern: 'MARK_RES copy of the marks, NOT_A_GOOD/LUXURY copies, WORKED_INPUT regex and wholeTokens on imports and localProduction, terrain-critical substring in imports' },
  'src/domain/facts/houseInputAtHand.js::importsBring': { breaks: 'yes', pattern: "WORKED_GOOD regex and wholeTokens(imp, chain's raw noun) on primaryImports" },
  'src/domain/facts/houseInputAtHand.js::housesWantingTradeInput': { breaks: 'yes', pattern: "a house's input noun (HOUSE_TRADE_INPUT) found by its words in primaryImports/localProduction" },
  'src/domain/facts/chainWorking.js::houseWorksGood': { breaks: 'yes', pattern: 'entries[].brought regex tested on primaryImports labels' },
  'src/domain/facts/supplyStory.js::importsName': { breaks: 'yes', pattern: 'FAMILY_NOUN word padded-includes in the import label text' },
  'src/domain/facts/ironAtHand.js::ironAtHandOf': { mode: 'S', breaks: 'yes', pattern: "IRON regex on canonImports ('Iron (weapons)' says iron, 'Arms' does not)" },
  'src/domain/facts/criticalImportBroughtIn.js::criticalImportBroughtInOf': { breaks: 'yes', pattern: 'imp.toLowerCase().includes(critical good) or meets()' },
  'src/domain/display/validationOnPage.js::resourceWorkReading': { breaks: 'yes', pattern: "OTHER_GROUNDS_GOODS substring and the chain spec's words held in the exports text" },
  'src/domain/display/dossierViewModel.js::outlookFactsOf': { breaks: 'yes', pattern: 'terrain-critical substring in imports, then displayTradeList (NOT_A_GOOD, LUXURY keyed by label)' },
  'src/domain/display/dossierViewModel.js::lower': { fn: 'outlookFactsOf', breaks: 'yes', pattern: 'as outlookFactsOf' },
  'src/domain/worldPulse/calamityKernel.js::reconcileProductionAfterStrike': { breaks: 'yes', pattern: "export label substring against broken/surviving chain outputs (e.includes(o) || o.includes(e)); outputs keep today's labels" },
  'src/generators/tradeCommodity.js::deriveTradeCommodity': { breaks: 'yes', pattern: 'COMMODITY_SCAN keywords on the lowercased first export' },
  'src/generators/neighbourGenerator.js::getNeighbourEconomicBias': { breaks: 'yes', pattern: "bias map keyed by the neighbour's label text (bias[imp], bias[exp]), read against the economy's candidate labels" },
  'src/domain/coherence/readerBattery.js::recordHoldsGood': { breaks: 'yes', pattern: 'word tokens of the lists (plural struck, /precious stones?/ -> gems) matched to a good word' },
  'src/domain/coherence/readerBattery.js::readerDistributions': { mode: 'C', breaks: 'no', pattern: '' },
  'src/generators/generationCoherence.js::projectionAgreementFindings': { breaks: 'yes', pattern: 'label word regexes (/^(?:grain and .+|.+ and grain)$/i, /\\ba little grain$/i) on the lists' },
  'src/components/new/SupplyChainsPanel.jsx::ChainRow': { breaks: 'yes', pattern: "chain outputs matched to primaryExports by exactGoodId, then first word and substring; outputs keep today's labels" },
  'src/domain/worldPulse/institutionLifecycle.js::institutionContribution': { breaks: 'yes', pattern: 'exports text >=4-char token check plus exactGoodId against chain outputs' },
  'src/domain/events/mutateWorld.js::has': { fn: 'mutateWorld trade edit', mode: 'W', breaks: 'yes', pattern: 'writes `${label} (transit)` into primaryExports and the bare label into transit; dedupes by lowercased label' },
  'src/domain/foodSurplus.js::*': { breaks: 'yes', pattern: "FOOD_SURPLUS_GOODS keyed by label text ('grain surplus', 'agricultural surplus', 'food surplus', 'date surplus', 'bulk food exports') and TRADE_SUFFIX / \\((?:transit|naval route only|taxed by occupation)\\)$/" },
  'src/domain/coherence/foodWordsFindings.js::*': { breaks: 'yes', pattern: 'PAGE_TRADE_MARKS /\\((?:transit|naval route only|taxed by occupation)\\)/gi struck from the export goods before their words are read' },
  'src/components/organic/proving/EconomicsLedger.jsx::EconomicsLedger': { mode: 'P', breaks: 'no', pattern: 'prints income rows and chain cards (the trade lists come through tradeListsAsPrinted)' },
  'src/generators/generationCoherence.js::resourceTruthFindings': { breaks: 'maybe', pattern: 'LOCAL_INCOME_WORDS on the income desc; chain ground keys' },
  'src/domain/worldPulse/militaryStrength.js::deriveMilitaryCapacity': { breaks: 'yes', pattern: "MATERIEL_PATTERN (/weapon|armor|blade|...|smith|forge|.../) tested on export and import names ('Iron (weapons)' says weapon, 'Arms' does not)" },
  'src/domain/facts/warReach.js::warTakesOf': { breaks: 'yes', pattern: "warHoldsIron(dependencies, primaryImports): the iron hook's words on the import labels" },
  'src/domain/facts/magic.js::economyShowsMagic': { breaks: 'yes', pattern: 'MAGIC_ECONOMY /alchem|\\bmagic|\\barcane|enchant|\\bspell|potion|elixir|\\bscroll/i on export labels and income titles' },
  'src/components/organic/proving/EconomicsLedger.jsx::LedgerTrade': { breaks: 'yes', pattern: 'isTerrainCritical(imp): terrain critical word substring of the import label (economicsView.js)' },
  'src/pdf/lib/viewModelBodySlices.js::economicsSlice': { mode: 'C', breaks: 'no', pattern: "copies the lists into the PDF's view model; the matching is tradeListDisplay's" },
  'src/pdf/sections/EconomicsTrade.jsx::outsShown': { mode: 'P', breaks: 'no', pattern: 'necessityImports read as a flag for a tag; income rows printed' },
  'src/domain/facts/factsOf.js::hasInstitution': { mode: 'C', breaks: 'no', pattern: 'hands canonImports/canonExports on as facts.imports/exports (its readers are second order, not counted)' },
  'src/domain/worldPulse/tradeWar.js::*': { breaks: 'maybe', pattern: 'goodId(label) through the catalogue; see the probe' },
  'src/domain/worldPulse/tradeSalience.js::importedCommodities': { breaks: 'maybe', pattern: 'goodId(label) through the catalogue; see the probe' },
  // settled maybe: canonicalised through the goods catalogue (see the probe), or compared across lists that change together
  'src/domain/region/deriveRegionalState.js::deriveRegionalState': { breaks: 'maybe', pattern: 'normalizeGoodsList over exports/imports/transit/localProduction (goodsCatalog ALIAS_INDEX); see the probe' },
  'src/domain/region/tradeLinks.js::deriveTradeLinks': { breaks: 'maybe', pattern: 'goodsIntersect (catalogue ids) and finishedGoodsCategoryOf(label); see the probe' },
  'src/domain/worldPulse/supplyKernel.js::*': { breaks: 'maybe', pattern: 'normalizeGood(label) to a catalogue id, isShippableInput; see the probe' },
  'src/domain/worldPulse/routeNetworkFlowsMaterial.js::link': { breaks: 'maybe', pattern: 'goodIdsOf(imports/exports) through the catalogue; see the probe' },
  'src/domain/worldPulse/warCosts.js::authoredGood': { breaks: 'maybe', pattern: 'lowercased compare of a wanted good with import/export labels' },
  'src/domain/display/dossierViewModel.js::pick': { breaks: 'maybe', pattern: "dependencyGoods(dependencies, primaryImports): a dependency's good found on the import list" },
  'src/domain/inferSupplyChains.js::inferSupplyChains': { breaks: 'maybe', pattern: "neighbour's exports/imports normalised tokens against a node's provides" },
  // settled maybe on the income table (breaks only if incomeSources titles change too)
  'src/domain/display/crisisStoppedRow.js::harvestFoodsScarce': { breaks: 'maybe', pattern: 'INCOME_DEPENDENCE keyed by the income title' },
  'src/domain/dossier/faithReading.js::titheOf': { breaks: 'maybe', pattern: '/tithe/i on the income title' },
  'src/generators/narrativeGenerator.js::genCoherence': { breaks: 'maybe', pattern: 'income title includes' },
  'src/generators/safetyLineTruth.js::theocraticEconomyStands': { breaks: 'maybe', pattern: 'income title includes' },
  'src/generators/resourceGenerator.js::townSupports': { breaks: 'maybe', pattern: 'e.source === rule.income title' },
  'src/generators/history/historyEventStrands.js::generateTradeNarrative2': { breaks: 'maybe', pattern: "income title includes('guild'/'port'); prints primaryExports[0]" },
  'src/generators/historyTemplate.js::buildCurrentTensionTokens': { breaks: 'maybe', pattern: "income title includes('guild'/'port'/'dock'); prints primaryExports[0]" },
  // settled no: the match is on something other than a list label
  'src/generators/narrativeGenerator.js::hasInst': { mode: 'P', breaks: 'no', pattern: 'the regex reads institution names; foodRecord is handed on' },
  'src/generators/safetyLineTruth.js::patrolTruth': { mode: 'T', breaks: 'no', pattern: "tradeDependencies' severity and impact text, not the resource label" },
  'src/domain/coherence/pageCensusFindings.js::origin': { mode: 'T', breaks: 'no', pattern: 'chain ground keys and house display names' },
  'src/foundry/journalPages.js::economicsPage': { mode: 'P', breaks: 'no', pattern: 'prints income rows and chain print names; the lowercasing is of words, not a match' },
  'src/pdf/lib/headlines.js::economicsHeadline': { mode: 'P', breaks: 'no', pattern: 'prints the first shown export, mark struck, lowercased' },
  'src/domain/display/stateProse/defenseStateProse.js::namedMagicChainGood': { breaks: 'maybe', pattern: "a magic-kept chain's outputs[0] text (a chain output, not a list)" },
};

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (EXT.test(name)) out.push(p);
  }
  return out;
}

const indent = (s) => s.match(/^\s*/)[0].length;
const FN_RES = [
  /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*(\w+)\s*\(/,
  /^\s*(?:export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*(?:React\.)?(?:memo\()?(?:async\s*)?(?:function\b|\([^)]*\)?\s*(?:=>|$)|\w+\s*=>|\(\s*\{|\($)/,
  /^\s*(?:static\s+|async\s+|get\s+)*(\w+)\s*\([^)]*\)\s*\{\s*$/,
  /^\s*(\w+)\s*:\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|\w+\s*=>)/,
];
const NOT_FN = new Set(['if', 'for', 'while', 'switch', 'catch', 'return', 'else', 'do', 'try']);
/** Net bracket opening of a line, strings and line comments blanked (rough). */
function netOpen(l) {
  const s = stripLineComment(l).replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`/g, '""');
  let n = 0;
  for (const ch of s) { if (ch === '{' || ch === '(' || ch === '[') n++; else if (ch === '}' || ch === ')' || ch === ']') n--; }
  return n;
}
function enclosing(lines, i) {
  // A header at line j encloses line i when the brackets opened from j up to i are still open.
  let depth = 0;
  for (let j = i; j >= 0; j--) {
    const l = lines[j];
    if (j < i) depth += netOpen(l);
    if (j < i && depth <= 0) continue;
    for (const re of FN_RES) {
      const m = l.match(re);
      if (m && !NOT_FN.has(m[1])) return m[1];
    }
  }
  return '(module)';
}

const isComment = (t) => /^(?:\*|\/\/|\/\*)/.test(t);
/** The field named only inside a quoted string (a path, a key list) */
function onlyInString(line, re) {
  const stripped = line.replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g, "''");
  return !re.test(stripped) && re.test(line);
}
function stripLineComment(l) {
  const k = l.indexOf(' // ');
  return k >= 0 ? l.slice(0, k) : l;
}

function area(f) {
  if (/^src\/components\//.test(f) || /^src\/(App|AppViews)\.jsx$/.test(f)) return 'pages and components';
  if (/^src\/pdf\//.test(f)) return 'printed forms and PDF';
  if (/^src\/foundry\//.test(f) || /export|markdown|serializ/i.test(f)) return 'exports (JSON/markdown/foundry)';
  if (/aiLayer|\/ai\/|prompt/i.test(f)) return 'AI prompts';
  if (/^src\/generators\//.test(f)) return 'other generators (prose, npc, neighbour, history, power)';
  if (/^src\/domain\/region\//.test(f)) return 'region trade';
  if (/^src\/domain\/worldPulse\//.test(f)) return 'living world (worldPulse)';
  if (/search/i.test(f)) return 'search';
  if (/^src\/domain\/facts\//.test(f)) return 'facts modules';
  if (/^src\/domain\/display\//.test(f) || /^src\/domain\/(prose|dossier|summary)\//.test(f)) return 'display and prose helpers';
  if (/^src\/domain\/events\//.test(f)) return 'events (world edits)';
  if (/^src\/domain\/spatial\//.test(f)) return 'spatial (flows, transit, rumour)';
  if (/^src\/domain\/coherence\//.test(f)) return 'coherence checks';
  if (/^src\/domain\//.test(f)) return 'domain, other';
  if (/^src\/data\//.test(f)) return 'data modules';
  return 'other (lib, store, kernel)';
}

const LABEL_SPECIFIC = /\(transit\)|transit\)|naval route|taxed by occupation|\(weapons\)|\(minor\)|Replacement arms|\b(?:grain|iron|flour|wool|fish|salt|timber|ore|herbs?|arms|weapons?|cloth|leather|wine|ale|beer|stone|horses?|cattle|livestock|spices?|silk|glass|paper|potions?|spellcasting)\b/i;
const QUOTED_OR_REGEX = /'[^']*'|"[^"]*"|\/(?:[^/\n\\]|\\.)+\/[gimsuy]*/g;

const LIST_FIELDS = new Set(['primaryImports', 'primaryExports', 'necessityImports', 'localProduction', 'transit', 'tradeDependencies', 'canonExports', 'canonImports']);
/** The rest of the hit's block: lines from i until its brackets close (rough), at most `cap` lines. */
function blockAfter(lines, i, cap) {
  let depth = 0;
  const out = [];
  for (let j = i; j < lines.length && j < i + cap; j++) {
    const l = lines[j];
    if (isComment(l.trim())) continue;
    out.push(stripLineComment(l));
    depth += netOpen(l);
    if (depth < 0) break;
  }
  return out.join('\n');
}

function classifyHit(lines, i, field) {
  const line = stripLineComment(lines[i]);
  const win = [line, ...lines.slice(i + 1, i + 7).filter((l) => !isComment(l.trim())).map(stripLineComment)].join('\n');
  // A list read is followed to the end of its block (at most 60 lines): a list collected into a variable is often matched
  // further down (militaryStrength's MATERIEL_PATTERN, tradeWar's goodId).
  const blockWin = LIST_FIELDS.has(field) ? blockAfter(lines, i, 60) : win;
  const fieldRe = FIELD_RES.find(([n]) => n === field)[1];
  if (onlyInString(line, fieldRe)) return { mode: 'C', why: 'names the field in a string (path or key list)' };
  const wf = field === 'chainNote' ? '(?:upstreamNote|magicNote|entrepotNote|externalMillNote)' : field;
  if (!/canon/.test(field) && W_PAT(wf).test(line)) return { mode: 'W', why: 'assigns the field' };
  // The food record's fields are source keys ('grain', 'fish'), bands and shares written by the food generator, not the
  // trade lists' labels: a food read is a state read (T), whatever it matches.
  if (field === 'foodSecurity' || field === 'foodRecord') {
    if (FOOD_T.test(win)) return { mode: 'T', why: 'food band, source key or share' };
    return P_PAT.test(win) ? { mode: 'P', why: 'printed or worded' } : { mode: 'C', why: 'counts or copies' };
  }
  // A chain read by its id, ground, need, houses or status is a state read; only its outputs, label or notes are label text.
  if (field === 'activeChains' && !CHAIN_TEXT.test(win)) {
    if (CHAIN_T.test(win)) return { mode: 'T', why: 'chain state, id or ground' };
    return C_PAT.test(win) || !P_PAT.test(win) ? { mode: 'C', why: 'counts or copies' } : { mode: 'P', why: 'printed or worded' };
  }
  for (const [name, re] of S_PAT) if (re.test(win)) {
    // label-specific text in a quoted string or regex in the window
    const lits = (win.match(QUOTED_OR_REGEX) || []).filter((s) => LABEL_SPECIFIC.test(s));
    return { mode: 'S', why: name, lits };
  }
  for (const [name, re] of S_PAT) if (re.test(blockWin)) {
    const lits = (blockWin.match(QUOTED_OR_REGEX) || []).filter((s) => LABEL_SPECIFIC.test(s));
    return { mode: 'S', why: `${name} (further down the block)`, lits: [], blockLits: lits };
  }
  if (field === 'activeChains' || field === 'chainNote') {
    if (T_PAT.test(win)) return { mode: 'T', why: 'chain state' };
  }
  if (T_PAT.test(line) && /status|band/.test(line)) return { mode: 'T', why: 'state on the line' };
  if (P_PAT.test(win)) return { mode: 'P', why: 'printed or worded' };
  if (C_PAT.test(win)) return { mode: 'C', why: 'counts or copies' };
  return { mode: 'C', why: 'passes on' };
}

const RANK = { W: 5, S: 4, T: 3, P: 2, C: 1 };
const files = walk(SRC).map((p) => relative(ROOT, p).split('\\').join('/')).filter((f) => !EXCLUDE.some((re) => re.test(f))).sort();
/** @type {Map<string, any>} */
const rows = new Map();
let hitCount = 0;
const hitsByMode = { W: 0, S: 0, T: 0, P: 0, C: 0 };
for (const f of files) {
  const text = readFileSync(join(ROOT, f), 'utf8');
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (!t || isComment(t) || /^import\b/.test(t)) continue;
    if (t.length > 2000) continue; // inlined data
    const code = stripLineComment(lines[i]);
    const fields = FIELD_RES.filter(([, re]) => re.test(code)).map(([n]) => n);
    let markOnly = false;
    if (!fields.length) {
      if (!MARK_RE.test(code)) continue;
      fields.push('(mark text)');
      markOnly = true;
    }
    const fn = enclosing(lines, i);
    const key = `${f}::${fn}`;
    let row = rows.get(key);
    if (!row) { row = { file: f, fn, lines: [], fields: new Set(), modes: new Set(), whys: new Set(), lits: new Set(), markOnly: true }; rows.set(key, row); }
    if (!markOnly) row.markOnly = false;
    for (const fld of fields) {
      const c = markOnly
        ? { mode: 'S', why: 'mark text', lits: (code.match(QUOTED_OR_REGEX) || []).filter((s) => MARK_RE.test(s)) }
        : classifyHit(lines, i, fld);
      if (markOnly && !c.lits.length) continue; // prose that says "transit)" in words only
      row.fields.add(fld);
      row.modes.add(c.mode);
      row.whys.add(c.why);
      for (const l of c.lits || []) row.lits.add(l.length > 60 ? `${l.slice(0, 57)}...` : l);
      hitsByMode[c.mode]++;
      hitCount++;
    }
    if (row.fields.size && !row.lines.includes(i + 1)) row.lines.push(i + 1);
  }
}
for (const [k, r] of rows) if (!r.fields.size) rows.delete(k);

function settle(r) {
  // A whole-file entry ('*') settles only the rows of that file that match label text (mode S); its state reads keep their own.
  const o = OVERRIDES[`${r.file}::${r.fn}`] || (r.modes.has('S') ? OVERRIDES[`${r.file}::*`] : undefined);
  const mode = [...r.modes].sort((a, b) => RANK[b] - RANK[a])[0];
  let breaks = 'no';
  let pattern = '';
  if (mode === 'S' || r.modes.has('S')) {
    const lits = [...r.lits];
    if (lits.some((l) => MARK_RE.test(l))) { breaks = 'yes'; pattern = `mark text ${lits.filter((l) => MARK_RE.test(l)).slice(0, 2).join(' ')}`; }
    else if (lits.length) { breaks = 'yes'; pattern = `label words ${lits.slice(0, 2).join(' ')}`; }
    else if ([...r.whys].some((w) => w.startsWith('helper'))) { breaks = 'maybe'; pattern = 'calls a label-keyed helper (goods catalogue or trade-list display)'; }
    else { breaks = 'maybe'; pattern = [...r.whys].filter((w) => S_PAT.some(([n]) => w.startsWith(n))).join(', '); }
  }
  if (mode === 'W') { breaks = 'n/a'; pattern = 'writes the field'; }
  if (o) { return { fn: o.fn || r.fn, mode: o.mode || mode, breaks: o.breaks || breaks, pattern: o.pattern ?? pattern, settled: true }; }
  return { mode, breaks, pattern, settled: false };
}

const all = [...rows.values()].map((r) => ({ ...r, ...settle(r), area: area(r.file) }));
const order = { yes: 0, maybe: 1, 'n/a': 2, no: 3 };
all.sort((a, b) => order[a.breaks] - order[b.breaks] || a.area.localeCompare(b.area) || a.file.localeCompare(b.file) || a.lines[0] - b.lines[0]);

let sha = 'unknown'; let tree = 'unknown';
try { sha = execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim(); tree = execSync('git rev-parse HEAD^{tree}', { cwd: ROOT }).toString().trim(); } catch { /* not a checkout */ }

const areas = [...new Set(all.map((r) => r.area))].sort();
const modes = ['S', 'T', 'P', 'C', 'W'];
const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const out = [];
out.push('# M2, the readers of a town\'s supply fields');
out.push('');
out.push(`HEAD \`${sha}\`, tree \`${tree}\`. Written by \`docs/chair/2026-12-11/eighteenth/engine-step/tools/m2-readers.mjs\` (rerunnable, node built-ins only; it reads src and changes nothing).`);
out.push('');
out.push('Scope: every non-comment line under src/ that names `primaryImports`, `primaryExports`, `necessityImports`, `localProduction`, `economicState.transit`, `activeChains` or a chain note (`upstreamNote`, `magicNote`, `entrepotNote`, `externalMillNote`), `foodSecurity`/`foodRecord`, `tradeDependencies`, `incomeSources`, or the accessors `canonExports`/`canonImports`; plus lines that match a stored trade mark\'s text ("(transit)", "(naval route only)", "(taxed by occupation)") in a quoted string or regex without naming a field (field shown as "(mark text)"). Left out: the writers listed apart (src/generators/economy/, computeActiveChains.js, steps/generateEconomy.js, steps/economyReconcilePass.js, src/domain/supply/), *.generated.js prose data, JSON samples.');
out.push('');
out.push('Modes: **S** splits or matches a label\'s text; **T** reads a chain state or a food band; **P** prints a label as it stands; **C** only counts or copies; **W** writes the field outside the listed writers. A row is one (file, function); its mode is the strongest of its hits (W > S > T > P > C). Modes come from heuristics on the line and the next 6 lines; rows marked "settled" were read by hand (the OVERRIDES table in the script). A reader that only calls a helper (for example `exportsAsPrinted`) without naming a field is not counted here; the helper is.');
out.push('');
out.push('"Breaks on goods\' names?": **yes** the row matches today\'s label text (a trade mark, a label word, or a table keyed by today\'s labels); **maybe** it compares or canonicalises label text generically (the outcome depends on what the new names fold to); **no** it prints, counts, copies or reads a state.');
out.push('');
out.push(`Totals: ${all.length} readers (rows), ${hitCount} field hits (S ${hitsByMode.S}, T ${hitsByMode.T}, P ${hitsByMode.P}, C ${hitsByMode.C}, W ${hitsByMode.W}). Breaks: yes ${all.filter((r) => r.breaks === 'yes').length}, maybe ${all.filter((r) => r.breaks === 'maybe').length}.`);
out.push('');
out.push('## Readers by area and mode');
out.push('');
out.push(`| area | ${modes.join(' | ')} | total | breaks yes | maybe |`);
out.push(`|---|${modes.map(() => '---:').join('|')}|---:|---:|---:|`);
for (const a of areas) {
  const rs = all.filter((r) => r.area === a);
  out.push(`| ${a} | ${modes.map((m) => rs.filter((r) => r.mode === m).length).join(' | ')} | ${rs.length} | ${rs.filter((r) => r.breaks === 'yes').length} | ${rs.filter((r) => r.breaks === 'maybe').length} |`);
}
out.push(`| **all** | ${modes.map((m) => all.filter((r) => r.mode === m).length).join(' | ')} | ${all.length} | ${all.filter((r) => r.breaks === 'yes').length} | ${all.filter((r) => r.breaks === 'maybe').length} |`);
out.push('');
// ── PROBE: three label-keyed tables, asked of each good's printed name (pure functions, no generator run) ──
try {
  const { SUPPLY_GOODS } = await import('../../../../../../src/data/supplyGoods.js');
  const { normalizeGood } = await import('../../../../../../src/domain/region/goodsCatalog.js');
  const { NOT_A_GOOD, LUXURY_CLASS } = await import('../../../../../../src/data/tradeListDeclarations.js');
  const { REVENUE_HOMES } = await import('../../../../../../src/data/revenueHomes.js');
  const fold = (v) => String(v ?? '').trim().toLowerCase();
  const idOf = (v) => normalizeGood(v)?.id ?? null;
  const goods = Object.entries(SUPPLY_GOODS);
  let same = 0, partial = 0, differ = 0, custom = 0;
  const differs = [];
  for (const [key, g] of goods) {
    const nameId = idOf(g.name);
    const todayIds = new Set(g.names.map(idOf).filter(Boolean));
    if (String(nameId).startsWith('custom.')) custom++;
    if (todayIds.size === 1 && todayIds.has(nameId)) same++;
    else if (todayIds.has(nameId)) { partial++; differs.push(`${g.name} (${key}): name -> ${nameId}; today's names -> ${[...todayIds].join(', ')}`); }
    else { differ++; differs.push(`${g.name} (${key}): name -> ${nameId}; today's names -> ${[...todayIds].join(', ')}`); }
  }
  const nag = new Set(NOT_A_GOOD.map(fold));
  const lux = new Set(LUXURY_CLASS.map((r) => fold(r.text)));
  const rev = new Set(REVENUE_HOMES.flatMap((h) => h.labels.map(fold)));
  const tableLoss = (set) => goods.filter(([, g]) => g.names.some((n) => set.has(fold(n))) && !set.has(fold(g.name))).map(([, g]) => g.name);
  out.push('## Probe: three label-keyed tables asked of the goods\' printed names');
  out.push('');
  out.push('Pure functions only (no generator run). For each of the ' + goods.length + ' goods of `src/data/supplyGoods.js`, its ONE printed name is handed to the region\'s goods catalogue (`goodsCatalog.js :: normalizeGood`, which `deriveRegionalState`, `tradeLinks.goodsIntersect` and the world pulse read through) and compared with the catalogue ids of the good\'s today names; and the display tables keyed by today\'s label text (`NOT_A_GOOD`, `LUXURY_CLASS`, `REVENUE_HOMES.labels`, read by `tradeListDisplay.js` and copied by `facts/needNotBroughtIn.js`) are asked whether they still hold the good once the list says its printed name.');
  out.push('');
  out.push('| table | measure | count |');
  out.push('|---|---|---:|');
  out.push(`| goodsCatalog.normalizeGood | printed name lands on the one id all today names land on | ${same} |`);
  out.push(`| goodsCatalog.normalizeGood | printed name lands on one of several ids today names land on | ${partial} |`);
  out.push(`| goodsCatalog.normalizeGood | printed name lands on an id none of today names land on | ${differ} |`);
  out.push(`| goodsCatalog.normalizeGood | printed name falls to a custom id (no catalogue class) | ${custom} |`);
  const nl = tableLoss(nag), ll = tableLoss(lux), rl = tableLoss(rev);
  out.push(`| NOT_A_GOOD | goods a today name of which is in the table, the printed name not | ${nl.length} |`);
  out.push(`| LUXURY_CLASS | the same | ${ll.length} |`);
  out.push(`| REVENUE_HOMES.labels | the same | ${rl.length} |`);
  out.push('');
  out.push(`Lost from NOT_A_GOOD (would print as a good): ${nl.join(', ') || 'none'}. Lost from LUXURY_CLASS (would lose its tier band): ${ll.join(', ') || 'none'}. Lost from REVENUE_HOMES (would lose its income home): ${rl.join(', ') || 'none'}.`);
  out.push('');
  out.push('Goods whose printed name canonicalises differently from today\'s names (first 40):');
  out.push('');
  for (const d of differs.slice(0, 40)) out.push(`- ${esc(d)}`);
  if (differs.length > 40) out.push(`- ... and ${differs.length - 40} more`);
  out.push('');
  console.log(`probe: catalogue same ${same}, partial ${partial}, differ ${differ}, custom ${custom}; NOT_A_GOOD lost ${nl.length}, LUXURY lost ${ll.length}, REVENUE lost ${rl.length}`);
} catch (err) {
  out.push(`## Probe\n\nThe probe could not load its modules: ${esc(err?.message || err)}\n`);
}

out.push('## Limits');
out.push('');
out.push('- Second-order readers are not rows: a caller of `tradeListsAsPrinted`, `exportsAsPrinted`, `importsAsPrinted`, `factsOf(record).imports/exports` or another helper that names no field is covered only through the helper it calls.');
out.push('- A field reached by a computed key (`ec[listKey]`, `economicState?.[field]` over a list of names) counts only where the name appears in a string on the line.');
out.push('- Rows not marked "settled" carry the heuristic\'s mode; a list read is followed to the end of its block (60 lines at most), a food or chain read only 6 lines. Function names come from a cheap bracket scan.');
out.push('- `activeChains[].outputs` and chain labels are chain text, not the lists; a reader that matches a list against chain outputs is "yes" because the outputs keep today\'s labels unless they change too.');
out.push('- incomeSources rows matched on the income title are "maybe": they break only if the income titles change with the lists.');
out.push('');
out.push('## One row per reader');
out.push('');
out.push('| file:line | function | fields | mode | breaks on goods\' names? | pattern | area |');
out.push('|---|---|---|---|---|---|---|');
for (const r of all) {
  const ls = r.lines.length > 6 ? `${r.lines.slice(0, 6).join(',')},+${r.lines.length - 6}` : r.lines.join(',');
  out.push(`| ${esc(r.file)}:${ls} | ${esc(r.fn)} | ${esc([...r.fields].join(', '))} | ${r.mode}${r.settled ? ' (settled)' : ''} | ${r.breaks} | ${esc(r.pattern)} | ${esc(r.area)} |`);
}
out.push('');
writeFileSync(OUT, out.join('\n'));
console.log(`wrote ${relative(ROOT, OUT)}: ${all.length} rows, ${hitCount} hits; breaks yes ${all.filter((r) => r.breaks === 'yes').length}, maybe ${all.filter((r) => r.breaks === 'maybe').length}`);
