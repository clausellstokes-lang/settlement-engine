/**
 * round1CrisisFaults.js: THE FAULTS OF A CRISIS'S LINES, ONE A CLASS (R1 CRISIS, 2026-12-25), read off the pages as they print them. Each fault takes a
 * settlement's page and gives back the line that another line of the same settlement denies, or nothing. The sweeps in
 * tests/domain/coherence/round1Crisis*.test.js hold them empty over fresh births under every crisis.
 */
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import { composeCrisisPage, CRISIS_PAGE_COPY, stakeRowsOf } from '../../src/domain/crisis/crisisPage.js';
import { crisisHooksOf, crisisNoteFor } from '../../src/domain/crisis/crisisHooks.js';
import { crisisSummaryForSurface } from '../../src/domain/crisis/crisisSummaryVantage.js';
import { rowMarkText } from '../../src/domain/display/crisisStoppedRow.js';
import { defenseForcesProse, defenseMilitaryStatusProse } from '../../src/domain/display/stateProse/defenseStateProse.js';
import { deriveGuardAssessment, deriveSafetyLine } from '../../src/domain/display/defenseDisplay.js';
import { crimeKindsShown } from '../../src/domain/display/crimeKindsShown.js';
import { churchLineShown } from '../../src/domain/display/churchLinesElsewhere.js';
import { withHistoryShown } from '../../src/domain/display/historyShown.js';
import { composeTonightSheet } from '../../src/domain/summary/tonightSheet.js';
import { deriveDailyLife } from '../../src/domain/dailyLife.js';
import { thingsOnPages } from '../../src/domain/dossier/dossierSearchPages.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { collectPlotHooks } from '../../src/domain/dossier/plotHooks.js';
import { institutionBackers } from '../../src/domain/dossier/powerSupport.js';
import { governanceAccountRead } from '../../src/components/new/powerDeskRead.js';
import { curbLineOf } from '../../src/domain/seat/crisisCurb.js';
import { seatStateOf } from '../../src/domain/seat/seatState.js';
import { pricesSaidOf } from '../../src/domain/display/priceShown.js';
import { pickKeyOf } from '../../src/domain/display/pickKey.js';
import { atomHolds } from '../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { basePowerNameAtBirth, bornNameOf } from '../../src/data/basePowerNames.js';

export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
export const CRISES = Object.freeze(Object.keys(STRESS_TYPE_MAP));
/** What the forge button sends. */
const BUTTON = Object.freeze({ tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null,
  nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [], customResources: [], customTradeRoutes: [] });
export const lawPayloads = loadGenerationLawPayloads;
/** One birth as the button sends it, in a chosen crisis or none. @param {string} settType @param {string} seed @param {string | null} [crisis] @returns {any} */
export const birthOf = (settType, seed, crisis = null) => JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType, ...BUTTON, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} })));

const stringsOf = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) stringsOf(x, out); return out; };
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
/** @param {any} s a settlement's record @returns {any} what its pages say of the crisis */
export function pageOf(s) {
  const entries = list(s.stress).filter((e) => e?.type), crises = new Set(entries.map((e) => e.type)), facts = factsOf(s);
  const safety = String(deriveSafetyLine(s, { audience: 'owner' }) || '');
  const history = withHistoryShown(s).history || {}, powers = s.powerStructure?.factions || [];
  return { s, crises, entries, history, powers, safety, seat: powers.find((f) => f.isGoverning), state: seatStateOf(s), label: s.powerStructure?.publicLegitimacy?.label,
    is: (atom) => atomHolds(atom, facts) === true, isNot: (atom) => atomHolds(atom, facts) === false,
    crisis: composeCrisisPage(s), hooks: entries.flatMap((e) => crisisHooksOf(s, e).map((h) => h.text)),
    readers: [toPublicSafe(s), toPublicSafe(s, { full: true })].flatMap((copy) => [{ playerView: true }, { publicDossier: true }].flatMap((viewer) => thingsOnPages(copy, viewer).filter((t) => t.type === 'crisis').flatMap((t) => t.text))),
    crimes: crimeKindsShown(s, '').map((k) => k.said), order: safety, guard: String(deriveGuardAssessment(s, { audience: 'owner' }) || ''),
    pressure: composeTonightSheet(s, { audience: 'owner' }).pressure || '', arrival: String(churchLineShown(s.arrivalScene || '', s)), life: deriveDailyLife(s).slots };
}
const surfaces = (p) => p.entries.flatMap((e) => ['cover', 'overview', 'defence', 'tonight'].map((x) => crisisSummaryForSurface(e, p.s.name, x, undefined, pickKeyOf(p.s, p.s.name), p.s) || ''));
const powersOf = (p, id) => (p.s.npcs.find((n) => (n.id || n.name) === id)?.memberships || []).map((m) => m.power);
const ordered = (p) => p.entries.some((e) => /is requiring .+ to convert/.test(e.summary || ''));
const RISEN = ['New Faith Community', 'Reform Congregation'];
const small = (p) => ['thorp', 'hamlet'].includes(p.s.tier);
/** Does the guard's own paragraph name a force of the place that walks its rounds? */
const keepsRounds = (p) => /\b(?:garrison|watch|militia)\b/i.test(p.guard.replace(/^There is no watch\b/, ''));
const has = (texts, re) => list(texts).find((t) => re.test(String(t)));

/** @type {ReadonlyArray<readonly [name: string, crises: ReadonlyArray<string> | null, fault: (p: any) => unknown]>} */
export const FAULTS = Object.freeze([
  ['1: a company whose hire is stopped does the job it was paid for', ['occupied', 'under_siege'], (p) => {
    const rows = stringsOf(Object.values(p.s.availableServices || {}).flat().map((r) => ((r.name === 'Mercenary hire' ? /mercenary|free company/i.test(r.institution) : /^(?:Monster bounties|Quest coordination)$/.test(r.name)) && /^Stopped/.test(rowMarkText(p.s, 'service', r) || '') ? r.name : '')));
    const said = stringsOf(defenseForcesProse(p.s, {})), tonight = composeTonightSheet(p.s).facts.find((f) => f.id === 'defence')?.text || '';
    if (rows.includes('Mercenary hire')) return has(said, /doing the job they were paid for|are hired\. They know|pays for some of its soldiers|hires out its swords|fighters answer to their captain/) || has(p.guard, /Hired swords back|company is paid to keep|company provides enforcement|mercenary company (?:catches|keeps|exists|is thinly|is well organized)|get past the mercenary company|Some of the mercenary company|mercenary companies(?: beside the [^.:]+)?: they protect/)
      || has(p.order, /The mercenary company (?:protects those|behaves like)/) || has(tonight, /Mercenary/);
    return has(rows, /Monster|Quest/) && has(p.guard, /charter hall (?:sends people|takes bounty work|catches)/) || has(rows, /Monster|Quest/) && has(said, /uses it more than it admits|the hall is busy|they are busy|come down again as they are taken|takes? (?:up only|their contracts)|visitor walking into/);
  }],
  ['2: the locals are not trusted to help, where the local force serves on', ['occupied'], (p) => keepsRounds(p) && has(surfaces(p), /locals are not trusted to help/) || !keepsRounds(p) && has(surfaces(p), /the local force does it under their eye/) || p.is('garrison') && has(stringsOf(defenseMilitaryStatusProse(p.s, {})), /arms in the town are theirs/)],
  ['3: new rules of the faith that nobody ordered', ['religious_conversion'], (p) => !ordered(p) && has([...p.crimes, p.order, p.pressure], /new rules|Banned or disputed|False declarations|Those in charge pay for word|conversion order|backed the winning faith|theology of the conversion/)],
  ['3: papers and fines where nobody keeps a door or an office', ['mass_migration', 'plague_onset', 'slave_revolt', 'wartime'], (p) => p.isNot('guardPresence') && p.isNot('gate') && has(p.crimes, /forged papers/)
    || p.isNot('guardPresence') && p.isNot('court') && has(p.crimes, /anyone caught is fined/) || p.isNot('tier: \u2265 town') && p.isNot('court') && has(p.crimes, /Inspectors are/)],
  ['4: the ruler is obeyed, where the page says that it is not', null, (p) => {
    const unheeded = p.state.defied || p.label === 'Legitimacy Crisis' || ['politically_fractured', 'insurgency', 'succession_void', 'slave_revolt'].some((c) => p.crises.has(c));
    const said = p.life.commoner_resentments?.text || '';
    return unheeded && has(said, /^People do as |steward is obeyed/) || ['Tolerated', 'Approved', 'Endorsed'].includes(p.label) && has(said, /expect little of|speaks? for them|think well of|no longer listens|own first|got wrong lately|seldom listens|little trust here/)
      || unheeded && has(p.pressure, /controls? the rationing/) && p.pressure.includes(`the ${p.seat?.faction} control`) && p.pressure;
  }],
  ['5: an heir to a seat that nobody inherits', ['succession_void'], (p) => !['', 'crown'].includes(String(p.s.powerStructure?.seat?.way ?? '')) && has([...p.crisis.map((c) => c.summary), ...p.readers, ...surfaces(p), p.pressure, curbLineOf(p.s)], /\bheir\b|dead leader|old leader dead|last strong leader/)],
  ['5: the claimants\' power is left out of the sides', ['succession_void'], (p) => {
    const claims = p.entries.flatMap((e) => e.cast?.roles || []).filter((r) => /^presses a (?:rival )?claim/.test(r.reason)).map((r) => powersOf(p, r.id)[0]).filter(Boolean);
    const t = (p.history.currentTensions || []).find((x) => x.type === 'succession_crisis');
    return t && claims.length > 0 && (t.factions.includes('Popular candidate') || !claims.some((c) => t.factions.includes(c))) && t.factions.join(' | ');
  }],
  ['6: a loser that the house does not back, or "most" where several lose', null, (p) => p.entries.flatMap((e) => crisisHooksOf(p.s, e).filter((h) => h.bound === 'lever' && h.link).map((h) => {
    const losers = e.cast.stakes.filter((k) => k.stake === 'loses'), lever = e.cast.levers.find((l) => l.holderName) || e.cast.levers[0];
    return !(institutionBackers(p.s).get(lever.institution) || []).includes(h.link.id) || (losers.length > 1 && /\bloses? most\b/.test(h.text)) ? h.text : '';
  })).find(Boolean)],
  ['7: the one who stirs it loses by it, or could go either way', ['religious_conversion', 'slave_revolt', 'insurgency', 'succession_void', 'politically_fractured', 'recently_betrayed'], (p) => p.entries.flatMap((e) => (e.cast?.roles || []).filter((r) => r.role === 'instigator' && !/famine/.test(r.reason)).map((r) => {
    const mine = r.kind === 'npc' ? powersOf(p, r.id) : [r.name], stakes = e.cast.stakes.filter((k) => mine.includes(k.factionId));
    const plain = stakes.some((k) => k.stake === 'gains' || (k.stake === 'split' && k.reason !== 'gains and loses by it at once' && k.reason !== 'it could side with either camp'));
    return !plain || /could go either way/.test(r.reason) ? `${r.name}: ${r.reason}` : '';
  })).find(Boolean)],
  ['8: a power with one plain interest is split', null, (p) => p.crisis.flatMap((c) => stakeRowsOf(c.stakes)).filter((r) => /^(?:is|are) split$/.test(CRISIS_PAGE_COPY.stake[r.stake]) && !/gains? and loses? by it at once|some of|both sides press/.test(r.reason)).map((r) => `${r.names.join(', ')}: ${r.reason}`)[0]],
  ['9: nobody over them all, with a first of their own', ['occupied'], (p) => p.powers.find((f) => /nobody over them all/.test(String(churchLineShown(f.desc || '', p.s))))?.desc],
  ['10: one faith is winning, where neither leads', ['religious_conversion'], (p) => {
    const risen = p.powers.find((f) => RISEN.includes(String(bornNameOf(f.faction)))), old = p.powers.find((f) => !f.of && basePowerNameAtBirth(f.faction) === 'Religion');
    const even = risen && old && Math.max(risen.power, old.power) < Math.min(risen.power, old.power) * 1.5;
    return even && has([p.arrival, p.history.founding?.stressNote], /only one has a queue|another set in its place|and put another up|now out of favour|no longer says|lost its place here/);
  }],
  ['11: the camps of a state in a hamlet', null, (p) => small(p) && has((p.history.currentTensions || []).flatMap((t) => t.factions || []), /^(?:Security hardliners|Civil libertarians|Popular candidate|Traditionalists|Progressives|Pragmatic middle|Reformers|Complicit beneficiaries|Regulation advocates|Vigilantes|Prepare for war|Seek diplomacy|Flee\/hide|Pro-magic|Anti-magic|Hoarders|Price regulators)$/)],
  ['12: the food is shared out by two powers that do not have it', ['famine'], (p) => {
    const holder = p.powers.find((f) => bornNameOf(f.faction) === 'Grain Holders')?.faction;
    const c = (p.s.conflicts || []).find((x) => x.issue === 'The grain that is left' && !x.parties.includes(holder));
    return holder && c && collectPlotHooks(p.s).find((h) => h.role === c.issue && /to split|An inventory of|been moving what|posted guards|an old deed/.test(String(h.text)) && !String(h.text).toLowerCase().includes(holder.toLowerCase()))?.text;
  }],
  ['13: a wish for the say that they have', ['mass_migration', 'insurgency'], (p) => { const curb = curbLineOf(p.s); return curb && p.s.npcs.find((n) => /^(?:Be given a say in what happens to the newcomers|Win a say for people who)/.test(n.goal?.short || '') && curb.includes(String((n.memberships || []).find((m) => m.rank === 1)?.power)))?.goal.short; }],
  ['14: a past that made people firmer for a ruler they only tolerate', null, (p) => ['Tolerated', 'Contested', 'Legitimacy Crisis'].includes(p.label) && has(governanceAccountRead(p.s)?.text || '', /hold the more firmly|slower to turn on|readier to stand by|count that in favour|loath to see|some of the credit|too counts for/)],
  ['15: the place\'s own trouble told as one from elsewhere', ['religious_conversion', 'politically_fractured', 'indebted', 'monster_pressure'], (p) => has(p.life.recent_changes?.text || '', /Religious trouble elsewhere|about faith that began elsewhere|the faith elsewhere|place that governs this one|powers above the place|patron place|owes dues here|dependent place|from a client|Fighting elsewhere/)],
  ['16: a siege\'s note that names a gate or a water the place has not', ['under_siege'], (p) => p.entries.map((e) => crisisNoteFor(p.s, e)).find((note) => (/gate/.test(note) && p.isNot('gate')) || (/and water has|by sea/.test(note) && p.isNot('navigable')))],
  ['17: the healer nobody can reach, by the name of one who is there', ['plague_onset'], (p) => p.crisis.map((c) => c.hook).find((h) => /gone quiet/.test(h) && p.s.npcs.some((n) => h.includes(n.name)))],
  ['18: a person named by a power that does not lose, for a loss', null, (p) => p.entries.flatMap((e) => {
    const row = (e.cast?.roles || []).find((r) => r.role === 'brunt' && r.kind === 'npc'), hook = row && crisisHooksOf(p.s, e).find((h) => h.bound === 'cast' && h.link?.id === row.id && /takes the worst/.test(h.text));
    if (!hook) return [];
    const loses = e.cast.stakes.filter((k) => k.stake === 'loses' || k.reason === 'gains and loses by it at once').map((k) => k.factionId);
    const named = powersOf(p, row.id).find((q) => new RegExp(` of (?:the )?${q} takes`).test(hook.text));
    return named && !loses.includes(named) ? [hook.text] : [];
  })[0]],
  ['19: leave to build is dearer for a crisis that has less built', ['politically_fractured', 'succession_void', 'insurgency', 'famine', 'indebted'], (p) => { const said = p.s.tier === 'city' || p.s.tier === 'metropolis' ? pricesSaidOf(p.s)?.({ name: 'Building permits', institution: 'City hall', derived: true }) : null; return said && /raise demand|raises demand/.test(said.line) && !/The occupation raises demand/.test(said.line) && said.line; }], // an occupation has no less built, and laid on one of these it raises the demand itself
]);
