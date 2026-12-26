/** tieGround.test.js: a tie between two powers is asked of the ground it stands on (rounds 1 and 2 of the readings). The record's line stays; what is printed is asked. */
import { describe, expect, test } from 'vitest';
import { computeFactionRelationships, criminalMilitaryRelation, govCriminalRelation } from '../../../src/generators/factionDynamics.js';
import { tieLineShown } from '../../../src/domain/display/tieLineShown.js';
import { cardOnGround, tieKindOnGround } from '../../../src/domain/seat/tieGround.js';

const power = (faction, share, category, extra = {}) => ({ faction, power: share, category, powerLabel: share >= 18 ? 'Significant' : share >= 10 ? 'Minor' : 'Suppressed', ...extra });
const GOV = power('Officials', 40, 'government', { isGoverning: true }), MIL = power('Military', 15, 'military'), CRIME = power('Organized Crime', 12, 'criminal'), TRADE = power('Merchants', 12, 'economy'), FAITH = power('Religion', 24, 'religious');
const place = ({ houses = [], stress = [], legitimacy = {}, seat = {}, crime = CRIME } = {}) => ({ tier: 'town', stress: stress.map((type) => ({ type })), institutions: houses.map((name) => ({ name })),
  powerStructure: { factions: [GOV, MIL, crime, TRADE, FAITH], publicLegitimacy: legitimacy, seat: { kind: 'government', way: 'council', ...seat }, factionRelationships: [] } });
const ORDER = ['Town watch', 'Courthouse', 'Small prison'];
const hunt = govCriminalRelation(GOV, CRIME, 'adversarial', {}), arrests = criminalMilitaryRelation(CRIME, MIL, 'adversarial', {});
const shown = (tie, s) => tieLineShown(tie.narrative, tie, s);

describe('the crime, the ruler and the Military', () => {
  test('a hunt with arrests stands where somebody keeps order and people can be held', () => {
    const s = place({ houses: ORDER });
    expect([shown(hunt, s), shown(arrests, s)]).toEqual([hunt.narrative, arrests.narrative]);
  });
  test('with nobody on the rounds nobody is sent; with nowhere to hold them they are driven out', () => {
    expect(shown(hunt, place())).toBe('The Officials know who works for Organized Crime and want them gone, and have nobody to send.');
    expect(shown(arrests, place())).toBe('The Military knows who works for Organized Crime, but nobody stands watch here to go after them.');
    expect(shown(hunt, place({ houses: ['Town watch'] }))).toBe('The Officials have those who work for Organized Crime driven out whenever they are caught, and some of them come back.');
    expect(shown(arrests, place({ houses: ['Town watch'] }))).toBe('The Military drives out whoever it catches working for Organized Crime, and some of them come back.');
  });
  test('a crime of next to no weight is watched, by its share or by the hall\'s own state', () => {
    const s = place({ houses: [...ORDER, 'Pawnbroker'], crime: { ...CRIME, power: 3 } });
    expect(shown(hunt, s)).toBe('The Officials keep an eye on the few who deal in stolen goods, and do little more.');
    expect(shown(arrests, s)).toBe('The Military knows who deals in stolen goods here, and leaves them be while nothing worse comes of it.');
    expect(shown(govCriminalRelation(GOV, CRIME, 'none', {}), place({ houses: [...ORDER, 'Pawnbroker'], crime: { ...CRIME, power: 4 } }))).toContain('keep an eye on');
  });
  test('the few are told by what they do', () => {
    const said = (house) => { const s = place({ houses: [...ORDER, house], crime: { ...CRIME, power: 3 } }); return [shown(hunt, s), shown(arrests, s)]; };
    expect(said('Smuggling network')).toEqual(['The Officials keep an eye on the few who smuggle, and do little more.', 'The Military knows who smuggles here, and leaves them be while nothing worse comes of it.']);
    expect(said('Gambling den')[0]).toBe('The Officials keep an eye on the few who live by gambling, and do little more.');
    expect(said('Contract killer')[1]).toBe('The Military knows who lives by crime here, and leaves them be while nothing worse comes of it.');
  });
  test('a gang, a guild of thieves or an open conflict of the two is no small dealing, whatever its share (the reads of 2026-12-26)', () => {
    const crime = { ...CRIME, power: 3 };
    for (const house of ['Street gang', "Thieves' guild chapter"]) expect(shown(hunt, place({ houses: [...ORDER, house], crime })), house).toBe(hunt.narrative);
    const s = place({ houses: [...ORDER, 'Pawnbroker'], crime });
    s.powerStructure.conflicts = [{ parties: ['Military', 'Organized Crime'], intensity: 'high', issue: 'An insult given in public' }];
    expect(shown(arrests, s)).toBe(arrests.narrative);
    expect(shown(hunt, s)).toContain('keep an eye on');
  });
  test('the bought and the tolerated crime name no patrol, no rota and no arrest where nobody makes them', () => {
    for (const state of ['corrupted', 'capture', 'equilibrium']) for (const tie of [govCriminalRelation(GOV, CRIME, state, {}), criminalMilitaryRelation(CRIME, MIL, state, {})]) {
      expect(shown(tie, place()), state).not.toMatch(/arrest|patrol/);
      expect(shown(tie, place({ houses: ORDER })), state).toBe(tie.narrative);
    }
  });
  test('the occupiers have soldiers of their own to send', () => {
    expect(shown(hunt, place({ seat: { kind: 'occupation' } }))).toBe(hunt.narrative);
  });
});

describe('the ruler and those under the rule', () => {
  const ties = (over = {}) => computeFactionRelationships([{ ...GOV, ...over }, MIL, TRADE, FAITH], 'town', {}, {});
  const of = (name, list) => list.find((t) => t.pair.includes(name) && t.pair.includes('Officials'));
  test('command holds while nothing has broken the rule', () => { for (const t of ties()) expect(shown(t, place({ houses: ORDER }))).toBe(t.narrative); });
  test('a split, a rising, a revolt or a crisis of its right: the soldiers choose their orders', () => {
    const line = (over) => shown(of('Military', ties()), place({ houses: ORDER, ...over }));
    expect(line({ stress: ['politically_fractured'] })).toBe('The Military should carry out what the Officials decide, but since the split it chooses which orders to follow.');
    expect(line({ stress: ['insurgency'] })).toContain('while the rising lasts');
    expect(line({ stress: ['slave_revolt'] })).toContain('since the revolt');
    expect(line({ legitimacy: { isLegitimacyCrisis: true } })).toContain('now that people no longer follow the seat');
  });
  test('nobody in the seat: no orders, no rules and no taxes of it', () => {
    const s = place({ houses: ORDER, seat: { vacant: true } });
    for (const t of [...ties(), hunt]) expect(shown(t, s), t.narrative).not.toMatch(/carries out|gives? the orders|under the rules|collect|uphold the law|in earnest/);
    expect(shown(of('Military', ties()), s)).toBe('While nobody holds the seat, the Military waits to see whose orders to take.');
  });
  test('an empty seat leads no hunt, though the Military still makes arrests; with no force nobody is sent', () => {
    expect(shown(hunt, place({ houses: ORDER, seat: { vacant: true } }))).toBe('The hunt for Organized Crime goes on, but nobody holds the seat to lead it.');
    expect(shown(arrests, place({ houses: ORDER, seat: { vacant: true } }))).toBe(arrests.narrative);
    expect(shown(hunt, place({ seat: { vacant: true } }))).toBe('Nobody holds the seat to order a hunt, and Organized Crime goes about its business.');
    expect(shown(govCriminalRelation(GOV, CRIME, 'equilibrium', {}), place({ houses: ORDER, seat: { vacant: true } }))).toBe('While nobody holds the seat, Organized Crime is left alone. It keeps its head down, because it needs the hall standing to feed off it.');
    const level = of('Military', computeFactionRelationships([GOV, { ...MIL, power: 40 }], 'town', {}, {}));
    expect(shown(level, place({ seat: { vacant: true } }))).toBe('The Military is now about as strong as the Officials, and while nobody holds the seat little is decided without it.');
  });
  test('a regent governs, so nobody says that nobody does', () => {
    const s = place({ houses: ORDER, seat: { vacant: true, way: 'crown', crisis: { government: { name: 'Regency', way: 'crown' } } } });
    for (const t of [...ties(), hunt, arrests]) expect(shown(t, s), t.narrative).toBe(t.narrative);
  });
  test('soldiers under the occupiers do as the occupiers say', () => {
    const t = of('Military', ties());
    expect(shown(t, place({ houses: ORDER, legitimacy: { isLegitimacyCrisis: true }, seat: { kind: 'occupation' } }))).toBe(t.narrative);
  });
  test('what a quarrel of the two adds stays behind the line', () => {
    const t = { ...of('Military', ties({ power: 20 })) };
    expect(t.type).toBe('symbiotic');
    t.narrative += ' Even so, the two are now at odds over the walls.';
    expect(shown(t, place({ houses: ORDER }))).toBe(t.narrative);
    expect(shown(t, place({ houses: ORDER, stress: ['politically_fractured'] }))).toBe('The Military should carry out what the Officials decide, but since the split it chooses which orders to follow. The two are now at odds over the walls.');
  });
  test('soldiers who choose their orders are bound to nobody on the page; the record keeps its own kind', () => {
    const t = of('Military', ties());
    expect(tieKindOnGround(t, place({ houses: ORDER }))).toBe(t);
    expect(tieKindOnGround(t, place({ houses: ORDER, stress: ['politically_fractured'] })).type).toBe('tense');
    expect(t.type).toBe('subordinate');
  });
  test('merchant money takes no power while the merchants have little', () => {
    const noble = power('Gentry', 8, 'noble');
    const t = computeFactionRelationships([GOV, { ...TRADE, faction: 'Merchant Guilds' }, noble], 'town', {}, {}).find((x) => x.pair.includes('Gentry') && x.pair.includes('Officials'));
    expect(t.narrative).toContain('merchant money');
    expect(shown(t, place())).toBe('The Gentry still has its titles, but the Officials have taken most of its power.');
  });
  test('what a maker wrote stays', () => {
    const own = { pair: ['Officials', 'Military'], type: 'subordinate', narrative: 'They drink together.' };
    expect(shown(own, place({ stress: ['politically_fractured'] }))).toBe('They drink together.');
  });
});

test('a card says that arrests are made where somebody can make them', () => {
  const card = 'They keep order. A slow war with the criminals: arrests are made, the gangs rebuild, deals are struck and quietly broken.';
  expect(cardOnGround(card, place({ houses: ORDER }))).toBe(card);
  expect(cardOnGround(card, place())).toBe('They keep order. A slow war with the criminals: some are driven out, others take their place, and deals are struck and quietly broken.');
});
