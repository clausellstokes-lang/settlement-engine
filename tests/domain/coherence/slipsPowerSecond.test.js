/**
 * slipsPowerSecond.test.js: THE SECOND SWEEP OF THE LINES ON WHO RULES AND THE POWERS (SLIPS POWER, the second round, 2026-12-25).
 *
 * Seventy-four births of every size, forged as the Forge button sends them (every setting left to chance, or one crisis chosen). Each case is one
 * RULE and not one line: what a power's own line claims is asked of its people, its institutions and its share; who is stronger is asked of the figures
 * the page prints; and whatever claims a calm is asked of the troubles of today.
 */
import { beforeAll, expect, test, vi } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { governanceAccountRead, powerDeskRead, powerDeskReadings } from '../../../src/components/new/powerDeskRead.js';
import { deriveFactionSupport, institutionBackers } from '../../../src/domain/dossier/powerSupport.js';
import { powerDescShownOf } from '../../../src/domain/dossier/powerStrata.js';
import { defenceOf } from '../../../src/domain/facts/defence.js';
import { cardStandingLine } from '../../../src/domain/display/cardStandingRead.js';
import { npcOnImportsOf } from '../../../src/domain/display/npcInteriorityRead.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { whyLineOf } from '../../../src/domain/seat/whyThisGovernment.js';

vi.unmock('../../../src/domain/display/townPrinted.js');
const { townPrinted } = await vi.importActual('../../../src/domain/display/townPrinted.js');

/** The settlements: [size, seed, the crisis chosen or none]. */
const TOWNS = Object.freeze([
  ['thorp', 'p2-thorp-0'], ['thorp', 'p2-thorp-6'], ['thorp', 'p2-thorp-11'], ['thorp', 'p2-thorp-12'],
  ['thorp', 'p2-thorp-20'], ['thorp', 'p2-thorp-23'], ['thorp', 'p2-thorp-29'], ['thorp', 'p2-thorp-37'],
  ['thorp', 'p2c-thorp-0', 'under_siege'], ['thorp', 'p2c-thorp-1', 'famine'], ['thorp', 'p2c-thorp-2', 'occupied'], ['thorp', 'p2c-thorp-13', 'wartime'],
  ['hamlet', 'p2-hamlet-4'], ['hamlet', 'p2-hamlet-7'], ['hamlet', 'p2-hamlet-9'], ['hamlet', 'p2-hamlet-10'],
  ['hamlet', 'p2-hamlet-16'], ['hamlet', 'p2-hamlet-23'], ['hamlet', 'p2-hamlet-29'], ['hamlet', 'p2-hamlet-30'],
  ['hamlet', 'p2c-hamlet-0', 'under_siege'], ['hamlet', 'p2c-hamlet-1', 'famine'], ['hamlet', 'p2c-hamlet-2', 'occupied'], ['hamlet', 'p2c-hamlet-13', 'wartime'],
  ['village', 'p2-village-0'], ['village', 'p2-village-2'], ['village', 'p2-village-5'], ['village', 'p2-village-12'],
  ['village', 'p2-village-15'], ['village', 'p2-village-20'], ['village', 'p2-village-38'], ['village', 'p2-village-39'],
  ['village', 'p2c-village-1', 'famine'], ['village', 'p2c-village-4', 'indebted'], ['village', 'p2c-village-6', 'infiltrated'], ['village', 'p2c-village-13', 'wartime'],
  ['town', 'p2-town-2'], ['town', 'p2-town-3'], ['town', 'p2-town-5'], ['town', 'p2-town-9'],
  ['town', 'p2-town-19'], ['town', 'p2-town-32'], ['town', 'p2-town-35'], ['town', 'p2-town-38'],
  ['town', 'p2c-town-0', 'under_siege'], ['town', 'p2c-town-2', 'occupied'], ['town', 'p2c-town-6', 'infiltrated'], ['town', 'p2c-town-12', 'slave_revolt'],
  ['city', 'p2-city-3'], ['city', 'p2-city-5'], ['city', 'p2-city-8'], ['city', 'p2-city-9'],
  ['city', 'p2-city-20'], ['city', 'p2-city-21'], ['city', 'p2-city-26'], ['city', 'p2-city-28'],
  ['city', 'p2c-city-0', 'under_siege'], ['city', 'p2c-city-1', 'famine'], ['city', 'p2c-city-2', 'occupied'], ['city', 'p2c-city-10', 'insurgency'],
  ['metropolis', 'p2-metropolis-3'], ['metropolis', 'p2-metropolis-4'], ['metropolis', 'p2-metropolis-13'], ['metropolis', 'p2-metropolis-15'],
  ['metropolis', 'p2-metropolis-18'], ['metropolis', 'p2-metropolis-31'], ['metropolis', 'p2-metropolis-32'], ['metropolis', 'p2-metropolis-36'],
  ['village', 'p2-village-19'], ['metropolis', 'p2-metropolis-0'], // two that hold an event with a plural name
  ['metropolis', 'p2c-metropolis-0', 'under_siege'], ['metropolis', 'p2c-metropolis-1', 'famine'], ['metropolis', 'p2c-metropolis-2', 'occupied'], ['metropolis', 'p2c-metropolis-3', 'politically_fractured'],
]);
const asTheButton = (settType, crisis) => ({ settType, tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null,
  nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: crisis ? [crisis] : [], selectedStressesRandom: !crisis, customInstitutions: [], customResources: [], customTradeRoutes: [] });

/** @typedef {{ seed: string, s: any, rows: any[], seat: any, most: number, powers: Array<{ row: any, desc: string, people: any[], first: any }>, cards: Array<{ who: any, place: string, limit: string, want: string, standing: string }>, lines: string[], names: string[], past: string[], troubles: string[] }} Page */
/** @type {Page[]} */ let pages = [];
/** @returns {Page} */
function pageOf(tier, seed, crisis) {
  const s = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig(asTheButton(tier, crisis)), null, { seed, customContent: {} })));
  const plain = (t) => townPrinted(String(t ?? '')).replaceAll('\u2019', "'");
  const rows = s.powerStructure.factions;
  const seat = rows.find((f) => f.isGoverning) || {};
  const desk = powerDeskRead(s, { readings: powerDeskReadings(s) });
  const rankIn = (n, power) => (n.memberships || []).find((m) => m.power === power)?.rank;
  return {
    seed, s, rows, seat, most: Math.max(0, ...rows.filter((f) => f !== seat).map((f) => f.power)),
    powers: rows.map((row) => { const people = s.npcs.filter((n) => rankIn(n, row.faction) !== undefined); return { row, desc: plain(powerDescShownOf(s, row, row.desc)), people, first: people.find((n) => rankIn(n, row.faction) === 1) }; }),
    cards: s.npcs.map((who) => { const shown = npcOnImportsOf(s, who); return { who, place: plain(shown.structuralPosition), limit: plain(shown.activeConstraint), want: plain(who.goal?.short), standing: String(cardStandingLine(who, s) || '') }; }),
    lines: [desk.successionRisk?.sentence, desk.rulingStructure?.sentence, desk.stabilityHeader?.sentence, desk.legitimacyBanner?.sentence, governanceAccountRead(s)?.text, whyLineOf(s)].map(plain),
    past: [...JSON.stringify(withHistoryShown(s).history).split('"'), governanceAccountRead(withHistoryShown(s))?.text, whyLineOf(withHistoryShown(s))].map(plain),
    names: s.institutions.map((i) => String(i.name)), troubles: (s.history.currentTensions || []).map((t) => t.type),
  };
}
beforeAll(async () => { await loadGenerationLawPayloads(); pages = TOWNS.map(([tier, seed, crisis]) => pageOf(tier, seed, crisis)); }, 180000);

const cut = (seed, line) => `${seed}: ${String(line).slice(0, 170)}`;
/** @param {(p: Page) => unknown} fault */
const found = (fault) => pages.flatMap((p) => { const line = fault(p); return line ? [cut(p.seed, line)] : []; });
/** A power whose own line says this, and is not so. @param {RegExp} said @param {(at: any, p: Page) => boolean} so */
const claims = (said, so) => (p) => { const at = p.powers.find((x) => !x.row.isGoverning && said.test(x.desc) && !so(x, p)); return at && `${at.row.faction} ${at.row.power}: ${at.desc}`; };
const line = (p, said) => p.lines.find((t) => said.test(t));
const card = (p, said, when = () => true) => { const c = p.cards.find((x) => (said.test(x.place) || said.test(x.limit) || said.test(x.want)) && when(x)); return c && `${c.who.name}: ${c.place} / ${c.limit} / ${c.want}`; };
const poor = (p) => /Struggling|Poor|Subsist/.test(p.s.economicState.prosperity);
const heavy = (row) => ['Significant', 'Strong', 'Dominant'].includes(row.powerLabel);
/** Near the ruler, or third at the least and above half of the first: the page says of such a power that it counts. */
const counts = (row, p) => heavy(row) || row.power >= p.seat.power * 0.85 || (p.rows.filter((r) => r.power > row.power).length < 3 && row.power * 2 > Math.max(...p.rows.map((r) => r.power)));

const RULES = [
  ['W1: traders who come on market days, whose people keep houses here', claims(/^(?:A small group of traders who come on market days|A few traders;)/, (x) => x.people.length === 0)],
  ['W1: local reach, beside a trade that comes from far', claims(/^Merchants with local reach/, (_x, p) => !p.names.some((n) => /international trade|caravan masters/i.test(n)))],
  ['W1: a small force, where a garrison stands or the power weighs', claims(/^(?:Undermanned and underfunded|Small for a place of this size|Kept small before the war)/, (x, p) => !defenceOf(p.s).garrison && !heavy(x.row))],
  ['W1: the watch and nobody else, where the garrison\'s people come first', claims(/^(?:Town|City) watch; /, (x, p) => !defenceOf(p.s).garrison || !x.first || /watch/i.test(x.first.institution?.key || ''))],
  ['W1: the watch as the defence against outsiders, beside a garrison', claims(/^City watch; law enforcement and external defence/, (_x, p) => !defenceOf(p.s).garrison)],
  ['W1: a trade that is this poor, where it is not', claims(/thin economy; while trade is this poor/, (_x, p) => poor(p))],
  ['W1: rich and well connected, or paying for public works, in a poor place', claims(/^Maritime traders and factor houses|^The established merchants fund civic works/, (_x, p) => !poor(p))],
  ['W1: towers and guilds of mages, where one of them is wanting', claims(/^Wizard towers and mage guilds/, (_x, p) => p.names.some((n) => /tower/i.test(n)) && p.names.some((n) => /\bmage|academy of magic/i.test(n)))],
  ['W1: nobody leads it, and somebody stands first of it', claims(/no single leader yet|nobody over them all/, (x) => !x.first)],
  ['W1: pushed aside by a crime that is no stronger', claims(/organized crime has pushed it aside/, (x, p) => (p.rows.find((r) => r.faction === 'Organized Crime')?.power ?? Infinity) > x.row.power)],
  ['W1: the priest is the most learned for miles, beside a house of magic or of learning', claims(/most educated person for miles/, (_x, p) => !p.names.some((n) => /wizard|mage|librar|school|scrib|sage|academ|college|monaster/i.test(n)))],
  ['W1: a settled place for a faith that is divided or of no weight', claims(/^The faith has a settled place/, (x, p) => x.row.powerLabel !== 'Suppressed' && ![p.s.stress].flat().some((e) => e?.type === 'religious_conversion'))],
  ['W1: little reach or little say, of a power that counts', claims(/limited political reach|carry little weight|have little say in how the place|seldom about anything else/, (x, p) => !counts(x.row, p))],
  ['W2 and 8: nobody as strong, or nobody strong enough, beside a larger figure on the same page', (p) => p.most > p.seat.power
    && line(p, /no other power here is (?:as strong|stronger)|no one they must share power with|outweighs everyone|no rival yet outweighs|the strongest is|not strong enough|none has so far|for now they cannot/)],
  ['2 and 10: nobody has moved or could, beside a rising or an unrest', (p) => (p.troubles.includes('popular_uprising') || [p.s.stress].flat().some((e) => ['insurgency', 'slave_revolt', 'wartime'].includes(e?.type)))
    && line(p, /has moved against|none has so far/)],
  ['2: could lose the hall, under a stable rule', (p) => /^Stable/.test(p.s.powerStructure.stability) && line(p, /could lose the hall|within the season|title alone will not save/)],
  ['6: a settled hall that nobody disputes, where people question who rules', (p) => p.troubles.some((t) => ['succession_crisis', 'legitimacy_crisis', 'leadership_vacuum', 'popular_uprising'].includes(t))
    && line(p, /^The hall at .+ is settled|presently pulling against|knows who decides, and nobody expects|nobody talks of replacing|nobody disputes it|nobody asks why/)],
  ['6: a calm, a plenty, a steady trade or idle hands, beside a trouble of today', (p) => p.troubles.length > 0
    && card(p, /only ordinary business|people accept it|good years|nothing threatens|nothing happens, however|idle hands|business is steady|secure hold|place is secure|comfortable and hard to stir|nothing troubles people|without trouble|quiet daily round|has not broken yet|order is well kept/)],
  ['1: the head of a trade, with the limit or the want of a smaller house', (p) => p.cards.map((c) => { const head = (c.who.memberships || []).find((m) => m.rank === 1 && ['Artisans', 'Merchants'].includes(m.power));
    return head && /in the trade|for the trade|whole trade|the trade (?:meets|to those)/.test(c.place) && /bigger houses|big houses|biggest name|smaller one grow|small houses are after|have the pick of it|already spoken for|little voice when|biggest house in the trade|big dealers/.test(`${c.limit} ${c.want}`) && `${head.power}: ${c.place} / ${c.limit}`; }).find(Boolean)],
  ['4: close to the ruler in strength, and well above', (p) => p.cards.map((c) => { const first = (c.who.memberships || []).find((m) => m.rank === 1); const row = p.rows.find((r) => r.faction === first?.power);
    return /close to the ruling power/.test(c.standing) && row && row.power > p.seat.power * 1.2 && `${c.standing} (${row.power} beside ${p.seat.power})`; }).find(Boolean)],
  ['9: a house behind a power on one page and not on the other, either way round', (p) => {
    const powers = new Set([...deriveFactionSupport(p.s)].flatMap(([power, edges]) => edges.map((e) => `${e.name}|${power}`)));
    const houses = new Set([...institutionBackers(p.s)].flatMap(([name, list]) => list.map((power) => `${name}|${power}`)));
    return [...powers].find((e) => !houses.has(e)) || [...houses].find((e) => !powers.has(e));
  }],
  ['the plague and the heresy trial: a verb or a pronoun of many after a name of one, or the reverse', (p) => p.past.find((t) => /\b(?:Plague|Heresy Trial) (?:are|were|have)\b|\b(?:Plague Years|Heresy Trials)\b|\b(?:Plague|Heresy Trial) .{0,80}\bthrough them\b/.test(t))],
];

test('seventy-four settlements of every size were born, a third of them under a crisis of the maker\'s choice', () => {
  expect(pages.length).toBeGreaterThanOrEqual(60);
  expect(new Set(TOWNS.map(([tier]) => tier)).size).toBe(6);
  expect(TOWNS.filter(([, , crisis]) => crisis).length).toBeGreaterThanOrEqual(15);
});
test.each(RULES)('%s', (_name, fault) => { expect(found(fault)).toEqual([]); });
