/** @vitest-environment jsdom */
/**
 * round2ForceLines.test.jsx: THE RARER POINTS OF ROUND 2, force (docs/chair/2026-12-25/round-2/force.md): every crisis named on the Defence
 * page and in its print (5), one hall or many in a whole sentence (11), the word at the head of a dossier (12), and what a settlement saved
 * before prints (3, 7, 8). The two sweeps stand in tests/domain/coherence/round2Force*.test.js.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { threatDisplay } from '../../src/components/map/settlementThreat.js';
import { THREAT_WORD } from '../../src/components/generate/choiceWords.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { deriveDefenseReadiness, deriveGuardAssessment, deriveSafetyLine, deriveSupportingCapabilities } from '../../src/domain/display/defenseDisplay.js';
import { npcGoalShownOf, npcOnImportsOf } from '../../src/domain/display/npcInteriorityRead.js';
import { defenceAsManned, tooFewHands } from '../../src/domain/facts/worksManned.js';
import { orderForceOf } from '../../src/domain/facts/orderForce.js';
import { crisesNamed, leadingCrisisOf } from '../../src/domain/display/crisesShown.js';
import { born, changed } from '../helpers/round2Force.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { DefenseSecurity } from '../../src/pdf/sections/DefenseSecurity.jsx';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { IdentityDailyLife } from '../../src/pdf/sections/IdentityDailyLife.jsx';
import { anchorFactsOf } from '../../src/components/new/tabs/dailyLifeView.js';
import { listingTags } from '../../src/components/gallery/listingWords.js';
import { seatStateOf } from '../../src/domain/seat/seatState.js';
import { ready } from '../../src/domain/editKit/ready/safety.js';
import { CRISIS_SUMMARY_POOLS, crisisSummaryForSurface, FORCE_TWINS, OCCUPIED_SIEGE_TWINS } from '../../src/domain/crisis/crisisSummaryVantage.js';
import { institutionDisplayNameShownIn } from '../../src/domain/display/institutionDisplayNameShown.js';
import { defworkFill } from '../../src/domain/display/stateProse/defenseStateProse.js';
import { standingDefenseForces } from '../../src/domain/institutions/defenseInstitutionBuckets.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { fundingReasonAsPrinted } from '../../src/domain/display/guardLineUnderTheLaw.js';
import { crisisHooksOf, defenderWaits } from '../../src/domain/crisis/crisisHooks.js';
import { effectiveCastOf } from '../../src/domain/crisis/crisisCast.js';
import { composeCrisisPage } from '../../src/domain/crisis/crisisPage.js';
import { composeTonightSheet } from '../../src/domain/summary/tonightSheet.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { churchLineShown } from '../../src/domain/display/churchLinesElsewhere.js';
import { firstRankMembershipOf, powerOrderOf } from '../../src/domain/people/membership.js';

afterEach(cleanup);
/** @type {any} */ let hungry;
beforeAll(async () => { await loadGenerationLawPayloads(); hungry = changed(born('x-famine-town-0'), 'siege'); }, 60_000);

/** A place of a few houses, with the safety lines a save holds. @param {string[]} houses @param {Record<string, string>} lines @param {Record<string, unknown>} [more] @returns {any} */
const place = (houses, lines, more = {}) => ({ tier: 'city', population: 9000, name: 'Here', institutions: houses.map((name) => ({ name, status: 'active' })), economicState: { safetyProfile: { safetyLabel: 'Moderate', ...lines } }, ...more });
/** Every text of a print's element tree, each function component called. @param {any} node @param {string[]} [out] @returns {string[]} */
function leavesOf(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) leavesOf(n, out); return out; }
  const t = node.type;
  if (typeof t === 'function') return leavesOf(t.prototype?.isReactComponent ? new t(node.props).render() : t(node.props), out);
  if (t && typeof t === 'object' && typeof t.type === 'function') return leavesOf(t.type(node.props), out);
  return leavesOf(node.props?.children, out);
}
/** The page of the settlement's own maker. */
const OWNER = Object.freeze({ audience: /** @type {const} */ ('owner') });
const HALL = "The adventurers' charter hall sends people out against threats. It deals with monsters and serious trouble, but seldom with ordinary crime. Offenders the adventurers' charter hall catches go before the court; there is nowhere to hold them after.";

describe('5: every crisis that stands is named, and the heaviest leads', () => {
  test('the Defence page names the siege beside the famine that stood first', () => {
    expect([hungry.stress].flat().map((x) => x.type)).toEqual(['famine', 'under_siege']);
    const text = render(<DefenseTab settlement={hungry} />).container.textContent || '';
    expect(text).toContain('Active crises');
    expect(text).toMatch(/Famine, under siege/);
  });
  test('by rank and not by the list, and one crisis is said as before', () => {
    expect(leadingCrisisOf([{ type: 'famine' }, { type: 'under_siege' }]).type).toBe('under_siege');
    expect(leadingCrisisOf({ type: 'famine' }).type).toBe('famine');
    expect(leadingCrisisOf([])).toBeNull();
    expect(crisesNamed([{ type: 'famine' }])).toEqual({ word: 'Active crisis', names: 'Famine' });
    const own = { type: 'own_bells', label: 'The bells went silent', isCustom: true };
    expect(crisesNamed([{ type: 'under_siege' }, own])).toEqual({ word: 'Active crises', names: 'The bells went silent, under siege' });
  });
  test('the page, the book and the journal print one list, and a maker\'s name keeps its letters', () => {
    const s = { ...hungry, stress: [...hungry.stress, { type: 'own_fair', label: 'Lost Bell of Saint Orla', summary: 'The bell is gone.', isCustom: true }] };
    const said = 'Famine, Lost Bell of Saint Orla, under siege';
    expect(crisesNamed(s.stress).names).toBe(said);
    expect(render(<DefenseTab settlement={s} />).container.textContent).toContain(said);
    const vm = buildViewModel({ settlement: s, phase: 'canon' });
    expect(buildJournalPages(vm).map((/** @type {any} */ p) => p.markdown).join('\n')).toContain(said);
    expect(leavesOf(<DefenseSecurity settlement={s} vm={vm} stateProse={null} narrativeMode={false} />).join('')).toContain(said);
    expect(anchorFactsOf({ stressTypes: [] }, 'Secure', s.stress)).toContainEqual({ label: 'Active crises', value: said }); // Daily life, on the page and in the book
    expect(leavesOf(<IdentityDailyLife settlement={s} vm={vm} stateProse={null} narrativeMode={false} />).join('')).toContain(`Active crises: ${said}`);
  });
});

describe('11: a hall or several, the sentence whole', () => {
  test('several guilds are many from the first word to the last', () => {
    expect(deriveGuardAssessment(place(["Multiple adventurers' guilds"], { guardEffectivenessDesc: HALL }), OWNER)).toMatch(
      /^The adventurers' guilds send people out against threats\. They deal with monsters and serious trouble, but seldom with ordinary crime\. Offenders the adventurers' guilds catch go before the court;/);
  });
  test('one hall is one', () => {
    expect(deriveGuardAssessment(place(["Adventurers' charter hall"], { guardEffectivenessDesc: HALL }), OWNER)).toBe(HALL);
  });
});

describe('the third reading: what stands beside the printed page', () => {
  test('the Gallery card says nothing of a strong armed force, and keeps every other word', () => {
    expect(listingTags({ stability: 'Ordered (strong military presence)' })).toEqual([]);
    expect(listingTags({ stability: 'Ordered (strong military presence); monsters on the roads' })).toEqual([]);
    expect(listingTags({ stability: 'Tense (external threat)' })).toEqual(['Tense (external threat)']);
  });
  test('the seat is read by the word on order that the page prints', () => {
    const dp = { scores: { military: 90, monster: 80 }, readiness: { score: 80, label: 'Fortress' } };
    const at = (/** @type {number} */ population) => place(['City walls and gates', 'Garrison'], {}, { population, defenseProfile: dp, powerStructure: { stability: 'Ordered (strong military presence)', factions: [] } });
    expect([seatStateOf(at(9000)).stable, seatStateOf(at(380)).stable]).toEqual([false, true]);
  });
  test('what is offered for the guard and for public order is what the page prints: by the water, the road and the boats', () => {
    const port = born('b-city-3');
    const by = { ...port, config: { ...port.config, tradeRouteAccess: 'port' } };
    const offered = ['part:defense.guard', 'part:defense.order'].flatMap((address) => ready(/** @type {any} */ ({ settlement: by, houses: liveInstitutions(by), address, id: null, field: ['words'] })).map((x) => x.words));
    expect(offered.length).toBeGreaterThan(5);
    expect(offered.some((line) => /by water|by road/.test(line))).toBe(true);
    expect(offered.filter((line) => /Everyone comes and goes by the gates|Everyone comes in by the gates/.test(line))).toEqual([]);
  });
  test('under an occupation neither the page nor the book says that armed citizens are the only defence', () => {
    const bare = place([], {}, { name: 'Here', defenseProfile: { scores: {}, institutions: {}, readiness: { score: 10, label: 'Undefended' } } });
    const held = { ...bare, stress: [{ type: 'occupied', label: 'Under Occupation' }] };
    const said = (/** @type {any} */ s) => [render(<DefenseTab settlement={s} />).container.textContent, leavesOf(<DefenseSecurity settlement={s} vm={buildViewModel({ settlement: s, phase: 'canon' })} stateProse={null} narrativeMode={false} />).join('')]
      .map((text) => /Armed citizens are the only defence|no organized force/i.test(String(text)));
    expect([said(bare), said(held)]).toEqual([[true, true], [false, false]]);
  });
  test('a siege beside an occupation: the box is told by the occupation, on the page and in the book, and its head and its list stay', () => {
    const both = changed(born('x-occupied-town-0'), 'siege');
    const box = buildViewModel({ settlement: both, phase: 'canon' }).defense.militaryStress;
    expect(box.type).toBe('under_siege');
    const pool = (/** @type {'occupied' | 'under_siege'} */ kind) => /** @type {any} */ (CRISIS_SUMMARY_POOLS)[kind].defence;
    const said = (/** @type {string} */ line) => line.replace(/\{name\}/g, both.name);
    const told = [...Object.values(pool('occupied')), FORCE_TWINS.occupied.defence.official].map((x) => said(String(x)));
    expect(told).toContain(box.summary);
    const page = render(<DefenseTab settlement={both} publicDossier={false} playerView={false} />).container.textContent || '';
    expect(page).toContain(box.summary);
    expect(page).toMatch(/Active crises\s*Under occupation, under siege/);
    expect(page).toMatch(/walks? only the rounds the occupiers allow/);
    for (const line of Object.values(pool('under_siege'))) expect(page).not.toContain(said(String(line)));
  });
  test('the cover, the Overview and tonight name no lookout and no leader of an occupied place under siege', () => {
    const stress = [{ type: 'under_siege' }, { type: 'occupied' }];
    for (const [surface, rows] of Object.entries(OCCUPIED_SIEGE_TWINS)) for (const vantage of Object.keys(rows)) {
      const lines = Array.from({ length: 24 }, (_, i) => crisisSummaryForSurface(stress[0], 'Here', /** @type {any} */ (surface), undefined, `k${i}`, { name: 'Here', stress }));
      expect(lines.join('\n')).toContain(String(rows[vantage].holding).replace('{name}', 'Here'));
      expect(lines.filter((l) => /lookout|leaders/.test(String(l)))).toEqual([]);
    }
  });
  test('the ships and the pay are nobody\'s of an occupied place', () => {
    const s = born('b-town-24');
    const port = (/** @type {any[]} */ stress) => ({ ...s, stress, config: { ...s.config, tradeRouteAccess: 'port' }, economicState: { ...s.economicState, compound: { ...s.economicState.compound, inst: { ...s.economicState.compound.inst, hasNavy: true, hasPort: true } } },
      institutions: [...s.institutions, { name: 'Navy', status: 'active' }, { name: 'Docks/port facilities', status: 'active' }, { name: 'Garrison', status: 'active' }] });
    const note = (/** @type {any} */ at) => deriveSupportingCapabilities(at).find((c) => c.label === 'Naval Defence')?.note;
    expect(note(port([]))).toMatch(/^The place's own ships hold the sea approaches/);
    expect(note(port([{ type: 'occupied' }]))).toBe('There are warships in the port.');
    const money = (/** @type {any[]} */ stress) => deriveDefenseReadiness(port(stress)).find((r) => r.label === 'Economic Survival')?.assess;
    expect(money([{ type: 'occupied' }])).not.toMatch(/defenders|garrison/);
  });
  test('the wall is called what the page calls it, and the stored name still says whether it is one', () => {
    const steppe = place(['Citadel'], {}, { config: { culture: 'greek' } });
    const shown = institutionDisplayNameShownIn('Citadel', steppe).toLowerCase();
    expect(shown).not.toBe('citadel');
    expect(defworkFill(standingDefenseForces(steppe), steppe)).toBe(shown);
    expect(defworkFill(standingDefenseForces(steppe))).toBe('citadel');
  });
  test('a free company alone is a force, on the page, in the book and among the weaknesses', () => {
    const s = changed(born('b-town-901'), 'nohall+nowatch+walls+gates');
    const held = { ...s, institutions: [...s.institutions.filter((/** @type {any} */ i) => !/free company|mercenar/i.test(i.name)), { name: 'Free company hall', category: 'Defense', status: 'active', desc: '' }] };
    const said = (/** @type {any} */ at) => [render(<DefenseTab settlement={at} />).container.textContent, leavesOf(<DefenseSecurity settlement={at} vm={buildViewModel({ settlement: at, phase: 'canon' })} stateProse={null} narrativeMode={false} />).join(' ')]
      .map((text) => /no organized force|Armed citizens are the only defence|no one trained to hold|nobody (?:is )?organized|admit that nobody does/i.test(String(text)));
    expect([said({ ...held, institutions: held.institutions.slice(0, -1) }), said(held)]).toEqual([[true, true], [false, false]]);
    const none = 'Embattled region with no military force. The defences have no garrison, militia or mercenaries to hold them.';
    expect([fundingReasonAsPrinted(none, held), fundingReasonAsPrinted(none, place(['Town walls'], {}))]).toEqual(['Embattled region. Fortification stands, but the pressure on it never lets up.', none]);
  });
  test('a siege turns on the watch, and beside an occupation on nobody who holds the works', () => {
    const watched = changed(changed(born('b-village-901'), 'nowatch+watch'), 'siege');
    const both = changed(watched, 'occ');
    const hooks = (/** @type {any} */ s) => crisisHooksOf(s, [s.stress].flat().find((/** @type {any} */ e) => e.type === 'under_siege')).map((h) => h.text).join(' ');
    expect(hooks(watched)).toMatch(/siege turns on the/);
    expect(hooks(both)).not.toMatch(/siege turns on the/);
  });
  test('the occupiers\u2019 own head leads the defence, and only the place\u2019s own people wait for leave', () => {
    let own = 0; let theirs = 0;
    for (const s of [0, 1, 2, 3, 4, 5].flatMap((i) => ['village', 'town', 'city'].map((z) => born(`x-under_siege+occupied-${z}-${i}`)))) {
      const siege = [s.stress].flat().find((/** @type {any} */ e) => e.type === 'under_siege');
      const row = effectiveCastOf(s, siege).cast?.roles.find((r) => r.role === 'defender');
      if (row?.kind !== 'npc') continue;
      const waits = defenderWaits(row, s);
      const first = firstRankMembershipOf(s.npcs.find((/** @type {any} */ n) => n.id === row.id), powerOrderOf(s))?.power;
      expect(waits).toBe(first !== 'The Occupiers');
      if (waits) own += 1; else theirs += 1;
      const page = composeCrisisPage(s).find((/** @type {any} */ x) => x.type === 'under_siege')?.cast.find((/** @type {any} */ r) => r.role === 'defender');
      expect(page?.roleLabel).toBe(waits ? 'would defend' : 'defends');
      const texts = [...crisisHooksOf(s, siege).map((h) => h.text), JSON.stringify(composeTonightSheet(printRecordOf(s, { audience: 'owner' }), { audience: 'owner' }))].join(' ');
      if (!waits) expect(texts).not.toMatch(/would lead the defence|Would lead the defence/);
    }
    expect(theirs).toBeGreaterThan(0);
    expect(own + theirs).toBeGreaterThan(3);
  }, 60_000);
  test('the book tells a traitor\u2019s stake as the card does, and the Power page sends no hands to a defence that is the occupiers\u2019', () => {
    const s = born('x-under_siege+occupied-town-1');
    const stake = 'It is treason, and the defenders would kill them on the spot if they knew.';
    const told = { ...s, npcs: s.npcs.map((/** @type {any} */ n, /** @type {number} */ i) => (i ? n : { ...n, secret: { what: 'Sends word to the besiegers.', stakes: stake } })) };
    const book = JSON.stringify(buildViewModel({ settlement: told, phase: 'canon' }).npcs);
    expect([book.includes('defenders would kill them'), book.includes('they would be killed on the spot if it were known')]).toEqual([false, true]);
    const line = 'The settlement is under siege. Its stores and every able pair of hands now go to the defence, and nothing else is discussed.';
    expect(churchLineShown(line, s)).toBe('The settlement is under siege. What is left in its stores is counted every day, and people talk of little else.');
    expect(churchLineShown(line, born('x-under_siege-town-1'))).toBe(line);
  });
  test('a government named for its watch keeps its name in a sentence, at the forge and in an older record', () => {
    const line = 'An occupying officer arrested a local elder for "seditious speech". The Watch Command filed a formal protest. The protest was returned unread.';
    expect(born('x-occupied-town-12').powerStructure.recentConflict).toContain('The Garrison Command filed a formal protest.');
    expect(churchLineShown(line.replace('Watch Command', 'barracks guard Command'), { ...place(['Barracks'], {}), stress: [{ type: 'occupied' }] })).toBe(line.replace('Watch', 'Garrison'));
    for (const was of ['neighbours', 'watch', 'guard', 'militia']) expect(churchLineShown(line.replace('Watch Command', `${was} Command`), { ...place(['Village watch'], {}), stress: [{ type: 'occupied' }] })).toBe(line);
  });
  test('nobody of a watch tells a rumour where the place keeps none', () => {
    const heard = (/** @type {any} */ s) => townRumorWordsOf(s).map((r) => r.heard).filter((x) => /watch sergeant|sentry|recruit|gatekeeper|guard off duty/.test(x));
    const towns = [0, 1, 2, 3].map((i) => changed(born(`b-city-${i}`), 'nowatch'));
    expect(towns.every((s) => !orderForceOf(s).kept)).toBe(true);
    expect(towns.flatMap(heard)).toEqual([]);
  });
  test('no line is offered of a guard that is not there', () => {
    const bare = changed(born('b-town-1'), 'nohall+nowatch+walls');
    const offered = ['part:defense.guard', 'part:defense.order'].flatMap((address) => ready(/** @type {any} */ ({ settlement: bare, houses: liveInstitutions(bare), address, id: null, field: ['words'] })).map((x) => x.words));
    expect(offered.length).toBeGreaterThan(5);
    expect(offered.filter((line) => /local guard|where the guard sees them|The guard keeps the gates/.test(line))).toEqual([]);
  });
});

test('12: the word at the head of a dossier says that it is the country round about, as Create says it', () => {
  expect(threatDisplay('plagued').label).toBe('Embattled region');
  expect(threatDisplay('plagued').label).toBe(THREAT_WORD.plagued);
});

describe('a settlement saved before prints the words as they stand now, and its record is not written', () => {
  test('3 and 7: no ring and no fighting hall where neither stands', () => {
    const s = place(['Hireling hall'], { guardEffectivenessDesc: HALL, safetyLabel: 'Dangerous',
      safetyDesc: 'Violence and theft are routine. There is no law enforcement to speak of. Residents protect themselves through community networks or tribute paid to whoever controls their street.' });
    const was = JSON.stringify(s);
    expect(deriveGuardAssessment(s, OWNER)).toMatch(/^There is no watch/);
    expect(deriveGuardAssessment(s, OWNER)).not.toMatch(/charter hall/); // anchored: the stored line names it twice
    expect(deriveSafetyLine(s, OWNER)).toBe('Violence and theft are routine. There is no law enforcement to speak of. Residents protect themselves through community networks.');
    expect(JSON.stringify(s)).toBe(was);
  });
  test('8: a commander is short of pay only where somebody is paid, whichever way the force has changed', () => {
    const card = { id: 'a', name: 'A', category: 'military', structuralPosition: 'Leads a squad that is short of pay, gear and hands.', activeConstraint: 'Cannot ask much of people whose pay has been cut.', goal: { short: 'Hide how short of pay and gear their squad has become before someone tests it.' }, settlementCondition: 'economic_stress' };
    const militia = place(['Citizen militia'], {}, { npcs: [card] });
    const shown = npcOnImportsOf(militia, card);
    expect([shown.structuralPosition, shown.activeConstraint, npcGoalShownOf(militia, card).goal.short]).toEqual(['Leads a squad that is short of gear and hands.', 'Cannot ask much of people who have their own work to do.',
      'Hide how short of gear and hands their squad has become before someone tests it.']);
    expect(orderForceOf(militia).payCut).toBe(false);
    const garrison = place(['Garrison'], {}, { npcs: [card] });
    expect(npcOnImportsOf(garrison, card)).toBe(card);
    expect(npcOnImportsOf(garrison, shown).activeConstraint).toBe(card.activeConstraint);
    expect(orderForceOf(garrison).payCut).toBe(true);
    const own = { ...card, _userEdits: { structuralPosition: { value: card.structuralPosition }, activeConstraint: { value: card.activeConstraint } } };
    expect(npcOnImportsOf(militia, own).structuralPosition).toBe(card.structuralPosition);
    expect(npcOnImportsOf(militia, own).activeConstraint).toBe(card.activeConstraint);
  });
});

describe('6: the hands are asked for, and no figure of the record moves', () => {
  test('a place of its own size keeps its mark, and one too small for its walls does not', () => {
    const dp = { scores: { military: 90, monster: 80, internal: 50 }, readiness: { score: 80, label: 'Fortress' } };
    const at = (/** @type {number} */ population) => place(['City walls and gates', 'Garrison'], {}, { population, defenseProfile: dp });
    expect(defenceAsManned(at(9000))).toBe(dp);
    const small = defenceAsManned(at(380));
    expect([small.scores.military, small.scores.monster, small.scores.internal, small.readiness.label]).toEqual([39, 39, 50, 'Lightly Defended']);
    expect(dp.scores.military).toBe(90);
    expect(tooFewHands(place(['Palisade or earthworks', 'Citizen militia'], {}, { population: 30 })).any).toBe(false);
  });
});
