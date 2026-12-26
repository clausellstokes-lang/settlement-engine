/**
 * domain/display/outlookShown.js: THE ONE READER OF THE OUTLOOK'S STORED LINES (sheet 10, rows 1139 to 1153; the chair's
 * table second-pass/OUTLOOK-LINES.md on the record branch).
 *
 * A made settlement stores its issue titles, lines, impacts and fixes in the words it was born with. Those bytes stay, and
 * every matcher keeps reading them (the titles, the types, the severities). The page, its print, the print's trade page
 * and every export say them through here, by the stored title, or for a choice by the stored type. A title the table does
 * not hold prints as stored, in sentence case, with its fixes turned where the table turns them. Pure: no clock, no draw,
 * no write. It reads its own output unchanged, so a surface may read twice.
 */
import { statusCase } from './labelCase.js';

/** A stored fix and the line printed for it; a fix printed as nothing is ''. A fix not here prints as stored. */
/** @type {Readonly<Record<string, string>>} */
const FIXES = Object.freeze({
  'Strengthen the local foodshed or reduce the supported population': 'Grow more food, or lower the population',
  'Strengthen the local foodshed': 'Grow more food, or lower the population',
  'Establish seasonal access, patronage, or a dependable trade route': 'Find a patron, a road open in one season, or a dependable trade route',
  'Add reserves only as a temporary buffer, not a permanent food source': 'Keep stores to bridge a bad season, not to feed the settlement for good',
  'Add merchants to export surplus grain': 'Add merchants to sell the surplus',
  'Add granary for long-term storage': 'Add a granary to keep it',
  'Develop food processing industries (brewing, baking)': 'Add a brewery or bakers',
  'Add Town granary, City granaries, or State granary complex': 'Add a granary',
  'Add Mill (water-powered or windmill) or Mills (2-5)': 'Add a mill',
  "Add Market Square, Merchants' Quarter, or Trade Guild": 'Add a market',
  'Develop local resource base to reduce trade dependency': 'Add resources of its own for the crafts to work',
  'Improve trade access and economy for trade-sustained crafts': 'Give it a better trade route or a stronger economy',
  'Protect the support paths that make isolation viable': '',
  'Add Town Walls or Garrison': 'Add walls or a garrison',
  "Add Hedge Wizard, Alchemist Shop, or Wizard's Tower": 'Add a hedge wizard, an alchemist or a wizard\u2019s tower',
});

/** @param {string[]} items @returns {string} "a", "a and b", "a, b and c" */
const spoken = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

/** @param {string} fix @returns {string} one stored fix as printed */
function fixShown(fix) {
  if (Object.prototype.hasOwnProperty.call(FIXES, fix)) return FIXES[fix];
  const crafts = /^Add craft guilds(?:: (.*), etc\.)?$/.exec(fix);
  if (crafts) return crafts[1] ? `Add craft guilds, such as ${spoken(crafts[1].split(', '))}` : 'Add craft guilds';
  // The hedge wizard a small place's own catalogue holds, with its article and no capital.
  const hedge = /^Add ((?:Traveling hedge wizard|Hedge wizard)(?: or (?:Traveling hedge wizard|Hedge wizard))*)$/.exec(fix);
  if (hedge) return `Add ${hedge[1].split(' or ').map((h) => `a ${h.toLowerCase().replace('traveling', 'travelling')}`).join(' or ')}`;
  return fix;
}

/** @param {unknown} fixes @returns {unknown[]} */
export const fixesShown = (fixes) => (Array.isArray(fixes) ? fixes.map((f) => (typeof f === 'string' ? fixShown(f) : f)).filter((f) => f !== '') : []);

/** @param {unknown} raw a count as stored @returns {string} with its comma */
const counted = (raw) => String(raw).replace(/,/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** @param {string} text @param {RegExp} re @param {(m: RegExpExecArray) => string} say @returns {string} */
const turned = (text, re, say) => { const m = re.exec(text); return m ? say(m) : text; };

/** @param {string} verbSingular @param {string} verbPlural @param {string} n */
const these = (verbSingular, verbPlural, n) => (n === '1' ? `This institution ${verbSingular}` : `These ${n} institutions ${verbPlural}`);

/** What an isolated place lives on, by the path as its receipt names it. "patronage" has no words (ROUND 2, trade 10): its evidence is a great house of the
 * place's own, and the record names nobody who gives from outside. @type {Readonly<Record<string, string>>} */
const LIVES_ON = Object.freeze({
  'local foodshed': 'what it grows', hinterland: 'the country around it', reserves: 'its stores',
  'seasonal access': 'the tracks in a good season', 'magical transit': 'carriage by magic',
});

/**
 * @typedef {Object} Entry
 * @property {string} name the name printed
 * @property {(text: string) => string} [line] the line printed, from the stored one; absent: as stored
 * @property {string | null | ((impact: string) => string)} [impact] null: no impact is printed; absent: as stored
 */

/** @type {Readonly<Record<string, Entry>>} */
const OUTLOOK = Object.freeze({
  'Uncovered Local Food Deficit': { name: 'Food shortfall', impact: null,
    line: (t) => turned(t, /^Settlement cannot cover ~([\d,]+) lbs of food per day \((\d+)% of needs\) and (has no dependable trade route|its trade route is cut)\.$/,
      (m) => `The settlement is short of about ${counted(m[1])} lbs of food a day, ${m[2]}% of its need, and ${m[3]}.`) },
  'Severe Food Import Dependency': { name: 'Food shortfall', impact: null,
    line: (t) => turned(t, /^Settlement requires ~([\d,]+) lbs of grain per day via \S+ trade\.$/, (m) => `The settlement is short of about ${counted(m[1])} lbs of food a day.`) },
  'Heavy Food Import Dependency': { name: 'Food shortfall', impact: null,
    line: (t) => turned(t, /^Settlement requires ~([\d,]+) lbs of grain\/day via road trade \((\d+)% of needs\)\. Vulnerable to supply disruption\.$/,
      (m) => `The settlement is short of about ${counted(m[1])} lbs of food a day, ${m[2]}% of its need.`) },
  'Agricultural Surplus': { name: 'Food to spare', impact: 'it could sell the rest.',
    line: (t) => turned(t, /^Settlement produces (\d+)% more food than needed\.$/, (m) => `The settlement grows ${m[1]}% more food than it needs.`) },
  'No Grain Storage Facility': { name: 'No granary', impact: 'a bad harvest or a siege would soon bring hunger.',
    line: (t) => turned(t, /^Settlement of ([\d,]+) lacks a granary\./, (m) => `${counted(m[1])} people live here, and there is no granary.`) },
  'No Milling Facility': { name: 'No mill', impact: 'a town of this size usually needs one.',
    line: (t) => turned(t, /^Settlement of ([\d,]+) people processes grain without a mill\.$/, (m) => `${counted(m[1])} people live here, and there is no mill.`) },
  'Crisis Adding Mouths to Feed': { name: 'Crisis adding mouths to feed', impact: null },
  'Crisis Cutting the Food Supply': { name: 'Crisis cutting the food supply', impact: null },
  'Crisis Thinning the Harvest': { name: 'Crisis thinning the harvest', impact: null },
  'Isolated: Stockpile Dependency': { name: 'Isolated: supplies run short', impact: null,
    line: (t) => turned(turned(t, /^(\d+) institutions? operating on stockpiles only \(isolated trade\): (.*)$/,
      (m) => `${these('lives on what it has', 'live on what they have', m[1])} in store: ${m[2]}`),
    /^(\d+) institutions? supplied only irregularly over a poor road \(isolated trade\): (.*)$/,
    (m) => `${these('is', 'are', m[1])} supplied only now and then, over a poor road: ${m[2]}`) },
  'Siege: Supply Chain Disruption': { name: 'Siege: supplies cut off', impact: null,
    line: (t) => turned(t, /^(\d+) institutions? critically impaired by siege: (.*)$/,
      (m) => `The siege has cut off ${m[1] === '1' ? 'this institution\u2019s' : `these ${m[1]} institutions\u2019`} supplies: ${m[2]}`) },
  'No Trade Infrastructure': { name: 'No market', impact: 'so many cannot live without trade.',
    line: (t) => turned(t, /^Population of ([\d,]+) without any markets or trade institutions\.$/, (m) => `${counted(m[1])} people live here, and there is no market.`) },
  'Insufficient Craft Industries': { name: 'Few crafts',
    impact: (i) => (i === 'Craft economy depends on trade imports.' || i === 'its crafts live on what trade brings in.'
      ? 'its crafts live on what trade brings in.' : 'there is not work enough for so many.'),
    line: (t) => turned(t, /^Population of ([\d,]+) with only (\d+) craft institutions?\.(.*)$/,
      (m) => `${counted(m[1])} people live here, and ${m[2] === '0' ? 'there is no guild or workshop' : 'only one guild or workshop'}.${m[3]}`) },
  'Locally Sustained Isolation': { name: 'Isolated, but able to live', impact: null,
    line: (t) => turned(t, /^(\w+) remains viable through (.*)\.$/, (m) => {
      const named = m[2].split(', ').map((p) => LIVES_ON[p]).filter(Boolean);
      return `The ${m[1].toLowerCase()} lives on ${named.length ? spoken(named) : 'what it has'}.`;
    }) },
  'Set on Arms Without Defences': { name: 'Set on arms without defences', impact: 'without them, being set on arms buys little safety.',
    line: (t) => turned(t, /^The (\w+) is set on arms, but it has no walls, garrison, or barracks\.$/,
      (m) => `The ${m[1]} is set on arms, but it has no walls, garrison or barracks.`) },
  'Strong Faith Without Clergy': { name: 'Strong faith without clergy', impact: 'a strong faith with nowhere to gather can turn to unrest.' },
  'Strong Magic: Informal Practice': { name: 'Strong magic without arcane houses', impact: 'it is hard to buy here.',
    line: (t) => turned(t, /^Magic runs strong here, but a (\w+) is too small for formal arcane houses\./,
      (m) => `Magic runs strong here, but a ${m[1]} is too small for an arcane house. Magic is practised at home, or by people who travel.`) },
  'Strong Magic Without Arcane Houses': { name: 'Strong magic without arcane houses', impact: 'nobody here sells magic.' },
  'Banking Without Economic Focus': { name: 'Banks without trade', impact: 'its banks find little to do.' },
});

/** The priority note the page no longer prints: it says the issue's own name again (row 1146). */
const SAID_BY_THE_NAME = 'The crisis is cutting into the food supply now.';

/**
 * An issue, warning or stress effect as printed. `line` is the text the surface was about to print (already read against
 * the route and the house names); the record's own description where none is handed.
 * @param {unknown} item @param {string} [line]
 * @returns {Record<string, any>}
 */
export function outlookItemShown(item, line) {
  const it = /** @type {Record<string, any>} */ (item && typeof item === 'object' ? item : { description: item });
  const d = it.description;
  const text = line ?? String((d && typeof d === 'object' ? d.short || d.text : d || it.message) || '');
  const title = typeof it.title === 'string' ? it.title : '';
  const entry = Object.prototype.hasOwnProperty.call(OUTLOOK, title) ? OUTLOOK[title] : null;
  const impact = entry && entry.impact !== undefined
    ? (typeof entry.impact === 'function' ? entry.impact(String(it.impact || '')) : entry.impact)
    : it.impact;
  return {
    ...it,
    ...(title ? { title: entry ? entry.name : statusCase(title) } : {}),
    description: entry?.line ? entry.line(text) : text,
    impact: impact || undefined,
    ...(it.priorityNote === SAID_BY_THE_NAME ? { priorityNote: undefined } : {}),
    suggestedFixes: fixesShown(it.suggestedFixes),
  };
}

/** The lead a history may set before a check's sentence (data/historyData.js :: livelihoodLead). */
const TRADE_LEAD = /^((?:Among the trades|Life here runs|The [a-z ]+ trade is) .*?under strain\. )(.+)$/;

/**
 * A check's sentence as another page repeats it (a tension made from an issue): the line of the table that knows it.
 * @param {string} text @returns {string} the sentence as printed, or the text as it came
 */
export function checkSentenceShown(text) {
  const led = TRADE_LEAD.exec(text);
  const own = led ? led[2] : text;
  for (const entry of Object.values(OUTLOOK)) {
    const said = entry.line ? entry.line(own) : own;
    if (said !== own) return `${led ? led[1] : ''}${said}`;
  }
  return text;
}

/** The sentence an authored house's reason ends with. */
const AUTHORED = 'The institution was explicitly authored or required by the player, so the generator preserves this as an intentional premise.';

/** @param {string} word @returns {string} "a city", "an outpost" */
const aOr = (word) => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;

/** What a `context_warning` says, by how its stored reason opens: the stored opening, and the line printed. @type {ReadonlyArray<readonly [string, string]>} */
const CONTEXT_LINES = Object.freeze([
  ['Magic does not function in this world:', 'There is no magic here, so it stands as a ruin, a fraud or a mystery.'],
  ['No magic is practised here:', 'Nobody here practises magic, so it has no one to work it.'],
  ['Magic level is set to Low:', 'Magic is rare here, so it is a wonder, and people are likely to quarrel over it.'],
]);

/**
 * A choice the maker made (a `by_design` row) as printed: its name, its one line, and no slanted second line.
 * @param {unknown} row @returns {Record<string, any>}
 */
export function choiceShown(row) {
  const it = /** @type {Record<string, any>} */ (row && typeof row === 'object' ? row : {});
  const reason = String(it.reason || '');
  let name = String(it.institution || it.group || '');
  let line = reason.includes(AUTHORED) ? reason.replace(AUTHORED, 'It stands here by choice.') : reason;
  const type = String(it.type || '');
  if (type === 'isolation_violation') {
    const size = name.replace(/ Settlement$/i, '').toLowerCase();
    if (/ Settlement$/i.test(name)) name = `Isolated ${size}`;
    if (/isolation-support capacity/.test(reason)) line = 'It has no dependable trade route, and its food, stores and patrons do not cover what it needs.';
  } else if (type === 'out_of_tier') {
    line = turned(line, /is a (\w+)-tier institution in a (\w+) settlement\./, (m) => `Usually found in ${aOr(m[1])}; here it stands in ${aOr(m[2])}.`);
  } else if (type === 'tier_violation') {
    line = turned(line, /is found only in a (\w+) or larger; this is a (\w+)\./, (m) => `Usually found in ${aOr(m[1])} or larger; here it stands in ${aOr(m[2])}.`);
  } else if (type === 'exclusivity_conflict' && /( \+ | and )/.test(name)) {
    const names = name.split(' + ');
    if (names.length > 1) name = spoken(names);
    line = `A settlement usually has only one of ${names.length > 2 ? 'these' : 'the two'}.`;
  } else if (type === 'exclusivity_violation') {
    const names = Array.isArray(it.conflicting) && it.conflicting.length ? it.conflicting : name.split(/ \/ |, /);
    name = names.join(', ');
    line = `A settlement usually has only one of these governments. ${names.length > 2 ? 'All' : 'Both'} stand here by choice.`;
  } else if (type === 'exclusion_violation') {
    line = turned(reason, /cannot coexist with (.*?)\./, (m) => `It does not usually stand beside ${m[1]}. It stands here by choice.`);
  } else if (type === 'context_warning') {
    line = CONTEXT_LINES.find(([opens]) => reason.startsWith(opens))?.[1] ?? line;
  }
  return { ...it, institution: name, reason: line, suggestedFixes: [] };
}

/** The rows that say a house stands in a smaller place than it is usually found in. */
const ABOVE_THE_SIZE = new Set(['out_of_tier', 'tier_violation']);
/** From this many on, houses that stand above the size are named in one row. */
const NAMED_TOGETHER = 4;

/**
 * THE MAKER'S CHOICES AS PRINTED (round 2, class 9): each row by `choiceShown`, but where many houses stand in a place too small for them, one row names
 * all that the same sentence is true of, A to Z, and says the sentence once. A to Z by the name each prints.
 * @param {ReadonlyArray<unknown>} rows @returns {Array<Record<string, any>>}
 */
export function choicesShown(rows) {
  const shown = rows.map((row) => { const it = choiceShown(row); return ABOVE_THE_SIZE.has(String(it.type)) ? { ...it, institution: institutionHouseLabel(it.institution) || it.institution } : it; });
  const above = shown.filter((it) => ABOVE_THE_SIZE.has(String(it.type)));
  if (above.length < NAMED_TOGETHER) return orderByName(shown, (it) => it.institution);
  /** @type {Map<string, Record<string, any>[]>} */ const bySentence = new Map();
  for (const it of above) bySentence.set(it.reason, [...(bySentence.get(it.reason) ?? []), it]);
  const together = [...bySentence].map(([line, all]) => (all.length < 2 ? all[0]
    : { ...all[0], institution: orderByName([...new Set(all.map((it) => it.institution))], String).join(', '), reason: line.replace('; here it stands in ', '; here they stand in ') }));
  return orderByName([...shown.filter((it) => !above.includes(it)), ...together], (it) => it.institution);
}
import { institutionHouseLabel } from './institutionDisplayName.js';
import { orderByName } from './nameOrder.js';
