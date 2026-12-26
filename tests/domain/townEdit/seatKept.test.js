/**
 * seatKept.test.js: WHO HELD THE SEAT HOLDS IT AGAIN WHEN IT COMES BACK TO THEIR POWER. Another ruler chosen and the first one again; the
 * Occupiers come and gone; a crisis in between; the holder gone meanwhile; somebody put first by hand. The person, what they were called, the
 * government and its reasons, every power's figure and everybody's place are as they were; the door lists what moved; no reader is given it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { publicVeiledRecordOf, toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { seatCandidatesOf } from '../../../src/domain/dossier/seatHolder.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { quarrelIdOf } from '../../../src/domain/townEdit/peaceEnds.js';
import { seatMemoryOf } from '../../../src/domain/townEdit/seatKept.js';
import { calledAnewBetween, nameAtSize } from '../../../src/domain/seat/majorPowers.js';
import { powerNameWithArticle } from '../../../src/domain/display/powerSentenceName.js';
import { GOAL_FAMILY_LINES } from '../../../src/data/people/goalFamilies.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: [] }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
const change = (s, step) => {
  const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, step);
  expect(done.ok, `${JSON.stringify(step)}: ${done.code}`).toBe(true);
  return copy(done.town.settlement);
};
const choose = (s, power) => change(s, { kind: 'choose-ruler', power });
const crisis = (s, type, add = true) => change(s, { kind: add ? 'add-crisis' : 'remove-crisis', type });
const ruler = (s) => seatCandidatesOf(s)[0];
const rules = (s) => s.powerStructure.governingName;
const other = (s) => rulerChoicesOf(s).find((c) => !c.on).id;
/** All that has to be as it was: the government, the figures, the people's places and names. */
const standing = (s) => ({
  government: [s.powerStructure.government, ...['way', 'box', 'name', 'title', 'kind'].map((key) => s.powerStructure.seat[key]), s.powerStructure.seat.folk.name, s.powerStructure.seat.why?.way],
  reason: s.powerStructure.seat.why?.seat,
  powers: s.powerStructure.factions.map((f) => [f.faction, f.power, f.isGoverning === true]),
  people: s.npcs.map((p) => [p.id, p.role, p.title, p.institution, p.memberships, p.importance, p.structuralRank]),
});

/** Who quarrels with whom, and over what: the ranks are read off it. */
const quarrels = (s) => JSON.stringify((s.conflicts ?? []).map((c) => [c.parties, c.issue]));

/** @type {Array<[string, any]>} */
let TOWNS;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].flatMap((size) => [0, 1].map((n) => [`${size} ${n}`, forge(size, `seat-kept-${n}`)]));
}, 120000);

describe('the seat comes back', () => {
  test('another ruler, and the first one again', () => {
    for (const [at, s] of TOWNS) {
      const away = choose(s, other(s));
      expect(seatMemoryOf(away, rules(s)).id, at).toBe(ruler(s).id);
      expect(rules(away), at).not.toBe(rules(s));
      expect(standing(choose(away, rules(s))), at).toEqual(standing(s));
    }
  }, 120000);

  test('another ruler, and the first one again: the conflicts whole, in both their homes, and the wants of those who spoke of them', () => {
    let ended = 0, passed = 0;
    for (const [at, s] of TOWNS) {
      for (const { id: power } of rulerChoicesOf(s).filter((c) => !c.on)) {
        const away = choose(s, power);
        if (!rulerChoicesOf(away).some((c) => c.id === rules(s) && !c.on)) continue;
        const kept = away.townPlaces?.goneQuarrels ?? [];
        ended += kept.filter((m) => !m.now).length; passed += kept.filter((m) => m.now).length;
        const back = choose(away, rules(s));
        expect([back.conflicts, back.powerStructure.conflicts], `${at}, ${power}`).toEqual([s.conflicts, s.conflicts]);
        expect(back.townPlaces?.goneQuarrels, `${at}, ${power}`).toBeUndefined();
      }
    }
    expect([ended > 0, passed > 0], JSON.stringify({ ended, passed })).toEqual([true, true]);
  }, 240000);

  test('a want that spoke of a conflict which went with the seat is the want it was, once the first ruler rules again', () => {
    let seen = 0;
    for (const [at, born] of TOWNS) {
      const first = rules(born);
      for (const c of born.conflicts.filter((x) => x.parties.includes(first))) {
        const rival = c.parties.find((name) => name !== first);
        const person = born.npcs.find((p) => !p._userEdits && p.memberships?.some((m) => m.power === rival));
        if (!person) continue;
        // their want speaks of the conflict, as the writers' own table fills it
        const s = copy(born);
        const card = s.npcs.find((p) => p.id === person.id);
        const issue = `${String(c.issue).charAt(0).toLowerCase()}${String(c.issue).slice(1)}`;
        card.goal = { ...card.goal, short: String(GOAL_FAMILY_LINES.POWER.conflict.short[0]).replace('{rival}', powerNameWithArticle(first)).replace('{issue}', issue),
          intent: { ...card.goal?.intent, short: { family: 'POWER', kind: 'conflict', target: { kind: 'power', id: first } } } };
        const of = (t) => t.npcs.find((p) => p.id === card.id)?.goal;
        for (const { id: power } of rulerChoicesOf(s).filter((x) => !x.on)) {
          const away = choose(s, power);
          const kept = away.townPlaces?.goneQuarrels ?? [];
          if (!kept.some((m) => (m.wants ?? []).some((w) => w.id === String(card.id))) || !rulerChoicesOf(away).some((x) => x.id === first && !x.on)) continue;
          expect(of(away), `${at}, ${power}`).not.toEqual(card.goal);
          expect(of(choose(away, first)), `${at}, ${power}`).toEqual(card.goal);
          seen += 1;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, 240000);

  test('a small place whose first ruler has gone is made a town: the same power, under the name it bears there, has its conflict again', () => {
    let seen = 0;
    for (const [at, s] of TOWNS.filter(([name]) => /^(?:thorp|hamlet|village)/.test(name))) {
      const first = rules(s);
      for (const { id: power } of rulerChoicesOf(s).filter((c) => !c.on)) {
        const away = choose(s, power);
        const kept = (away.townPlaces?.goneQuarrels ?? []).filter((m) => !m.now && m.was.parties.includes(first));
        if (!kept.length) continue;
        const town = change(away, { kind: 'change-place', size: 'town', population: 2400 });
        const there = nameAtSize(first, 'town');
        if (there === first || !rulerChoicesOf(town).some((c) => c.id === there && !c.on)) continue;
        const back = choose(town, there);
        const names = new Map(calledAnewBetween(s, back));
        const today = (name) => (name === first ? there : names.get(name) ?? name);
        for (const { was } of kept) {
          if (town.conflicts.some((c) => c.issue === was.issue)) continue; // the town's own working drew that issue meanwhile
          expect(back.conflicts.map((c) => [c.parties, c.issue]), `${at}, ${power}`).toContainEqual([was.parties.map(today), was.issue]);
          seen += 1;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, 240000);

  test('the Occupiers come and gone, on their own and after two changes of ruler', () => {
    let whole = 0;
    for (const [at, s] of TOWNS) {
      expect(standing(crisis(crisis(s, 'occupied'), 'occupied', false)), at).toEqual(standing(s));
      const second = choose(s, other(s));
      const freed = crisis(crisis(second, 'occupied'), 'occupied', false);
      expect(standing(freed), `${at}, under ${rules(second)}`).toEqual(standing(second));
      const back = choose(freed, rules(s));
      const [now, was] = [standing(back), standing(s)];
      // a quarrel that the occupation left behind weighs in the ranks of whoever serves both powers: the names and the places of work stay
      if (quarrels(back) === quarrels(s)) whole += 1;
      else for (const x of [now, was]) x.people = x.people.map((p) => p.slice(0, 4));
      expect(now, `${at}, ${rules(s)} again`).toEqual(was);
    }
    expect(whole, 'NOT VACUOUS: the ranks too, where no quarrel is new').toBeGreaterThan(5);
  }, 120000);

  test('another government of the same power, and the first one again: its ruler has their title, and it has its reasons', () => {
    let done = 0;
    for (const [at, s] of TOWNS) {
      const was = governmentChoicesOf(s).find((c) => c.on);
      const next = governmentChoicesOf(s).find((c) => !c.on);
      if (!was || !next) continue;
      const govern = (/** @type {any} */ x, /** @type {any} */ c) => change(x, { kind: 'choose-government', name: c.id });
      expect(standing(govern(govern(s, next), was)), at).toEqual(standing(s));
      done += 1;
    }
    expect(done, 'NOT VACUOUS').toBeGreaterThan(9);
  }, 120000);

  test('a quarrel of the others that came under another ruler goes when the first one is seated again, but for one that is its maker\'s', () => {
    const key = (/** @type {any} */ c) => JSON.stringify([[...c.parties].sort(), c.issue]);
    let raised = 0;
    for (const [at, s] of TOWNS.filter(([, x]) => x.powerStructure.seat.kind === 'government')) {
      const under = crisis(choose(s, other(s)), 'famine');
      const between = choose(s, other(s)).conflicts.map(key);
      const came = under.conflicts.filter((/** @type {any} */ c) => !between.includes(key(c)) && !c.parties.includes(rules(s)));
      if (!came.length) continue;
      raised += 1;
      const after = choose(under, rules(s));
      expect(after.conflicts.map(key).filter((/** @type {string} */ k) => came.map(key).includes(k)), at).toEqual([]);
      // chosen by its maker, or with words of its maker's on it, it stands
      const theirs = { ...under, townPlaces: { ...under.townPlaces, madeQuarrels: came.map((/** @type {any} */ c) => ({ issue: c.issue })) } };
      expect(choose(theirs, rules(s)).conflicts.map(key), `${at}, chosen`).toEqual(expect.arrayContaining(came.map(key)));
      const row = { id: 'r', name: s.name, settlement: copy(under), dossier_edits: came.map((/** @type {any} */ c) => ({ part: `card:conflict:${quarrelIdOf(c)}`, text: 'Mine.' })) };
      const written = applyTownChange(row, { kind: 'choose-ruler', power: rules(s) });
      expect(written.town.settlement.conflicts.map(key), `${at}, written on`).toEqual(expect.arrayContaining(came.map(key)));
    }
    expect(raised, 'NOT VACUOUS').toBeGreaterThan(0);
  }, 120000);

  test('the Elders, on the list again, have their part of the whole where the others have moved', () => {
    let elders = 0;
    for (const [at, s] of TOWNS.filter(([, x]) => x.powerStructure.seat.kind === 'government')) {
      const part = (x) => x.powerStructure.factions.find((f) => f.faction === rules(s)).power;
      const back = choose(crisis(choose(s, other(s)), 'famine'), rules(s));
      expect(Math.abs(part(back) - part(crisis(s, 'famine'))), `${at}: the figure they have in the same famine without the change`).toBeLessThanOrEqual(1);
      expect(back.powerStructure.factions.reduce((n, f) => n + f.power, 0), at).toBe(100);
      elders += 1;
    }
    expect(elders).toBeGreaterThan(4);
  }, 60000);
});

describe('what the memory never does', () => {
  test('one who is gone is not brought back, and one a maker put first stays first', () => {
    const [, s] = TOWNS.find(([at]) => at === 'town 0');
    const power = rules(s);
    const away = choose(s, other(s));
    const gone = choose(change(away, { kind: 'remove-person', id: ruler(s).id }), power);
    expect(gone.npcs.some((p) => p.id === ruler(s).id)).toBe(false);
    expect(JSON.stringify(gone.townPlaces), 'the memory holds no word of them').not.toContain(ruler(s).id);
    expect(JSON.stringify(away.townPlaces), 'anchored: it named them while they lived here').toContain(ruler(s).id);
    expect(ruler(gone)?.id).toBeTruthy();
    const held = copy(away);
    const chosen = held.npcs.find((p) => p.id !== ruler(s).id && p.memberships.some((m) => m.power === power));
    for (const p of held.npcs) p.memberships = p.memberships.map((m) => (m.power === power && m.rank === 1 ? { ...m, rank: null } : m));
    chosen.memberships.find((m) => m.power === power).rank = 1;
    chosen.handPlaces = [power];
    expect(ruler(choose(held, power)).id).toBe(chosen.id);
  });

  test('no reader is given it', () => {
    const [, s] = TOWNS.find(([at]) => at === 'city 0');
    const crime = choose(choose(s, 'Organized Crime'), rules(s));
    expect(seatMemoryOf(crime, 'Organized Crime').power, 'anchored: the maker\'s record holds it').toBe('Organized Crime');
    for (const of of [toPublicSafe, (/** @type {any} */ x) => toPublicSafe(x, { full: true }), publicVeiledRecordOf]) {
      const given = of(copy(crime));
      expect(given.name, 'anchored: the copy is this settlement\'s').toBe(s.name);
      expect(Object.keys(given)).not.toContain('townPlaces');
    }
  });
});
