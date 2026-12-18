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
});

// THE CHAIR'S FOUR CHANGES OF 22:04 UTC (EDIT KIT 3)
const withTrue = (o, ...keys) => { const out = { ...o }; for (const k of keys) out[k] = { ...(out[k] || {}), revealDm: true }; return out; };
const trues = (o) => Object.entries(o || {}).filter(([k, e]) => k !== '$veil' && e && e.revealDm === true).map(([k]) => k).sort();

describe('(a) the old switch\'s true is a showing', () => {
  it('a true at a key whose person was replaced is taken out; the entry keeps its other flags', () => {
    const o = ov({ address: 'card:npc:b', hidden: true });
    const base = { ...withTrue(o, 'a', 'c'), c: { revealDm: true, allowImport: false } };
    const out = carryVeilAcrossRegeneration(base, town('a', 'b', 'c'), town('a', 'b', 'c'), { preserved: [] });
    expect(trues(out)).toEqual([]);
    expect(out.a).toBeUndefined();
    expect(out.c).toEqual({ allowImport: false });
    expect(deltasOf(out)).toEqual(['card:npc:b=true']);
  });
  it('a kept person who moved takes it along as the secret\'s eye written shown at the new key, never as a true', () => {
    const o = withTrue(ov(), 'a');
    const out = carryVeilAcrossRegeneration(o, town('a'), town('x'), { preserved: [{ fromId: 'a', id: 'x' }] });
    expect(trues(out)).toEqual([]);
    expect(deltasOf(out)).toEqual(['field:npc:x:secret=false']);
  });
  it('where a writing of that eye already stands at the new key, it stays as written', () => {
    const o = withTrue(ov({ address: 'field:npc:x:secret', hidden: true }), 'a');
    const out = carryVeilAcrossRegeneration(o, town('a', 'x'), town('x'), { preserved: [{ fromId: 'a', id: 'x' }] });
    expect(deltasOf(out)).toEqual(['field:npc:x:secret=true']);
    expect(trues(out)).toEqual([]);
  });
  it('same key, same person: the true stays as it is (the same reference)', () => {
    const o = withTrue(ov(), 'b');
    expect(carryVeilAcrossRegeneration(o, town('b'), town('b'), { preserved: [{ fromId: 'b', id: 'b' }] })).toBe(o);
  });
  it('on a row the veil never marked, the true is taken out and nothing is marked', () => {
    const o = { a: { revealDm: true }, b: { revealDm: false } };
    const out = carryVeilAcrossRegeneration(o, town('a', 'b'), town('a', 'b'), { preserved: [] });
    expect(out).toEqual({ b: { revealDm: false } });
    expect(out.$veil).toBeUndefined();
  });
});

describe('(b) a showing stands only where the same person was kept at its key', () => {
  it('a showing at a key nobody held before is taken out', () => {
    const o = ov({ address: 'field:npc:ghost:secret', hidden: false }, { address: 'card:npc:a', hidden: true });
    const out = carryVeilAcrossRegeneration(o, town('a'), town('a', 'ghost'), { preserved: [] });
    expect(deltasOf(out)).toEqual(['card:npc:a=true']);
  });
  it('a wrong record handed in as "before" fails closed: the showing still goes', () => {
    const o = ov({ address: 'field:npc:a:secret', hidden: false });
    expect(deltasOf(carryVeilAcrossRegeneration(o, null, town('a'), { preserved: [] }))).toEqual([]);
    expect(deltasOf(carryVeilAcrossRegeneration(o, { npcs: 'nonsense' }, town('a'), { preserved: [] }))).toEqual([]);
  });
});

describe('(c) the carry is of the people: with no report of who was kept every showing goes, every hide stays', () => {
  it('no report', () => {
    const o = withTrue(ov({ address: 'field:npc:a:secret', hidden: false }, { address: 'card:npc:b', hidden: true },
      { address: 'field:npc:b:secret', hidden: true }), 'c');
    const out = carryVeilAcrossRegeneration(o, town('a', 'b', 'c'), town('a', 'b', 'c'), null);
    expect(deltasOf(out)).toEqual(['card:npc:b=true', 'field:npc:b:secret=true']);
    expect(trues(out)).toEqual([]);
  });
});
