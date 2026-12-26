/**
 * round3CrisesFaults.js: THE FAULTS OF A CRISIS THAT NOBODY HAD READ YET, OF TWO AT ONCE AND OF ONE TAKEN AWAY (ROUND 3, crises, 2026-12-26), read off the
 * pages as they print them. Each fault takes a settlement's page and gives back the line that another line of the same settlement denies, or nothing.
 * The sweeps in tests/domain/coherence/round3Crises*.test.js hold them empty over births as the forge button sends them, and after a change through the one door.
 */
import { birthOf, lawPayloads, pageOf, SIZES } from './round1CrisisFaults.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';
import { STRESS_INSTITUTION_EFFECTS } from '../../src/data/stressInstitutionEffects.js';
import { TROUBLE_HOOKS } from '../../src/data/troubleHooks.js';
import { CRISIS_PAGE_COPY, stakeRowsOf } from '../../src/domain/crisis/crisisPage.js';
import { collectPlotHooks } from '../../src/domain/dossier/plotHooks.js';
import { rowMarkText } from '../../src/domain/display/crisisStoppedRow.js';
import { prosperityInCrisisLine } from '../../src/domain/display/prosperityInCrisis.js';
import { powerStateProse } from '../../src/domain/display/stateProse/powerStateProse.js';
import { coupContenders, coupRiskLabel } from '../../src/domain/rulingPowerCoup.js';
import { defenseForcesProse, defenseMilitaryStatusProse, defenseStateProse, defenseThreatProse } from '../../src/domain/display/stateProse/defenseStateProse.js';
import { cardRowShown } from '../../src/domain/people/cardPlaceShown.js';
import { withPeopleShown } from '../../src/domain/people/linesThatFit.js';
import { stabilityPrinted, stabilityShown } from '../../src/domain/display/stabilityWords.js';
import { whyLineOf } from '../../src/domain/seat/whyThisGovernment.js';
import { lawCollapsedOf } from '../../src/domain/facts/lawBand.js';
import { pickKeyOf } from '../../src/domain/display/pickKey.js';
import { tierNounFor } from '../../src/domain/display/stateProse/weaveBlock.js';
import { rootsOf } from '../../src/domain/voices/roots.js';
import { atomHolds } from '../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { governanceAccountRead } from '../../src/components/new/powerDeskRead.js';
import { seatCandidatesOf } from '../../src/domain/dossier/seatHolder.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';

export { lawPayloads, SIZES };
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const strings = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, out); return out; };
const has = (texts, re) => list(texts).find((t) => re.test(String(t)));

const BUTTON = Object.freeze({ tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null,
  nearbyResourcesDepleted: [], nearbyResourcesState: {}, customInstitutions: [], customResources: [], customTradeRoutes: [] });
/** One birth as the button sends it with the crises its maker chose, none, one or several. @param {string} settType @param {string} seed @param {string[]} crises @returns {any} */
export const bornUnder = (settType, seed, crises) => (crises.length < 2 ? birthOf(settType, seed, crises[0] ?? null)
  : JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType, ...BUTTON, selectedStresses: crises, selectedStressesRandom: false }), null, { seed, customContent: {} }))));
/** The settlement after a crisis is laid on it or taken from it, through the one door. @param {any} s @param {'add-crisis' | 'remove-crisis'} kind @param {string} type @returns {any} */
export function changed(s, kind, type) {
  const r = applyTownChange({ id: 'save-1', settlement: s }, { kind, type });
  if (!r.ok) throw new Error(`${kind} ${type}: ${r.code}`);
  return JSON.parse(JSON.stringify(r.town.settlement));
}

/** @param {any} s @param {{ was?: any, gone?: string, laid?: string }} [change] @returns {any} what its pages say */
export function pageUnder(s, change = {}) {
  const p = pageOf(s), facts = factsOf(s), desk = { seed: String(pickKeyOf(s, s._seed ?? s.id ?? '')), audience: /** @type {const} */ ('dm'), tierNoun: tierNounFor(s.tier) }; // as the pages hand it to each desk
  const stakes = p.crisis.flatMap((c) => stakeRowsOf(c.stakes).map((r) => ({ type: c.type, names: r.names, stake: r.stake, said: `${r.names.join(', ')} ${CRISIS_PAGE_COPY.stake[r.stake]}: ${r.reason}` })));
  const cast = p.crisis.flatMap((c) => (c.cast || []).map((r) => ({ type: c.type, ...r })));
  return { ...p, ...change, stakes, cast, notes: p.crisis.map((c) => c.ifNothingIsDone), all: collectPlotHooks(s).map((h) => String(h.text)),
    defence: strings([defenseMilitaryStatusProse(s, desk), defenseForcesProse(s, desk), defenseStateProse(s, desk)]).concat(p.guard, p.order),
    people: (s.npcs || []).map((n) => ({ n, ...cardRowShown(n, s) })), days: Object.values(p.life).map((x) => String(x?.text ?? '')), headline: String(p.history.historicalCharacter || ''),
    account: String(governanceAccountRead(s)?.text || ''), why: String(whyLineOf(s) || ''), rumours: strings(townRumorWordsOf(s)), ties: withPeopleShown(s).relationships || [], rule: strings(powerStateProse(s, { contenders: coupContenders(s), riskLabel: coupRiskLabel(coupContenders(s)) }, desk)), danger: strings(defenseThreatProse(s, desk)), holds: (atom) => atomHolds(atom, facts) === true, seatHolder: seatCandidatesOf(s)?.[0] };
}

/** The lines of the crisis tables that stand only under a crisis: under which, by their words. */
const OWN_LINES = Object.entries(STRESS_INSTITUTION_EFFECTS).flatMap(([type, rows]) => rows.flatMap((r) => [r.secret].map((words) => ({ under: (r.needs || []).filter((x) => x.startsWith('crisis: ')).map((x) => x.slice(8)), type,
  re: new RegExp(`^${String(words).split(/\{[^}]*\}/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`, 'u') }))));
const powersOf = (n) => (n?.memberships || []).map((m) => m.power);
const npc = (p, name) => p.s.npcs.find((n) => n.name === name);

/** Classes that a lane still at work cures (docs/chair/2026-12-26/round-3/crises.md, "After the join"): counted, and held by that lane's own sweep. */
export const THEIRS = Object.freeze(['3', '12', '35', '37', '38', '40']);

/** @type {ReadonlyArray<readonly [name: string, asked: (p: any) => boolean, fault: (p: any) => unknown]>} */
export const FAULTS = Object.freeze([
  ['1: whom a crisis brought stays when it is taken away', (p) => p.gone === 'infiltrated', (p) => p.s.npcs.find((n) => /outsiders. agent/.test(`${n.role} ${n.title}`))?.name],
  ['2: a secret that only the crisis taken away can bear', (p) => !!p.gone, (p) => p.s.npcs.map((n) => n.secret?.what).filter(Boolean).find((w) => OWN_LINES.some((o) => o.under.includes(p.gone) && o.re.test(w)))],
  ['3: the seat is told as failing where the people hold to it again', (p) => !!p.gone && !p.s.powerStructure?.publicLegitimacy?.governanceFractured, (p) => p.people.map((x) => `${x.place || ''} ${x.limit || ''}`).find((t) => /now that the seat is failing|the council no longer does as it asks|nothing happens if they refuse/.test(t))],
  ['4: the seat is in dispute, where nobody disputes it', (p) => !!p.gone && !p.crises.has('succession_void'), (p) => has(p.cast.map((r) => r.reason), /with the seat itself in dispute/)],
  ['5: food will run short, where it has', (p) => p.crises.has('mass_migration') && (p.crises.has('famine') || p.crises.has('under_siege')), (p) => has(p.notes, /[Ff]ood will run short/)],
  ['6: work goes on as before, beside another crisis', (p) => p.crises.has('infiltrated') && p.crises.size > 1, (p) => has(p.defence, /goes about its work as before/)],
  ['7: a harm that nobody knows of is told as the cause of a poorer place', (p) => p.crises.has('infiltrated'), (p) => /infiltration/.test(prosperityInCrisisLine(p.s) || '') && prosperityInCrisisLine(p.s)],
  ['8: whoever holds the seat gains because the seat is weak', () => true, (p) => p.stakes.find((r) => r.names.some((x) => x.replace(/^[Tt]he /, '') === String(p.seat?.faction).replace(/^The /, '')) && /no longer follow the seat|right to rule is in doubt/.test(r.said) && /gain/.test(r.said))?.said],
  ['9: one power loses by it, and gains and loses by it at once', () => true, (p) => p.crisis.flatMap((c) => (c.cast || []).filter((r) => /which loses by the crisis|a power that loses by the crisis/.test(r.reason)).map((r) => {
    const mine = powersOf(npc(p, r.name)), rows = c.stakes.filter((k) => mine.includes(k.factionId)); return rows.some((k) => k.stake === 'loses') ? '' : `${r.name}: ${r.reason}`; })).find(Boolean)],
  ['10: the crisis turns on a house that another crisis has stopped', (p) => p.crises.has('under_siege'), (p) => p.s.institutions.filter((i) => /^Stopped/.test(rowMarkText(p.s, 'house', i) || '')).flatMap((i) => p.hooks.filter((h) => new RegExp(`turns? on the ${i.name.toLowerCase().replace(/[^a-z ].*/, '')}\\b`).test(h.toLowerCase())))[0]],
  ['11: carts and caravans on the road, where a siege has shut it', (p) => p.crises.has('under_siege') && p.crises.size > 1, (p) => has([...p.notes, ...p.crisis.map((c) => c.summary)], /carts stop coming|caravans go missing/)],
  ['12: a hook that needs the road or the calm which the crisis took', () => true, (p) => { const rows = Object.values(TROUBLE_HOOKS).flat(); return p.all.find((t) => { const row = rows.find((r) => r.text.replace(/[.]$/, '') === t.replace(/[\u2018\u2019]/g, "'").replace(/[.]$/, '')); return row && (row.excludes || []).some((x) => p.holds(x)); }); }],
  ['13: a rising that is only clerks on one page, and armed on the next', (p) => p.crises.has('insurgency'), (p) => /without a fight/.test(p.pressure) && /Armed rebels|are armed/.test(p.order) && p.pressure || /run by clerks|from its own officials|comes from inside|not called a revolt/.test(p.pressure) && /Armed rebels are active/.test(p.order) && p.order],
  ['14: a gate that nobody keeps, where a guard keeps it', () => true, (p) => /gate stands open and unmanned/.test(p.arrival) && p.holds('guardPresence') && p.arrival],
  ['15: a slave market that stands nowhere', (p) => p.crises.has('slave_revolt'), (p) => /slave market/.test(p.arrival) && !p.s.institutions.some((i) => /slave/i.test(i.name)) && p.arrival],
  ['16: argued openly and widely, and never before outsiders', () => true, (p) => has((p.history.currentTensions || []).map((t) => t.description), /openly and widely questioned/) && has(p.days, /not argued in front of outsiders|keep their doubts about the present rulers to themselves|not one to put to a local/)],
  ['17: a long and steady past in a young place, or under a rising', () => true, (p) => /long and steady/.test(p.headline) && ((p.history.age ?? 999) < 100 || p.crises.has('slave_revolt') || p.crises.has('insurgency')) && p.headline],
  ['18: the usual rounds, where the crisis has stopped or changed them', (p) => ['slave_revolt', 'recently_betrayed', 'insurgency'].some((c) => p.crises.has(c)), (p) => p.crises.has('recently_betrayed') && p.crises.size === 1 && /(?:standard patrol coverage|walks? the usual rounds|on a regular round|on the rounds most hours|patrols? properly)/.test(p.guard) && p.guard
    || has(p.defence, /regular patrols have stopped|old rounds are no longer walked|have changed their rounds|Patrols have changed their routes/) && has(p.defence, /walks? (?:the|its|their) usual rounds|patrols? on a regular round/)
    || has(p.defence, /regular patrols have stopped/) && has(p.defence, /people out keeping watch/)], // rounds that were changed are walked still, so a night watch stands beside them
  ['19: the ruler was placed here before the present leaders took power', (p) => p.crises.has('infiltrated'), (p) => (/^Is the infiltrator/.test(p.seatHolder?.secret?.what ?? npc(p, p.seatHolder?.name)?.secret?.what ?? '')) && p.seatHolder.name],
  ['20: the one who stirs it and the one it is aimed at want the same', () => true, (p) => p.crisis.flatMap((c) => { const by = (role) => (c.cast || []).filter((r) => r.role === role).map((r) => r.name); return (p.ties || []).filter((t) => /want the same thing for/.test(`${t.description} ${t.tension}`) && by('instigator').some((a) => `${t.description}`.includes(a)) && by('target').some((b) => `${t.description}`.includes(b))).map((t) => t.description); })[0]],
  ['21: all the young men are gone, and a third of them', (p) => p.crises.has('wartime'), (p) => /^(?!Many of ).*young men have left/.test(p.arrival) && has(p.crisis.map((c) => c.summary), /a third of the working-age/) && p.arrival],
  ['22: a harm that nobody knows of is felt by the people first', (p) => p.crises.has('infiltrated'), (p) => p.stakes.find((r) => r.type === 'infiltrated' && /feel the crisis first/.test(r.said))?.said],
  ['23: a reason without its subject', () => true, (p) => p.stakes.find((r) => /: (?:already carr|hold)/.test(r.said))?.said],
  ['24: "it is aimed at", of nothing named', () => true, (p) => has(p.hooks, /^In the [^,]+, it is aimed at/)],
  ['25: "it" of houses that are many', () => true, (p) => has(p.hooks, /turns? on the (?:[a-z\u2019']+ )?[a-z]*[^s\u2019']s(?:,|:).*if it gives way/)],
  ['26: the speaker of the newcomers was born here', (p) => p.crises.has('mass_migration'), (p) => { const roots = rootsOf(p.s); return p.s.npcs.filter((n) => (n.memberships || []).some((m) => /Newcomers/.test(m.power) && m.rank === 1)).map((n) => [n.name, roots.get?.(String(n.id)) ?? roots[n.id]]).find(([, r]) => r && /born-here|old-family|founding/.test(r.kind)); }],
  ['27: somebody holds the seat, and nobody does', () => true, (p) => /holds the seat because/.test(p.why) && /No one holds the seat/.test(p.account) && p.why],
  ['28: nobody comes or goes, where some still do', (p) => p.crises.has('plague_onset') && !p.crises.has('under_siege') && !p.holds('route: isolated'), (p) => has(p.defence, /Nobody comes into/)],
  ['29: people keep apart for the sickness, and go in company', (p) => p.crises.has('plague_onset'), (p) => has(p.days, /keep apart for fear|kept at a polite distance/) && has(p.days, /in company and never alone|at one another.s doors|on one another.s doorsteps/)],
  ['30: the clergy and the civic authority, where the clergy govern', () => true, (p) => /local clergy and the civic authority/.test(p.headline) && /Religio|Cler|Church|Temple/.test(String(p.seat?.faction)) && p.headline],
  ['31: what nobody leads is said to lead', () => true, (p) => has(p.hooks, /leads? the defence: .*no one named to lead it/)],
  ['32: every coin goes one way, and most of them another', (p) => p.crises.has('famine') && p.crises.has('wartime'), (p) => has(p.notes, /every coin goes on food/) && has(p.notes, /takes most of the money|a few grow rich/)],
  ['33: a shortage kept quiet where nothing is short', () => true, (p) => has(p.days, /talk openly about the shortage/) && /Secure|Surplus/i.test(String(p.s.economicState?.foodSecurity?.label)) && has(p.days, /talk openly about the shortage/)],
  ['34: a crisis by the name the machine gives it', () => true, (p) => has([stabilityPrinted(stabilityShown(p.s))], /monster pressure|_/)],
  ['35: the old government under a name it never bore', (p) => p.crises.has('occupied'), (p) => { const m = /left the old arrangements standing, so (?:the )?(.+?) still (?:meets|meet)/.exec(p.pressure); return m && !JSON.stringify(p.s.powerStructure).includes(m[1]) && m[0]; }],
  ['36: the one it is aimed at could go either way', () => true, (p) => p.crisis.flatMap((c) => { const by = (role) => (c.cast || []).filter((r) => r.role === role).map((r) => r.name); return by('waverer').filter((n) => by('target').includes(n) || p.crisis.some((d) => (d.cast || []).some((r) => r.role === 'face' && r.name === n))); })[0]],
  ['37: whoever lost the seat holds it still', (p) => !!p.laid, (p) => p.people.find((x) => /^Holds the seat/.test(x.place || '') && p.seatHolder && x.n.name !== p.seatHolder.name)?.n.name],
  ['38: nobody keeps order, beside the occupiers\' checkpoints', (p) => p.crises.has('occupied'), (p) => has(p.days, /how little there is here to keep order|Nobody stands guard here/)],
  ['39: a secret among cells, with whom the hall bargains openly', (p) => p.crises.has('occupied'), (p) => /bargaining with the Resistance/.test(p.account) && p.account],
  ['40: most households get by, and most go short', () => true, (p) => has(p.days, /Most households get by/) && Number(p.s.economicState?.foodSecurity?.deficitPct ?? 0) >= 50 && 'gets by'],
  ['41: the place settles its own wrongs, where occupiers keep order or nobody does', () => true, (p) => (p.crises.has('occupied') || lawCollapsedOf(p.s)) && has(p.defence.concat(p.danger), /settles things itself, quickly/)],
  ['42: a secret about the stores or the seat, of somebody who answers for neither', () => true, (p) => withPeopleShown(p.s).npcs.find((n) => /^Has been under-declaring the settlement|^Has agreed to hand over authority/.test(n.secret?.what || '') && !(n.memberships || []).length)?.secret.what],
  ['43: nobody has moved against an occupier whom a resistance fights', (p) => p.crises.has('occupied'), (p) => /works in secret against the occupation/.test(JSON.stringify(p.s.powerStructure.factionRelationships || [])) && has(p.rule, /has moved against/)],
  ['44: a rising beside an occupation keeps the old government going out of habit', (p) => p.crises.has('occupied') && p.crises.has('insurgency'), (p) => has(p.notes, /going out of habit/)],
  ['45: the store of food has the say, and neither side wants to talk', () => true, (p) => has([p.order, p.pressure], /now has the say|neither of them wants to/)],
  ['46: people may flee through a siege, or wait for a war that has come', (p) => ['under_siege', 'occupied', 'wartime'].some((c) => p.crises.has(c)), (p) => !p.crises.has('wartime') && has((p.history.currentTensions || []).map((t) => t.description), /fight, bargain or flee/) || p.crises.has('wartime') && has(p.days, /the warning of danger|warned of a danger|if the danger comes/)],
]);
