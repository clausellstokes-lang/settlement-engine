/**
 * conflictPeopleServed.test.js: WHO A READER'S PAGE NAMES FOR EACH POWER IN A CONFLICT (domain/people/pointPeople.js ::
 * readerPointPeopleOf), over generated settlements as a reader is served them: at rest, with the ties the maker may show shown, with a
 * point person's card closed, with the tie between the two closed, and with a leader ousted. HELD: the pair a reader's page names is the maker's own pair or
 * nobody, never another; it is read from the served record alone; and nobody is named whose card, place or tie that record does not hold.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { forged } from '../helpers/forgedTown.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { isHideableTie, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { oddsOfTie, pointPeopleOf, readerPointPeopleOf } from '../../src/domain/people/pointPeople.js';
import { pointLineOf, pointLineWords } from '../../src/domain/display/pointPeopleLine.js';
import { ALLEGIANCE_VECTORS } from '../../src/domain/people/allegiance.js';
import { mutateSettlement } from '../../src/domain/events/mutate.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {any[]} */ const TOWNS = [];
beforeAll(async () => {
  for (const size of SIZES) for (let i = 0; i < 6; i += 1) TOWNS.push(await forged(size, `served-${size}-${i}`, i === 5 ? ['occupied'] : i === 4 ? ['insurgency'] : []));
}, 300_000);

const wire = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** The record a reader is served, with the maker's own choices of what to close or show. @param {any} s @param {Array<{ address: string, hidden: boolean }>} choices */
const servedWith = (s, choices) => { const ov = writeShareVeil({}, choices); return wire(projectShareVeil(toPublicSafe(s, { memberOverrides: ov }), ov)); };
const ownOf = (/** @type {any} */ s, /** @type {any} */ c) => s.conflicts.find((/** @type {any} */ x) => x.issue === c.issue && String(x.parties) === String(c.parties));

/** Every conflict of a served record: its people are the maker's own or nobody, and each is in that record with the place and the tie. */
function held(/** @type {any} */ s, /** @type {any} */ served, /** @type {string} */ where) {
  let named = 0;
  for (const c of served.conflicts || []) {
    const theirs = readerPointPeopleOf(served, c);
    const line = pointLineWords(pointLineOf(served, c, { reader: true }));
    if (!theirs.standing) { expect(line, where).toBe(''); continue; }
    named += 1;
    const own = ownOf(s, c);
    expect(own, where).toBeTruthy();
    expect(theirs.people, `${where}: ${c.parties.join(' against ')}`).toEqual(pointPeopleOf(s, own).people);
    theirs.people.forEach((id, i) => {
      const card = served.npcs.find((/** @type {any} */ n) => n.id === id);
      // the card is served with its id and its name, and its first place in the power it stands for
      expect(card?.name, where).toBeTruthy();
      expect((card.memberships || []).some((/** @type {any} */ m) => m.power === c.parties[i] && m.rank === 1), where).toBe(true);
      expect(line, where).toContain(card.name);
    });
    // the tie that sets them at odds is one the served record holds
    expect(served.relationships.some((/** @type {any} */ t) => oddsOfTie(t) && [t.from, t.to].sort().join() === [...theirs.people].sort().join()), where).toBe(true);
  }
  return named;
}

describe('a reader is served the maker\'s own pair or nobody', () => {
  test('at rest', () => {
    let named = 0;
    let conflicts = 0;
    for (const s of TOWNS) { const served = wire(playersRecordAtRest(s)); conflicts += (served.conflicts || []).length; named += held(s, served, `${s.name} at rest`); }
    expect(conflicts).toBeGreaterThan(30);
    expect(named).toBeGreaterThan(5);
  });
  test('with the ties the maker may show, shown', () => {
    let named = 0;
    for (const s of TOWNS) {
      const shown = s.relationships.filter((/** @type {any} */ t) => isHideableTie(t)).map((/** @type {any} */ t) => ({ address: cardPartAddress('relationship', t), hidden: false })).filter((/** @type {any} */ x) => x.address);
      named += held(s, servedWith(s, shown), `${s.name} ties shown`);
    }
    expect(named).toBeGreaterThan(5);
  });
  test('a point person\'s card closed: that conflict names nobody, and no line holds the name', () => {
    let closed = 0;
    for (const s of TOWNS) {
      const rest = wire(playersRecordAtRest(s));
      for (const c of rest.conflicts || []) {
        const theirs = readerPointPeopleOf(rest, c);
        if (!theirs.standing) continue;
        const person = s.npcs.find((/** @type {any} */ n) => n.id === theirs.people[0]);
        const served = servedWith(s, [{ address: cardPartAddress('npc', person), hidden: true }]);
        const where = `${s.name}: ${person.name} closed`;
        held(s, served, where);
        const again = (served.conflicts || []).find((/** @type {any} */ x) => x.issue === c.issue && String(x.parties) === String(c.parties));
        if (again) expect(readerPointPeopleOf(served, again).standing, where).toBe(null);
        for (const x of served.conflicts || []) expect(pointLineWords(pointLineOf(served, x, { reader: true })), where).not.toContain(person.name);
        closed += 1;
      }
    }
    expect(closed).toBeGreaterThan(5);
  });
  test('the tie between the two closed: a reader\'s page names them only by a tie the reader\'s face holds', () => {
    let closed = 0;
    for (const s of TOWNS) {
      const rest = wire(playersRecordAtRest(s));
      for (const c of rest.conflicts || []) {
        const theirs = readerPointPeopleOf(rest, c);
        if (!theirs.standing) continue;
        const ties = s.relationships.filter((/** @type {any} */ t) => oddsOfTie(t) && [t.from, t.to].sort().join() === [...theirs.people].sort().join());
        const served = servedWith(s, ties.map((/** @type {any} */ t) => ({ address: cardPartAddress('relationship', t), hidden: true })));
        const where = `${s.name}: the tie of ${theirs.people.join(' and ')} closed`;
        held(s, served, where);
        const again = (served.conflicts || []).find((/** @type {any} */ x) => x.issue === c.issue && String(x.parties) === String(c.parties));
        // only a tie the reader's face holds can set the two at odds on a reader's page
        const still = served.relationships.some((/** @type {any} */ t) => oddsOfTie(t) && [t.from, t.to].sort().join() === [...theirs.people].sort().join());
        if (again) expect(readerPointPeopleOf(served, again).standing === null, where).toBe(!still);
        // and with no tie between the two on the reader's face, nobody is named
        const without = { ...served, relationships: served.relationships.filter((/** @type {any} */ t) => [t.from, t.to].sort().join() !== [...theirs.people].sort().join()) };
        if (again) expect(readerPointPeopleOf(without, again).standing, where).toBe(null);
        closed += 1;
      }
    }
    expect(closed).toBeGreaterThan(5);
  });
  test('a leader ousted: neither the maker\'s page nor the reader\'s names them, and the reader\'s page names the maker\'s own pair or nobody', () => {
    let ousted = 0;
    for (const s of TOWNS) {
      const rest = wire(playersRecordAtRest(s));
      const house = s.institutions?.[0]?.name;
      for (const c of rest.conflicts || []) {
        const theirs = readerPointPeopleOf(rest, c);
        if (!theirs.standing || !house) continue;
        // the leader answers to an institution in secret, and an event closes it: they are ousted (events/mutateEntities.js)
        const own = structuredClone(s);
        const leader = own.npcs.find((/** @type {any} */ n) => n.id === theirs.people[0]);
        leader.allegiance = { house, vector: ALLEGIANCE_VECTORS[0] };
        const next = mutateSettlement({ settlement: own, event: { id: 'e-ousted', type: 'REMOVE_INSTITUTION', targetId: house }, now: '2026-01-01T00:00:00.000Z' });
        const after = next.npcs.find((/** @type {any} */ n) => n.id === leader.id);
        if (after?.ousted !== true) continue;
        ousted += 1;
        const where = `${s.name}: ${leader.name} ousted`;
        const served = wire(playersRecordAtRest(next));
        held(next, served, where);
        for (const x of next.conflicts) expect(pointPeopleOf(next, x).people, where).not.toContain(leader.id);
        for (const x of served.conflicts || []) {
          expect(readerPointPeopleOf(served, x).people, where).not.toContain(leader.id);
          expect(pointLineWords(pointLineOf(served, x, { reader: true })), where).not.toContain(leader.name);
        }
      }
    }
    expect(ousted).toBeGreaterThan(5);
  });
  test('the first in rank alone is never a reader\'s line', () => {
    for (const s of TOWNS) {
      const served = wire(playersRecordAtRest(s));
      for (const c of served.conflicts || []) {
        const line = pointLineOf(served, c, { reader: true });
        if (line) expect([line.sides.length, line.tail !== '.']).toEqual([2, true]);
      }
    }
  });
});
