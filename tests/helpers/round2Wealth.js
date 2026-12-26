/**
 * tests/helpers/round2Wealth.js: WHAT NO PAGE MAY SAY BESIDE ANOTHER, on work, wants, sales and hunger, at a birth and after a change
 * (docs/chair/2026-12-25/round-2/again-wealth.md, and the chair's class "sold as its own, made nowhere"). Each check reads a settlement as its pages
 * print it and hands back the lines that cannot stand; `null` where the settlement shows nothing the check is about. It names no module of the cure,
 * so it reads an older commit as well.
 */
import { rowMarkText } from '../../src/domain/display/crisisStoppedRow.js';
import { arrivalSceneShown } from '../../src/domain/display/arrivalSceneShown.js';
import { neededNamesOf } from '../../src/domain/display/criticalImportsShown.js';
import { incomeDescShown } from '../../src/domain/display/economicsCrisisMarks.js';
import { foodSentenceOf } from '../../src/domain/display/foodAccountShown.js';
import { goodNamePrinted } from '../../src/domain/display/goodNamesPrinted.js';
import { ordinaryIncomeLineOf } from '../../src/domain/display/incomeOrdinaryLines.js';
import { outputInWords } from '../../src/domain/display/outputInWords.js';
import { supplyOfHouse } from '../../src/domain/display/supplyShown.js';
import { tensionDescriptionShown } from '../../src/domain/display/tensionDescriptionShown.js';
import { buildThreatAssessment } from '../../src/domain/display/threatAssessment.js';
import { tradeListsAsPrinted, tradeMarkOf } from '../../src/domain/display/tradeListDisplay.js';
import { viabilityIssueText } from '../../src/domain/display/validationOnPage.js';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { deriveDailyLife } from '../../src/domain/dailyLife.js';
import { accountMarksOf } from '../../src/domain/facts/accountMarks.js';
import { governmentChoicesOf } from '../../src/domain/townEdit/governmentChoose.js';
import { rulerChoicesOf } from '../../src/domain/townEdit/rulerChoose.js';
import { outputKindOf } from '../../src/data/townOffers.js';
import { outlookOf } from '../../src/components/new/tabs/viabilityView.js';

export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const SMALLER = Object.freeze(/** @type {Record<string, [string, number]>} */ ({ hamlet: ['thorp', 40], village: ['hamlet', 160], town: ['village', 380], city: ['town', 2200], metropolis: ['city', 9000] }));
const LARGER = Object.freeze(/** @type {Record<string, [string, number]>} */ ({ thorp: ['village', 500], hamlet: ['town', 1500], village: ['town', 2200], town: ['city', 9000], city: ['metropolis', 30000] }));
const ADDED = Object.freeze(['Honey and beeswax', 'Trained falcons', 'Finished cloth']);

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const straight = (/** @type {unknown} */ v) => String(v ?? '').replaceAll('\u2019', "'");
const found = (/** @type {string} */ text, /** @type {RegExp} */ re) => text.match(re)?.[0] ?? null;
const said = (/** @type {any[]} */ lines) => lines.filter(Boolean).map(String);

const take = (/** @type {RegExp} */ re) => (/** @type {any} */ s) => { const name = s.institutions.map((/** @type {any} */ i) => i.name).find((/** @type {string} */ n) => re.test(n)); return name && { kind: 'remove-institution', name }; };
const noImport = (/** @type {RegExp} */ re) => (/** @type {any} */ s) => { const label = list(s.economicState.primaryImports).find((x) => re.test(String(x))); return label && { kind: 'remove-import', label }; };
const sized = (/** @type {Record<string, [string, number]>} */ to) => (/** @type {any} */ s) => { const next = to[s.tier]; return next && { kind: 'change-place', size: next[0], population: next[1] }; };
const other = (/** @type {any[]} */ choices) => choices.filter((c) => !c.on).at(-1)?.id;
const noExport = (/** @type {RegExp} */ re) => (/** @type {any} */ s) => { const label = list(s.economicState.primaryExports).find((x) => re.test(String(x))); return label && { kind: 'remove-export', label }; };

/** The kinds of change, each as the maker's kit sends it, and the crisis the settlement is born in; a seed names its own: `r2w-<kind>-<size>-<n>`. @type {Readonly<Record<string, { change: (s: any) => any, born?: string }>>} */
export const CHANGES = Object.freeze({
  'siege-laid': { change: () => ({ kind: 'add-crisis', type: 'under_siege' }) },
  'famine-laid': { change: () => ({ kind: 'add-crisis', type: 'famine' }) },
  'siege-lifted': { change: () => ({ kind: 'remove-crisis', type: 'under_siege' }), born: 'under_siege' },
  'famine-over': { change: () => ({ kind: 'remove-crisis', type: 'famine' }), born: 'famine' },
  'mill-gone': { change: take(/mill/i) },
  'weavers-gone': { change: take(/weav|fuller|smith/i) },
  'fuller-in': { change: (s) => (s.institutions.some((/** @type {any} */ i) => i.name === 'Fuller') ? null : { kind: 'add-institution', name: 'Fuller' }) },
  'brewery-in': { change: () => ({ kind: 'add-institution', name: 'Brewery' }) },
  'fuller-out': { change: (s) => { const name = s.institutions.map((/** @type {any} */ i) => i.name).find((/** @type {string} */ n) => /^fuller|^weaver/i.test(n)); return name && { kind: 'remove-institution', name }; } },
  // every tavern, one after the other: a brewery that stands sells to none
  'taverns-out': { change: (s) => s.institutions.map((/** @type {any} */ i) => i.name).filter((/** @type {string} */ n) => /tavern|alehouse|ale house|\binns?\b/i.test(n)).map((/** @type {string} */ name) => ({ kind: 'remove-institution', name })) },
  'import-iron': { change: noImport(/iron/i) },
  'import-first': { change: noImport(/./) },
  'export-added': { change: (s) => ({ kind: 'add-export', label: ADDED.find((g) => !s.economicState.primaryExports.includes(g)) }) },
  'export-off': { change: noExport(/./) },
  'cloth-off': { change: noExport(/cloth|textile/i) },
  'grain-off': { change: noExport(/grain/i) },
  'occupier-gone': { change: () => ({ kind: 'remove-crisis', type: 'occupied' }), born: 'occupied' },
  'church-gone': { change: take(/church|temple|shrine|cathedral/i) },
  'ruler-gone': { change: (s) => ({ kind: 'remove-person', id: s.npcs?.[0]?.id }) },
  'road-cut': { change: () => ({ kind: 'change-place', route: 'isolated' }) },
  'river': { change: () => ({ kind: 'change-place', terrain: 'riverside', route: 'river', resources: 'land' }) },
  'smaller': { change: sized(SMALLER) },
  'larger': { change: sized(LARGER) },
  'spent': { change: (s) => ({ kind: 'change-resource', key: s.config.nearbyResources[0], state: 'depleted' }) },
  'other-ruler': { change: (s) => ({ kind: 'choose-ruler', power: other(rulerChoicesOf(s)) }) },
  'other-government': { change: (s) => ({ kind: 'choose-government', name: other(governmentChoicesOf(s)) }) },
});

/** A settlement as its pages print it. @param {any} s */
export function pagesOf(s) {
  const lists = tradeListsAsPrinted(s, { audience: 'owner' }), eco = s.economicState;
  const named = (/** @type {string[]} */ rows) => rows.map((x) => ({ label: tradeMarkOf(x).label, passes: tradeMarkOf(x).kinds.includes('transit') }));
  return {
    s, eco, lists, prose: straight(JSON.stringify(buildPrintProse(s))), sold: named(lists.exports),
    incomes: eco.incomeSources.map((/** @type {any} */ row) => ({ source: String(row.source), desc: straight(incomeDescShown(s, row, ordinaryIncomeLineOf)), criminal: row.isCriminal === true })),
    daily: straight(/** @type {any} */ (deriveDailyLife(s)).slots?.food_culture?.text), street: straight(arrivalSceneShown(s.arrivalScene ?? '', s)),
    besieged: list(s.stress ?? s.config.stressTypes).some((x) => (x?.type ?? x) === 'under_siege'),
  };
}
/** @typedef {ReturnType<typeof pagesOf>} Pages */

const spoken = (/** @type {string} */ name) => String(goodNamePrinted(name.replace(/_/g, ' '))).trim().toLowerCase();
const wordsIn = (/** @type {string} */ text) => text.toLowerCase().split(/[^a-z]+/).filter(Boolean).map((w) => w.replace(/s$/, ''));

/** What each income line says is sold away, and how an export names it. */
const SAYS_SOLD_AWAY = Object.freeze(/** @type {ReadonlyArray<readonly [RegExp, RegExp]>} */ ([
  [/cloth that sells across the region/, /\b(?:cloth|textiles?|linen)\b/i],
  [/People come from nearby settlements to buy them/, /\b(?:remed(?:y|ies)|potions?|elixirs?|reagents?|alchemical)\b/i],
  [/sold to nearby settlements and passing merchants/, /\b(?:grain|flour)\b/i],
  [/forest is cut and the timber sold/, /\b(?:timber|lumber|planks|firewood|fuel wood)\b/i],
  [/salt fish goes to other settlements/, /\bsalt(?:ed)? fish\b/i],
  [/dressed stone to builders nearby/, /\b(?:stone|marble|granite|slate)\b/i],
]));

/** Each class of the list: the lines that cannot stand. @type {Readonly<Record<string, (p: Pages) => string[] | null>>} */
export const CHECKS = Object.freeze({
  '1 sold away, and not among the exports': ({ s, incomes, sold, street, besieged }) => {
    const goes = (/** @type {RegExp} */ re) => sold.some(({ label, passes }) => !passes && re.test(label));
    const own = incomes.map(({ desc }) => /sale of local (.+) to merchants and nearby settlements/.exec(desc)?.[1]).filter(Boolean);
    const brewers = s.institutions.map((/** @type {any} */ i) => String(i.desc)).filter((/** @type {string} */ d) => /\bale\b/i.test(d) && /across the region|regional/.test(d));
    const taverns = s.institutions.some((/** @type {any} */ i) => /tavern|alehouse|ale house|\binns?\b|roadhouse/i.test(i.name));
    const poured = taverns ? [] : s.institutions.map((/** @type {any} */ i) => String(i.desc)).filter((/** @type {string} */ d) => /\bcommercial scale\b|brewed in bulk/.test(d) && /\btaverns\b/.test(d));
    const out = /Bolts of cloth fill the carts waiting on the road out/.exec(street)?.[0];
    const says = incomes.filter(({ desc }) => SAYS_SOLD_AWAY.some(([re]) => re.test(desc)));
    const still = /little of it goes out these days|none of it is going anywhere|spearheads lie unsold/.exec(street)?.[0];
    if (!own.length && !brewers.length && !says.length && !still && !out && !poured.length) return null;
    return said([...says.filter(({ desc }) => SAYS_SOLD_AWAY.some(([re, good]) => re.test(desc) && !goes(good))).map(({ desc }) => desc),
      ...own.filter((good) => !sold.some(({ label }) => label.toLowerCase().includes(String(good).toLowerCase()))), ...(goes(/\b(?:ale|beer)\b/i) ? [] : brewers), ...poured, out && !goes(/\b(?:cloth|textiles?|linen)\b/i) ? out : null,
      still && !besieged && goes(/unsold/.test(still) ? /\b(?:weapons?|armou?r|blades?|swords?|spears?)\b/i : /\b(?:cloth|textiles?|linen)\b/i) ? still : null]);
  },
  '2 ease beside work held up': ({ s, prose }) => {
    const houses = s.institutions.filter((/** @type {any} */ i) => !/^access to/i.test(i.name));
    const marks = houses.map((/** @type {any} */ i) => straight(rowMarkText(s, 'house', i) ?? supplyOfHouse(s, i.name)?.words));
    const idle = marks.some((/** @type {string} */ m) => /^Stopped/.test(m)) || /the hands that worked there are idle or gone elsewhere/.test(prose);
    const held = marks.filter((/** @type {string} */ m) => /^(?:Stopped|Short of)/.test(m)).length / houses.length > 1 / 3;
    if (!idle && !held) return null;
    return said([found(prose, /keeps everyone at [^.]* in work/), held && found(straight(outputInWords(s)), /earns (?:nearly )?all that it should|more than its work alone could yield/),
      held && found(prose, /people there seldom miss them|keeps itself supplied with room to spare|more put by than a bad year would take|nobody much misses them|What [^."]* needs it can get|could lose a season's trade/)]);
  },
  '3 a want the list leaves out': ({ s, eco, lists, besieged }) => {
    const wants = [...new Set(list(accountMarksOf(s)).filter((m) => m.state !== 'bought').flatMap((m) => m.nouns))];
    if (!wants.length) return null;
    const outputs = list(eco.activeChains).filter((c) => !/impaired|stopped|vulnerable|depleted/.test(String(c?.status))).flatMap((c) => list(c.outputs));
    // what the record buys is brought in, though the list is cut to a length and may leave it out; rice and maize are the grain of their place
    const grain = lists.arriving.some((x) => /^(?:rice|maize)$/i.test(x)) ? ['grain'] : [];
    const had = [...(besieged ? [] : [...lists.arriving, ...list(eco.primaryImports).filter((x) => !/\bore\b/i.test(String(x))), ...grain]), ...eco.primaryExports, ...outputs, ...lists.local, ...neededNamesOf(lists.needed)].map((x) => wordsIn(spoken(String(x)).concat(' ', String(x))));
    return wants.filter((want) => !had.some((label) => wordsIn(want).every((w) => label.includes(w))));
  },
  '4 the lesser source that took most': ({ s, prose, incomes, eco }) => {
    const failed = eco.foodSecurity?.foodRecord?.failedSource, first = incomes.find(({ criminal }) => !criminal)?.source;
    if (!['fish', 'livestock', 'game'].includes(failed) || !['Harvest', 'Agricultural Rents'].includes(String(first))) return null;
    const { stressConsequences } = /** @type {any} */ (outlookOf(s, s.economicViability, false)); // the crisis effects, as the Outlook prints them
    const notes = [...stressConsequences.map((/** @type {any} */ e) => JSON.stringify(e)), ...list(s.economicViability?.issues).map((i) => viabilityIssueText(i, s)), ...list(s.history?.currentTensions).map((t) => tensionDescriptionShown(s, t))].map(straight);
    return said([...notes.map((n) => found(n, /failed this year and took most of the food/)), found(prose, /failed this year and took (?:most|a large part) of/), found(prose, /have lost most of what they eat/)]);
  },
  '5 nobody goes without, beside theft of food for want': ({ s, eco, prose, daily }) => {
    if (!list(eco.safetyProfile?.crimeTypes).some((c) => /^Survival crime/i.test(String(c?.type ?? c)))) return null;
    const threats = straight(JSON.stringify(buildThreatAssessment(s))) + prose;
    const food = eco.foodSecurity ?? {}, count = straight(foodSentenceOf(s, eco, food, { deficitPct: food.deficitPct ?? 0 }, food, false, false));
    return said([found(daily, /nobody goes without|Nobody here goes hungry|nobody goes short|even for the poorest|every household has plenty|Every household has enough|they have enough/), found(threats, /lies awake over a lean year/),
      found(prose, /Nobody is going without bread|Nobody at [^"]* goes short of food|Nobody in [^"]* worries about food|it does not go hungry/), found(count, /nobody goes short/)]);
  },
  '6 nothing to spare, beside a surplus': ({ eco, prose, daily }) => (eco.foodSecurity?.foodRecord?.growsMoreThanEats !== true ? null
    : said([found(prose, /feeds itself and has nothing to spare/), found(daily, /little to spare at the end of the day|not much left over/)])),
  '7 sold as its own, made nowhere': ({ lists, sold }) => {
    const local = new Set(lists.local.map(spoken)), own = new Set(sold.filter(({ passes }) => !passes).map(({ label }) => spoken(label)));
    if (!sold.length) return null;
    return [...sold.filter(({ label, passes }) => !passes && outputKindOf(label) === 'ware' && !local.has(spoken(label))).map(({ label }) => `not made here: ${label}`),
      ...sold.filter(({ label, passes }) => passes && local.has(spoken(label)) && !own.has(spoken(label))).map(({ label }) => `only passes through: ${label}`)];
  },
});
