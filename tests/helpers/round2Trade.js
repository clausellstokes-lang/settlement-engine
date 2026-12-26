/**
 * tests/helpers/round2Trade.js: WHAT A PAGE MAY NOT SAY OF INCOMES, GOODS AND SERVICES ONCE A SOURCE OR A TRADE HAS STOPPED
 * (docs/chair/2026-12-25/round-2/trade.md). Each check reads a settlement as its pages print it and hands back the lines that cannot stand; `null` where
 * the settlement shows nothing the check is about. It names no module of the cure, so it reads an older commit as well.
 */
import { GOODS_TABLE } from '../../src/data/goodsTable.js';
import { SUPPLY_GROUNDS } from '../../src/data/supplyRecipes.js';
import { rowMarkText, rowStoppedBy, stoppingCrisesOf } from '../../src/domain/display/crisisStoppedRow.js';
import { printedFields } from '../../src/components/editKit/printedWords.js';
import { coherenceNotePrinted } from '../../src/domain/display/coherenceNotePrinted.js';
import { incomeRowsToday } from '../../src/domain/display/incomesToday.js';
import { itemPartAddress } from '../../src/domain/editKit/partFields.js';
import { ordinaryIncomeLineOf } from '../../src/generators/economy/incomeLineSiblings.js';
import { noteText } from '../../src/pdf/lib/format.js';
import { failedFoodGoodsOf } from '../../src/domain/display/commoditiesShown.js';
import { failedGroundsOf } from '../../src/domain/display/chainStateShown.js';
import { incomeDescShown, incomeMarkShown } from '../../src/domain/display/economicsCrisisMarks.js';
import { npcGoalShownOf } from '../../src/domain/display/npcInteriorityRead.js';
import { outlookItemShown } from '../../src/domain/display/outlookShown.js';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { supplyOfHouse } from '../../src/domain/display/supplyShown.js';
import { exportsAsPrinted, importsAsPrinted, localProductionAsPrinted, tradeListsAsPrinted, tradeMarkOf } from '../../src/domain/display/tradeListDisplay.js';
import { goodNamePrinted } from '../../src/domain/display/goodNamesPrinted.js';
import { tradePillWord } from '../../src/domain/display/tradePillWord.js';
import { TITLE_LINE_DECLARATIONS } from '../../src/data/people/titleSecretsPresentations.js';
import { tradeAtAStandOf } from '../../src/domain/facts/tradeAtWork.js';
import { withPeopleShown } from '../../src/domain/people/linesThatFit.js';
import { hasMarketInstitution } from '../../src/domain/facts/market.js';
import { groundHeldByMagic } from '../../src/domain/magicReliance.js';
import { WARE_OF_GOOD, waresBroughtBy, waresOfLabel } from '../../src/domain/supply/goodsTownInputs.js';
import { printedQuotesOf } from '../../src/domain/voices/voicePlan.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';

export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
/** What the forge button sends. @param {string} settType @param {string | null} [crisis] */
export const button = (settType, crisis = null) => ({
  settType, tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {},
  selectedStresses: crisis ? [crisis] : [], selectedStressesRandom: !crisis, customInstitutions: [], customResources: [], customTradeRoutes: [],
});

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const straight = (/** @type {unknown} */ v) => String(v ?? '').replaceAll('\u2019', "'");
const under = (/** @type {any} */ s, /** @type {string} */ kind) => list(s.config.stressTypes).includes(kind);
const found = (/** @type {string} */ text, /** @type {RegExp} */ re) => text.match(re)?.[0] ?? null;
const said = (/** @type {Array<string | null | false>} */ lines) => /** @type {string[]} */ (lines.filter(Boolean));
const nameOf = (/** @type {any} */ x) => String(typeof x === 'string' ? x : x?.name ?? '');

/** A settlement as its pages print it. @param {any} s */
export function pagesOf(s) {
  const vm = /** @type {any} */ (buildViewModel({ settlement: s }));
  const journal = buildJournalPages(vm, { settlement: s }).map((p) => p.markdown).join('\n').replaceAll('\\', '').replaceAll('\u2019', "'");
  const prose = straight(JSON.stringify(buildPrintProse(s)).replace(/\\u2019/g, "'"));
  const exported = (/\*\*Exports:\*\* (.*)/.exec(journal)?.[1] ?? '').split(/, (?![^(]*\))/).filter(Boolean);
  return { s, eco: s.economicState, journal, prose, incomes: list(vm.economics.incomeSources), exported };
}
/** @typedef {ReturnType<typeof pagesOf>} Pages */

/** Whether every ground here that gives a ware is worked out, or gives it no more because a famine failed that very food. @param {any} s @param {string} ware */
function groundsOf(s, ware) {
  const spent = list(s.config.nearbyResourcesDepleted).filter((key) => !groundHeldByMagic(s.economicState.activeChains, key)), failed = failedGroundsOf(s), food = failedFoodGoodsOf(s);
  const from = [...new Set([...list(s.config.nearbyResources), ...spent])].flatMap((key) => list(/** @type {any} */ (SUPPLY_GROUNDS)[key]?.gives).filter((good) => WARE_OF_GOOD.get(good) === ware).map((good) => ({ key, good })));
  return from.length > 0 && from.every(({ key, good }) => spent.includes(key) || (failed.includes(key) && food.includes(good.replace(/_/g, ' '))));
}
const FREE = /^(?:Alms|Hospitality|Pilgrim shelter|Poor relief)$/;
const COSTLY = /War elephants|warhorse|Cavalry horses|Laminar armour|Lorica segmentata|Chariot fittings|cavalry gear|Lead for pipe organs|Gold and silver leaf|Jade and turquoise for ritual|Rare metals and glass vessels|Quicksilver and lead/i;
/** A good a want names, and the imports that bring it. @type {ReadonlyArray<readonly [RegExp, RegExp]>} */
const ONE_BY_ONE = Object.freeze([[/\bgrain\b/, /grain|flour|cereal|food|rice|maize|agricultur/], [/\bherbs\b/, /herb|reagent/], [/\btimber\b/, /timber|wood|lumber/], [/\bstone\b/, /stone|marble|masonry/], [/\blivestock\b/, /livestock|cattle|agricultur/], [/\b(?:metals?|iron)\b/, /metal|iron|copper|tin|bronze|steel|raw material/]]);
/** What a house at work may say, and one that stands still. */
const AT_WORK = /the work is worse and takes longer|we use instead of|noticing? the difference|We make do|load of .* was smaller|let us have some|there is goes to whoever|It's all late|Some of the work can't|Half-finished work|behind on everything|sent some|every time there's any|does come in isn't|Hardly any, and/;
const AT_A_STAND = /^(?:Nobody here gets paid till|Still no |I've got nothing to work with|Out of |We've kept everybody on|We still pay the hands|We all went home early)/;
const HANDS_BUSY = /They do not stop working to talk|The hammer keeps time|a forge always burning|The fire is hot and|gets in the way of the work|The shop is loud with looms|The saws run all day|Three jobs are waiting|half-made casks|rhythm of hammer and hoop/;

/** Each class of the list by its number: the lines that cannot stand. @type {Readonly<Record<string, (p: Pages) => string[] | null>>} */
export const CHECKS = Object.freeze({
  '1 what has stopped sells nothing': ({ s, eco, incomes }) => {
    const stopped = list(eco.incomeSources).filter((row) => /^Stopped/.test(String(incomeMarkShown(s, row) ?? '')));
    if (!stopped.length) return null;
    const share = new Map(incomes.map((row) => [row.source, row.percentage])), whole = incomes.reduce((n, row) => n + row.percentage, 0);
    return [...stopped.filter((row) => share.get(row.source) !== 0).map((row) => `${row.source}: ${incomeMarkShown(s, row)} ${share.get(row.source)}`), ...(Math.abs(whole - 100) > 1 ? [`the shares make ${whole}`] : [])];
  },
  '1 a note that tells the incomes of before (births)': ({ s, journal }) => {
    const notes = list(s.coherenceNotes).filter((note) => /under active siege/.test(String(note?.note)));
    if (!notes.length) return null;
    const read = notes.flatMap((note) => [['the page', coherenceNotePrinted(note.note)], ['the PDF', noteText(note)]]);
    return [...read, ['the journal', journal]].filter(([, text]) => /Trade income above|income on the Economics page dates from before|pre-siege/.test(text)).map(([where]) => where);
  },
  '1 one of the largest, printed fourth or lower': ({ s, incomes }) => {
    const claim = /one of the largest sources of public money/, today = incomeRowsToday(s);
    if (!list(s.economicState.incomeSources).some((row) => claim.test(row.desc))) return null;
    const small = (/** @type {any[]} */ rows, /** @type {any} */ row) => rows.indexOf(row) > 2;
    const edited = (/** @type {any} */ row) => { const at = itemPartAddress('income', row); return at ? String(printedFields(s, at).find((f) => f.field[0] === 'desc')?.words ?? '') : ''; };
    return [...today.filter((row) => small(today, row) && claim.test(incomeDescShown(s, row, ordinaryIncomeLineOf, today))).map((row) => `the page: ${row.source}`),
      ...incomes.filter((row) => small(incomes, row) && claim.test(incomeDescShown(s, row, ordinaryIncomeLineOf, incomes))).map((row) => `the PDF: ${row.source}`),
      ...today.filter((row) => small(today, row) && claim.test(edited(row))).map((row) => `the edit page: ${row.source}`)];
  },
  '2 a good of a ground that gives nothing': ({ s }) => {
    if (!list(s.config.nearbyResourcesDepleted).length && !failedGroundsOf(s).length) return null;
    const { arriving } = importsAsPrinted(s), bought = new Set(arriving.flatMap((x) => waresBroughtBy(x)));
    const lost = (/** @type {string} */ raw) => { const { label, kinds } = tradeMarkOf(raw), wares = waresOfLabel(label); return !kinds.includes('transit') && wares.length > 0 && wares.every((w) => groundsOf(s, w)); };
    return [...exportsAsPrinted(s).filter(lost).map((x) => `sold: ${x}`), ...localProductionAsPrinted(s).filter((x) => lost(x) && !bought.has('livestock')).map((x) => `made: ${x}`)];
  },
  '3 services sold away in a siege': ({ s, exported }) => (under(s, 'under_siege') && exported.length ? exported.filter((x) => !/\((?:stopped|curtailed)\)$/.test(x) && !/naval/i.test(x)) : null),
  '4 a story that contradicts itself': ({ s, prose, journal }) => (list(s.economicViability?.issues).length ? said([found(prose + journal, /cannot all be true|does not add up in|differ, and on points that are not small|story flatly contradicts itself|settles the points the others disagree on/)]) : null),
  '5 one thing missing, or none': ({ prose, journal }) => said([found(prose + journal, /There is one thing a place of|is here but one\b|lacks one house a place its size|offers everything a place its size is expected|find a bed, a meal or a mended strap|can do what a town this size ought to do|has every kind of service there is|nothing this town has to send away for/)]),
  '6 free food in a famine': ({ s }) => {
    const rows = under(s, 'famine') ? Object.values(s.availableServices ?? {}).flatMap(list).filter((row) => FREE.test(nameOf(row))) : [];
    return rows.length ? rows.filter((row) => !rowMarkText(s, 'service', row) && !rowStoppedBy(s, 'service', row, stoppingCrisesOf(s))).map(nameOf) : null;
  },
  '7 rents and tolls on what is not there': ({ s, eco }) => {
    const lines = list(eco.incomeSources).map((row) => String(incomeDescShown(s, row) ?? '')).filter((line) => /^(?:Ground rents on|Duties on goods|Tolls on river)/.test(line));
    if (!lines.length) return null;
    const names = list(s.institutions).map((i) => nameOf(i).toLowerCase()).join('|'), market = hasMarketInstitution(s.institutions);
    return lines.filter((line) => (/stalls/.test(line) && !market) || (/public buildings/.test(line) && !/hall|court|palace|royal seat|government/.test(names)) || (/ferry/.test(line) && !/ferry/.test(names)) || (/dock fees/.test(line) && !/dock|port|harbour/.test(names))
      || (/in each district/.test(line) && market && !/district market|market squares/.test(names)));
  },
  '8 a small shadow trade among the first': ({ incomes, prose }) => {
    const rows = [...incomes].sort((a, b) => b.percentage - a.percentage), crime = rows.find((row) => row.isCriminal);
    if (!crime || rows.filter((row) => row.percentage > crime.percentage).length > 2 || !rows.some((row) => row.percentage > 0 && row.percentage < crime.percentage)) return null;
    return said([found(prose, /The shadow trade at [^.]* is small|Little of [^.]*'s trade goes unrecorded|Some petty theft goes on here/)]);
  },
  '9 a little, for a good part of the food': ({ eco, prose }) => {
    const grown = eco.foodSecurity?.foodRecord?.grownPct;
    return typeof grown === 'number' && grown < 85 ? said([found(prose, /eats a little more than/)]) : null;
  },
  '10 a patron nobody has named': ({ s, journal, prose }) => {
    const paths = list(s.isolationSupport?.paths).filter((p) => p.type === 'patronage'), v = s.economicViability ?? {};
    const told = ['issues', 'warnings', 'dependencies', 'suggestions'].flatMap((k) => list(v[k])).map((x) => outlookItemShown(x));
    const text = straight(`${journal} ${prose} ${JSON.stringify(told)} ${JSON.stringify(s.settlementReason ?? '')}`);
    return paths.length || /favour of a patron/.test(text) ? said([found(text, /favour of a patron/)]) : null;
  },
  '11 costly goods in a small or a poor place': ({ s, eco }) => (['city', 'metropolis'].includes(s.tier) || (s.tier === 'town' && ['Prosperous', 'Wealthy'].includes(eco.prosperity)) ? null : list(eco.primaryImports).map(nameOf).filter((x) => COSTLY.test(x))),
  '12 a room that is dearer for the food': ({ s }) => {
    const rooms = Object.values(s.availableServices ?? {}).flatMap(list).filter((row) => row.price && /^(?:Lodging|Accommodation|Full accommodation|Short accommodation|Private rooms)\b/.test(nameOf(row)));
    if (!rooms.length) return null;
    const dearer = (/** @type {any} */ row) => /more|half_more|double|dearest/.test(row.price) && !/less/.test(row.price), inn = rooms.filter((row) => !/rooms to let/.test(row.name)), let_ = rooms.filter((row) => /rooms to let/.test(row.name));
    return [...rooms.filter((row) => { const ware = String(row.why ?? '').split(':')[1]; return ware && /** @type {any} */ (GOODS_TABLE)[ware]?.food; }).map((row) => `${row.name}: ${row.price}, ${row.why}`),
      ...(under(s, 'monster_pressure') && let_.some(dearer) && inn.some((row) => /less|^half$/.test(row.price)) ? ['two beds, one dearer and one cheaper'] : [])];
  },
  '13 one ware twice': ({ s }) => {
    const made = localProductionAsPrinted(s).map((x) => x.toLowerCase().replace(/_/g, ' '));
    return made.some((x) => /flour|honey/.test(x)) ? said([made.includes('flour') && made.includes('flour and meal') && 'flour', made.includes('milled flour') && made.includes('flour and meal') && 'milled flour', made.includes('honey') && made.some((x) => /wild honey|honey and/.test(x)) && 'honey']) : null;
  },
  '14 nobody is building': ({ prose }) => said([found(prose, /Nobody is building or selling up/)]),
  '15 a house at a stand, speaking of its work': ({ s }) => {
    const quotes = /** @type {Record<string, any>} */ (printedQuotesOf(s)), out = []; let any = false;
    for (const house of list(s.institutions)) {
      const words = straight(supplyOfHouse(s, house.name)?.words), stopped = /^Stopped for lack/.test(words);
      if (!stopped && !/^Short of/.test(words)) continue;
      const quote = Object.entries(quotes).find(([key]) => key === `institutions:${house.name}` || key === `institution:${house.name}` || key.endsWith(`:${house.name}`))?.[1];
      if (!quote) continue;
      any = true;
      if ((stopped ? AT_WORK : AT_A_STAND).test(straight(quote.text))) out.push(`${words} beside: ${quote.text}`);
    }
    return any ? out : null;
  },
  '15 a line that tells of work, in a trade at a stand': ({ s }) => {
    const still = ['ironwork', 'cloth', 'woodwork', 'herbs'].filter((trade) => tradeAtAStandOf(s, trade));
    if (!still.length) return null;
    const refused = (/** @type {any} */ rows, /** @type {unknown} */ line) => list(rows[straight(line)]?.excludes).some((/** @type {string} */ atom) => still.some((trade) => atom === `trade at a stand: ${trade}`));
    return list(withPeopleShown(s).npcs).flatMap((n) => [
      ...(refused(TITLE_LINE_DECLARATIONS.presentation, n.presentation?.impression) ? [`the way of dealing: ${n.presentation.impression}`] : []),
      ...(refused(TITLE_LINE_DECLARATIONS.secret, n.secret?.what) ? [`the secret: ${n.secret.what}`] : [])]);
  },
  '15 a keeper at work in a trade at a stand (births)': ({ s }) => {
    const smiths = list(s.institutions).filter((i) => /blacksmith|smelter|metalwork/i.test(i.name));
    if (!smiths.length || !smiths.every((i) => /^Stopped/.test(straight(supplyOfHouse(s, i.name)?.words)))) return null;
    return list(s.npcs).filter((n) => /smith/i.test(String(n.title ?? n.role))).map((n) => straight(n.presentation?.impression)).filter((text) => HANDS_BUSY.test(text));
  },
  '16 a supplier of what is not brought in (births)': ({ s, eco }) => {
    const wants = list(s.npcs).map((n) => straight(/** @type {any} */ (npcGoalShownOf(s, n))?.goal?.short)).map((text) => /Find a second supplier of (.+?), so one lost cart/.exec(text)?.[1] ?? '').filter((goods) => / and /.test(goods));
    if (!wants.length) return null;
    const lines = list(eco.primaryImports).map((x) => nameOf(x).toLowerCase()).join('|');
    return wants.filter((goods) => ONE_BY_ONE.some(([word, brings]) => word.test(goods) && !brings.test(lines)));
  },
  '17 a ware that comes in, and a house without it': ({ s, eco, journal }) => {
    const lacking = new Set(list(eco.supplyMarks).filter((m) => m.state === 'short' || m.state === 'stopped').flatMap((m) => list(m.wares)));
    const lines = tradeListsAsPrinted(s, { audience: 'owner' }).imports.filter((x) => !/luxury|exotic/i.test(x) && waresBroughtBy(tradeMarkOf(x).label).some((w) => lacking.has(w)));
    return lines.length ? lines.map((x) => goodNamePrinted(tradePillWord(x, 'imports'))).filter((word) => word && !journal.includes(`${word} (too little comes)`)) : null;
  },
});
