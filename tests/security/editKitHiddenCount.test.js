/**
 * editKitHiddenCount.test.js (security, by guarantee; EDIT KIT 3, K6.1 point 4): A COUNT OF HIDDEN THINGS COUNTS THINGS THAT ARE
 * THERE. When a town's people or history are regenerated, what the maker hid stays hidden, and what the maker showed or wrote
 * passes to no other thing; a hide whose thing is gone stays stored and hides again if the thing returns, and no number the
 * page shows counts it.
 */
import { describe, it, expect } from 'vitest';
import { kitHiddenAddresses } from '../../src/components/editKit/editKitState.js';
import { CARD_KINDS, readShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const ev = (name) => ({ name, description: 'x' });
const evAddr = (name) => `card:event:${CARD_KINDS.event.idOf(ev(name))}`;
const record = (people, events) => ({ npcs: people.map((id) => ({ id, name: `P ${id}` })), history: { historicalEvents: events.map(ev) } });

describe('the count of hidden things', () => {
  const o = writeShareVeil(null, [
    { address: 'card:npc:a', hidden: true }, { address: 'card:npc:gone', hidden: true },
    { address: evAddr('The Flood'), hidden: true }, { address: evAddr('The Fire'), hidden: true },
  ]);
  it('handed the record, holds only the things the record holds', () => {
    expect([...kitHiddenAddresses(o, record(['a', 'b'], ['The Flood']))].sort()).toEqual(['card:npc:a', evAddr('The Flood')].sort());
  });
  it('a gone thing stays stored on the row, and is counted again when it returns', () => {
    const before = JSON.stringify(o);
    kitHiddenAddresses(o, record(['a'], []));
    expect(JSON.stringify(o)).toBe(before);
    expect(readShareVeil(o).deltas.map((d) => d.address)).toContain('card:npc:gone');
    expect(kitHiddenAddresses(o, record(['a', 'gone'], ['The Fire'])).has('card:npc:gone')).toBe(true);
  });
  it('an empty or unreadable record counts nothing', () => {
    expect(kitHiddenAddresses(o, null).size).toBe(0);
    expect(kitHiddenAddresses(o, { npcs: 'nonsense' }).size).toBe(0);
  });
  it('handed no record, the stored hides as before', () => {
    expect(kitHiddenAddresses(o).size).toBe(4);
  });
  it('a member\'s hide on a row the veil never marked counts only where the person is there', () => {
    expect([...kitHiddenAddresses({ a: { revealDm: false }, gone: { revealDm: false } }, record(['a'], []))]).toEqual(['card:npc:a']);
  });
});
