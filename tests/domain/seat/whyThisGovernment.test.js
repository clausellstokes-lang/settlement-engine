/** THE LINE THAT SAYS WHY (the governments, TWO 9, R-13): two short sentences from stored keys, three with a crisis. */
import { describe, expect, test } from 'vitest';
import * as LINES from '../../../src/data/governmentWhyLines.js';
import { reasonsWorthNaming, seatKeyOnTheShares, whyLineOf, whyTheRecordBears } from '../../../src/domain/seat/whyThisGovernment.js';

const house = (name) => ({ name });
/** A town with one power in the seat; `over` lays anything over it. */
function place({ tier = 'town', name = 'Merchants', kind = 'merchant', power = 40, others = [['Religion', 20], ['Military', 16]], way = 'council', why = {}, crisis = null, institutions = [], events = [], ...rest } = {}) {
  return {
    tier, institutions, history: { historicalEvents: events }, config: {}, ...rest,
    powerStructure: {
      factions: [{ faction: name, power, isGoverning: true }, ...others.map(([faction, share, of]) => ({ faction, power: share, ...(of ? { of } : {}) }))],
      seat: { v: 1, from: 'born', way, kind, crisis, why: { seat: 'strongest', way: [], ...why } },
    },
  };
}

describe('who holds the seat', () => {
  test('by the key the contest stored', () => { for (const [seat, over, said] of [
    ['strongest', {}, 'The Merchants rule because no other power here is as strong.'],
    ['none_stronger', {}, 'The Merchants rule because no other power here is stronger.'],
    ['old_order', {}, 'The Merchants rule because the town is used to it, and no other power here is stronger.'],
    ['bad_name', {}, 'The Merchants rule because the town lost its trust in those who held the seat before.'],
    ['good_name', { others: [['Military', 45]] }, 'The Merchants rule because the town still trusts them, though the Military is stronger.'],
    ['old_order_over', { others: [['Religion', 45]] }, 'The Merchants rule because the town is used to it, though Religion is stronger.'],
    ['old_order_over', {}, 'The Merchants rule because the town is used to it.'],
    ['strongest', { others: [['Religion', 40]] }, 'The Merchants rule because no other power here is stronger.'],
    ['good_name', {}, 'The Merchants rule because the town still trusts them.'],
    ['alone', { others: [], name: 'Elders', kind: 'government', tier: 'thorp' }, 'The Elders rule because no other power here could take the seat.'],
  ]) {
    expect(whyLineOf(place({ ...over, way: 'steward', why: { seat } }))).toMatch(new RegExp(`^${said.replace(/[.]/g, '\\.')}$`));
  } });
  test('a power of one takes its own verb, and Religion no article', () => {
    expect(whyLineOf(place({ name: 'Military', kind: 'military', others: [] }))).toContain('The Military rules because');
    expect(whyLineOf(place({ name: 'Religion', kind: 'religious', others: [] }))).toContain('Religion rules because');
  });
  test('the place still trusts them, but "it" where the power is Religion or Organized Crime', () => {
    const said = (name, kind, others) => whyLineOf(place({ name, kind, others, why: { seat: 'good_name' } })).split('. ')[0].replace(/\.$/, '');
    expect(said('Religion', 'religious', [['Mages', 45]])).toBe('Religion rules because the town still trusts it, though the Mages are stronger');
    expect(said('Organized Crime', 'criminal', [['Mages', 30]])).toBe('Organized Crime rules because the town still trusts it');
    expect(said('Military', 'military', [['Mages', 45]])).toBe('The Military rules because the town still trusts them, though the Mages are stronger');
  });
  test('an occupation is one sentence with nothing after it', () => {
    expect(whyLineOf(place({ name: 'The Occupiers', kind: 'occupation', way: 'office', why: { seat: 'occupied', way: [{ key: 'walls' }] } })))
      .toBe('The Occupiers rule because they took the town by force.');
  });
});

/** A past both the council and the open vote rest on, so that the way is said with its reason. */
const taught = { events: [{ templateType: 'tyranny', severity: 'major', yearsAgo: 26 }], why: { way: [{ key: 'tyranny', years: 26 }] } };

describe('how they rule', () => {
  test('the way is said with its reason, or as the power likes it; alone it is not said, for the line above has said it', () => {
    const said = (over) => whyLineOf(place(over)).split('. ')[1];
    expect(said({ way: 'council' })).toBe('They rule as a council, as merchants like it.');
    const garrison = { others: [['Religion', 20]], institutions: [house('Garrison')], why: { way: [{ key: 'garrison' }] } };
    expect(said({ way: 'crown', ...garrison })).toMatch(/^One family keeps the seat because /);
    expect(said({ way: 'office', ...garrison })).toMatch(/^One of the merchants holds the seat because /);
    expect(said({ way: 'office', kind: 'government', name: 'Elders', tier: 'village', ...garrison })).toMatch(/^One of them is trusted to decide because /);
    for (const way of ['crown', 'office', 'assembly', 'steward']) {
      const line = whyLineOf(place({ way }));
      expect(line, way).toBe('The Merchants rule because no other power here is as strong.');
    }
  });
  test('a power whose name is one names its people for the council and the open vote; a plural name keeps "They"', () => {
    const said = (name, kind, way) => whyLineOf(place({ name, kind, way, others: [['Artisans', 20]], ...taught })).split('. ')[1].replace(/,.*| because.*|\.$/, '');
    expect([['Gentry', 'noble'], ['Religion', 'religious'], ['Military', 'military'], ['Mages', 'arcane'], ['Officials', 'government']]
      .map(([name, kind]) => [said(name, kind, 'council'), said(name, kind, 'assembly')])).toEqual([
      ['The families rule as a council', 'The families decide by open vote'],
      ['Its clergy rule as a council', 'Its faithful decide by open vote'],
      ['Its captains rule as a council', 'Its soldiers decide by open vote'],
      ['They rule as a council', 'They decide by open vote'],
      ['They rule as a council', 'They decide by open vote'],
    ]);
  });
  test('Organized Crime, one name with no lines of its own, rules by its leaders; the Elders keep "They"', () => {
    const said = (name, kind, way) => whyLineOf(place({ name, kind, way, others: [['Artisans', 20]], ...taught })).split('. ')[1].replace(/,.*| because.*|\.$/, '');
    expect(said('Organized Crime', 'criminal', 'council')).toBe('Its leaders rule as a council');
    expect(said('Organized Crime', 'criminal', 'assembly')).toBe('Its leaders decide by open vote');
    expect(said('Elders', 'government', 'council')).toBe('They rule as a council');
  });
  test('two reasons at most, joined; a tyrant and an academy', () => {
    const mages = place({
      name: 'Mages', kind: 'arcane', institutions: [house('Academy of magic')], events: [{ templateType: 'tyranny', severity: 'major', yearsAgo: 26 }],
      why: { way: [{ key: 'academy' }, { key: 'tyranny', years: 26 }] },
    });
    expect(whyLineOf(mages)).toBe('The Mages rule because no other power here is as strong. They rule as a council because the academy has many masters, and a tyrant ruled here 26 years ago.');
  });
  test('walls and garrison are one reason; the palisade is not called walls', () => {
    const both = { way: [{ key: 'walls' }, { key: 'garrison' }] };
    const others = [['Religion', 20]]; // set to the new truth, 2026-12-25: with the Military a power apart the soldiers answer to it, and this is no reason for the seat
    expect(whyLineOf(place({ way: 'office', others, institutions: [house('Town walls'), house('Garrison')], why: both }))).toContain('because the walls and the garrison need one commander.');
    expect(whyLineOf(place({ way: 'office', others, tier: 'village', institutions: [house('Palisade or earthworks')], why: both }))).toContain('because the palisade needs one commander.');
  });
  test('while a crisis governs, its own line stands above: this one begins with the power and says it no second time', () => {
    for (const kind of ['under_siege', 'wartime', 'plague_onset', 'succession_void']) {
      const line = whyLineOf(place({ way: 'steward', crisis: { kind, part: 0.2 } }));
      expect(line, kind).toMatch(/^The Merchants rule /);
      expect(line, kind).not.toMatch(/governs until/); // anchored: the line is shown to stand just above
    }
  });
});

describe('a reason is asked whose it is', () => {
  const plain = 'The Merchants rule because no other power here is as strong.';
  test('walls and a garrison are no reason of the seat where another power commands them', () => {
    const why = { way: [{ key: 'walls' }, { key: 'garrison' }] }, institutions = [house('Town walls'), house('Garrison')];
    expect(whyLineOf(place({ way: 'office', institutions, why }))).toBe(plain);
    expect(whyLineOf(place({ way: 'office', name: 'Military', kind: 'military', others: [['Religion', 20]], institutions, why }))).toContain('need one commander');
    expect(whyLineOf(place({ way: 'office', others: [['Religion', 20], ["The Soldiers' Bloc", 9, 'Military']], institutions, why }))).toContain('need one commander');
  });
  test('a rival is named where it is the one the reason was drawn on; a record that did not keep which is not asked', () => {
    const near = (rival, first) => whyLineOf(place({ others: [[first, 38], ['Artisans', 12]], why: { way: [{ key: 'near_equal', ...(rival ? { rival } : {}) }] } }));
    expect(near('religion', 'Religion')).toContain('because Religion is nearly as strong');
    expect(near('religion', 'Military')).not.toContain('nearly as strong');
    expect(near(null, 'Military')).toContain('because the Military is nearly as strong');
    expect(whyTheRecordBears(place({ others: [['Religion', 38]] }), { seat: 'strongest', way: [{ key: 'near_equal' }] })).toEqual({ seat: 'strongest', way: [{ key: 'near_equal', rival: 'religion' }] });
  });
  test('a government of the crisis leaves the first sentence alone', () => {
    const crisis = { kind: 'plague_onset', part: 0.2, government: { name: 'Quarantine Council', way: 'council' } };
    expect(whyLineOf(place({ way: 'office', others: [['Religion', 20]], institutions: [house('Garrison')], why: { way: [{ key: 'garrison' }] }, crisis }))).toBe(plain);
  });
  test('the only tower is said where one stands', () => {
    const mages = (...houses) => whyLineOf(place({ name: 'Mages', kind: 'arcane', way: 'crown', institutions: houses.map(house), why: { way: [{ key: 'lone_tower' }] } }));
    expect(mages("Wizard's tower")).toContain('the only tower here answers to them');
    expect(mages("Wizard's tower", "Wizard's tower")).not.toContain('only tower');
  });
});

describe('a reason the record denies is not said', () => {
  test("the seat's key is read again from the last shares: by trust or by use where another power is over, and never silent", () => {
    const over = (seat, govMultiplier) => { const s = place({ others: [['Religion', 45]], why: { seat } }); s.powerStructure.publicLegitimacy = { govMultiplier }; return s; };
    for (const key of ['alone', 'strongest', 'none_stronger', 'old_order']) {
      expect([1.15, 1, 0.8].map((m) => seatKeyOnTheShares(over(key, m), key)), key).toEqual(['good_name', 'old_order_over', 'old_order_over']);
      expect(whyTheRecordBears(over(key, 1.3), { seat: key, way: [] }), key).toEqual({ seat: 'good_name', way: [] });
      expect(whyLineOf(over(key, 1.3)), key).toBe('The Merchants rule because the town still trusts them, though Religion is stronger. They rule as a council, as merchants like it.');
    }
    for (const key of ['good_name', 'old_order_over', 'bad_name', 'occupied', null]) expect(seatKeyOnTheShares(over(key, 1.3), key)).toBe(key);
    for (const key of ['strongest', 'none_stronger', 'old_order']) expect(seatKeyOnTheShares(place(), key)).toBe(key);
  });
  test('the strength of the ruler, where another power has grown past it', () => {
    expect(whyLineOf(place({ others: [['Religion', 45]] }))).toBe('The Merchants rule because the town is used to it, though Religion is stronger. They rule as a council, as merchants like it.');
    expect(whyLineOf(place({ others: [['Religion', 45]], why: { seat: 'good_name', way: [{ key: 'near_equal' }] } })))
      .toBe('The Merchants rule because the town still trusts them, though Religion is stronger. They rule as a council because Religion is too strong to ignore.'); // SLIPS POWER 2026-12-25: the strong power is named
  });
  const far = { way: [{ key: 'far_ahead' }] };
  test('the printed shares', () => {
    expect(whyLineOf(place({ way: 'crown', power: 60, others: [['Religion', 20]], why: far }))).toContain('because there is no one they must share power with');
    expect(whyLineOf(place({ way: 'crown', power: 40, others: [['Religion', 30]], why: far }))).toMatch(/^The Merchants rule because no other power here is as strong\.$/);
  });
  test('no other power here could take the seat: only where none is listed, and true beside a bloc, which is no power', () => {
    const elders = place({ tier: 'thorp', name: 'Elders', kind: 'government', power: 30, others: [], why: { seat: 'alone' } });
    elders.powerStructure.factions.push({ faction: 'The Independent Bloc', power: 70, of: 'government', movement: true });
    expect(whyLineOf(elders)).toMatch(/^The Elders rule because no other power here could take the seat\./);
    expect(whyLineOf(place({ why: { seat: 'alone' } }))).toMatch(/^The Merchants rule because no other power here is as strong\./);
    expect(whyLineOf(place({ others: [['Religion', 46]], why: { seat: 'alone' } }))).toBe('The Merchants rule because the town is used to it, though Religion is stronger. They rule as a council, as merchants like it.');
  });
  test('a bloc is not counted among the powers', () => {
    expect(whyLineOf(place({ way: 'crown', power: 60, others: [['Religion', 20], ['The Trade Compact', 50, 'merchant']], why: far }))).toContain('no one they must share power with');
  });
  test('a house that is gone and an event the town does not print', () => {
    const why = { seat: 'strongest', way: [{ key: 'academy' }, { key: 'tyranny', years: 26 }] };
    const s = place({ name: 'Mages', kind: 'arcane', why });
    expect(whyLineOf(s)).toMatch(/They rule as a council, as mages like it\.$/);
    expect(whyTheRecordBears(s, why)).toEqual({ seat: 'strongest', way: [] });
    const held = { seat: null, way: [] };
    expect(whyTheRecordBears(s, held)).toBe(held);
  });
});

describe('where no line is owed', () => {
  test('a folded place, a changed seat, no seat', () => {
    const s = place();
    expect(whyLineOf({ ...s, powerStructure: { ...s.powerStructure, seat: { ...s.powerStructure.seat, from: 'folded' } } })).toBeNull();
    expect(whyLineOf({ ...s, powerStructure: { ...s.powerStructure, seat: { ...s.powerStructure.seat, why: null } } })).toBeNull();
    expect(whyLineOf({})).toBeNull();
    expect(whyLineOf(null)).toBeNull();
  });
  test('a reader is told nothing from a record that was not faced', () => {
    const s = place({ name: 'Organized Crime', kind: 'criminal' });
    expect(whyLineOf(s, { audience: 'reader' })).toBeNull();
    expect(whyLineOf(s)).not.toBeNull();
  });
});

describe('which reasons are worth naming', () => {
  const odds = (worth) => (holding) => holding.reduce((sum, r) => sum + worth[r.key], 0.2);
  test('two points or more, the best two, the stronger first, only those that speak for the way', () => {
    const holding = [{ key: 'port' }, { key: 'wealth' }, { key: 'academy' }, { key: 'tyranny', years: 26 }, { key: 'walls' }];
    expect(reasonsWorthNaming({ way: 'council', holding, oddsOfTheWay: odds({ port: 0.05, wealth: 0.019, academy: 0.02, tyranny: 0.09, walls: 0.3 }) }))
      .toEqual([{ key: 'tyranny', years: 26 }, { key: 'port' }]);
    expect(reasonsWorthNaming({ way: 'steward', holding, oddsOfTheWay: odds({ port: 1, wealth: 1, academy: 1, tyranny: 1, walls: 1 }) })).toEqual([]);
  });
});

describe('a title is not a class', () => {
  /** @param {unknown} v @returns {string[]} */
  const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
  test('no line says, implies or denies that whoever rules casts, prays, fights or trades', () => {
    const all = strings({ ...LINES });
    expect(all.length).toBeGreaterThan(60);
    expect(all.filter((l) => /\b(?:cast\w*|spell\w*|magic\w*|sorcer\w*|pray\w*|preach\w*|fight\w*|fought|sword\w*|trades|trading|trader\w*|haggl\w*)\b/i.test(l))).toEqual([]);
    expect(all.filter((l) => /\bone (?:mage|priest|commander|merchant|soldier) holds\b/i.test(l))).toEqual([]);
  });
  test('plain characters, no long dash', () => { for (const l of strings({ ...LINES })) expect(l).toMatch(/^[\x20-\x7e]*$/); });
});
