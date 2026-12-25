/**
 * placesAnew.test.js: EVERYBODY IN THEIR PLACE AFTER EVERY CHANGE (RANKS B, C and D, the owner's word of 2026-12-24). One function does at a
 * step's end what it does at a birth, whatever the change was; the delta names whoever moved; and a thing taken out and put back leaves
 * everybody where they stood, with the ties and the powers' figures as they were.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { cardPartAddress } from '../../../src/domain/editKit/partFields.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { tieChoices } from '../../../src/domain/townEdit/setTie.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { figuresOf, leansFalsely, placeFaults, placesByPerson } from '../../helpers/placesHold.js';
import { oneStepOfEach } from './oneStepOfEach.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (let n = 0; n < 20; n += 1) TOWNS.push(copy(generateSettlementPipeline({ ...birthConfig({ settType: SIZES[n % 6] }), _seatLawVersion: 3 }, null, { seed: `places-${n}`, customContent: {} })));
}, 120_000);
const row = (s, edits) => ({ id: 'r', name: s.name, settlement: copy(s), ...(edits ? { dossier_edits: edits } : {}) });
/** One change through the door, listed whole; null where this settlement refuses it. */
const change = (s, step, edits) => {
  const done = applyTownChange(row(s, edits), step);
  if (!done.ok) return null;
  return { s: done.town.settlement, delta: done.delta };
};
const standing = (s) => ({ places: placesByPerson(s), bands: Object.fromEntries(s.npcs.map((c) => [c.id, [c.importance, c.structuralRank]])), ties: s.relationships, figures: figuresOf(s) });
const tieId = (tie) => cardPartAddress('relationship', tie).replace(/^card:[a-z]+:/, '');

describe('after every change the places hold', () => {
  test.each([0, 1, 2, 3, 4, 5])('one change of every kind, settlement %i: the seat has its first, nobody leads two powers, no tie leans on a place not held, no figure moves by more than a tenth', (n) => {
    const s = TOWNS[n];
    let done = 0;
    for (const step of oneStepOfEach(s)) {
      const next = change(s, step);
      if (!next) continue;
      expect([step.kind, placeFaults(next.s)]).toEqual([step.kind, []]);
      // whoever moved is named, by the field that moved
      const [was, now] = [placesByPerson(s), placesByPerson(next.s)];
      const movedPeople = Object.keys(was).filter((id) => now[id] && JSON.stringify(now[id]) !== JSON.stringify(was[id]));
      if (!/^(rename|choose)/.test(step.kind)) {
        for (const id of movedPeople) expect(next.delta.some((l) => l.op === 'change' && l.thing.kind === 'person' && l.thing.id === id && l.field === 'memberships'), `${step.kind}: ${id}`).toBe(true);
      }
      done += 1;
    }
    expect(done, 'NOT VACUOUS').toBeGreaterThan(10);
  }, 60_000);

  test('a run of changes, one after another', () => {
    for (const s of TOWNS.slice(1, 5)) {
      let now = s;
      for (const step of [{ kind: 'add-crisis', type: 'famine' }, { kind: 'add-person', role: 'the fishmonger', institution: s.institutions[0].name }, { kind: 'remove-person', id: s.npcs[0].id }, { kind: 'remove-institution', name: s.institutions.at(-1).name }, { kind: 'remove-crisis', type: 'famine' }]) {
        now = change(now, step)?.s ?? now;
        expect([step.kind, placeFaults(now)]).toEqual([step.kind, []]);
      }
    }
  }, 60_000);
});

describe('taken out and put back, everybody stands where they stood', () => {
  test('an institution nobody speaks for', () => {
    let done = 0;
    for (const s of TOWNS) {
      const faced = new Set(s.npcs.map((c) => c.institution?.key));
      for (const { name } of s.institutions.filter((i) => !faced.has(i.name)).slice(0, 2)) {
        const out = change(s, { kind: 'remove-institution', name });
        const back = out && change(out.s, { kind: 'add-institution', name });
        if (!back || back.s.npcs.length !== s.npcs.length) continue;
        expect(standing(back.s), `${s._seed} ${name}`).toEqual(standing(s));
        done += 1;
      }
    }
    expect(done, 'NOT VACUOUS').toBeGreaterThan(10);
  }, 110_000);

  test('a person who came and left', () => {
    let done = 0;
    let moved = 0;
    for (const s of TOWNS) {
      const added = change(s, { kind: 'add-person', role: 'the fishmonger', institution: s.institutions[0].name });
      if (!added) continue;
      const who = added.s.npcs.find((c) => !s.npcs.some((x) => x.id === c.id));
      const back = change(added.s, { kind: 'remove-person', id: who.id });
      expect(standing(back.s), s._seed).toEqual(standing(s));
      if (added.delta.some((l) => l.cause === 'rank_closed')) moved += 1;
      done += 1;
    }
    expect([done > 15, moved > 0], 'NOT VACUOUS').toEqual([true, true]);
  }, 110_000);

  test('a crisis that came and left', () => {
    let done = 0;
    for (const s of TOWNS) {
      const added = change(s, { kind: 'add-crisis', type: 'famine' });
      const back = added && change(added.s, { kind: 'remove-crisis', type: 'famine' });
      if (!back || back.s.npcs.length !== s.npcs.length) continue;
      expect(standing(back.s), s._seed).toEqual(standing(s));
      done += 1;
    }
    expect(done, 'NOT VACUOUS').toBeGreaterThan(10);
  }, 110_000);

  test('a tie given another kind and its own again', () => {
    let done = 0;
    let peace = 0;
    for (const s of TOWNS) for (const tie of s.relationships.filter((t) => !t.covert).slice(0, 6)) {
      const may = tieChoices(s, tieId(tie));
      const other = may?.kinds.find((k) => k.fits && k.key !== tie.archetypeKey);
      if (!other || !may.kinds.some((k) => k.fits && k.key === tie.archetypeKey)) continue;
      const out = change(s, { kind: 'set-tie', id: tieId(tie), from: may.from, to: may.to, tie: other.key });
      const now = out?.s.relationships.find((t) => t.from === tie.from && t.archetypeKey === other.key);
      const back = now && change(out.s, { kind: 'set-tie', id: tieId(now), from: may.from, to: may.to, tie: tie.archetypeKey });
      const again = back?.s.relationships.find((t) => t.from === tie.from && t.archetypeKey === tie.archetypeKey);
      if (!again || again.strength !== tie.strength) continue; // the tie's writer deals the strength
      const others = (x) => ({ ...standing(x), ties: x.relationships.filter((t) => t.from !== tie.from) });
      // SET TO THE NEW TRUTH (the owner's word of 2026-12-25, peace ends a conflict): a tie made friendly may end the conflict its two stood for; an
      // ended conflict does not begin again when the tie is made its own again, so there the places need not be the same, and the conflict stays ended
      if (out.s.conflicts.length < s.conflicts.length) {
        expect(out.delta.some((l) => l.op === 'remove' && l.thing.kind === 'quarrel' && l.cause === 'peace_made'), `${s._seed} ${tie.id}`).toBe(true);
        expect(back.s.conflicts, `${s._seed} ${tie.id}`).toEqual(out.s.conflicts);
        peace += 1;
        continue;
      }
      expect(others(back.s), `${s._seed} ${tie.id}`).toEqual(others(s));
      done += 1;
    }
    expect(done, 'NOT VACUOUS').toBeGreaterThan(5);
    expect(peace, 'NOT VACUOUS: a tie made friendly ended a conflict').toBeGreaterThan(0);
  }, 110_000);
});

describe('a tie its maker chose or wrote words on', () => {
  test('stays as it is, whatever the places become', () => {
    let done = 0;
    for (const s of TOWNS) for (const tie of s.relationships.filter((t) => ['patron_favour', 'elder_counsel', 'precedence_rivals'].includes(t.archetypeKey) && !t.covert).slice(0, 3)) {
      // the one named first leaves every place: the tie would follow
      const low = tie.from;
      const planted = { ...copy(s) };
      for (const c of planted.npcs) if ([tie.from, tie.to].includes(c.id)) c.memberships = [];
      const edits = [{ part: `card:relationship:${tie.id}`, field: ['description'], words: 'Their own words.' }];
      const step = { kind: 'add-person', role: 'the fishmonger', institution: s.institutions[0].name };
      const [plain, worded] = [change(planted, step), change(planted, step, edits)];
      if (!plain || !worded || !leansFalsely(planted, tie)) continue;
      const kindIn = (x) => x.s.relationships.find((t) => t.id === tie.id).archetypeKey;
      expect(kindIn(plain), low).not.toBe(tie.archetypeKey);
      expect(kindIn(worded)).toBe(tie.archetypeKey);
      done += 1;
    }
    expect(done, 'NOT VACUOUS').toBeGreaterThan(5);
  }, 60_000);

  test('one chosen by hand is marked, listed, and not asked again', () => {
    let done = 0;
    for (const s of TOWNS.slice(1)) {
      const found = s.relationships.filter((t) => !t.covert).map((t) => [t, tieChoices(s, tieId(t))]).find(([t, m]) => m?.kinds.some((k) => k.fits && k.key !== t.archetypeKey));
      if (!found) continue;
      const [tie, may] = found;
      const next = change(s, { kind: 'set-tie', id: tieId(tie), from: may.from, to: may.to, tie: may.kinds.find((k) => k.fits && k.key !== tie.archetypeKey).key });
      expect(unlistedDifferences(s, next.s, next.delta)).toEqual([]);
      expect(next.s.townPlaces.made).toHaveLength(1);
      expect(placeFaults(next.s)).toEqual([]);
      done += 1;
    }
    expect(done, 'NOT VACUOUS').toBeGreaterThan(5);
  }, 60_000);
});
