/**
 * AN INSTITUTION OUT AND IN AGAIN (houseKept.js; COHERENCE, 2026-12-24). "Take something out and put it back, and everyone stands where they
 * stood.": the same people at their old place, their ties, their words, their place in the powers and the seat; and what changed in between is
 * followed, never undone.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { seatCandidatesOf } from '../../../src/domain/dossier/seatHolder.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { houseMemoryOf } from '../../../src/domain/townEdit/houseKept.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed) => copy(generateSettlementPipeline({ ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: [] }), _seatLawVersion: 3 }, null, { seed, customContent: {} }));
const made = (s, change) => {
  const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, change);
  expect(done.ok, `${change.kind}: ${done.code}`).toBe(true);
  return done;
};
const step = (s, change) => copy(made(s, change).town.settlement);
/** The same, with everything it changed on its list. */
const listed = (s, change) => {
  const done = made(s, change);
  const after = copy(done.town.settlement);
  expect(unlistedDifferences(s, after, done.delta)).toEqual([]);
  return after;
};
const out = (s, name) => listed(s, { kind: 'remove-institution', name });
const back = (s, name) => listed(s, { kind: 'add-institution', name });
const rulerOf = (s) => seatCandidatesOf(s)[0];
/** The people, their ties, the powers and all the settlement remembers. */
const standing = (s) => ({ people: s.npcs, ties: s.relationships, powers: s.powerStructure, conflicts: s.conflicts, institutions: s.institutions, gone: s.goneInstitutions, remembered: s.townPlaces, tie: s.prominentRelationship, settings: [s.config, s._config] });
/** An institution whose person has a tie of their own to somebody of another one, and is not the ruler's. */
const withPerson = (s) => {
  const ruler = rulerOf(s);
  return s.npcs.find((p) => p.institution?.kind === 'house' && p.id !== ruler?.id && p.institution.key !== ruler?.institution?.key
    && s.npcs.filter((q) => q.institution?.key === p.institution.key).length === 1
    && s.relationships.some((t) => t.from === p.id && s.npcs.find((q) => q.id === t.to)?.institution?.key !== p.institution.key));
};
const tieOf = (s, id) => s.relationships.find((t) => t.from === id);
beforeAll(loadGenerationLawPayloads);

describe('an institution taken out and put back', () => {
  test.each([['hamlet', 'kept-1'], ['village', 'kept-2'], ['town', 'kept-3'], ['city', 'kept-4']])('a %s (%s): everybody stands where they stood', (size, seed) => {
    const s = forge(size, seed);
    const person = withPerson(s);
    const names = [person.institution.key, rulerOf(s)?.institution?.kind === 'house' ? rulerOf(s).institution.key : null].filter(Boolean);
    for (const name of names) {
      const gone = out(s, name);
      expect(gone.npcs.some((p) => p.institution?.key === name)).toBe(false);
      expect(houseMemoryOf(gone, name)?.people.length).toBeGreaterThan(0);
      expect([name, standing(back(gone, name))]).toEqual([name, standing(s)]);
    }
  });

  test('two out, and in again in either order', () => {
    const s = forge('town', 'kept-3');
    const [one, two] = [withPerson(s).institution.key, rulerOf(s).institution.key];
    const both = out(out(s, one), two);
    for (const [first, second] of [[two, one], [one, two]]) {
      const again = back(back(both, first), second);
      expect(again.npcs.map((p) => p.id).sort()).toEqual(s.npcs.map((p) => p.id).sort());
      expect(rulerOf(again)?.id).toBe(rulerOf(s).id);
      expect(again.townPlaces?.houses).toBeUndefined();
    }
    expect(standing(back(back(both, two), one))).toEqual(standing(s));
  });
});

describe('what changed in between is followed', () => {
  const start = () => { const s = forge('town', 'kept-3'); const person = withPerson(s); return { s, person, name: person.institution.key, gone: out(s, person.institution.key) }; };

  test('whoever they are tied to has another name now', () => {
    const { s, person, name, gone } = start();
    const other = tieOf(s, person.id).to;
    const again = back(step(gone, { kind: 'set-person-attribute', id: other, attribute: 'name', value: 'Quill Ashgrove' }), name);
    const tie = tieOf(again, person.id);
    expect([tie.to, tie.npc2Name, tie.typeName]).toEqual([other, 'Quill Ashgrove', tieOf(s, person.id).typeName]);
    expect(tie.description).toContain('Quill Ashgrove');
    expect(tie.description).not.toContain(tieOf(s, person.id).npc2Name);
  });

  test('whoever they were tied to has left: they find another', () => {
    const { s, person, name, gone } = start();
    const other = tieOf(s, person.id).to;
    const again = back(step(gone, { kind: 'remove-person', id: other }), name);
    expect(again.npcs.some((p) => p.id === person.id)).toBe(true);
    expect([other, undefined]).not.toContain(tieOf(again, person.id)?.to);
  });

  test('their power has another name now', () => {
    const { s, person, name, gone } = start();
    const [place] = person.memberships;
    const again = back(step(gone, { kind: 'rename-powers', renames: [[place.power, 'The Quill Compact']] }), name);
    const now = again.npcs.find((p) => p.id === person.id).memberships;
    expect(now.map((m) => [m.power, m.share])).toEqual(person.memberships.map((m) => [m.power === place.power ? 'The Quill Compact' : m.power, m.share]));
    expect(again.npcs.flatMap((p) => p.memberships.map((m) => m.power))).not.toContain(place.power);
    expect(s.powerStructure.factions.map((f) => f.faction)).toContain(place.power);
  });

  test('another ruler has been chosen: the one who comes back does not rule', () => {
    const s = forge('town', 'kept-3');
    const ruler = rulerOf(s);
    const gone = out(s, ruler.institution.key);
    const again = back(step(gone, { kind: 'choose-ruler', power: rulerChoicesOf(gone).find((c) => !c.on).id }), ruler.institution.key);
    expect(again.npcs.some((p) => p.id === ruler.id)).toBe(true);
    expect(rulerOf(again)?.id).not.toBe(ruler.id);
  });

  test('somebody else bears their name now: the institution is given a new person', () => {
    const { s, person, name, gone } = start();
    const other = gone.npcs.find((p) => p.institution?.kind === 'house');
    const again = back(step(gone, { kind: 'set-person-attribute', id: other.id, attribute: 'name', value: person.name.replace(/\s*\(.*\)$/, '') }), name);
    expect(again.npcs.some((p) => p.id === person.id)).toBe(false);
    expect(again.npcs.filter((p) => p.institution?.key === name)).toHaveLength(1);
    expect(s.npcs.some((p) => p.id === person.id)).toBe(true);
  });
});
