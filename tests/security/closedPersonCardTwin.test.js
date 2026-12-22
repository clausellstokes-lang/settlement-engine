/**
 * tests/security/closedPersonCardTwin.test.js : A PERSON'S CARD CLOSED BY ITS ADDRESS: TWIN AND CHAIN SERVE ALIKE.
 *
 * WHAT IS GUARANTEED: the client twin of the readers' record (galleryVeil.js :: projectShareVeil over toPublicSafe)
 * holds a person whose card the maker closed by the person's name alone, as the hosted side sends that person (225 ::
 * _closed_cards_cut), whether the card is closed by its address or by the person's entry; a person whose card is open
 * is held as before; a card whose last writing opens it is open.
 */
import { describe, it, expect } from 'vitest';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { galleryMemberKey, toPublicSafe } from '../../src/domain/display/publicSafe.js';

const TOWN = {
  name: 'Saltford', tier: 'town',
  powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 100, isGoverning: true }] },
  npcs: [
    { id: 'npc_1', name: 'Mara Quell', role: 'Reeve', category: 'civic', personality: 'wry', influence: 3 },
    { id: 'npc_2', name: 'Tob Lark', role: 'Miller', category: 'economy', personality: 'slow', influence: 1 },
    { name: 'Hob Tanner', role: 'Tanner', category: 'economy', personality: 'sly', influence: 1 },
  ],
};
const KEYS = TOWN.npcs.map((n) => galleryMemberKey(n));
const twin = (ov) => projectShareVeil(toPublicSafe(TOWN, { pressed: true, memberOverrides: ov }), ov, { pressed: true });
const held = (n) => Object.keys(n).filter((k) => n[k] != null).sort();
const byAddress = (keys, hidden = true) => ({ $veil: { v: 1, deltas: keys.map((k) => ({ address: `card:npc:${k}`, hidden })) } });

describe('a person\'s card closed by its address: twin and chain serve alike', () => {
  it('every card closed, by address, by the export\'s writer or by entry: each person is held by the name alone', () => {
    const spellings = {
      address: byAddress(KEYS),
      writer: writeShareVeil({}, byAddress(KEYS).$veil.deltas),
      entry: { ...Object.fromEntries(KEYS.map((k) => [k, { revealDm: false }])), $veil: { v: 1, deltas: [] } },
    };
    for (const [label, ov] of Object.entries(spellings)) {
      const people = twin(ov).npcs;
      expect(people.map((n) => n.name), label).toEqual(TOWN.npcs.map((n) => n.name));
      for (const n of people) expect(held(n), `${label}: ${n.name}`).toEqual(['name']);
    }
  });

  it('one card closed: that person alone is held by the name; the others as with nothing closed', () => {
    const open = twin(writeShareVeil({}, [])).npcs;
    const people = twin(byAddress([KEYS[1]])).npcs;
    expect(held(people[1])).toEqual(['name']);
    expect(people[0]).toEqual(open[0]);
    expect(people[2]).toEqual(open[2]);
    expect(held(open[1]).length, 'an open card holds more than its name').toBeGreaterThan(1);
  });

  it('a card whose last writing opens it is open', () => {
    const open = twin(writeShareVeil({}, [])).npcs;
    const ov = { $veil: { v: 1, deltas: [{ address: `card:npc:${KEYS[0]}`, hidden: true }, { address: `card:npc:${KEYS[0]}`, hidden: false }] } };
    expect(held(twin(ov).npcs[0])).toEqual(held(open[0]));
  });
});
