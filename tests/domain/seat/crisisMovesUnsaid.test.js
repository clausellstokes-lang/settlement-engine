/**
 * tests/domain/seat/crisisMovesUnsaid.test.js: the page's half of what migration 260 guarantees of the houses' moves in a crisis. On the
 * reader's face no move speaks of a house or a power that is closed; every other move stands, and the houses that hold back are on no copy. The
 * server's half is tests/security/crisisMovesReaders.pglite.test.js, which holds the two equal.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CARD_KINDS, projectShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { CRISIS_POWERS, MOVE_KINDS } from '../../../src/domain/seat/crisisMovesUnsaid.js';
import { BACKING_ROWS } from '../../../src/data/institutionBacking.js';
import { powerOfCrisis } from '../../../src/domain/institutions/crisisMoves.js';
import { CRISIS_MOVES, POWERS_OF_CRISIS } from '../../../src/data/crisisMoves.js';
import { crisisTownWith, loadGenerationLawPayloads, movesOf } from '../../helpers/crisisTowns.js';

const cardOf = (kind, c) => `card:${kind}:${CARD_KINDS[kind].idOf(c)}`;
const pageOf = (s, closed = [], full = false) => projectShareVeil(toPublicSafe(s, { full }), writeShareVeil({}, closed.map((address) => ({ address, hidden: true }))));
const military = (s) => s.powerStructure.factions.filter((f) => f.category === 'military');

describe('the houses\' moves in a crisis, on the reader\'s face', () => {
  let siege;
  let famine;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    siege = crisisTownWith('under_siege', (s) => s.crisisHolds?.length > 0 && movesOf(s).filter((m) => m.to === 'military').length > 2 && military(s).length === 1 && !military(s)[0].isGoverning && military(s)[0].hidden !== true);
    famine = crisisTownWith('famine', (s) => movesOf(s).some((m) => m.to === 'own') && !!powerOfCrisis(s.powerStructure.factions, 'famine'));
  }, 120_000);

  it('with nothing closed every move stands, on the page and on the whole share', () => {
    for (const s of [siege, famine]) for (const full of [false, true]) expect(pageOf(s, [], full).powerStructure.crisisMoves).toEqual(movesOf(s));
  });

  it('the houses that hold back are the maker\'s own: on no copy, the whole share among them', () => {
    expect(siege.crisisHolds.length, 'positive control').toBeGreaterThan(0);
    for (const full of [false, true]) {
      const copy = pageOf(siege, [], full);
      expect(copy.name, 'positive control').toBe(siege.name);
      // anchored: the settlement holds them, and the copy its name
      expect(Object.hasOwn(copy, 'crisisHolds'), `full ${full}`).toBe(false);
    }
  });

  it('a closed house\'s move leaves, and no other; its entry stands', () => {
    const { house } = movesOf(siege)[0];
    const row = siege.institutions.find((i) => i.name === house);
    const copy = pageOf(siege, [cardOf('institution', row)]);
    expect(copy.institutions.some((i) => i.name === house), 'positive control: it is sent by its name').toBe(true);
    expect(copy.powerStructure.crisisMoves).toEqual(movesOf(siege).filter((m) => m.house !== house));
  });

  it('a move to a power that is hidden, or whose card is closed, leaves; the others stand', () => {
    const [guard] = military(siege);
    const others = movesOf(siege).filter((m) => m.to !== 'military');
    const hidden = { ...siege, powerStructure: { ...siege.powerStructure, factions: siege.powerStructure.factions.map((f) => (f === guard ? { ...f, hidden: true } : f)) } };
    for (const copy of [pageOf(hidden), pageOf(siege, [cardOf('faction', guard)])]) {
      expect(copy.powerStructure.crisisMoves ?? []).toEqual(others);
      // anchored: the settlement's own list, held in beforeAll, has more than two such moves
      expect(JSON.stringify(copy.powerStructure.crisisMoves ?? [])).not.toContain('"military"');
    }
  });

  it('a move to the power the crisis raised leaves with it, under a name of its maker\'s too', () => {
    const own = powerOfCrisis(famine.powerStructure.factions, 'famine');
    const others = movesOf(famine).filter((m) => m.to !== 'own');
    const put = (row) => ({ ...famine, powerStructure: { ...famine.powerStructure, factions: famine.powerStructure.factions.map((f) => (f === own ? row : f)) } });
    const renamed = { ...own, faction: 'The Barn Keepers', formerNames: [own.faction] };
    for (const copy of [pageOf(put({ ...own, hidden: true })), pageOf(put({ ...renamed, hidden: true })), pageOf(famine, [cardOf('faction', own)]), pageOf(put(renamed), [cardOf('faction', renamed)])]) {
      expect(copy.powerStructure.crisisMoves ?? []).toEqual(others);
    }
    expect(pageOf(put(renamed)).powerStructure.crisisMoves, 'positive control: shown under the new name').toEqual(movesOf(famine));
  });

  it('every kind a move may name is read, and every power a crisis raises', () => {
    const kinds = new Set([...Object.values(CRISIS_MOVES).flat().flatMap((s) => [s.to, s.from]), ...Object.values(BACKING_ROWS).flatMap((r) => Object.keys(r.shares))].filter((k) => k && !['own', 'any', 'government'].includes(k)));
    expect([...kinds].filter((k) => !MOVE_KINDS[k])).toEqual([]);
    for (const [type, names] of Object.entries(POWERS_OF_CRISIS)) for (const name of CRISIS_POWERS[type]) expect(powerOfCrisis([{ faction: name }], type), name).toBeTruthy();
    expect(Object.values(CRISIS_POWERS).flat().length).toBeGreaterThan(Object.values(POWERS_OF_CRISIS).flat().length);
  });
});
