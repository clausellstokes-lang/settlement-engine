/**
 * editKitCarry.test.js (security, by guarantee): THE CARRY ACROSS A REGENERATION OF PEOPLE (EDIT KIT 2, K6.1 point 1). When a
 * town's people or history are regenerated, what the maker hid stays hidden, and what the maker showed or wrote passes to no
 * other thing.
 */
import { describe, it, expect } from 'vitest';
import { carryVeilAcrossRegeneration } from '../../src/domain/display/veilRegeneration.js';
import { readShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const town = (...ids) => ({ npcs: ids.map((id) => ({ id, name: `Person ${id}` })) });
const ov = (...deltas) => writeShareVeil(null, deltas);
const deltasOf = (o) => readShareVeil(o).deltas.map((d) => `${d.address}=${d.hidden}`).sort();

describe('a kept person', () => {
  it('who moves is hidden after at the new key, and the old place too', () => {
    const before = town('a', 'b'); const after = town('x', 'b');
    const o = ov({ address: 'card:npc:a', hidden: true }, { address: 'field:npc:a:secret', hidden: true });
    const out = carryVeilAcrossRegeneration(o, before, after, { preserved: [{ fromId: 'a', id: 'x' }] });
    expect(deltasOf(out)).toEqual(['card:npc:a=true', 'card:npc:x=true', 'field:npc:a:secret=true', 'field:npc:x:secret=true'].sort());
  });
  it('a showing on a kept person follows them; one on a kept person in place stays', () => {
    const before = town('a', 'b'); const after = town('c', 'b', 'x');
    const o = ov({ address: 'field:npc:a:secret', hidden: false }, { address: 'field:npc:b:secret', hidden: false });
    const out = carryVeilAcrossRegeneration(o, before, after, { preserved: [{ fromId: 'a', id: 'x' }, { fromId: 'b', id: 'b' }] });
    expect(deltasOf(out)).toEqual(['field:npc:b:secret=false', 'field:npc:x:secret=false'].sort());
  });
});

describe('a replaced person', () => {
  it('a showing on a replaced person is gone after', () => {
    const o = ov({ address: 'field:npc:a:secret', hidden: false });
    const out = carryVeilAcrossRegeneration(o, town('a'), town('a'), { preserved: [] });
    expect(deltasOf(out)).toEqual([]);
  });
  it('a hide on a replaced person\'s place stands', () => {
    const o = ov({ address: 'card:npc:a', hidden: true }, { address: 'field:npc:a:secret', hidden: true });
    const out = carryVeilAcrossRegeneration(o, town('a'), town('a'), { preserved: [] });
    expect(deltasOf(out)).toEqual(['card:npc:a=true', 'field:npc:a:secret=true']);
  });
});

describe('nothing to carry', () => {
  it('hands back the same reference', () => {
    const empty = null;
    expect(carryVeilAcrossRegeneration(empty, town('a'), town('a'), { preserved: [] })).toBe(empty);
    const o = ov({ address: 'card:event:event.x', hidden: true }, { address: 'card:npc:b', hidden: true });
    expect(carryVeilAcrossRegeneration(o, town('b'), town('b'), { preserved: [{ fromId: 'b', id: 'b' }] })).toBe(o);
    expect(carryVeilAcrossRegeneration(o, town('b'), town('b'), null)).toBe(o);
  });
  it('a showing at a key no person held before is left as it is (it was made on no one this record knew)', () => {
    const o = ov({ address: 'field:npc:ghost:secret', hidden: false });
    expect(carryVeilAcrossRegeneration(o, town('a'), town('a'), { preserved: [] })).toBe(o);
  });
});
