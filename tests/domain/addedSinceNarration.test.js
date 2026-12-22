/**
 * MEND 2 (R), sheet 10, row 1182: what the maker added since the narration, told from the marks Edit mode itself leaves. Every
 * addition below is a real one, through the edit's own door (domain/townEdit/door.js), on a town the simulator made.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { goodsUniverse } from '../../src/domain/townEdit/goodFit.js';
import { addedSinceNarration } from '../../src/domain/addedSinceNarration.js';
import { forgeTowns, frozenSave } from './townEdit/townEditTowns.js';

let town;
const copy = (v) => JSON.parse(JSON.stringify(v));
const change = (s, c) => { const r = applyTownChange(frozenSave(s), c); expect(r.ok, JSON.stringify([c, r.code])).toBe(true); return r.town.settlement; };
beforeAll(() => { town = forgeTowns().find((t) => t.label === 'village/hills/river').settlement; }, 600_000);

describe('what was added since the narration', () => {
  const additions = () => {
    const good = goodsUniverse().map((g) => g.label).find((label) => applyTownChange(frozenSave(town), { kind: 'add-export', label }).ok);
    expect(good).toBeTruthy();
    return [
      { kind: 'add-institution', name: 'Pawnbroker' },
      { kind: 'add-person', role: 'the fishmonger', institution: null },
      { kind: 'add-crisis', type: 'under_siege' },
      { kind: 'add-export', label: good },
    ];
  };

  it('nothing added: nothing said, on the page as it was narrated and with no narration at all', () => {
    expect(addedSinceNarration(town, copy(town))).toBe(false);
    expect(addedSinceNarration(town, null)).toBe(false);
  });

  it('an institution, a person, a crisis, a trade good: each is told, and once narrated in it is not', () => {
    for (const c of additions()) {
      const now = change(town, c);
      expect(addedSinceNarration(now, copy(town)), c.kind).toBe(true);
      expect(addedSinceNarration(now, copy(now)), `${c.kind}, narrated again`).toBe(false);
    }
  });

  it('a second one after a narration that holds the first is told', () => {
    const [house, person] = additions();
    const first = change(town, house);
    expect(addedSinceNarration(change(first, person), copy(first))).toBe(true);
  });

  it('something taken out since is no addition', () => {
    const name = town.institutions.map((i) => i.name).find((n) => applyTownChange(frozenSave(town), { kind: 'remove-institution', name: n }).ok);
    expect(addedSinceNarration(change(town, { kind: 'remove-institution', name }), copy(town))).toBe(false);
  });
});
