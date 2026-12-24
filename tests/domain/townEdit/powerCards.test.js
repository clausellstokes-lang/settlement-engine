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
import { createPRNG } from '../../../src/kernel/prng.js';

const SIZE_CARDS = [['hamlet', 'hamlet-priest-0'], ['village', 'ch-village-0'], ['town', 'ch-town-2'], ['city', 'ch-city-0'], ['metropolis', 'ch-metro-0']];
const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed) => copy(generateSettlementPipeline({ settType, _seatLawVersion: 3 }, null, { seed, customContent: {} }));
const rowOf = (s, name) => s.powerStructure.factions.find((f) => f.faction === name);
const rulerOf = (s) => s.powerStructure.factions.find((f) => f.isGoverning);
const change = (s, step) => { const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, step); expect(done.ok, `${JSON.stringify(step)}: ${done.code}`).toBe(true); return done; };
let TOWN; let CITY;
beforeAll(() => { TOWN = forge('town', 'ch-town-2'); CITY = forge('city', 'ch-city-0'); }, 60000);

/** Every card of a record says what is so of its power. */
function cardsAreTrue(s) {
  for (const f of s.powerStructure.factions) {
    const line = HOLDER_LINES[GRID_POWER_OF_ROW[f.faction]];
    if (f.isGoverning && f.faction !== 'The Occupiers') expect(f.desc.startsWith(line), `${f.faction} rules: ${f.desc}`).toBe(true);
    if (!f.isGoverning) expect(Object.values(HOLDER_LINES).some((l) => f.desc.startsWith(l)), `${f.faction}: ${f.desc}`).toBe(false);
    const place = standingToday(s.powerStructure, liveInstitutions(s), f.faction);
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

describe('a card speaks of what stands here', () => {
  const named = (s, kind) => liveInstitutions(s).map((h) => h.name).filter((name) => kind.test(name) && !/^access|tower/i.test(name));
  const through = (s, kind, names) => names.reduce((now, name) => change(now, { kind, name }).town.settlement, s);
  const cards = (s) => Object.fromEntries(s.powerStructure.factions.map((f) => [f.faction, f.desc]));
  test('the watch, the church or the garrison taken out: no card names it; put back: every card is as it was', () => {
    let gone = 0;
    for (const [size, seed] of SIZE_CARDS.slice(1)) {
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
