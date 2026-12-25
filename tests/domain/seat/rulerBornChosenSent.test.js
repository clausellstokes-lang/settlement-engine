/**
 * rulerBornChosenSent.test.js: WHO THE RULER IS (R90, the owner's word of 2026-12-22). One who wears a crown is born to it and comes from no
 * house of the town; every other ruler is chosen from a house, or sent. The official title stands in place of the trade wherever the ruling
 * person is named with their work, and leaves with the seat. And a crisis's council governs only over its own power (R89), by a birth and by
 * a maker's hand.
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { BORN_IN_LINE, bornToTheTitle, personShownOf, rulerTitleOn } from '../../../src/domain/seat/rulerTitleShown.js';
import { governanceAccountOf } from '../../../src/domain/display/governanceAccount.js';
import { seatHeadOf } from '../../../src/domain/dossier/seatHead.js';
import { dmPowerViewOf } from '../../../src/domain/people/patronage.js';
import { personOf } from '../../../src/components/new/tabs/peopleView.js';
import { gridPowerOf } from '../../../src/data/governmentGrid.js';
import { ruleSaidOf } from '../../../src/domain/seat/seatRead.js';
import { rootsOf } from '../../../src/domain/voices/roots.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const copy = (/** @type {any} */ x) => JSON.parse(JSON.stringify(x));
const forge = (/** @type {string} */ settType, /** @type {string} */ seed, /** @type {any} */ more = {}) => copy(generateSettlementPipeline({ settType, _seatLawVersion: 3, ...more }, null, { seed, customContent: {} }));
const rulerOf = (/** @type {any} */ s) => s.npcs.find((/** @type {any} */ c) => (c.memberships || []).some((/** @type {any} */ m) => m.power === s.powerStructure.governingName && m.rank === 1));
const entry = (/** @type {any} */ s, /** @type {any} */ card) => personOf(card, { page: s, town: s, reader: false, placeNames: null, canAuthorNpc: false, editMode: false });
const struck = (/** @type {string} */ type) => ({ selectedStresses: [type], selectedStressesRandom: false, stressTypes: [type] });

const SIZES = ['hamlet', 'village', 'town', 'city', 'metropolis'];
const PLACES = Array.from({ length: 30 }, (_, i) => forge(SIZES[i % 5], `born-${i}`, [{}, { priorityMagic: 85 }, { priorityMilitary: 85 }][i % 3]));

describe('who the ruler is', () => {
  test('only a crowned ruler is born to the title, and belongs to no house of the town', () => {
    const crowned = PLACES.filter((s) => s.powerStructure.seat.way === 'crown' && !s.powerStructure.seat.vacant);
    expect(crowned.length).toBeGreaterThan(1);
    for (const s of PLACES) {
      const ruler = rulerOf(s);
      expect(ruler, s.name).toBeTruthy();
      expect(bornToTheTitle(s, ruler), s.name).toBe(crowned.includes(s));
      expect(s.npcs.filter((/** @type {any} */ c) => bornToTheTitle(s, c)).length).toBe(crowned.includes(s) ? 1 : 0);
      if (crowned.includes(s)) {
        expect(ruler.institution.kind === 'power' || ruler.institution.family === 'Royal seat', `${s.name}: ${ruler.institution.key}`).toBe(true);
        expect(entry(s, ruler)).toMatchObject({ born: BORN_IN_LINE, cardDoor: null, titled: rulerTitleOn(s, ruler) });
      }
    }
  }, 120_000);

  test('the title stands in place of the trade: the head, the account, the lists, their own entry; the house is said once, there', () => {
    let chosen = 0;
    for (const s of PLACES) {
      const ruler = rulerOf(s);
      const title = rulerTitleOn(s, ruler);
      expect(title, s.name).toBeTruthy();
      expect(seatHeadOf(s)?.ruler).toEqual(s.powerStructure.seat.vacant ? null : { name: ruler.name, title });
      const trade = ruler.title;
      if (trade === title || trade.toLowerCase() === `the ${title}`.toLowerCase()) continue;
      const said = [governanceAccountOf(s)?.text, JSON.stringify(dmPowerViewOf(s)), JSON.stringify(entry(s, ruler)), JSON.stringify(s.relationships.map((/** @type {any} */ r) => [r.description, r.tension])), s.pressureSentence].join('\n');
      expect(said.includes(`${ruler.name}, ${trade}`) || said.includes(`${trade} and ${title}`), `${s.name}: ${trade}`).toBe(false);
      expect(personShownOf(s, ruler)).toMatchObject({ role: title, title, institution: ruler.institution });
      if (ruler.institution.kind === 'house' && !bornToTheTitle(s, ruler)) { chosen += 1; expect(entry(s, ruler).cardDoor?.name).toBe(ruler.institution.key); }
      for (const other of s.npcs) if (other !== ruler) expect(personShownOf(s, other)).toBe(other);
    }
    expect(chosen).toBeGreaterThan(5);
  }, 60_000);

  test('a maker who gives the seat to another: the title leaves the old ruler, who goes by their own power; the new one takes it, made and not born', () => {
    const s = PLACES.find((x) => x.powerStructure.seat.way === 'crown' && !x.powerStructure.seat.vacant && x.powerStructure.factions.length > 2);
    const was = rulerOf(s);
    const winner = s.powerStructure.factions.find((/** @type {any} */ f) => !f.isGoverning && !f.of && s.npcs.some((/** @type {any} */ c) => (c.memberships || []).some((/** @type {any} */ m) => m.power === f.faction && m.rank === 1))).faction;
    const done = applyTownChange({ id: 'r', name: s.name, settlement: s }, { kind: 'choose-ruler', power: winner });
    expect(done.ok).toBe(true);
    const next = done.town.settlement;
    const old = next.npcs.find((/** @type {any} */ c) => c.id === was.id);
    expect(rulerTitleOn(next, old)).toBe(null);
    expect(personShownOf(next, old)).toBe(old);
    expect(old.title).not.toBe('the monarch');
    const now = rulerOf(next);
    expect(now.id).not.toBe(was.id);
    expect([rulerTitleOn(next, now) !== null, bornToTheTitle(next, now)]).toEqual([true, false]);
  }, 60_000);
});

describe('a place whose government is named for the one who rules', () => {
  // RE-AIMED 2026-12-23 (81215189b0, R128 to R132: under a siege the houses decide whom they back): was the city pick-45, whose Military no longer
  // holds the seat; no besieged city of 410 of this family is a queen's, and this is the first town that is a warrior lady's
  // RE-KEYED 2026-12-25: pick-142 -> pick-155, the lowest besieged town of a born Warrior Lady; the forge was changed on purpose since and the towns moved
  const QUEENS = forge('town', 'pick-155', { culture: 'germanic', ...struck('under_siege') });
  const person = [...PLACES, QUEENS].map((s) => ({ s, words: ruleSaidOf(s, () => '').person })).filter(({ words }) => words);

  test('the account names the ruler in one sentence and never says "it" of them', () => {
    expect(person.length).toBeGreaterThan(1);
    for (const { s, words } of person) {
      const ruler = rulerOf(s);
      const title = rulerTitleOn(s, ruler);
      const first = governanceAccountOf(s)?.text.split('. ')[0];
      const who = seatHeadOf(s)?.ruler?.name;
      expect([`${who}, ${title}, rules ${s.name}`, `${s.name} is ruled by ${who}, ${title}`, `${who}, ${title}, answers to the occupiers of ${s.name}`]).toContain(first);
      const at = (/** @type {string} */ label) => governanceAccountOf({ ...s, powerStructure: { ...s.powerStructure, publicLegitimacy: { ...s.powerStructure.publicLegitimacy, label, breakdown: { prosperity: -20, safety: -12, defense: 0, food: 0 } } } })?.text ?? '';
      const crisis = at('Legitimacy Crisis');
      expect(crisis.includes(`${words.its} standing. Few in ${s.name} still accept ${words.its} right to rule.`) || / (is|are) the reason\./.test(crisis), crisis).toBe(true);
      expect(crisis).not.toMatch(/\b(its|cost it|holds its seat|at odds with it)\b.*(standing|seat|right to rule)/); // anchored: the same sentence is found to speak of the standing on the line above
      const { npcs: _npcs, ...bare } = s;
      expect(governanceAccountOf({ ...bare, npcs: [] })?.text ?? '').toContain(s.name);
      expect(governanceAccountOf({ ...bare, npcs: [] })?.text ?? '').not.toMatch(/its seat|governs without a head/); // anchored: the same account is found to name the town on the line above
    }
  });

  test('a mayor takes "her" or "his" from the one in the seat; "their" where the sex is not known; where nobody is seen there the sentence speaks of the office', () => {
    const { s } = person.find(({ s: x }) => ruleSaidOf({ ...x, npcs: [] }, () => '').name.startsWith('office of ')) ?? {};
    expect(s, 'NOT VACUOUS').toBeTruthy();
    const name = s.powerStructure.government;
    const ruler = rulerOf(s);
    const low = { ...s.powerStructure, publicLegitimacy: { ...s.powerStructure.publicLegitimacy, label: 'Legitimacy Crisis', breakdown: {} } };
    const say = (/** @type {any} */ npcs, /** @type {any} */ ps = low) => governanceAccountOf({ ...s, npcs, powerStructure: ps })?.text;
    const of = (/** @type {string | null} */ gender) => s.npcs.map((/** @type {any} */ c) => (c === ruler ? { ...c, gender } : c));
    expect([ruleSaidOf({ ...s, npcs: of('female') }, () => '').person?.its, ruleSaidOf({ ...s, npcs: of('male') }, () => '').person?.its]).toEqual(['her', 'his']);
    expect(say(of('female'))).toContain(`Few in ${s.name} still accept the ${name}'s right to rule.`);
    // the chair's ruling of 2026-12-22: the ruler is shown and the sex is not known, so the ruler is named as everywhere
    expect(ruleSaidOf({ ...s, npcs: of(null) }, () => '')).toMatchObject({ name, person: { its: 'their' } });
    expect(say(of(null))).toBe(say(of('female')));
    const unseen = s.npcs.filter((/** @type {any} */ c) => c !== ruler);
    expect(say(unseen)).toContain(`Few in ${s.name} still accept the right of the office of ${name} to rule.`);
    const blamed = say(unseen, { ...low, publicLegitimacy: { ...low.publicLegitimacy, breakdown: { prosperity: -20, safety: 0, defense: 0, food: 0 } } });
    expect(blamed.includes(`Poverty has cost the office of ${name} its standing. Few in ${s.name} still accept its right to rule.`) || blamed.includes(`the right of the office of ${name} to rule. Poverty has cost it its standing.`), blamed).toBe(true);
  });

  test('the besieged town of a born lady, word for word; under an occupation she answers to the occupiers', () => {
    const queen = rulerOf(QUEENS);
    expect([QUEENS.name, QUEENS.powerStructure.government, queen.name]).toEqual(['Großenland', 'Warrior Lady', 'Augard Vogt']);
    const say = (/** @type {any} */ s) => governanceAccountOf(s)?.text;
    expect(say(QUEENS)).toMatch(/^Augard Vogt, Herzogin, rules Großenland\. Poverty and insecurity have cost the Warrior Lady her standing\. Few in Großenland still accept her right to rule\. /);
    expect(say({ ...QUEENS, stress: [{ type: 'occupied' }] })).toMatch(/^Augard Vogt, Herzogin, answers to the occupiers of Großenland\. /);
    const seen = entry(QUEENS, queen);
    expect([seen.shownName, seen.titled, seen.born, seen.cardDoor, seen.cardPowerTail]).toEqual(['Augard Vogt', 'Herzogin', 'born to the title', null, 'first of the Military']);
    expect(rootsOf(QUEENS).get(String(queen.id))?.kind).toBe('old-family');
  });

  test('one born to the title did not arrive: of the old family, where the place is old enough to have one', () => {
    let old = 0;
    for (const s of PLACES) {
      const ruler = rulerOf(s);
      const kind = rootsOf(s).get(String(ruler.id))?.kind;
      if (!bornToTheTitle(s, ruler) || !kind || kind === 'withheld') continue;
      expect(['old-family', 'born-here', 'founding'], s.name).toContain(kind);
      if (s.history.age >= 100) { old += 1; expect(kind, s.name).toBe('old-family'); }
    }
    expect(old).toBeGreaterThan(0);
  });
});

describe('a crisis\'s council is one power\'s', () => {
  test('at a birth: a War Council over the Military alone, a Quarantine Council over Religion alone, never over a crown', () => {
    /** @type {Record<string, number>} */ const seen = {};
    for (let i = 0; i < 24; i += 1) {
      const type = i % 2 ? 'plague_onset' : 'under_siege';
      const s = forge(SIZES[1 + (i % 4)], `council-${i}`, struck(type));
      const { seat, government } = s.powerStructure;
      const own = gridPowerOf(seat.kind) === (i % 2 ? 'religion' : 'military') && seat.way !== 'crown';
      expect([government === (i % 2 ? 'Quarantine Council' : 'War Council'), seat.crisis?.kind ?? null], s.name).toEqual([own, own ? type : null]);
      seen[`${type} ${own}`] = (seen[`${type} ${own}`] || 0) + 1;
    }
    expect(Object.keys(seen).length).toBeGreaterThan(2);
  }, 120_000);

  test('a maker adds a siege and takes it out: the seat stays, the council comes over the Military alone, and the change says so', () => {
    const calm = { selectedStressesRandom: false, selectedStresses: [] };
    const council = (/** @type {any} */ step) => step.delta.filter((/** @type {any} */ l) => l.thing.kind === 'government').map((/** @type {any} */ l) => [l.op, l.thing.name]);
    /** @type {string[]} */ const kinds = [];
    // RE-AIMED 2026-12-23 (how a place is ruled, set for the opening, 3d544685b9): none of the first ten cities is the Military's now; the lowest of the family
    // that is joins them
    expectNoSeedFailures(collectSeedFailures(/** @type {Array<[string, string, any]>} */ ([['town', 'add-0', {}], ...Array.from({ length: 10 }, (_, i) => ['city', `add-m-${i}`, { priorityMilitary: 95, priorityEconomy: 20 }]), ['city', 'add-m-97', { priorityMilitary: 95, priorityEconomy: 20 }]]), ([tier, seed, more]) => {
      const s = forge(tier, seed, { ...calm, ...more });
      const { kind, way } = s.powerStructure.seat;
      const military = kind === 'military' && way !== 'crown';
      if (kinds.includes(String(military))) return;
      kinds.push(String(military));
      const added = applyTownChange({ id: 'r', name: s.name, settlement: s }, { kind: 'add-crisis', type: 'under_siege' });
      expect(added.ok).toBe(true);
      const now = added.town.settlement;
      expect([now.powerStructure.governingName, now.powerStructure.seat.way, now.powerStructure.seat.name]).toEqual([s.powerStructure.governingName, way, s.powerStructure.seat.name]);
      expect([now.powerStructure.government, council(added)]).toEqual(military ? ['War Council', [['add', 'War Council']]] : [s.powerStructure.government, []]);
      const back = applyTownChange({ id: 'r', name: s.name, settlement: now }, { kind: 'remove-crisis', type: 'under_siege' });
      expect([back.ok, back.town?.settlement.powerStructure.government, council(back)]).toEqual([true, s.powerStructure.government, military ? [['remove', 'War Council']] : []]);
    }), 'a siege adds a war council only over a military seat');
    expect(kinds.sort()).toEqual(['false', 'true']);
  }, 120_000);
});
