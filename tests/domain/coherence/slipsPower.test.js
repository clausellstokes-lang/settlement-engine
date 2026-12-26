/**
 * slipsPower.test.js: THE SWEEP OF THE LINES ON WHO RULES AND THE POWERS (SLIPS POWER, 2026-12-25).
 *
 * Forty-two births of every size on the button's road. No pair of lines that the lane cured stands in one settlement, as its pages print it: the
 * record's own strings as printed, the Power page's lines, its account and the line that says why.
 */
import { beforeAll, expect, test, vi } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { governanceAccountRead, powerDeskRead, powerDeskReadings } from '../../../src/components/new/powerDeskRead.js';
import { institutionsWithServices } from '../../../src/components/new/tabs/institutionsHelpers.js';
import { deriveFactionSupport, institutionBackers } from '../../../src/domain/dossier/powerSupport.js';
import { powerDescShownOf } from '../../../src/domain/dossier/powerStrata.js';
import { powerWeightHere } from '../../../src/domain/display/cardStandingRead.js';
import { tensionNameOf } from '../../../src/domain/display/historyKindNames.js';
import { houseNameShownIn } from '../../../src/domain/display/churchLinesElsewhere.js';
import { hookNamesOf } from '../../../src/domain/dossier/hookNames.js';
import { whyLineOf } from '../../../src/domain/seat/whyThisGovernment.js';

vi.unmock('../../../src/domain/display/townPrinted.js');
const { townPrinted } = await vi.importActual('../../../src/domain/display/townPrinted.js');

/** The towns: of each size those that carried most of the slips on the start commit. A crisis after the seed is chosen. */
const TOWNS = Object.freeze([
  ['thorp', 'm-thorp-22'], ['thorp', 'm-thorp-16'], ['thorp', 'm-thorp-9'], ['thorp', 'm-thorp-30'], ['thorp', 'm-thorp-27'], ['thorp', 'm-thorp-4'],
  ['hamlet', 'm-hamlet-18'], ['hamlet', 'm-hamlet-22'], ['hamlet', 'm-hamlet-38'], ['hamlet', 'mc-hamlet-7', 'plague_onset'], ['hamlet', 'mc-hamlet-11', 'religious_conversion'], ['hamlet', 'm-hamlet-5'],
  ['village', 'm-village-36'], ['village', 'm-village-15'], ['village', 'm-village-26'], ['village', 'm-village-3'], ['village', 'mc-village-9', 'monster_pressure'], ['village', 'm-village-2'],
  ['town', 'm-town-10'], ['town', 'mc-town-11', 'religious_conversion'], ['town', 'm-town-36'], ['town', 'mc-town-0', 'under_siege'], ['town', 'm-town-6'], ['town', 'm-town-22'],
  ['city', 'm-city-29'], ['city', 'm-city-16'], ['city', 'm-city-28'], ['city', 'm-city-9'], ['city', 'm-city-19'], ['city', 'm-city-5'],
  ['metropolis', 'm-metropolis-31'], ['metropolis', 'm-metropolis-39'], ['metropolis', 'm-metropolis-14'], ['metropolis', 'mc-metropolis-9', 'monster_pressure'], ['metropolis', 'm-metropolis-26'], ['metropolis', 'm-metropolis-1'],
  // and one each for the pairs the others do not carry: a ruler who judges, a quarrel with a friend, a governor's hall, a seat of the crafts, a steward's folk
  ['town', 'sl-town-3'], ['city', 'm-city-22'], ['city', 'm-city-0'], ['town', 'm-town-3'], ['village', 'm-village-22'], ['thorp', 'm-thorp-8'],
]);

/** @typedef {{ seed: string, s: any, texts: string[], has: (re: RegExp) => string | undefined, risk: string, rule: string, account: string, why: string, seat: any, others: any[], ties: any[] }} Page */
/** @type {Page[]} */ let pages = [];

const stringsOf = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) stringsOf(x, out); return out; };
/** @returns {Page} */
function pageOf(tier, seed, crisis) {
  const s = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType: tier, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} })));
  const rows = s.powerStructure.factions;
  const desk = powerDeskRead(s, { readings: powerDeskReadings(s) });
  const account = governanceAccountRead(s)?.text || '';
  const why = whyLineOf(s) || '';
  // of the seat, its line alone is printed: what the town would go back to and how the folk would rule stand on no page
  const printedRecord = { ...s, powerStructure: { ...s.powerStructure, seat: { desc: s.powerStructure.seat?.desc }, factions: rows.map((f) => powerDescShownOf(s, f, f.desc)) } };
  const texts = [...stringsOf(printedRecord), desk.successionRisk?.sentence || '', desk.rulingStructure?.sentence || '', account, why].map((t) => townPrinted(t).replaceAll('\u2019', "'"));
  return { seed, s, texts, has: (re) => texts.find((t) => re.test(t)), risk: desk.successionRisk?.sentence || '', rule: desk.rulingStructure?.sentence || '', account, why,
    seat: rows.find((f) => f.isGoverning) || {}, others: rows.filter((f) => !f.isGoverning && !f.of).sort((a, b) => b.power - a.power), ties: s.powerStructure.factionRelationships || [] };
}

beforeAll(async () => { await loadGenerationLawPayloads(); pages = TOWNS.map(([tier, seed, crisis]) => pageOf(tier, seed, crisis)); }, 120000);

/** Which settlements hold the fault, each with the line. @param {(p: Page) => unknown} fault */
const found = (fault) => pages.flatMap((p) => { const line = fault(p); return line ? [`${p.seed}: ${String(line).slice(0, 160)}`] : []; });
const firstOf = (p, power) => p.s.npcs.filter((n) => (n.memberships || []).some((m) => m.rank === 1 && (!power || m.power === power)));
const powersOf = (n) => (n.memberships || []).map((m) => m.power);
const more = (p) => p.others[0]?.power > p.seat.power;

/** Every pair, by its number in the list of slips. @type {Array<[string, (p: Page) => unknown]>} */
const PAIRS = [
  ['66, 154: no rival is strong enough, and one is stronger', (p) => more(p) && /outweighs? everyone|no rival yet outweighs|strongest is|not strong enough|none has so far|for now they cannot/.test(p.risk) && p.risk],
  ['67, 126: one audience decides, and nothing large without bargaining', (p) => /bargain(?:ing)? with/.test(p.account) && / at odds with /.test(p.account) && /One audience|waits long for an answer|Decisions come quickly/.test(p.rule) && p.rule],
  ['80: the succession is argued over, and nobody moves', (p) => (p.s.history.currentTensions || []).some((t) => t.type === 'succession_crisis') && /none has so far|has moved against|could not say by whom|is ready to take/.test(p.risk) && p.risk],
  ['79: no single master', (p) => p.has(/no single master/)],
  ['126, 265: the last word is theirs', (p) => p.has(/last word are all theirs/)],
  ['147: a power "that strong" that is named nowhere', (p) => /a power that strong/.test(p.why) && p.why],
  ['184: no power much stronger, and one is', (p) => more(p) && /much stronger than the rest/.test(p.why) && p.why],
  ['183, 212: craft masters run by those who keep the account books', (p) => p.s.powerStructure.seat?.kind === 'craft' && /keep the account books/.test(p.rule) && p.rule],
  ['230: the majority decides, and all must agree', (p) => p.s.powerStructure.seat?.way === 'assembly' && (/whole .* must agree/.test(p.rule) ? p.rule : p.has(/until the rest of the council agrees/))],
  ['267: it may fall within the season, and is stable', (p) => /^Stable/.test(p.s.powerStructure.stability) && /within the season/.test(p.risk) && p.risk],
  ['155: for no lord, under a lord\'s steward', (p) => p.s.powerStructure.seat?.way === 'steward' && p.has(/they rule for no lord/)],
  ['185, 264, 281: a quiet season, beside a live trouble', (p) => (p.s.history.currentTensions || []).length > 0 && p.has(/^(?:Holds|Heads|Leads|Commands|Keeps) .*(?:quiet season|quiet times|ordinary year|place is quiet|place at peace|little else to do)/)],
  ['23: no paid hands, beside a steward and a staff', (p) => p.has(/^Has no paid hands/)],
  ['296: the seat sets the numbers of those who take no orders', (p) => p.has(/^The seat decides how many/)],
  ['263: little say, at the head of the faith', (p) => p.has(/earns thanks, but little say/)],
  ['232: a word that counts for little, at the head of the first or the second power', (p) => firstOf(p).find((n) => /counts for little/.test(n.structuralPosition || '') && powersOf(n).some((q) => [p.seat, ...p.others].filter((f) => f.power > ([p.seat, ...p.others].find((x) => x.faction === q)?.power ?? 0)).length < 2))?.structuralPosition],
  // SET TO THE NEW TRUTH 2026-12-25 (the second round): the leading house has "many smaller houses behind it" and runs none, and the head of a group that leans on a trade
  // (the Traders' Alliance) does not speak for the whole trade and may well run a smaller house; so the case asks it of the two trades' own powers
  ['233: a smaller house, at the head of its power', (p) => ['Artisans', 'Merchants'].flatMap((power) => firstOf(p, power)).find((n) => /^(?:Runs|Keeps)\b.*smaller house/.test(n.structuralPosition || ''))?.structuralPosition],
  ['156: leaves judging to the court, and judges', (p) => p.s.npcs.find((n) => /leaves judging to the court/.test(n.structuralPosition || '') && p.s.relationships.some((r) => String(r.tension).startsWith(`${n.name} has been appointed to judge`)))?.name],
  ['24: little weight, and a support worth buying', (p) => p.texts.find((t) => /little weight|little say/.test(t) && /support is worth buying/.test(t))],
  ['24: worth buying, at less than half of the first', (p) => { const f = p.s.powerStructure.factions.find((x) => /support is worth buying/.test(x.desc || '')); return f && f.power * 2 <= Math.max(...p.s.powerStructure.factions.map((x) => x.power)) && `${f.faction} ${f.power}`; }],
  ['127: about as strong as the ruler, and a lesser power', (p) => p.ties.filter((t) => /about as strong as/.test(t.narrative || '')).flatMap((t) => t.pair.filter((n) => n !== p.seat.faction))
    .find((n) => { const f = p.others.find((x) => x.faction === n); return f && f.power >= p.seat.power * 0.85 && powerWeightHere(p.s, n) === 'one of the lesser powers here'; })],
  ['97, 131: the houses behind a power, in two lists', (p) => {
    const list = new Set([...deriveFactionSupport(p.s)].flatMap(([power, edges]) => edges.map((e) => `${e.name}|${power}`)));
    const other = [...institutionBackers(p.s)].flatMap(([name, powers]) => powers.map((power) => `${name}|${power}`));
    const page = institutionsWithServices(p.s, { audience: 'owner' });
    return other.find((edge) => !list.has(edge)) || (!page && 'no page');
  }],
  ['19: crime left alone, and hunted', (p) => p.ties.some((t) => /in earnest|real arrests/.test(t.narrative || '')) && p.has(/tolerated because the alternative/)],
  ['12, 41: offices of a hall', (p) => p.has(/the hall's offices have taken/)],
  ['53, 84, 200: whether one meets their own power', (p) => p.has(/has been meeting anyone from/)],
  ['54: the rest of a power', (p) => p.has(/^Let the rest of .* get something wrong/)],
  ['58: only one craft can make what the merchants sell', (p) => p.has(/know how to make what .* sell/)],
  ['128, 129: they vote together against a power one of them is bound to', (p) => p.ties.find((t) => / (?:vote|side) together against /.test(t.narrative || '')
    && p.ties.some((o) => o !== t && ['dependent', 'symbiotic'].includes(o.type) && o.pair.some((n) => t.pair.includes(n)) && /nobility|gentry|manor/i.test(o.pair.join(' '))))?.narrative],
  ['260: one side in every quarrel', (p) => p.has(/In every quarrel this place has/)],
  ['255: a quarrel next week with a friend', (p) => { const named = hookNamesOf(p.s); return p.s.npcs.map((n) => { const line = named(n.id, n.plotHooks?.[0]); return line && /'s quarrel with them goes/.test(line)
    && p.s.relationships.some((r) => !['rival', 'enemy'].includes(r.type) && [r.from, r.to].includes(n.id) && [r.npc1Name, r.npc2Name].some((name) => name !== n.name && line.includes(name))) ? line : null; }).find(Boolean); }],
  ['22: generations of owners', (p) => p.has(/has owned the land for generations/)],
  ['148, 201, 266: hereditary landowners', (p) => p.has(/^Hereditary landowners|hereditary land rights/)],
  ['187, 249: a governor\'s hall', (p) => !/governor/i.test(p.s.powerStructure.seat?.name || '') && p.s.institutions.map((i) => houseNameShownIn(i, p.s)).find((name) => /^(?:Governor|Overseer)['\u2019]s (?:hall|palace)$/.test(name))],
  ['81: an ailing ruler who names an heir', (p) => p.has(/ailing ruler wants/)],
  ['104: the watch\'s own captain is bought', (p) => p.has(/^A guard captain is on the payroll/)],
  ['119: a steady council', (p) => p.has(/They are steady, though|They are steady at it/)],
  ['146: an event decided who rules', (p) => p.has(/decided who holds power here/)],
  ['176: hunted criminals who speak for the place', (p) => p.has(/Who speaks for the place to outsiders/)],
  ['228, 229: a right to rule openly and widely questioned, where people put up with it', (p) => (p.s.history.currentTensions || []).some((t) => t.type === 'legitimacy_crisis'
    && (tensionNameOf(t.type) === 'Legitimacy crisis' || (/Tolerated|Approved|Endorsed/.test(p.s.powerStructure.publicLegitimacy?.label) && /openly and widely/.test(t.description)))) && 'the tension'],
  ['96, 120: a role in a crisis that is another\'s', (p) => [p.s.stress].flat().filter((e) => e?.cast).flatMap((e) => e.cast.roles.flatMap((r) => {
    const who = p.s.npcs.find((n) => n.id === r.id); const mine = who ? powersOf(who) : [];
    const stirs = e.cast.roles.find((x) => x.role === 'instigator' && x.kind === 'npc'); const stirred = powersOf(p.s.npcs.find((n) => n.id === stirs?.id) || {});
    if (/of the merchants' power/.test(r.reason) && who && !mine.includes('Merchants')) return [r.name];
    return r.role === 'waverer' && mine.some((q) => stirred.includes(q)) ? [r.name] : [];
  }))[0]],
];

test('forty-two settlements of every size were born', () => { expect(new Set(TOWNS.map(([tier]) => tier)).size).toBe(6); expect(pages).toHaveLength(TOWNS.length); expect(pages.every((p) => p.why && p.texts.length > 100)).toBe(true); });
test.each(PAIRS)('%s', (_name, fault) => { expect(found(fault)).toEqual([]); });
