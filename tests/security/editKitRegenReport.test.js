/**
 * editKitRegenReport.test.js (security, by guarantee; EDIT KIT 3, K6.1 point 3): THE REPORT of what the maker's hand stands on
 * after a regeneration. When a town's people or history are regenerated, what the maker hid stays hidden, and what the maker
 * showed or wrote passes to no other thing; the maker is told where each now stands, each thing by its own name.
 */
import { describe, it, expect } from 'vitest';
import { regenerationHandReport } from '../../src/domain/editKit/regenerationReport.js';
import { carryVeilAcrossRegeneration } from '../../src/domain/display/veilRegeneration.js';
import { CARD_KINDS, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const person = (id, name) => ({ id, name });
const ov = (...deltas) => writeShareVeil(null, deltas);
const people = (before, after, overridesBefore, report) => {
  const overridesAfter = carryVeilAcrossRegeneration(overridesBefore, before, after, report);
  return regenerationHandReport({ section: 'npcs', before, after, overridesBefore, overridesAfter, edits: [], report });
};

describe('(i) a hide that now stands on a new thing', () => {
  it('a person not kept at the key: told by the new person\'s name; a kept person in place, and a hide carried, are not', () => {
    const before = { npcs: [person('a', 'Ada'), person('b', 'Bram'), person('k', 'Kell')] };
    const after = { npcs: [person('a', 'Anselm'), person('b', 'Bram'), person('x', 'Kell')] };
    const o = ov({ address: 'card:npc:a', hidden: true }, { address: 'card:npc:b', hidden: true }, { address: 'card:npc:k', hidden: true });
    const out = people(before, after, o, { preserved: [{ fromId: 'b', id: 'b' }, { fromId: 'k', id: 'x' }] });
    expect(out.hidden).toEqual([{ kind: 'npc', name: 'Anselm' }]);
  });
  it('a tie whose card at the address is another tie: told by its two names; one unchanged is not', () => {
    const tie = (from, to, type, extra = {}) => ({ from, to, type, ...extra });
    const before = { npcs: [], relationships: [tie('Ada', 'Bram', 'rival', { tension: 'old' }), tie('Cy', 'Dee', 'ally')] };
    const after = { npcs: [], relationships: [tie('Ada', 'Bram', 'rival', { tension: 'new' }), tie('Cy', 'Dee', 'ally')] };
    const o = ov(...before.relationships.map((r) => ({ address: `card:relationship:${relId(r)}`, hidden: true })));
    const out = people(before, after, o, { preserved: [] });
    expect(out.hidden).toEqual([{ kind: 'relationship', name: 'Ada and Bram' }]);
  });
  it('history: an event of that name regenerated is told by its name', () => {
    const before = { history: { historicalEvents: [{ name: 'The Long Flood', description: 'old' }, { name: 'The Fire', description: 'same' }] } };
    const after = { history: { historicalEvents: [{ name: 'The Long Flood', description: 'new' }, { name: 'The Fire', description: 'same' }] } };
    const o = ov(...before.history.historicalEvents.map((e) => ({ address: `card:event:${evId(e)}`, hidden: true })));
    const out = regenerationHandReport({ section: 'history', before, after, overridesBefore: o, overridesAfter: o, edits: [] });
    expect(out.hidden).toEqual([{ kind: 'event', name: 'The Long Flood' }]);
  });
});

describe('(ii) a showing taken back', () => {
  it('told by the person it was shown on; one kept in place, and one that followed its person, stay untold', () => {
    const before = { npcs: [person('a', 'Ada'), person('b', 'Bram'), person('c', 'Cass'), person('k', 'Kell')] };
    const after = { npcs: [person('a', 'Anselm'), person('b', 'Bram'), person('c', 'Corin'), person('x', 'Kell')] };
    const o = { ...ov({ address: 'field:npc:a:secret', hidden: false }, { address: 'field:npc:b:secret', hidden: false },
      { address: 'field:npc:k:secret', hidden: false }), c: { revealDm: true } };
    const out = people(before, after, o, { preserved: [{ fromId: 'b', id: 'b' }, { fromId: 'k', id: 'x' }] });
    expect(out.showingsTaken.map((x) => x.name).sort()).toEqual(['Ada', 'Cass']);
  });
});

describe('(iii) and (iv) the maker\'s words', () => {
  const edit = (part, field) => ({ part, field, html: '<p>mine</p>' });
  it('history regenerated: the founding\'s words stand and are told; an event still of that name too; one gone is told as gone', () => {
    const before = { history: { founding: { reason: 'r' }, historicalEvents: [{ name: 'The Long Flood' }, { name: 'The Fire' }] } };
    const after = { history: { founding: { reason: 'r2' }, historicalEvents: [{ name: 'The Long Flood' }, { name: 'The Plague' }] } };
    const edits = [edit('part:history.founding', ['reason']), edit(`card:event:${evId({ name: 'The Long Flood' })}`, ['description']),
      edit(`card:event:${evId({ name: 'The Fire' })}`, ['description'])];
    const out = regenerationHandReport({ section: 'history', before, after, overridesBefore: null, overridesAfter: null, edits });
    expect(out.wordsStand).toEqual([{ part: 'part:history.founding', name: 'Founding' }, { part: `card:event:${evId({ name: 'The Long Flood' })}`, name: 'The Long Flood' }]);
    expect(out.wordsGone).toEqual([{ part: `card:event:${evId({ name: 'The Fire' })}`, name: 'The Fire' }]);
  });
  it('nothing to tell: four empty lists', () => {
    const t = { npcs: [person('a', 'Ada')] };
    expect(regenerationHandReport({ section: 'npcs', before: t, after: t, overridesBefore: null, overridesAfter: null, edits: [] }))
      .toEqual({ hidden: [], showingsTaken: [], wordsStand: [], wordsGone: [] });
  });
});

function relId(r) { return CARD_KINDS.relationship.idOf(r); }
function evId(e) { return CARD_KINDS.event.idOf(e); }

describe('the block drawn on the card that says what a regeneration changed', () => {
  const hand = { hidden: [{ kind: 'npc', name: 'Anselm' }, { kind: 'relationship', name: 'Ada and Bram' }, { kind: 'conflict', name: 'The toll' }, { kind: 'event', name: 'The Long Flood' }],
    showingsTaken: [{ name: 'Ada' }], wordsStand: [{ part: 'part:history.founding', name: 'Founding' }], wordsGone: [{ part: 'card:event:x', name: 'The Fire' }] };
  const draw = async (delta) => {
    const React = (await import('react')).default;
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { default: RegenerationDeltaCard } = await import('../../src/components/primitives/RegenerationDeltaCard.jsx');
    return renderToStaticMarkup(React.createElement(RegenerationDeltaCard, { delta }));
  };
  it('one line a thing, under its label, in the card\'s own form', async () => {
    const html = await draw({ preservedCanon: [{ type: 'npc', label: 'Bram' }], hand });
    // RE-AIMED to the ruled lines (rows 81 and 82 of the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19)
    expect(html).toContain('Your hidden parts and edits (7)');
    for (const line of ['Still hidden: Anselm, new here', 'Still hidden: Ada and Bram, a new tie', 'Still hidden: The toll, a new conflict',
      'Still hidden: The Long Flood, regenerated', 'No longer shown: Ada&#x27;s secret', 'Your edit kept: Founding',
      'Your edit waits: The Fire is gone. If it comes back, so does your edit.']) expect(html).toContain(line);
  });
  it('shown only where a list holds a thing; the rest of the card is as it was', async () => {
    const delta = { preservedCanon: [{ type: 'npc', label: 'Bram' }] };
    const empty = { hidden: [], showingsTaken: [], wordsStand: [], wordsGone: [] };
    expect(await draw({ ...delta, hand: empty })).toBe(await draw(delta));
    expect(await draw({ ...delta, hand: { ...empty, showingsTaken: [{ name: 'Ada' }] } })).toContain('Your hidden parts and edits (1)');
    // a regeneration that changed nothing else still tells the maker where the hand stands
    expect(await draw({ hand: { ...empty, wordsGone: [{ part: 'card:event:x', name: 'The Fire' }] } })).toContain('Your edit waits: The Fire is gone.');
    expect(await draw({ hand: empty })).toBe('');
  });
});
