/**
 * tests/helpers/whoRulesPages.js: what the pages say of who rules, by what right and with what backing, and the rules those lines keep (rounds 1 and 2 of the
 * readings). One list of rules, asked of births (`coherence/round1Power.test.js`) and of settlements their maker changed (`coherence/round2Power.test.js`).
 */
import { defenseDeskRead } from '../../src/components/new/defenseDeskRead.js';
import { powerDeskRead, powerDeskReadings } from '../../src/components/new/powerDeskRead.js';
import { backingRowFor } from '../../src/data/institutionBacking.js';
import { raisedByCrisis } from '../../src/data/blocNames.js';
import { isLawEnforcementInstitution } from '../../src/data/institutionalCatalog.js';
import { rivalRingsOf } from '../../src/domain/corruption.js';
import { crimeKindsShown } from '../../src/domain/display/crimeKindsShown.js';
import { deriveGuardAssessment, deriveSafetyLine } from '../../src/domain/display/defenseDisplay.js';
import { governanceAccountOf } from '../../src/domain/display/governanceAccount.js';
import { governmentHeadOf } from '../../src/domain/display/governmentHead.js';
import { npcOnImportsOf } from '../../src/domain/display/npcInteriorityRead.js';
import { tieLineShown } from '../../src/domain/display/tieLineShown.js';
import { houseBacksOnPageOf } from '../../src/domain/dossier/powerSupport.js';
import { derivePowerStrata, descBesideShown, powerDescShownOf } from '../../src/domain/dossier/powerStrata.js';
import { seatHeadOf } from '../../src/domain/dossier/seatHead.js';
import { activeCrisisTypes } from '../../src/domain/facts/crisisKind.js';
import { defenceOf } from '../../src/domain/facts/defence.js';
import { withPeopleShown } from '../../src/domain/people/linesThatFit.js';
import { isSeatVacant } from '../../src/domain/people/seatKeeper.js';

/** The Forge button's own setting, every choice left to chance or one crisis chosen. */
export const asTheButton = (settType, crisis) => ({ settType, tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null,
  nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: crisis ? [crisis] : [], selectedStressesRandom: !crisis, customInstitutions: [], customResources: [], customTradeRoutes: [] });

/** Every sentence a desk holds, at any depth. */
const sentencesOf = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') Object.values(v).forEach((x) => sentencesOf(x, out)); return out; };
const plain = (t) => String(t ?? '').replaceAll('\u2019', "'");

/** @param {any} stored a settlement as its record holds it @param {string} seed */
export function whoRulesPageOf(stored, seed) {
  const s = withPeopleShown(stored);
  const rows = s.powerStructure.factions;
  const names = s.institutions.map((i) => String(i.name));
  const force = defenceOf(s);
  const rankIn = (n, power) => (n.memberships || []).find((m) => m.power === power)?.rank;
  const above = [];
  const powers = rows.map((row) => { const desc = plain(powerDescShownOf(s, row, row.desc)); const beside = descBesideShown(desc, above); above.push(...desc.split(/(?<=[.!?])\s+/)); return { row, desc, beside }; });
  const seat = rows.find((r) => r.isGoverning) || {};
  return {
    seed, s, rows, seat, powers, names,
    patrolled: force.watch || force.garrison || force.militia || force.mercenary || names.some((n) => /charter hall/i.test(n)),
    held: force.court || force.prison,
    vacant: isSeatVacant(s), crises: [...activeCrisisTypes(s)], troubles: (s.history.currentTensions || []).map((t) => t.type),
    broken: s.powerStructure.publicLegitimacy?.isLegitimacyCrisis === true || [...activeCrisisTypes(s)].some((t) => ['politically_fractured', 'insurgency', 'slave_revolt', 'succession_void'].includes(t)),
    first: (power) => s.npcs.find((n) => rankIn(n, power) === 1),
    ties: s.powerStructure.factionRelationships.map((t) => ({ pair: t.pair, line: plain(tieLineShown(t.narrative, t, s)), crime: rows.find((r) => t.pair.includes(r.faction) && r.category === 'criminal') })),
    contenders: derivePowerStrata(s).powers,
    power: sentencesOf(powerDeskRead(s, { readings: powerDeskReadings(s) })).map(plain), defence: sentencesOf(defenseDeskRead(s)).map(plain),
    regency: s.powerStructure.seat?.crisis?.government?.name === 'Regency', occupied: s.powerStructure.seat?.kind === 'occupation',
    // a gang or a guild of thieves by its own name, or two rings at odds; and the powers in open conflict
    gang: names.some((n) => /\bgangs?\b|thieves|criminal factions|syndicate/i.test(n)) || !!rivalRingsOf(rows, s.institutions), conflicts: (s.powerStructure.conflicts || []).map((c) => c.parties || []),
    head: seatHeadOf(s), book: governmentHeadOf(s), account: plain(governanceAccountOf(s)?.account), backs: [...houseBacksOnPageOf(s)],
    safety: [deriveGuardAssessment(s, { audience: 'owner' }), deriveSafetyLine(s, { audience: 'owner' }), ...crimeKindsShown(s, '').map((k) => k.said)].map(plain),
    cards: s.npcs.map((who) => { const shown = npcOnImportsOf(s, who); return { who, place: plain(shown.structuralPosition), limit: plain(shown.activeConstraint) }; }),
    people: (s.relationships || []).map((t) => ({ kind: t.archetypeKey, line: plain(t.description), arms: [t.from, t.to].map((id) => s.npcs.find((n) => n.id === id)).find((n) => n?.category === 'military') })),
  };
}

const said = (list, re) => list.find((t) => re.test(t));
const tie = (p, re, when = () => true) => p.ties.find((t) => re.test(t.line) && when(t))?.line;
const card = (p, re, when = () => true) => { const c = p.cards.find((x) => (re.test(x.place) || re.test(x.limit)) && when(x)); return c && `${c.who.name}: ${c.place} / ${c.limit}`; };
const about = (p, re, when = () => true) => { const x = p.powers.find((y) => re.test(y.desc) && when(y)); return x && `${x.row.faction} ${x.row.power}: ${x.desc}`; };
const merchants = (p) => p.rows.find((r) => ['Merchants', 'Merchant Guilds'].includes(r.faction));
const weak = (row) => !row || ['Minor', 'Suppressed'].includes(row.powerLabel);
const military = (p) => p.rows.find((r) => r.faction === 'Military' && !r.isGoverning);
/** Crime that is no more than a few people's small dealing; and a pair in open conflict. */
const dealing = (p) => !p.gang && !p.names.some((n) => /front business|underground/i.test(n));
const atOdds = (p, t) => p.conflicts.some((parties) => t.pair.every((power) => parties.includes(power)));
const weightOf = (name) => Number(backingRowFor(name)?.weight) || 0;

/** [what is wrong, the line that shows it, or nothing]: the first number is the round, the second the class in its list. */
export const WHO_RULES = Object.freeze([
  ['1.1: arrests or patrols between the crime and the ruler or the Military, where nobody walks a round', (p) => !p.patrolled && p.seat.faction !== 'The Occupiers' && tie(p, /arrest|patrol|hunt(?:ing)? /)],
  ['1.1: a hunt with arrests, where nobody can be tried or held', (p) => !p.held && p.seat.faction !== 'The Occupiers' && tie(p, /in earnest|real arrests/)],
  ['1.1: a hunt in earnest of a crime of next to no weight', (p) => tie(p, /in earnest|real arrests/, (t) => t.crime?.power < 5 && dealing(p) && !atOdds(p, t))], // the reads of 2026-12-26 (3): a gang, a guild or a conflict is worth a hunt
  ['1.1: a card that says arrests are made, where nobody can make them', (p) => !(p.patrolled && p.held) && about(p, /arrests are made|make arrests|arrest the wrong|can arrest/)],
  ['1.1: an arrest book, a record of arrests, or a hall that moves against the criminals with nobody to send', (p) => !p.patrolled && said(p.defence, /arrest book|record of arrests|moves against the operators|those who keep order are unsure/)],
  ['1.1: the head of a crew beside those who keep order, where nobody does', (p) => !p.patrolled && card(p, /those who keep order/, (c) => c.who.category === 'criminal')],
  ['1.2: orders, rules or taxes of a seat that stands empty', (p) => p.vacant && !p.regency && tie(p, /carries out what|the orders and|under the rules|collects? the taxes|uphold the law|in earnest/)], // the reads of 2026-12-26 (4): a regent governs
  ['1.2: how the government decides, while nobody is in the seat', (p) => p.vacant && said(p.power, /^Decisions come quickly|waits long for an answer|is run by the houses that keep|One audience with/)],
  ['1.2: one person who rules, in a seat that stands empty', (p) => p.vacant && !p.s.powerStructure.seat?.crisis?.government && ['office', 'crown', 'steward'].includes(p.s.powerStructure.seat?.way)
    && ((p.head?.line || '') || (/\. One (?:of|old|family)\b/.test(p.head?.why || '') && p.head.why))],
  ['1.3: the faith of a large place led by somebody who does not keep its largest house', (p) => card(p, /^Leads the faith across a large place/, (c) => p.s.institutions.some((i) => i.category === 'Religious' && weightOf(i.name) > weightOf(c.who.institution?.key)))],
  ['1.4: a crisis power behind a house that another power has more of, or one of the seat or of the faith', (p) => p.backs.flatMap(([name, list]) => list.filter((b) => raisedByCrisis(b.faction) && b.basis === 'crisis'
    && (list.some((o) => o.share > b.share) || ['Religious', 'Government'].includes(p.s.institutions.find((i) => i.name === name)?.category))).map((b) => `${name}: ${b.faction}`))[0]],
  ['1.5: always at the table, of a power of little weight', (p) => about(p, /always at the table/, (x) => weak(x.row))],
  ['1.5: merchants who have outgrown the landed families, and weigh less', (p) => about(p, /displaced by merchant wealth|outpaced by merchant capital|not as rich as the merchants/, (x) => !((merchants(p)?.power ?? 0) > x.row.power))],
  ['1.5: merchant money that has taken power, of merchants of little weight', (p) => weak(merchants(p)) && tie(p, /but merchant money and/)],
  ['1.6: a reason for the ordinary way of ruling, beside a government of the crisis', (p) => p.s.powerStructure.seat?.crisis?.government && /\. (?:They|One|Its|The families|A steward)\b/.test(p.head?.why || '') && p.head.why],
  ['1.7: an officer of the occupying force governs, and one who keeps an institution here sits there', (p) => /officer of the occupying force/.test(p.head?.line || '') && p.first('The Occupiers')?.institution?.kind === 'house' && p.head.line],
  ['1.8: paid officials, where the Elders or a place of a few households decide', (p) => (['thorp', 'hamlet'].includes(p.s.tier) || p.seat.faction === 'Elders') && said(p.power, /\bofficials?\b.*(?:paid|bribe|buy|bought|sell|purse|pay\b)|buy an official|own a few officials|^Some officials/)],
  ['1.9: a power with nothing at all to say of itself', (p) => { const x = p.powers.find((y) => y.desc && !y.beside); return x && x.row.faction; }],
  ['2.1: soldiers who do as the seat says, while a split, a rising or a crisis of its right has broken the rule', (p) => p.broken && tie(p, /^(?!.*should carry).*(?:carries out what|carries them out, and both are stronger)/, (t) => !p.occupied && !t.line.includes('The Occupiers') && !t.line.includes('The Rebels'))],
  ['2.1: a Military that could contend and is bound to the seat, while it chooses its orders', (p) => p.broken && !p.occupied && p.contenders.find((c) => c.name === 'Military' && c.bound)?.name],
  ['2.2: patrols, a shift, inspectors or a guard, where nobody walks a round', (p) => !p.patrolled && said(p.safety, /patrols pass|shift changes|where the guard sees|The guard keeps|local guard|Inspectors|anyone caught is fined|Enforcement struggles|caught and tried/)],
  ['2.3: walls or a garrison that need one commander, beside a Military apart from the seat', (p) => military(p) && /one commander|takes its orders from one person/.test(p.head?.why || '') && p.head.why],
  ['2.4: officials who do not sell, beside the proof that they did', (p) => p.troubles.includes('corruption_scandal') && said([...p.power, ...p.defence], /little reason to (?:sell|take)|business with the hall is straight|nothing is bought here|did not take/)],
  ['2.4: a right that nobody disputes, and is widely questioned', (p) => p.troubles.includes('legitimacy_crisis') && said(p.power, /nobody disputes it/)],
  ['2.5: arrests, patrols and cells of one whose house keeps no order', (p) => p.people.find((t) => ['mil_crim_corruption', 'mil_crim_suppression'].includes(t.kind) && t.arms?.institution && !isLawEnforcementInstitution({ name: t.arms.institution.key })
    && /arrest|people will be|looks the other way|are never where|has troubled|to choose where|file on|in a cell|out of three houses|street by street/.test(t.line))?.line],
  // the reads of 2026-12-26
  ['3.1: a say on only a few matters, of a power as strong as the ruler or one the hall cannot act without', (p) => about(p, /a say on only a few matters/, (x) => !x.row.isGoverning && (x.row.power >= p.seat.power * 0.85
    || p.ties.some((t) => t.pair.includes(x.row.faction) && t.pair.includes(p.seat.faction) && /about as strong as|no longer takes? orders|takes? no orders|has bought key people|cannot take away/.test(t.line))))],
  ['3.2: the government told one way on the page and another in the book', (p) => p.book && p.book.how !== p.head.line && `${p.head.line} / ${p.book.how}`],
  ['3.3: a few who deal in stolen goods, beside a gang, a guild of thieves or an open conflict of the two', (p) => tie(p, /an eye on the few|leaves them be while/, (t) => p.gang || atOdds(p, t))],
  ['3.3: stolen goods, where no house deals in goods', (p) => !p.names.some((n) => /\bfence\b|pawnbroker|bandit|black market/i.test(n)) && tie(p, /stolen goods/)],
  ['3.4: nobody in the seat, beside the regent who governs', (p) => p.regency && (tie(p, /nobody holds the seat/i) || (/No one holds the seat/.test(p.account) && p.account))],
  ['3.4: no hunt while the seat is empty, beside the arrests of the Military', (p) => tie(p, /real arrests/) && tie(p, /Nobody holds the seat to order a hunt/)],
  ['3.5: a council because of a power that a crisis raised', (p) => { const why = p.head?.why || ''; return p.rows.some((r) => (r.of || raisedByCrisis(r.faction)) && ['nearly as strong', 'too strong to ignore'].some((so) => why.includes(`${r.faction.replace(/^The /, 'the ')} are ${so}`))) && why; }],
  ['3.6: soldiers who choose their orders, or a rule nobody is paid for, under the occupiers', (p) => p.occupied && (tie(p, /chooses which orders/) || said(p.power, /paid nothing for it|little reason to take a gift/))],
  ['3.8: a palace behind a power that a crisis raised, and that does not rule', (p) => p.backs.flatMap(([name, list]) => (/palace/i.test(name) ? list.filter((b) => raisedByCrisis(b.faction) && b.faction !== p.seat.faction).map((b) => `${name}: ${b.faction}`) : []))[0]],
  ['2.6: the first of a trade under the limit of a smaller house', (p) => card(p, /bigger houses|big houses|biggest name|smaller one grow|have the pick of it|already spoken for/, (c) => (c.who.memberships || []).some((m) => m.rank === 1 && ['Artisans', 'Merchants'].includes(m.power)) && !c.who._userEdits)],
]);
/** @param {ReadonlyArray<ReturnType<typeof whoRulesPageOf>>} pages @param {(p: any) => unknown} fault */
export const foundIn = (pages, fault) => pages.flatMap((p) => { const line = fault(p); return line ? [`${p.seed}: ${String(line).slice(0, 220)}`] : []; });
