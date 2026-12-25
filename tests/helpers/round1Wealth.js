/**
 * tests/helpers/round1Wealth.js: WHAT NO PAGE OF A SETTLEMENT MAY SAY BESIDE ANOTHER, on money, food, incomes and the two trade lists
 * (docs/chair/2026-12-25/round-1/wealth.md). Each check reads a settlement as its pages print it and hands back the lines that cannot stand;
 * `null` where the settlement shows nothing the check is about. It names no module of the cure, so it reads an older commit as well.
 */
import { chainsOnPage } from '../../src/domain/display/chainsOnPage.js';
import { rowMarkText } from '../../src/domain/display/crisisStoppedRow.js';
import { incomeDescShown } from '../../src/domain/display/economicsCrisisMarks.js';
import { withHistoryShown } from '../../src/domain/display/historyShown.js';
import { stressEffectsShown } from '../../src/domain/display/impairedListShown.js';
import { serviceLinePrinted } from '../../src/domain/display/serviceLinePrinted.js';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { supplyOfChain, supplyOfHouse } from '../../src/domain/display/supplyShown.js';
import { buildThreatAssessment } from '../../src/domain/display/threatAssessment.js';
import { exportsAsPrinted, importsAsPrinted, localProductionAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { stressEffectsOf, viabilityIssueText } from '../../src/domain/display/validationOnPage.js';
import { deriveDailyLife } from '../../src/domain/dailyLife.js';
import { atomHolds } from '../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { foodwaysLineOf } from '../../src/domain/foodways.js';
import { waresOfLabel } from '../../src/domain/supply/goodsTownInputs.js';
import { cultureScopeLine } from '../../src/domain/summary/settlementQuickGuide.js';

const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const LADDER = Object.freeze(['Struggling', 'Poor', 'Moderate', 'Comfortable', 'Prosperous', 'Wealthy']);
const PASSING_TRADE = /^(?:Toll Revenue|Gate Tolls|Port Duties|Entrep\u00f4t Trade|River Tolls|International Commerce)$/;

/** What the button sends. @param {string} settType @param {string | null} [crisis] */
export const button = (settType, crisis = null) => ({
  settType, tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {},
  selectedStresses: crisis ? [crisis] : [], selectedStressesRandom: !crisis, customInstitutions: [], customResources: [], customTradeRoutes: [],
});
/** The size and the crisis a seed is born with: `r1w-<crisis or x>-<size>-<n>`. @param {string} seed */
export function bornAs(seed) {
  const m = /^r1w-(.+)-([a-z]+)-\d+$/.exec(seed);
  if (!m || !SIZES.includes(m[2])) throw new Error(`no birth of this sweep: ${seed}`);
  return { size: m[2], crisis: m[1] === 'x' ? null : m[1] };
}

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const straight = (/** @type {unknown} */ v) => String(v ?? '').replaceAll('\u2019', "'");
const rankOf = (/** @type {unknown} */ word) => LADDER.indexOf(String(word));
const besieged = (/** @type {any} */ s) => list(s.config.stressTypes).includes('under_siege');
const holds = (/** @type {any} */ s, /** @type {string} */ atom) => atomHolds(atom, /** @type {any} */ (factsOf(s)));
const found = (/** @type {string} */ text, /** @type {RegExp} */ re) => text.match(re)?.[0] ?? null;

/** A settlement as its pages print it. @param {any} s */
export function pagesOf(s) {
  const prose = /** @type {Record<string, Record<string, unknown>>} */ (buildPrintProse(s));
  const at = (/** @type {string} */ mount) => straight(prose[mount.split('.')[0]]?.[mount] ?? '');
  const lowered = rankOf(s.economicState.prosperityStanding) > rankOf(s.economicState.prosperity) && list(s.config.stressTypes).length > 0;
  return { s, at, lowered, eco: s.economicState, food: s.economicState.foodSecurity, record: s.economicState.foodSecurity.foodRecord };
}
/** @typedef {ReturnType<typeof pagesOf>} Pages */

/** Each class of the list by its number: the lines that cannot stand. @type {Readonly<Record<string, (p: Pages) => string[] | null>>} */
export const CHECKS = Object.freeze({
  '1 the lasting word on wealth': ({ s, at, lowered, eco }) => {
    if (!lowered) return null;
    const out = [];
    if (rankOf(eco.prosperityStanding) > 1) out.push(found(at('economics.prosperityHeader'), /stays poor|still poor|is poor|are poor|poor and hard to reach/));
    out.push(found(at('daily_life.standingOfLiving'), /short more often than not|never quite makes ends meet|essentials and nothing more|nothing new goes up|which is just enough/));
    return s && out.filter(Boolean).map(String);
  },
  '2 the food that comes first': ({ s, at, record }) => {
    const roster = s.institutions.map((/** @type {any} */ i) => i.name.toLowerCase()), near = list(s.config.nearbyResources);
    const bought = record.foodSources.includes('fish') && !near.some((/** @type {string} */ r) => /fishing_grounds|river_fish/.test(r)) && list(s.economicState.primaryImports).some((x) => /\bfish\b/i.test(x));
    const herds = roster.some((/** @type {string} */ n) => /pastoral|grazing|livestock|shepherd/.test(n));
    const first = at('economics.foodSecurity'), ways = straight(foodwaysLineOf(s));
    if (!bought && !(record.foodSources[0] === 'livestock' && !herds && record.foodSources.includes('fish') && !record.failedSource)) return null;
    return [bought && found(first, /[^.]*\bfishing\b[^.]*/), bought && found(ways, /fish from the local waters|the day's catch|salted fish/i), !bought && found(first, /[^.]*(?:its livestock comes? first|the livestock (?:most|feeds|first)|first (?:of all )?from its livestock)[^.]*/),
      !bought && found(ways, /(?:live on|table is) (?:the herds|meat and milk|cheese)[^.]*/i)].filter(Boolean).map(String);
  },
  '3 an income nothing bears out': ({ s, eco, record }) => {
    const roster = s.institutions.map((/** @type {any} */ i) => i.name.toLowerCase()).join('|');
    const sold = (/** @type {RegExp} */ re) => list(eco.primaryExports).some((x) => !/\(transit\)/i.test(x) && re.test(x));
    /** @type {Record<string, () => boolean>} */
    const borne = {
      'Grain Sales': () => record.growsMoreThanEats === true || sold(/grain|cereal|flour|bread|malt|\bale\b|beer|agricultural surplus|bulk food/i),
      'Coal Sales': () => sold(/^coal\b/i), 'Clay Sales': () => sold(/\bclay\b|potter/i), 'Iron Ore Sales': () => sold(/\biron\b|\bore\b/i),
      'Precious Metal Sales': () => sold(/silver|gold|precious/i), 'Building Stone Sales': () => sold(/stone|marble|granite/i), 'Salt Sales': () => sold(/salt/i),
      'Timber Trade': () => sold(/timber|lumber|plank/i) || /woodcut|lumber|sawmill|logging|forester/.test(roster),
    };
    const rows = eco.incomeSources.filter((/** @type {any} */ r) => r.source in borne);
    const harvest = eco.incomeSources.find((/** @type {any} */ r) => /Most people here live by it/.test(r.desc));
    if (!rows.length && !(harvest && record.failedSource)) return null;
    return [...rows.filter((/** @type {any} */ r) => !borne[r.source]()).map((/** @type {any} */ r) => r.source), ...(harvest && record.failedSource && /Most people here live by it/.test(incomeDescShown(s, harvest)) ? ['Most people here live by it'] : [])];
  },
  '4 what an old event left': ({ s, food }) => {
    const effects = list(/** @type {any} */ (withHistoryShown(s)).history?.historicalEvents).flatMap((e) => list(e.lastingEffects)).map(straight);
    const about = effects.filter((e) => /grain (?:by|reserves|sales|was kept)|muster|levy roster|price ceilings|shared out by agreement|price of grain/i.test(e));
    if (!about.length) return null;
    const armed = holds(s, 'garrison') || holds(s, 'militia'), pinched = holds(s, 'famine') || besieged(s) || holds(s, 'dear food') === true;
    return about.filter((e) => (/^(?:Emergency grain reserves|Every household has put grain by)/.test(e) && food.storageMonths < 3) || (/^Watch towers and muster drills maintained/.test(e) && (!armed || !holds(s, 'walls')))
      || (/^A standing levy roster kept ready/.test(e) && !armed) || (/still (?:enforced in lean|shared out by|in force$)/.test(e) && pinched));
  },
  '5 a living in the opening line': ({ s, eco }) => {
    const line = straight(cultureScopeLine(s));
    if (!['arabic', 'mesoamerican', 'steppe'].includes(s.culturalIdentity?.key)) return null;
    return eco.incomeSources.some((/** @type {any} */ r) => PASSING_TRADE.test(r.source)) ? [] : [found(line, /living on endowments|on tribute|clan and caravan/)].filter(Boolean).map(String);
  },
  '6 a class word for a want': ({ s, at }) => {
    const { arriving, needed } = importsAsPrinted(s), luxury = arriving.find((x) => /silk|spice|wine|furs|pelts|feather|jade|gem|incense|perfume|ivory|amber|pearl|jewel|luxur|exotic/i.test(x.replace(/\([^)]*\)/g, '')));
    const line = at('economics.commercialProfile'), tension = JSON.stringify(list(s.history?.currentTensions));
    if (!/luxury goods|metals/.test(JSON.stringify(s.resourceAnalysis?.imports?.critical ?? '')) && !/resource_scarcity/.test(tension)) return null;
    return [found(line, /[^.]*\b(?:luxury goods|exotic goods|metals)\b[^.]*/), luxury && needed.some((n) => /luxury goods/i.test(n)) ? `luxury goods beside ${luxury}` : null].filter(Boolean).map(String);
  },
  '7 nothing comes in, beside carts': ({ s, at, food }) => {
    const line = at('viability.isolationSupport'), header = at('economics.prosperityHeader');
    if (!line && !header) return null;
    return [food.importCoverage > 0 && found(line, /what the \w+ raises is what it has|room to spare, even in a bad year/), found(header, /the people here go without/), found(header, /With a little left over/)].filter(Boolean).map((x) => `${s.tier}: ${x}`);
  },
  '8 one trade and many': ({ at }) => {
    const header = at('economics.prosperityHeader'), mix = at('economics.commercialProfile');
    const said = found(header, /specialist trade|narrow trade|handful of trades|broad base of trades|spread of trades/);
    if (!said) return null;
    const one = /single source|one source|lives largely on|what the place lives on/.test(mix), many = /more than one trade|none of its trades could|No one trade earns half|many trades|Many small trades|losing one trade/.test(mix);
    const broad = /many trades|Many small trades|losing one trade/.test(mix);
    return (/specialist|narrow/.test(said) && many) || (/base|spread/.test(said) && one) || (/handful/.test(said) && (one || broad)) ? [`${said} beside: ${mix.slice(0, 90)}`] : [];
  },
  '9 three tellers of the money': ({ s, at, eco }) => {
    const row = straight(buildThreatAssessment(s).find((/** @type {any} */ r) => r.label === 'Economic Survival')?.assess), rung = at('daily_life.standingOfLiving');
    const wants = s.npcs.map((/** @type {any} */ n) => straight(n.activeConstraint));
    const rich = /^Money enough to ride|^There is money for a long/.test(row), some = rich || /^Money enough/.test(row);
    return [rankOf(eco.prosperity) >= 2 && found(row, /Money is already short|already paid late/), rich && found(rung, /neither comfortable nor tight|keeps no great hoard/), some && found(rung, /essentials and nothing more/),
      some && wants.find((/** @type {string} */ w) => /^There is no coin for the repairs/.test(w)), rich && wants.find((/** @type {string} */ w) => /^There is no coin for a larger force/.test(w))].filter(Boolean).map(String);
  },
  '10 a secret everyone knows': ({ s, at }) => {
    const line = at('economics.commercialProfile');
    if (!/biggest (?:trade|business|money)/.test(line)) return null;
    return holds(s, 'crime: \u2264 diffuse') ? [] : [found(line, /nobody has told them what it is|names its biggest trade aloud/)].filter(Boolean).map(String);
  },
  '11 work held up where all runs': ({ s, at }) => {
    const line = at('economics.craftReason'), held = found(line, /work held up|waiting on goods|not the goods to do it with|work stops|needs goods that nothing here makes|what some of its work needs/);
    if (!line) return null;
    return held && !chainsOnPage(s).some((c) => ['short', 'stopped'].includes(String(supplyOfChain(s, c)?.state))) ? [held] : [];
  },
  '12 the list of imports': ({ s, eco, food }) => {
    if (besieged(s) || !(food.dailyNeed > 0)) return null;
    const lines = importsAsPrinted(s).arriving;
    if (!lines.length) return null;
    const outside = new Set([...list(eco.priceSteps).filter((p) => /^(?:short|outside)/.test(p.why)).map((p) => p.ware), ...list(eco.supplyMarks).flatMap((m) => m.wares)]);
    const made = new Set([...exportsAsPrinted(s).filter((x) => !/transit/i.test(x)), ...localProductionAsPrinted(s)].flatMap((x) => waresOfLabel(x)));
    const own = lines.filter((l) => !/\(local|luxury|exotic/i.test(l) && waresOfLabel(l).length && waresOfLabel(l).every((w) => w !== 'grain' && made.has(w) && !outside.has(w)));
    const staple = lines.some((l) => /grain|flour|^rice$|^maize$/i.test(l)) || list(eco.primaryExports).some((x) => /^(?:grain surplus|agricultural surplus|bulk food exports)/i.test(x) && !/transit/i.test(x));
    return [...own.map((l) => `made here and not lacking: ${l}`), ...(food.importCoverage >= 0.05 * food.dailyNeed && !staple ? ['no staple on the list'] : [])];
  },
  '13 bought food from the farms around': ({ at }) => { const line = at('economics.foodSecurity'); return line ? [found(line, /from the farms around it/)].filter(Boolean).map(String) : null; },
  '14 no flour over a full granary': ({ s, food }) => {
    if (!besieged(s) || !(food.storageMonths >= 1.5)) return null;
    return s.institutions.flatMap((/** @type {any} */ i) => { const words = straight(supplyOfHouse(s, i.name)?.words); return /^Stopped for lack of .*(?:flour|grain)/.test(words) || (food.storageMonths >= 6 && /^Short of grain/.test(words)) ? [`${i.name}: ${words}`] : []; });
  },
  '15 two tallies of the cut off': ({ s }) => {
    const marked = (/** @type {RegExp} */ re) => s.institutions.filter((/** @type {any} */ i) => re.test(String(rowMarkText(s, 'house', i) ?? ''))).length;
    const siege = stressEffectsShown(stressEffectsOf(s.economicViability), s).map((e) => straight(typeof e.description === 'object' ? /** @type {any} */ (e.description).short : e.description)).find((d) => /^The siege has /.test(d));
    const cut = list(s.economicViability?.issues).map((i) => straight(viabilityIssueText(i, s))).find((d) => /\(isolated trade\)/.test(d));
    if (!siege && !cut) return null;
    const n = (/** @type {string} */ d) => (/this institution/.test(d) ? 1 : Number(/\d+/.exec(d)?.[0]));
    const short = marked(/^(?:Short of|Stopped for lack)/);
    return [...(siege && n(siege) !== marked(/^(?:Stopped|Curtailed|Short)\b/) ? [siege.slice(0, 80)] : []), ...(cut && short > 0 && n(cut) !== short ? [cut.slice(0, 80)] : [])];
  },
  '16 plenty beside a quarrel over scarcity': ({ s }) => {
    if (!list(s.history?.currentTensions).some((t) => t.type === 'resource_scarcity') && !list(s.config.stressTypes).includes('mass_migration')) return null;
    const line = straight(/** @type {any} */ (deriveDailyLife(s)).slots?.food_culture?.text);
    return [found(line, /more than enough|Food is plentiful|Plain food is plentiful|every household has plenty|no lack of bread|plenty of it|no shortage of it|(?:Most households|People here) eat well/)].filter(Boolean).map(String);
  },
  '17 bread, whatever is eaten': ({ s, record }) => {
    const row = Object.values(s.availableServices || {}).flat().find((/** @type {any} */ r) => /which most people live on/.test(String(r?.desc)));
    if (!row || record.foodSources.some((/** @type {string} */ x) => x === 'grain' || x === 'mill') || list(s.economicState.primaryExports).some((x) => /surplus/i.test(x)) || s.institutions.some((/** @type {any} */ i) => /farmland|grain field/i.test(i.name))) return null;
    return [found(serviceLinePrinted(/** @type {any} */ (row).desc, /** @type {any} */ (s)), /which most people live on/)].filter(Boolean).map(String);
  },
});
