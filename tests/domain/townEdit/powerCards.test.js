/**
 * powerCards.test.js: AFTER A CHANGE EVERY POWER'S CARD SAYS WHERE THE POWER STANDS TODAY. A new ruler reads as the ruler and the former one no
 * more; a power that moved has the sentences of its new place; the way back brings every card back; what a maker wrote stays; the door lists each.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { ownLineOf, powerCardsAnew } from '../../../src/domain/townEdit/powerCards.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { liveInstitutions } from '../../../src/domain/institutions/institutionRoster.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';
import { GRID_POWER_OF_ROW } from '../../../src/domain/seat/majorPowers.js';
import { HOLDER_LINES } from '../../../src/generators/power/seatedRoster.js';
import { annotateFactionStanding } from '../../../src/generators/power/factionStanding.js';
import { standingToday } from '../../../src/generators/power/rosterText.js';
import { standsHere } from '../../../src/generators/power/ownLines.js';
import { POWER_DESCRIPTION_LINES } from '../../../src/data/powerDescriptionLines.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { createPRNG } from '../../../src/kernel/prng.js';

const SIZE_CARDS = [['hamlet', 'hamlet-priest-0'], ['village', 'ch-village-0'], ['town', 'ch-town-2'], ['city', 'ch-city-0'], ['metropolis', 'ch-metro-0']];
const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed) => copy(generateSettlementPipeline({ settType, _seatLawVersion: 3 }, null, { seed, customContent: {} }));
/** A place a crisis was laid on at its birth. */
const forgeIn = (settType, crisis, seed, sliders = {}) => copy(generateSettlementPipeline({ ...birthConfig({ settType, selectedStresses: crisis ? [crisis] : [], selectedStressesRandom: false, ...sliders }), _seatLawVersion: 3 }, null, { seed, customContent: {} }));
const rowOf = (s, name) => s.powerStructure.factions.find((f) => f.faction === name);
const rulerOf = (s) => s.powerStructure.factions.find((f) => f.isGoverning);
const change = (s, step) => { const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, step); expect(done.ok, `${JSON.stringify(step)}: ${done.code}`).toBe(true); return done; };
let TOWN; let CITY;
beforeAll(async () => { await loadGenerationLawPayloads(); TOWN = forge('town', 'ch-town-2'); CITY = forge('city', 'ch-city-0'); }, 60000);

/** Every card of a record says what is so of its power. */
function cardsAreTrue(s) {
  for (const f of s.powerStructure.factions) {
    const line = HOLDER_LINES[GRID_POWER_OF_ROW[f.faction]];
    if (f.isGoverning && f.faction !== 'The Occupiers') expect(f.desc.startsWith(line), `${f.faction} rules: ${f.desc}`).toBe(true);
    if (!f.isGoverning) expect(Object.values(HOLDER_LINES).some((l) => f.desc.startsWith(l)), `${f.faction}: ${f.desc}`).toBe(false);
    const place = standingToday(s.powerStructure, liveInstitutions(s), f.faction, s.npcs);
    expect(f.desc.endsWith(place), `${f.faction}: ${f.desc} | ${place}`).toBe(true);
    expect(ownLineOf(f.desc), f.faction).toBe(ownLineOf(f.desc.slice(0, f.desc.length - place.length)));
  }
}

describe('a change of ruler', () => {
  test('whoever is chosen reads as the ruler, the former one no more, and every card is so', () => {
    for (const s of [TOWN, CITY]) for (const { id } of rulerChoicesOf(s).filter((c) => !c.on)) {
      const next = change(s, { kind: 'choose-ruler', power: id }).town.settlement;
      expect(rulerOf(next).faction).toBe(id);
      cardsAreTrue(next);
    }
  });
  test('the way back brings the ruler\'s card back, and the door lists every card that moved', () => {
    const from = rulerOf(TOWN).faction;
    const there = change(TOWN, { kind: 'choose-ruler', power: 'Merchants' });
    const listed = there.delta.filter((l) => l.thing.kind === 'power' && l.field === 'desc').map((l) => l.thing.name).sort();
    const moved = there.town.settlement.powerStructure.factions.filter((f) => rowOf(TOWN, f.faction) && rowOf(TOWN, f.faction).desc !== f.desc).map((f) => f.faction).sort();
    expect(moved).toContain(from);
    expect(moved).toContain('Merchants');
    expect(listed).toEqual(moved);
    const back = change(there.town.settlement, { kind: 'choose-ruler', power: from }).town.settlement;
    expect(rowOf(back, from).desc).toBe(rowOf(TOWN, from).desc);
  });
});

describe('one answer for a birth and a change', () => {
  test('a birth\'s cards are those a change would lay, under occupiers and in a crisis too', () => {
    const born = [...SIZE_CARDS.map(([size, seed]) => forge(size, seed)), forgeIn('town', 'occupied', 'ck-33', { priorityMagic: 90 }), forgeIn('city', '', 'ck-154', { priorityMilitary: 10 }),
      ...['occupied', 'slave_revolt', 'mass_migration', 'wartime'].flatMap((crisis) => ['thorp', 'village', 'city'].map((size) => forgeIn(size, crisis, `one-answer-${crisis}-${size}`)))];
    for (const s of born) expect(powerCardsAnew({}, s), s.name).toBe(s);
  }, 60000);
  test('in an occupied place the watch and the church out and in again, and another crisis on and off, give every card back', () => {
    const s = forgeIn('town', 'occupied', 'ck-33', { priorityMagic: 90 });
    const cards = (r) => Object.fromEntries(r.powerStructure.factions.map((f) => [f.faction, f.desc]));
    const there = (...steps) => steps.reduce((now, step) => change(now, step).town.settlement, s);
    const watch = liveInstitutions(s).map((h) => h.name).find((name) => /watch$/i.test(name));
    const without = there({ kind: 'remove-institution', name: watch });
    expect(cards(without).Military).not.toBe(cards(s).Military);
    cardsAreTrue(without);
    expect(cards(there({ kind: 'remove-institution', name: watch }, { kind: 'add-institution', name: watch }))).toEqual(cards(s));
    expect(cards(there({ kind: 'add-crisis', type: 'famine' }, { kind: 'remove-crisis', type: 'famine' }))).toEqual(cards(s));
  }, 60000);
  test('Religion rules and the last of the clergy go: its card no longer says that clergy administer; they come back and it does', () => {
    for (const s of [TOWN, CITY]) {
      const ruled = change(s, { kind: 'choose-ruler', power: 'Religion' }).town.settlement;
      expect(rulerOf(ruled).desc.startsWith(HOLDER_LINES.religion)).toBe(true);
      const names = liveInstitutions(ruled).map((h) => h.name).filter((name) => /church|cathedral|monaster|priest|temple|shrine|chapel|friar/i.test(name));
      const without = names.reduce((now, name) => change(now, { kind: 'remove-institution', name }).town.settlement, ruled);
      expect([rulerOf(without).faction, standsHere(without).clergy], names.join()).toEqual(['Religion', false]);
      expect(rulerOf(without).desc).not.toMatch(/clergy/i);
      expect(POWER_DESCRIPTION_LINES.Religion).toContain(ownLineOf(rulerOf(without).desc));
      const back = [...names].reverse().reduce((now, name) => change(now, { kind: 'add-institution', name }).town.settlement, without);
      expect(rulerOf(back).desc).toBe(rulerOf(ruled).desc);
    }
  }, 60000);
  test('nothing but who stands here moved, and the cards follow: the priest gone, no card says what the clergy do', () => {
    const rows = [['Merchants', 50], ['Religion', 20], ['Military', 18]].map(([faction, power], i) => ({ faction, power, powerLabel: 'Moderate', isGoverning: i === 0, desc: '' }));
    const base = { ...copy(TOWN), institutions: [{ name: 'Town watch', category: 'Defense' }], npcs: [{ name: 'Ana', role: 'Priest' }] };
    const s = powerCardsAnew({}, { ...base, powerStructure: { ...base.powerStructure, factions: rows } });
    expect(rowOf(s, 'Military').desc).toContain('The watch deals with bodies and the clergy with minds');
    const alone = { ...s, npcs: [] };
    expect([standsHere(s).clergy, standsHere(alone).clergy]).toEqual([true, false]);
    expect(rowOf(powerCardsAnew(s, alone), 'Military').desc).not.toMatch(/clergy/);
  });
  test('a word that falls takes the line of the lower word, and that line too names no council where none sits', () => {
    const rows = (powerLabel, power) => [['Merchants', 50, 'Dominant'], ['Military', power, powerLabel]].map(([faction, share, word], i) => ({ faction, power: share, powerLabel: word, isGoverning: i === 0, desc: i ? 'Significant military presence; officers hold political influence disproportionate to formal civic rank.' : '' }));
    const at = (way) => { const base = { ...copy(TOWN), tier: 'town', institutions: [{ name: 'Town watch', category: 'Defense' }, { name: 'Garrison', category: 'Defense' }], npcs: [] }; const of = (list) => ({ ...base, powerStructure: { ...base.powerStructure, seat: { ...base.powerStructure.seat, way }, factions: list } });
      return rowOf(powerCardsAnew(of(rows('Significant', 30)), of(rows('Minor', 12))), 'Military').desc; };
    expect(at('council')).toMatch(/^Town watch; [^.]* reports to the council\./);
    expect(at('office')).toMatch(/^Town watch; [^.]* reports to the hall\./);
  });
});

describe('a step that leaves a power where it was', () => {
  test('a claim of its ladder that the step let fall is on the card again, only where word, seat and crises are what they were', () => {
    const CLAIM = 'Landed noble families, and those who live by their favour; hereditary rights, land rents, and marriage networks give them structural influence the seat cannot easily override.';
    const LOWER = 'Noble families with land and old privileges, and those who live by their favour; active in local politics.'; // SLIPS POWER 2026-12-25: nothing hereditary beside a member who came by road
    const at = (desc, powerLabel, more = {}) => ({ ...copy(CITY), institutions: [], ...more, powerStructure: { ...copy(CITY).powerStructure, factions: [{ faction: 'Merchants', power: 40, powerLabel: 'Strong', isGoverning: true, desc: '' }, { faction: 'Nobility', power: 18, powerLabel, desc }] } });
    const own = (before, after) => ownLineOf(rowOf(powerCardsAnew(before, after), 'Nobility').desc);
    expect(own(at(CLAIM, 'Significant'), at(LOWER, 'Significant'))).toBe(CLAIM);
    expect(own(at(CLAIM, 'Significant'), at(LOWER, 'Minor'))).toBe(LOWER);
    expect(own(at(LOWER, 'Significant'), at(LOWER, 'Significant', { institutions: [{ name: 'Garrison' }] }))).toBe(LOWER);
    const crisis = { stress: { type: 'famine' }, config: { ...copy(CITY).config, stressTypes: ['famine'], stressType: 'famine' } };
    expect(own(at(CLAIM, 'Significant'), at(LOWER, 'Significant', crisis))).toBe(LOWER);
    // a claim can rest on the road, the land or what it gives: where that has changed it is not put back
    const { config } = copy(CITY);
    for (const place of [{ config: { ...config, tradeRouteAccess: config.tradeRouteAccess === 'river' ? 'road' : 'river' } }, { config: { ...config, terrainType: 'elsewhere' } }, { config: { ...config, nearbyResources: [] } }, { tier: 'metropolis' }]) {
      expect(own(at(CLAIM, 'Significant'), at(LOWER, 'Significant', place)), JSON.stringify(Object.keys(place))).toBe(LOWER);
    }
  });
  test('a settlement no longer at a crossroads has no merchants who live by one', () => {
    let met = 0;
    const towns = ['crossroads-0', 'crossroads-1', 'crossroads-2'].map((name) => forgeIn('town', '', name, { tradeRouteAccess: 'crossroads', priorityEconomy: 90 }));
    for (const s of towns) {
      if (!/trade nexus|buy from one direction/.test(rowOf(s, 'Merchants')?.desc ?? '')) continue;
      met += 1;
      expect(rowOf(change(s, { kind: 'change-place', route: 'road' }).town.settlement, 'Merchants').desc).not.toMatch(/trade nexus|buy from one direction/);
    }
    expect(met, 'there are such merchants').toBeGreaterThan(0);
  }, 60000);
});

describe('a power its maker renamed', () => {
  const NEW = 'The Quill Table';
  const cards = (r) => r.powerStructure.factions.map((f) => [f.faction, f.desc]);
  const rename = (s, from, to) => change(s, { kind: 'rename-powers', renames: [[from, to]] }).town.settlement;
  test('is of its kind still at the next change: each card is the one it would have under the forge\'s name, but for the name', () => {
    for (const s of [TOWN, CITY]) {
      const step = { kind: 'add-crisis', type: ['famine', 'occupied'].find((c) => ![s.stress].flat().some((e) => e?.type === c)) };
      const plain = change(s, step).town.settlement;
      for (const name of [rulerOf(s).faction, 'Military', 'Merchants', 'Organized Crime'].filter((n, i, all) => rowOf(s, n) && all.indexOf(n) === i)) {
        // a word of a guard in the name makes nobody a guard
        for (const to of [NEW, 'The Rose Guard']) expect(cards(change(rename(s, name, to), step).town.settlement), `${name} as ${to}`).toEqual(cards(rename(plain, name, to)));
      }
    }
  }, 120000);
  test('and named back after a change and its way back, every card is as it was', () => {
    const s = CITY; const house = liveInstitutions(s).map((h) => h.name).find((name) => /watch$/i.test(name));
    for (const name of ['Artisans', 'Merchants', 'Military']) {
      const there = [{ kind: 'remove-institution', name: house }, { kind: 'add-institution', name: house }].reduce((now, step) => change(now, step).town.settlement, rename(s, name, 'The Rose Guard'));
      expect(cards(rename(there, 'The Rose Guard', name)), name).toEqual(cards(s));
    }
  }, 60000);
});

describe('a card laid twice says the same', () => {
  test('after a birth, and after a step that moves a word, a place, a ruler or who stands here', () => {
    const words = (s) => s.powerStructure.factions.map((f) => [f.faction, f.powerLabel]);
    let moved = 0; let steps = 0;
    const born = [TOWN, CITY, ...SIZE_CARDS.map((card) => forge(...card)), forgeIn('city', 'wartime', 'twice-0', { priorityReligion: 90 }), forgeIn('town', 'mass_migration', 'twice-1', { priorityMagic: 90 })];
    for (const s of born) {
      expect(powerCardsAnew({}, s), s.name).toBe(s);
      const houses = liveInstitutions(s).map((h) => h.name).filter((name) => /watch|garrison|church|priest|tower|mage|guild|militia/i.test(name) && !/^access/i.test(name)).slice(0, 5);
      const route = s.config.tradeRouteAccess === 'road' ? 'crossroads' : 'road';
      for (const step of [...houses.map((name) => ({ kind: 'remove-institution', name })), { kind: 'change-place', route }, { kind: 'change-place', threat: s.config.monsterThreat === 'plagued' ? 'heartland' : 'plagued' }, ...rulerChoicesOf(s).filter((c) => !c.on).slice(0, 2).map(({ id }) => ({ kind: 'choose-ruler', power: id }))]) {
        const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, step);
        if (!done.ok) continue;
        const next = done.town.settlement;
        steps += 1;
        moved += JSON.stringify(words(next)) === JSON.stringify(words(s)) ? 0 : 1;
        const again = powerCardsAnew({}, next);
        expect(again.powerStructure.factions.map((f) => f.desc), `${s.name}: ${JSON.stringify(step)}`).toEqual(next.powerStructure.factions.map((f) => f.desc));
      }
    }
    expect([steps > 40, moved > 10]).toEqual([true, true]);
  }, 120000);
  test('the word\'s own line that goes both ways, or speaks of people who are missing, is settled in the one laying', () => {
    const CHURCH = "Church holds substantial temporal power; tithes fund civic works and the clergy's opinion on appointments carries decisive weight.";
    const MAGES = 'Mages and arcane practitioners hold real influence through monopoly on magical services and the latent fear their capabilities inspire.';
    for (const [faction, desc, houses] of [['Religion', CHURCH, ['Parish church']], ['Arcane', MAGES, ["Wizard's tower"]], ['Arcane', MAGES, []]]) {
      const rows = [{ faction: 'Merchants', power: 12, powerLabel: 'Minor', isGoverning: true, desc: '' }, { faction, power: 12, powerLabel: 'Minor', desc }];
      const base = { ...copy(CITY), npcs: [], institutions: houses.map((name) => ({ name, category: 'Any' })) };
      const once = powerCardsAnew({}, { ...base, powerStructure: { ...base.powerStructure, factions: rows } });
      expect(powerCardsAnew({}, once).powerStructure.factions, `${faction} ${houses}`).toEqual(once.powerStructure.factions);
    }
  });
  test('nothing moved but who works magic here, and the card of the Arcane follows', () => {
    const rows = [{ faction: 'Merchants', power: 40, powerLabel: 'Strong', isGoverning: true, desc: '' }, { faction: 'Arcane', power: 10, powerLabel: 'Suppressed', desc: 'Magical practitioners are consulted but not formally empowered. Their influence is advisory, transactional, and quietly resented.' }];
    const base = { ...copy(TOWN), institutions: [], powerStructure: { ...copy(TOWN).powerStructure, factions: rows } };
    const [mage, nobody] = [[{ name: 'Ana', role: 'Court wizard' }], []].map((npcs) => ({ ...copy(base), npcs }));
    const without = powerCardsAnew(mage, nobody);
    expect(rowOf(without, 'Arcane').desc).toMatch(/^The arcane interest is consulted/);
    expect(rowOf(powerCardsAnew(without, { ...without, npcs: mage.npcs }), 'Arcane').desc).toMatch(/^Magical practitioners are consulted/);
  });
});

describe('a card speaks of what stands here', () => {
  const named = (s, kind) => liveInstitutions(s).map((h) => h.name).filter((name) => kind.test(name) && !/^access|tower/i.test(name));
  const through = (s, kind, names) => names.reduce((now, name) => change(now, { kind, name }).town.settlement, s);
  const cards = (s) => Object.fromEntries(s.powerStructure.factions.map((f) => [f.faction, f.desc]));
  test('the watch, the church or the garrison taken out: no card names it; put back: every card is as it was', () => {
    let gone = 0;
    // three places more, 2026-12-25 (SLIPS POWER): a card is called the watch's no longer where a garrison's people come first, so fewer of the five speak of it
    for (const [size, seed] of [...SIZE_CARDS.slice(1), ['city', 'ch-city-5'], ['town', 'ch-town-3'], ['village', 'ch-village-3']]) {
      const s = forge(size, seed);
      for (const [power, kind, line] of [['Military', /watch/i, /^(?:Town|City) watch;/], ['Religion', /church|cathedral|monaster|priest/i, /church|\bpriest is\b|^Clergy|local clergy/i], ['Military', /garrison/i, /garrison/i]]) {
        const names = named(s, kind);
        if (!names.length || !rowOf(s, power) || rowOf(s, power).isGoverning === true) continue;
        const without = through(s, 'remove-institution', names);
        if (rowOf(without, power)) expect(rowOf(without, power).desc, `${seed} without ${names}`).not.toMatch(line);
        cardsAreTrue(without);
        expect(rowOf(through(without, 'add-institution', [...names].reverse()), power).desc, `${seed} with ${names} again`).toBe(rowOf(s, power).desc);
        gone += line.test(rowOf(s, power).desc) ? 1 : 0;
      }
    }
    expect(gone, 'their cards spoke of it before').toBeGreaterThan(5);
  }, 120000);
  test('a garrison put in where no watch stands: the card no longer says that nobody does', () => {
    const s = forge('village', 'ch-village-0');
    expect(cards(s).Military).toMatch(/^No watch or patrol stands here/);
    expect(cards(change(s, { kind: 'add-institution', name: 'Garrison' }).town.settlement).Military).not.toMatch(/No watch or patrol/);
    // where the Military does not come to rule by it, the line is one of the ready ones
    const beside = forge('village', 'garrison-village-4');
    expect(cards(beside).Military).toMatch(/^No watch or patrol stands here/);
    const next = change(beside, { kind: 'add-institution', name: 'Garrison' }).town.settlement;
    expect(rowOf(next, 'Military').isGoverning === true).toBe(false);
    expect(POWER_DESCRIPTION_LINES.Military).toContain(ownLineOf(cards(next).Military));
  });
  test('a hamlet that gets a church has a hamlet priest', () => {
    const next = change(forge(...SIZE_CARDS[0]), { kind: 'add-institution', name: 'Parish church' }).town.settlement;
    expect(cards(next).Religion).toMatch(/^The hamlet priest is the most educated person for miles;/);
  });
  test('where neither a council nor an assembly governs no card speaks of the council, and back again it does', () => {
    const ways = new Set();
    for (const s of [TOWN, CITY]) {
      expect(['council', 'assembly']).toContain(s.powerStructure.seat.way);
      const spoken = Object.values(cards(s)).filter((desc) => /\bcouncil\b/.test(desc)).length;
      expect(spoken, s.name).toBeGreaterThan(0);
      for (const { id } of governmentChoicesOf(s).filter((c) => !c.on)) {
        const next = change(s, { kind: 'choose-government', name: id }).town.settlement;
        const { way } = next.powerStructure.seat;
        const said = Object.values(cards(next)).filter((desc) => /\bcouncil\b/.test(desc));
        if (['council', 'assembly'].includes(way)) expect(said.length, id).toBe(spoken); else expect(said, `${id} (${way})`).toEqual([]);
        ways.add(way);
        if (!['council', 'assembly'].includes(way)) expect(cards(change(next, { kind: 'choose-government', name: s.powerStructure.seat.name }).town.settlement), id).toEqual(cards(s));
      }
    }
    expect(ways.size).toBeGreaterThan(1);
  }, 120000);
  test('the artisans who are close behind push their decisions through the council only where one sits', () => {
    const at = (way) => { const rows = [['Merchants', 24], ['Artisans', 22], ['Gentry', 12]].map(([faction, power]) => ({ faction, power, desc: '', isGoverning: faction === 'Gentry' })); return standingToday({ factions: rows, seat: { way } }, [], 'Merchants'); };
    for (const way of ['council', 'assembly']) expect(at(way)).toContain('decision they try to push through council.');
    for (const way of ['crown', 'office', 'steward']) expect(at(way)).toMatch(/decision they try to push through\.$/);
  });
});

describe('a crisis\'s sentence follows what stands', () => {
  test('the last of the clergy go and it goes with them; they come back and it is there again', () => {
    const s = forgeIn('village', 'mass_migration', 'crisis-clergy-3');
    const CHARITY = /Charity among the new arrivals/;
    expect(rowOf(s, 'Religion').desc).toMatch(CHARITY);
    const names = liveInstitutions(s).map((h) => h.name).filter((name) => /church|priest|monaster/i.test(name) && !/^access/i.test(name));
    const without = names.reduce((now, name) => change(now, { kind: 'remove-institution', name }).town.settlement, s);
    expect(standsHere(without).clergy).toBe(false);
    expect(without.powerStructure.factions.map((f) => f.desc).join(' ')).not.toMatch(CHARITY);
    const back = [...names].reverse().reduce((now, name) => change(now, { kind: 'add-institution', name }).town.settlement, without);
    expect(rowOf(back, 'Religion').desc).toBe(rowOf(s, 'Religion').desc);
  }, 60000);
  test('the last armed people go and nobody is deployed; they come back and they are', () => {
    const s = forgeIn('town', 'slave_revolt', 'crisis-armed-0');
    const DEPLOYED = /It is fully taken up with containing the revolt\./;
    expect(rowOf(s, 'Military').desc).toMatch(DEPLOYED);
    const names = liveInstitutions(s).map((h) => h.name).filter((name) => /watch$|garrison|militia|mercenar|barracks/i.test(name));
    const without = names.reduce((now, name) => change(now, { kind: 'remove-institution', name }).town.settlement, s);
    expect(standsHere(without).armed, names.join()).toBe(false);
    expect(without.powerStructure.factions.map((f) => f.desc).join(' ')).not.toMatch(DEPLOYED);
    const back = [...names].reverse().reduce((now, name) => change(now, { kind: 'add-institution', name }).town.settlement, without);
    expect(rowOf(back, 'Military').desc).toBe(rowOf(s, 'Military').desc);
  }, 60000);
});

describe('any other change', () => {
  test('an institution put in, one taken out, and a crisis leave every card as it is so', () => {
    for (const s of [TOWN, CITY]) {
      const houses = liveInstitutions(s).map((h) => h.name);
      cardsAreTrue(change(s, { kind: 'remove-institution', name: houses[3] }).town.settlement);
      cardsAreTrue(change(s, { kind: 'add-crisis', type: ['under_siege', 'famine', 'occupied'].find((c) => ![s.stress].flat().some((e) => e?.type === c)) }).town.settlement);
    }
  });
  test('what a maker wrote of a power stays as they wrote it', () => {
    const s = copy(TOWN);
    applyUserEdit(rowOf(s, 'Merchants'), 'desc', 'They own the bridge, and everybody knows it.');
    const crisis = ['under_siege', 'famine', 'occupied'].find((c) => ![s.stress].flat().some((e) => e?.type === c));
    for (const step of [{ kind: 'choose-ruler', power: 'Merchants' }, { kind: 'remove-institution', name: liveInstitutions(s)[3].name }, { kind: 'add-crisis', type: crisis }]) {
      expect(rowOf(change(s, step).town.settlement, 'Merchants').desc, step.kind).toBe('They own the bridge, and everybody knows it.');
    }
  });
  test('what a maker wrote of a power that names another stays when that other leaves the list', () => {
    const words = 'They keep the bridge, and Arcane hate them for it.';
    const s = forgeIn('town', 'occupied', 'third-look-9', { priorityReligion: 30, priorityMagic: 96, priorityEconomy: 15, tradeRouteAccess: 'isolated' });
    applyUserEdit(rowOf(s, 'Merchants'), 'desc', words);
    const there = change(s, { kind: 'rename-powers', renames: [['Merchants', 'The Quill Table']] }).town.settlement;
    expect(rowOf(there, 'The Quill Table').desc).toBe(words);
    expect(rowOf(change(there, { kind: 'rename-powers', renames: [['The Quill Table', 'Merchants']] }).town.settlement, 'Merchants').desc).toBe(words);
  });
  test('a step that moves no power touches no card, and an older law has none of this', () => {
    expect(powerCardsAnew(TOWN, TOWN)).toBe(TOWN);
    const old = copy(TOWN); delete old.config._seatLawVersion;
    const moved = copy(old); rowOf(moved, 'Merchants').power += 9;
    expect(powerCardsAnew(old, moved)).toBe(moved);
  });
});

describe('the sentences on a power\'s place', () => {
  test('every sentence the writer has is known, so none stays behind', () => {
    const names = ['Merchants', 'Artisans', 'Gentry', 'Religion', 'Arcane', 'Military', 'Organized Crime', 'Officials'];
    const rng = createPRNG('every-sentence');
    const met = new Set();
    for (let i = 0; i < 600; i += 1) {
      const rows = names.map((faction) => ({ faction, power: Math.round(rng.random() * 40) + 1, desc: '', isGoverning: false })).sort((a, b) => b.power - a.power);
      rows[Math.floor(rng.random() * rows.length)].isGoverning = true;
      annotateFactionStanding(rows, { body: 'watch' }, { way: i % 2 ? 'council' : 'crown' });
      for (const f of rows) { expect(ownLineOf(`Its own line. ${f.desc}`), f.desc).toBe('Its own line.'); if (f.desc) met.add(f.desc); }
    }
    expect(met.size).toBeGreaterThan(60);
  });
});
