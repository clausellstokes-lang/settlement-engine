/**
 * THE QUESTIONS OF THE ROUND-1 SWEEPS OF THE PLACE (docs/chair/2026-12-25/round-1/place.md and round-2/again-place.md), asked alike of births
 * (round1PlaceAtBirth.test.js) and of changed settlements (round1PlaceAfterChange.test.js). The words are the test's own, not the tables' that
 * cure them; each question reads the record for itself.
 */
import { waterAccessKind } from '../../../src/domain/tradeRouteSemantics.js';

/** @typedef {{ at: string, line: string }} Line */
/** @param {any} s @returns {string[]} */
const housesOf = (s) => (s.institutions || []).map((/** @type {any} */ i) => String(i.name));
/** @param {any} s @param {RegExp} re */
const stands = (s, re) => housesOf(s).some((name) => re.test(name) && !/^Access to/i.test(name));
/** @param {any} s @returns {string[]} */
const crises = (s) => [s.stress].flat().filter(Boolean).map((/** @type {any} */ x) => x.type);
/** @param {any} s */
const incomes = (s) => [...(s.economicState?.incomeSources || [])].sort((a, b) => b.percentage - a.percentage);
/** @param {any} s @param {RegExp} re whether a trade is one of the first two lines of the income, or a tenth of it */
const livesBy = (s, re) => incomes(s).some((r, i) => re.test(r.source) && (i < 2 || r.percentage >= 10)) || incomes(s).filter((r) => re.test(r.source)).reduce((n, r) => n + r.percentage, 0) >= 10;
/** @param {any} s */
const river = (s) => waterAccessKind(s.config?.terrainType, s.config?.tradeRouteAccess) === 'river' || (s.config?.nearbyResources || []).some((/** @type {string} */ r) => /river|floodplain/.test(r));
const SMALL = ['thorp', 'hamlet'];
const VILLAGE = ['thorp', 'hamlet', 'village'];
const LAW = /court|gaol|jail|prison|town hall|city hall|citadel|garrison|watch|guard|reeve|steward|government|council|palace|royal/i;

/** What a hook says of the day of its event, in words that only that day bears. */
const GOING_ON = /has come back to collect|being taken back bit by bit|on one side are staged|is being blackmailed into silence|handler is someone the \w+ trusts|has an agent already inside|is hiding a way to talk to the enemy|is sabotaging both guilds|One of the watch is on the payroll|have begun to punish innocent|has received a death threat|being kept off the market on purpose|has returned under a false identity|finding out what there is to seize|has sent agents after them|Newcomers keep having accidents|is about to be (?:executed|introduced as evidence)/i;
/** What may still come of an event while the people of it live. */
const FOR_A_LIFETIME = /come back to collect|taken back bit by bit|false identity/;
/** Whether a trouble of today, or an event of the last ten years, holds those words. @param {any} s @param {string} said */
const heldToday = (s, said) => [...(s.history?.currentTensions || []), ...(s.history?.historicalEvents || []).filter((/** @type {any} */ e) => e.yearsAgo < (FOR_A_LIFETIME.test(said) ? 40 : 10))]
  .some((/** @type {any} */ row) => (row.plotHooks || []).some((/** @type {any} */ h) => String(h?.text ?? h).toLowerCase().includes(said.toLowerCase())));

/** Each class by its number in its list: what it asks of a line, true where the line denies the record. @type {Readonly<Record<string, (l: Line, s: any) => unknown>>} */
export const QUESTIONS = Object.freeze({
  '1: a punishment no house here can give': ({ line }, s) => !stands(s, LAW) && /\babout to be executed\b|\btaken for a spy and executed\b|\bintroduced as evidence\b|\bused as evidence\b|\bput on trial\b|\bheld as evidence\b/.test(line),
  '2: how the place is ruled, told by a house': ({ at, line }, s) => (at === 'tie' && /\bset(?:s)? the prices\b/.test(line)) || (at.startsWith('house') && ((/\bnever rooted out\b/.test(line) && /\bfear\b|\bgang war\b/.test(line)) || (/\bfree hamlet\b|no lord's/.test(line) && stands(s, /steward|manor|reeve/i)))),
  '3: a past event told as going on': ({ at, line }, s) => { const said = at === 'hook' && GOING_ON.exec(line)?.[0]; return said && !heldToday(s, said); },
  '5: one trade taken for the whole life of the place': ({ at, line }, s) => at === 'arrival' && ((!livesBy(s, /fish|maritime/i) && /\bHalf of \S.* (?:gutting|has worked with fish)|end up talking about fish|talk about fish, and lately|Even the dogs here smell/.test(line))
    || ((!livesBy(s, /pilgrim/i) || s.config?.tradeRouteAccess === 'isolated') && /\bPilgrims (?:crowd the road|in travel-stained cloaks queue|caught here by the siege crowd|the siege has kept from going home queue)/.test(line))
    || (!livesBy(s, /wool|textile|cloth|silk|dye/i) && /Nearly every shutter/.test(line)) || (!livesBy(s, /livestock|wool|dairy|herd|cattle/i) && /Drovers push their herds|penned cattle carries across/.test(line))
    || (!livesBy(s, /spell|arcane|magic|enchant|alchemy/i) && /talk about spells as plainly|Magic is (?:still )?a trade in/.test(line))),
  '7: the founders\' own reason beside another': ({ at, line }, s) => at === 'founder' && ((/stopping place/.test(line) && !/road|route|caravan|waystation|port|harbour|crossing|ferry|ford|bridge|junction|toll|travel|cross|pass/i.test(s.history?.founding?.reason || 'road'))
    || (/could be defended/.test(line) && !/refuge|fled|stronghold|defensible|outpost|isolation|pass/i.test(s.history?.founding?.reason || 'refuge')) || (/wintering together/.test(line) && !/season|household|families|home between/i.test(s.history?.founding?.reason || 'season'))
    || (/this crossroads/.test(line) && !/cross|junction/i.test(s.history?.founding?.reason || 'cross')) || (/other people came for/.test(line) && s.history?.founding?.reason)),
  '8: today\'s road printed as the origin': ({ at, line }, s) => at === 'origin' && /\b(?:was here first|before anyone built here|only road worth having|founded where the water|ever since|first families built|has always (?:gone|traded) by (?:water|sea))\b/.test(line) && !/road|route|travel|caravan|toll|cross|river|ford|ferry|bridge|barge|port|harbour|sea|coast|naval|fish|maritime|shipwright|navigator|pass|merchants could meet|junction|seasonal fair/i.test(s.history?.founding?.reason || ''),
  '8: traffic under a siege, or on the road in a plague': ({ at, line }, s) => at === 'origin' && s.config?.tradeRouteAccess !== 'isolated'
    && ((crises(s).includes('under_siege') && /\bboth come through it\b|\bnews comes on\b|\btravellers stop\b|\btrade goes by (?:sea|water)\b|\bit trades by water\b|\bcomes? in\b|\bcome and go\b|\bstop for a meal\b|\bthe hauling\b|\bcarries what the fields\b|\bcargo\b|\bbarges come\b|\blives by the sea\b/.test(line))
      || (crises(s).includes('plague_onset') && /\bboth come through it\b|\bnews comes on\b|\btravellers stop\b|\btrade comes in on\b|\bcome and go\b/.test(line))),
  '9: a river spoken of by the sea': ({ at, line }, s) => !river(s) && at === 'person' && /\bTalks about the river\b|\bit was the river\b|\blanding on the river\b|\briver gossip\b|\briver voice\b/.test(line),
  '10: the words of another house': ({ at, line }) => at === 'service' && /\bA room let in a private house\b|\bfrom evaporation, boiling, or mining\b/.test(line),
  '11: a tavern where none stands': ({ at, line }, s) => /^(?:service|house|person|hook)/.test(at) && !stands(s, /tavern|ale ?house/i) && /\bright tavern\b|\bthe taverns\b|\bwhich taverns\b|'s taverns\b|\bfor taverns\b/.test(line),
  '12: such houses in general': ({ at, line }) => at.startsWith('house') && /\b[Aa] city may\b|\bin a single city\b|\broyal or (?:municipal|ducal)\b|\bor a guild\b|\b(?:city|town) or guild pays\b|\bsome cultures\b|\bthe metropolis or the state\b|\bcrown or lord is required\b|\bA watermill or a windmill\b|\bAny (?:desert )?settlement\b|\bFew \w+ have one\b|\bmost \w+ lack one\b|\ba village near deposits\b/i.test(line),
  '13: a few miles to a place cut off': ({ line }, s) => s.config?.tradeRouteAccess === 'isolated' && /\ba few miles\b/.test(line),
  '14: a town\'s lanes in five houses': ({ at, line }, s) => SMALL.includes(s.tier) && ((at === 'arrival' && /\b(?:covered lanes|planted courts|tiled houses with closed yards|whitewashed courts|to the oldest courtyard|shared wells and water channels|house platforms face one another|garden plots face the lane)\b/i.test(line)) || (at === 'origin' && /\bby the second day\b/.test(line))),
  '16: timber where none is cut': ({ at, line }, s) => /^(?:tension|side|hook)/.test(at) && !(s.config?.nearbyResources || []).some((/** @type {string} */ r) => /timber|forest/.test(r)) && /\btimber and thatch\b|\bagainst thatch\b/.test(line),
  '16: timber houses in a desert': ({ at, line }, s) => s.config?.terrainType === 'desert' && /^house: (?:Household|Housing|Dwelling|Cottage|House)/i.test(at) && /\b[Tt]imber\b/.test(line),
  '19: the only one here who can read': ({ at, line }) => at.startsWith('house') && /\b(?:sole|only) person here who can read\b/.test(line),
  'again 1: a house the line leans on is gone': ({ at, line }, s) => at.startsWith('house') && ((/\bthe watch, the garrison, and the caravans\b/.test(line) && !(stands(s, /watch|constable/i) && stands(s, /garrison|barracks/i))) || (/\b(?:set|fixed) by the guild\b|\beach in its own guild\b|\bunder a guild\b/.test(line) && !stands(s, /guild/i) && !(s.powerStructure?.factions || []).some((/** @type {any} */ f) => /guild|artisan|craft/i.test(`${f.faction} ${f.category}`)))),
  'again 2: today\'s occupiers told as gone': ({ at, line }, s) => crises(s).includes('occupied') && ((at === 'hook' && /\b[Aa] former occupier officer has returned\b/.test(line)) || (at === 'event' && /^The occupiers left\b/.test(line))),
  'again 3: a claim of a hundred people in a town': ({ at, line }, s) => at.startsWith('house') && !VILLAGE.includes(s.tier) && /\bone literate soul\b|\bonly person here who can read\b|\brichest (?:man )?in the\b|\bevery household's beasts\b|\beveryone here can say who holds it\b|\bin the middle of everything\b|\bone inn\b|\bA lone inn\b|\bFew (?:villages|towns) have one\b/.test(line),
  'again 5: the ruler\'s own line, where the owner is elsewhere': ({ at, line }, s) => at === 'ruler' && s.powerStructure?.seat?.way === 'steward' && /\brule for no lord\b|\bhold land here also hold the seat\b|\bare the same people\b|\bset the rules here\b|\bdecide everything else too\b(?<!elsewhere, and decide everything else too)|\bReligious law is the law here\b|\bfor the place also run it\b/.test(line),
  'again 6: a danger foretold when it is here': ({ at, line }, s) => at === 'tension' && crises(s).some((c) => ['monster_pressure', 'wartime', 'under_siege', 'occupied'].includes(c)) && /\bnews of approaching danger\b/.test(line),
  'again 7: the first export called the living': ({ at, line }, s) => { const good = at === 'place' && /\blives on what it gets for its (\w+(?: \w+)*)/.exec(line)?.[1]; const first = String(incomes(s)[0]?.source || '').toLowerCase(); return good && first && !good.split(' ').some((w) => w.length > 3 && first.includes(w.slice(0, 4))); },
});
